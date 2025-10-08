// Rueda de la Fortuna con Sistema de Premios Dinámico
let sectors = []; // Se cargarán dinámicamente desde el sistema de premios
let currentResult = null;
let modalShown = false;

const rand = (m, M) => Math.random() * (M - m) + m

// Variables del canvas y elementos DOM - se inicializan cuando el DOM esté listo
let spinEl, resultEl, ctx, dia, rad;
const PI = Math.PI
const TAU = 2 * PI

const friction = 0.991 // 0.995=soft, 0.99=mid, 0.98=hard
let angVel = 0 // Angular velocity
let ang = 0 // Angle in radians
let isSpinning = false
let predeterminedResult = null // Para el resultado controlado por probabilidades

// Variables para el contador de reintentar
let retryCountdownInterval = null
let retryTimeLeft = 5

// Variables para animación del resultado predeterminado
let targetAngle = 0
let spinDuration = 0
let spinStartTime = 0

const getIndex = () => Math.floor(sectors.length - (ang / TAU) * sectors.length) % sectors.length

// Función para esperar a que el sistema de premios esté listo
function waitForPrizeSystem() {
    return new Promise((resolve) => {
        const checkSystem = () => {
            if (window.prizeSystem && window.prizeSystem.inventory) {
                resolve();
            } else {
                setTimeout(checkSystem, 100);
            }
        };
        checkSystem();
    });
}

function drawSector(sector, i) {
    const arc = TAU / sectors.length;
    const sectorAngle = arc * i;
    const isPremium = sector.isPremium || false;
    
    ctx.save();
    
    // COLOR DEL SECTOR
    ctx.beginPath();
    ctx.fillStyle = sector.color;
    ctx.moveTo(rad, rad);
    ctx.arc(rad, rad, rad, sectorAngle, sectorAngle + arc);
    ctx.lineTo(rad, rad);
    ctx.fill();
    
    // BORDE DEL SECTOR - Dorado con sombra elevada para premios premium
    if (isPremium) {
        // Sombra exterior OSCURA para efecto de elevación
        ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
        ctx.shadowBlur = 25;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 8;
        
        // Borde dorado grueso
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 7;
        ctx.stroke();
        
        // Resetear sombra para el borde interior
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
        
        // Borde interior dorado claro para efecto de brillo
        ctx.beginPath();
        ctx.moveTo(rad, rad);
        ctx.arc(rad, rad, rad - 4, sectorAngle, sectorAngle + arc);
        ctx.lineTo(rad, rad);
        ctx.strokeStyle = '#FFF4A3'; // Dorado claro
        ctx.lineWidth = 3;
        ctx.stroke();
    } else {
        // Borde blanco normal para premios regulares
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
    }
    
    // SOLO ICONO
    ctx.translate(rad, rad);
    ctx.rotate(sectorAngle + arc / 2);
    ctx.textAlign = 'center';
    
    // Efecto de sombra dorada INTENSA para el icono en premios premium
    if (isPremium) {
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 30;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
    }
    
    ctx.fillStyle = '#fff';
    
    // Dibujar solo el icono centrado y más grande
    ctx.font = 'bold 48px Arial';
    ctx.fillText(sector.icon, rad - 80, 10);
    
    ctx.restore();
}

function updateWheelSectors() {
    if (!window.prizeSystem || !window.prizeSystem.inventory) return;
    
    sectors = window.prizeSystem.getWheelSectors();
    console.log('🎯 Sectores actualizados:', sectors);
    
    // Redibujar la rueda
    ctx.clearRect(0, 0, dia, dia);
    sectors.forEach(drawSector);
}

function calculateTargetAngle(targetSectorIndex) {
    // SOLUCIÓN CORRECTA para 5 sectores: Encontrar un ángulo que haga getIndex() = targetSectorIndex
    // Cada sector ocupa 360°/5 = 72° del círculo
    const validRangesForGetIndex = {
        0: { min: 289, max: 360 },  // Lápices UCASAL: ~289°-360° (+ 0°)
        1: { min: 217, max: 288 },  // Globos UCASAL: ~217°-288°
        2: { min: 145, max: 216 },  // Stickers UCASAL: ~145°-216°  
        3: { min: 73, max: 144 },   // Vasos UCASAL: ~73°-144°
        4: { min: 1, max: 72 }      // Sigue Participando: ~1°-72°
    };
    
    const range = validRangesForGetIndex[targetSectorIndex];
    if (!range) {
        console.error('❌ Sector no válido:', targetSectorIndex);
        return 0;
    }
    
    // Elegir ángulo aleatorio en el rango válido para getIndex()
    let chosenAngle;
    if (targetSectorIndex === 0) {
        // Lápices UCASAL: elegir entre 0° o 289°-360°
        chosenAngle = Math.random() > 0.5 ? 0 : rand(range.min, range.max);
    } else {
        chosenAngle = rand(range.min, range.max);
    }
    
    const targetAngleRad = (chosenAngle * Math.PI) / 180;
    
    // Agregar rotaciones extra para efecto dramático (3-5 vueltas)
    const extraRotations = rand(3, 5) * TAU;
    
    // VERIFICACIÓN: comprobar que getIndex() devuelva lo esperado
    const finalAngle = targetAngleRad + extraRotations;
    const finalAngleNormalized = finalAngle % TAU;
    const expectedIndex = Math.floor(5 - (finalAngleNormalized / TAU) * 5) % 5;
    
    console.log(`🎯 Sector objetivo: ${targetSectorIndex}`);
    console.log(`📐 Ángulo elegido: ${chosenAngle.toFixed(1)}°`);
    console.log(`🔍 getIndex() debería devolver: ${expectedIndex}`);
    console.log(`✅ ¿Coincide?: ${expectedIndex === targetSectorIndex ? 'SÍ' : 'NO'}`);
    
    return finalAngle;
}

function startControlledSpin() {
    if (isSpinning) return;
    
    // Obtener resultado del sistema de premios (pero no aplicar stock aún)
    const prizeResult = window.prizeSystem.selectPrize();
    const prizeData = window.prizeSystem.inventory.prizes[prizeResult];
    
    // Guardar resultado temporal (sin aplicar cambios)
    currentResult = {
        key: prizeResult,
        prize: prizeData,
        isPhysicalPrize: prizeData.stock !== -1,
        stockRemaining: prizeData.stock,
        totalSpins: window.prizeSystem.inventory.statistics.totalSpins + 1
    };
    
    // Configurar giro visual libre (sin objetivo específico)
    const randomTargetAngle = rand(0, TAU); // Ángulo completamente aleatorio
    targetAngle = randomTargetAngle + rand(4, 7) * TAU; // 4-7 vueltas extra
    
    // Configurar animación
    spinDuration = 5000; // 5 segundos fijos
    spinStartTime = Date.now();
    isSpinning = true;
    modalShown = false; // Resetear para nuevo giro
    
    // Actualizar UI
    spinEl.textContent = 'GIRANDO...';
    spinEl.style.pointerEvents = 'none';
    
    // Ocultar resultado anterior
    if (resultEl) {
        resultEl.style.display = 'none';
    }
    
    console.log(`🎲 Iniciando giro libre - Premio pendiente: ${prizeData.name}`);
    console.log(`📐 Ángulo aleatorio: ${targetAngle.toFixed(2)} rad`);
}

function updateControlledSpin() {
    if (!isSpinning) return;
    
    const elapsed = Date.now() - spinStartTime;
    const progress = Math.min(elapsed / spinDuration, 1);
    
    // Usar función de easing para desaceleración suave
    const easeOut = 1 - Math.pow(1 - progress, 3);
    
    ang = targetAngle * easeOut;
    ang %= TAU;
    
    // Actualizar visual
    rotate();
    
    // Mostrar modal durante la desaceleración (al 70% del tiempo)
    if (!modalShown && progress >= 0.7 && currentResult) {
        modalShown = true;
        showPrizeModal(currentResult);
        console.log('🎁 Modal mostrado durante desaceleración (70% completado)');
    }
    
    // Comprobar si terminó
    if (progress >= 1) {
        finishSpin();
    }
}

function finishSpin() {
    isSpinning = false;
    angVel = 0;
    
    // Forzar actualización del botón
    rotate();
    
    // El modal ya se mostró durante la desaceleración
    // Solo mostrar si no se había mostrado antes (fallback)
    if (currentResult && !modalShown) {
        modalShown = true;
        showPrizeModal(currentResult);
        console.log('🎁 Modal mostrado como fallback al finalizar');
    }
    
    // Fallback adicional: si no hay modal después de 2 segundos, resetear
    setTimeout(() => {
        if (isSpinning === false && spinEl.textContent === 'GIRANDO...') {
            console.log('⚠️ Detectado estado buggeado, reseteando...');
            resetSpinButton();
        }
    }, 2000);
}

function showPrizeModal(result) {
    // Crear modal si no existe
    let modal = document.getElementById('prizeModal');
    if (!modal) {
        modal = createPrizeModal();
    }
    
    const { prize, isPhysicalPrize, stockRemaining, totalSpins } = result;
    
    // Actualizar contenido del modal
    const modalContent = modal.querySelector('.modal-content');
    const isWin = prize.name !== 'Sigue Participando';
    
    modalContent.innerHTML = `
        <div class="prize-announcement" role="main">
            <div class="celebration-header" id="prizeModalTitle" role="heading" aria-level="1">
                ${isWin ? '🎉 ¡FELICITACIONES! 🎉' : '😊 ¡Sigue Intentando! 😊'}
            </div>
            <div class="prize-icon" style="background: ${prize.color};" role="img" aria-label="Icono del premio: ${prize.name}">
                ${prize.icon}
            </div>
            <h2 class="prize-name">Te ganaste:</h2>
            <h1 class="prize-title" id="prizeModalDescription">${prize.name}</h1>
            ${prize.description ? `<p class="prize-description">${prize.description}</p>` : ''}
            <p class="spin-counter" aria-label="Número de giro actual">Giro #${totalSpins}</p>
        </div>
        
        <!-- Countdown simple y centrado -->
        <div class="countdown-simple" role="timer" aria-live="polite">
            <div class="countdown-circle">
                <span id="retryCountdown" class="countdown-number">5</span>
            </div>
            <div class="countdown-progress" role="progressbar" aria-valuemin="0" aria-valuemax="5" aria-valuenow="0">
                <div id="countdownBar" class="countdown-bar"></div>
            </div>
        </div>
        
        <div class="modal-actions" role="group" aria-label="Acciones disponibles">
            <button class="btn-continue primary-action" onclick="acceptPrize()" id="acceptButton" aria-describedby="acceptHelp">
                <span class="btn-icon" aria-hidden="true">✅</span>
                <span class="btn-text">Aceptar Premio</span>
            </button>
            <button class="btn-retry secondary-action" id="retryButton" onclick="retryPrize()" aria-describedby="retryHelp">
                <span class="btn-icon" aria-hidden="true">🔄</span>
                <span class="btn-text">Intentar de Nuevo</span>
            </button>
            <div id="acceptHelp" class="sr-only">Confirma y acepta el premio obtenido</div>
            <div id="retryHelp" class="sr-only">Descarta este resultado y gira la rueda nuevamente</div>
        </div>
    `;
    
    // Mostrar modal con animación
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => {
        modal.classList.add('show');
        // Enfocar el primer elemento después de la animación
        setTimeout(() => {
            focusFirstElementInModal(modal);
        }, 100);
    });
    
    // Iniciar countdown mejorado
    startImprovedCountdown();
    
    console.log('🎁 Modal mostrado - Premio pendiente:', prize.name);
}

// Función mejorada para iniciar el countdown con mejor UX
function startImprovedCountdown() {
    // Limpiar cualquier countdown previo
    if (retryCountdownInterval) {
        clearInterval(retryCountdownInterval);
    }
    
    // Resetear tiempo
    retryTimeLeft = 5;
    const totalTime = 5;
    
    // Actualizar display inicial
    updateImprovedCountdown(totalTime);
    
    // Iniciar countdown
    retryCountdownInterval = setInterval(() => {
        retryTimeLeft--;
        updateImprovedCountdown(totalTime);
        
        // Si llega a 0, auto-aceptar premio
        if (retryTimeLeft <= 0) {
            clearInterval(retryCountdownInterval);
            autoAcceptPrize();
        }
    }, 1000);
    
    console.log('⏰ Countdown mejorado iniciado: 5 segundos');
}

// Función de compatibilidad para mantener el código existente
function startRetryCountdown() {
    startImprovedCountdown();
}

// Función mejorada para actualizar el countdown con mejor feedback visual
function updateImprovedCountdown(totalTime) {
    const countdownSpan = document.getElementById('retryCountdown');
    const countdownBar = document.getElementById('countdownBar');
    const retryButton = document.getElementById('retryButton');
    const acceptButton = document.getElementById('acceptButton');
    const progressContainer = countdownBar?.parentElement;
    
    if (countdownSpan) {
        countdownSpan.textContent = retryTimeLeft;
        countdownSpan.setAttribute('aria-label', `${retryTimeLeft} segundos restantes`);
        
        // Actualizar barra de progreso
        if (countdownBar && progressContainer) {
            const progress = ((totalTime - retryTimeLeft) / totalTime) * 100;
            countdownBar.style.width = `${progress}%`;
            
            // Actualizar atributos ARIA del progressbar
            progressContainer.setAttribute('aria-valuenow', totalTime - retryTimeLeft);
            progressContainer.setAttribute('aria-valuetext', `${retryTimeLeft} segundos restantes de ${totalTime}`);
            
            // Cambiar color según el tiempo restante
            if (retryTimeLeft <= 2) {
                countdownBar.style.backgroundColor = '#e74c3c'; // Rojo urgente
                countdownSpan.style.color = '#e74c3c';
            } else if (retryTimeLeft <= 3) {
                countdownBar.style.backgroundColor = '#f39c12'; // Naranja advertencia
                countdownSpan.style.color = '#f39c12';
            } else {
                countdownBar.style.backgroundColor = '#3498db'; // Azul normal
                countdownSpan.style.color = '#3498db';
            }
        }
        
        // Efectos visuales en botones
        if (retryTimeLeft <= 2) {
            if (retryButton) {
                retryButton.style.animation = 'pulse 0.5s infinite alternate';
                retryButton.setAttribute('aria-label', 'Intentar de nuevo - ¡Tiempo casi agotado!');
            }
            if (acceptButton) {
                acceptButton.style.animation = 'glow 1s infinite alternate';
                acceptButton.style.boxShadow = '0 0 20px rgba(52, 152, 219, 0.5)';
                acceptButton.setAttribute('aria-label', 'Aceptar premio - Recomendado');
            }
        }
        
        // Deshabilitar botón de reintentar si llega a 0
        if (retryTimeLeft <= 0) {
            if (retryButton) {
                retryButton.style.opacity = '0.5';
                retryButton.style.pointerEvents = 'none';
                retryButton.setAttribute('aria-disabled', 'true');
                retryButton.setAttribute('aria-label', 'Intentar de nuevo - No disponible');
            }
            countdownSpan.textContent = '0';
            countdownSpan.setAttribute('aria-label', 'Tiempo agotado');
        }
    }
}

// Función de compatibilidad para mantener el código existente
function updateRetryButton() {
    updateImprovedCountdown(5);
}

// Auto-aceptar premio cuando se acaba el tiempo
function autoAcceptPrize() {
    console.log('⏰ Tiempo agotado - Auto-aceptando premio...');
    
    // Limpiar countdown
    if (retryCountdownInterval) {
        clearInterval(retryCountdownInterval);
        retryCountdownInterval = null;
    }
    
    // Ejecutar la misma lógica que acceptPrize()
    acceptPrize();
}

function rotate() {
    if (sectors.length === 0) return;
    
    const sector = sectors[getIndex()];
    ctx.canvas.style.transform = `rotate(${ang - PI / 2}rad)`;
    
    // Simplificar la lógica del botón
    if (isSpinning) {
        spinEl.textContent = 'GIRANDO...';
        spinEl.style.background = sector.color;
    } else {
        spinEl.textContent = 'GIRAR';
        spinEl.style.background = sector.color;
        spinEl.style.pointerEvents = 'auto';
    }
}

function showPrizeResult(result) {
    const { prize, isPhysicalPrize, stockRemaining, totalSpins } = result;
    
    if (resultEl) {
        let stockText = '';
        if (isPhysicalPrize && stockRemaining !== -1 && stockRemaining > 0) {
            stockText = `<p style="font-size: 0.9em; opacity: 0.9;">Quedan ${stockRemaining} disponibles</p>`;
        }
        
        const isWin = prize.name !== 'Sigue Participando';
        const celebrationText = isWin ? 
            `<h3>🎉 ¡FELICITACIONES! 🎉</h3>` :
            `<h3>😊 ¡Sigue Intentando! 😊</h3>`;
        
        resultEl.innerHTML = `
            ${celebrationText}
            <div style="font-size: 2em; margin: 10px 0;">${prize.icon}</div>
            <p><strong>${prize.name}</strong></p>
            ${prize.description ? `<p style="font-size: 0.9em; font-style: italic;">${prize.description}</p>` : ''}
            ${stockText}
            <p style="font-size: 0.8em; margin-top: 15px; opacity: 0.7;">Giro #${totalSpins}</p>
        `;
        
        resultEl.style.display = 'block';
        resultEl.style.background = prize.color;
        resultEl.style.animation = 'none';
        resultEl.offsetHeight; // Trigger reflow
        resultEl.style.animation = 'slideIn 0.5s ease-out';
    }
    
    // Disparar evento personalizado
    const resultEvent = new CustomEvent('prizeWon', {
        detail: result
    });
    document.dispatchEvent(resultEvent);
    
    console.log('🏆 Premio otorgado:', result);
    
    // Log claro y visible del resultado
    console.log('');
    console.log('🎯====== RESULTADO DEL GIRO ======🎯');
    console.log(`🎁 PREMIO: ${prize.name} ${prize.icon}`);
    if (isPhysicalPrize && stockRemaining > 0) {
        console.log(`📦 STOCK RESTANTE: ${stockRemaining}`);
        if (stockRemaining <= 2) {
            console.log('⚠️ ¡QUEDAN POCOS!');
        }
    }
    console.log(`🎲 GIRO NÚMERO: ${totalSpins}`);
    console.log('🎯=================================🎯');
    console.log('');
}

function frame() {
    if (isSpinning) {
        updateControlledSpin();
    }
    requestAnimationFrame(frame);
}

async function init() {
    // Inicializar elementos DOM
    spinEl = document.querySelector('#spin');
    resultEl = document.querySelector('#result');
    const wheelCanvas = document.querySelector('#wheel');
    
    if (!wheelCanvas) {
        console.error('❌ Elemento canvas #wheel no encontrado');
        return;
    }
    
    ctx = wheelCanvas.getContext('2d');
    dia = ctx.canvas.width;
    rad = dia / 2;
    
    // Esperar a que el sistema de premios esté listo
    await waitForPrizeSystem();
    
    // Cargar sectores iniciales
    updateWheelSectors();
    
    // Configuración inicial
    rotate();
    frame(); // Start engine
    
    // Event listeners para el botón de girar (compatibilidad completa con Safari/iOS)
    const handleSpinClick = () => {
        if (!isSpinning) {
            // Mostrar modal de captura de datos antes del giro
            if (window.userLeads) {
                window.userLeads.showModal();
            } else {
                // Fallback si el sistema de leads no está disponible
                startControlledSpin();
            }
        }
    };

    // Múltiples event listeners para máxima compatibilidad
    spinEl.addEventListener('click', handleSpinClick);
    spinEl.addEventListener('touchend', (e) => {
        e.preventDefault(); // Prevenir doble disparo en dispositivos táctiles
        handleSpinClick();
    });
    spinEl.addEventListener('touchstart', (e) => {
        e.preventDefault(); // Prevenir scroll accidental
    });
    
    // Optimizaciones para dispositivos touch
    setupTouchOptimizations();
    
    console.log('🎮 Rueda de premios inicializada');
}

// Event listener para manejar resultados de premios
document.addEventListener('prizeWon', (event) => {
    const { prize, isPhysicalPrize, stockRemaining } = event.detail;
    
    if (isPhysicalPrize && stockRemaining === 0) {
        console.log(`📦 ${prize.name} agotado - Actualizando sectores de la rueda...`);
        setTimeout(updateWheelSectors, 2000);
    }
});

// Funciones públicas para la API
window.wheelOfFortune = {
    getCurrentSector: () => sectors[getIndex()],
    getSectors: () => [...sectors],
    updateSectors: updateWheelSectors,
    isSpinning: () => isSpinning,
    getLastResult: () => currentResult,
    startSpin: startControlledSpin,
    resetButton: resetSpinButton
};

// Funciones para el modal de premios
function createPrizeModal() {
    const modal = document.createElement('div');
    modal.id = 'prizeModal';
    modal.className = 'prize-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-labelledby', 'prizeModalTitle');
    modal.setAttribute('aria-describedby', 'prizeModalDescription');
    modal.setAttribute('aria-hidden', 'true');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
        <div class="modal-backdrop" aria-hidden="true"></div>
        <div class="modal-content" role="document"></div>
    `;
    document.body.appendChild(modal);
    return modal;
}

function acceptPrize() {
    // Limpiar countdown si existe
    if (retryCountdownInterval) {
        clearInterval(retryCountdownInterval);
        retryCountdownInterval = null;
    }
    
    // Aplicar el resultado al sistema (descuento de stock, estadísticas)
    window.prizeSystem.applyPrizeResult(currentResult);
    
    // Registrar en el sistema de leads si está disponible
    if (window.userLeads) {
        window.userLeads.registerPrize(currentResult);
    }
    
    // Actualizar el panel de administración
    if (window.prizeAdmin && window.prizeAdmin.updateAdminUI) {
        window.prizeAdmin.updateAdminUI();
    }
    
    // Cerrar modal
    closePrizeModal();
    
    // Mostrar resultado tradicional brevemente
    showPrizeResult(currentResult);
    
    // Restaurar botón
    spinEl.textContent = 'GIRAR';
    spinEl.style.pointerEvents = 'auto';
    
    // Actualizar sectores si cambió el stock
    setTimeout(() => {
        updateWheelSectors();
    }, 1000);
    
    console.log('✅ Premio aceptado:', currentResult.prize.name);
}

function retryPrize() {
    // Limpiar countdown si existe
    if (retryCountdownInterval) {
        clearInterval(retryCountdownInterval);
        retryCountdownInterval = null;
    }
    
    console.log('🔄 Reintentando - Ejecutando nuevo giro...');
    
    // Cerrar modal actual
    closePrizeModal();
    
    // Restaurar botón de giro
    spinEl.textContent = 'GIRAR';
    spinEl.style.pointerEvents = 'auto';
    
    // Pequeña pausa para que se vea el cierre del modal
    setTimeout(() => {
        // Ejecutar nuevo giro directamente (sin pedir datos nuevamente)
        startControlledSpin();
    }, 300);
}


function closePrizeModal() {
    // Limpiar countdown si existe
    if (retryCountdownInterval) {
        clearInterval(retryCountdownInterval);
        retryCountdownInterval = null;
    }
    
    const modal = document.getElementById('prizeModal');
    if (modal) {
        modal.classList.remove('show');
        modal.setAttribute('aria-hidden', 'true');
        setTimeout(() => {
            modal.style.display = 'none';
            // Restaurar foco al botón principal
            restoreFocusAfterModal();
        }, 300);
    }
    
    console.log('❌ Modal de premio cerrado');
}

// Hacer funciones globales para los botones
window.acceptPrize = acceptPrize;
window.retryPrize = retryPrize;

// Inicializar cuando la página esté lista
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// ========================================
// SOPORTE PARA NAVEGACIÓN POR TECLADO
// ========================================

// Variables para manejo de foco
let focusableElements = [];
let currentFocusIndex = 0;
let modalOpen = false;

// Función para obtener elementos focusables
function getFocusableElements(container = document) {
    const selector = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    return Array.from(container.querySelectorAll(selector)).filter(el => {
        return !el.disabled && !el.hidden && el.offsetWidth > 0 && el.offsetHeight > 0;
    });
}

// Función para manejar navegación por teclado en modales
function handleModalKeyNavigation(event, modal) {
    const focusableElements = getFocusableElements(modal);
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    if (event.key === 'Tab') {
        if (event.shiftKey) {
            // Shift + Tab (hacia atrás)
            if (document.activeElement === firstElement) {
                event.preventDefault();
                lastElement.focus();
            }
        } else {
            // Tab (hacia adelante)
            if (document.activeElement === lastElement) {
                event.preventDefault();
                firstElement.focus();
            }
        }
    }
}

// Event listener global para navegación por teclado
document.addEventListener('keydown', function(event) {
    // Manejar Escape para cerrar modales
    if (event.key === 'Escape') {
        const prizeModal = document.getElementById('prizeModal');
        const userModal = document.getElementById('userDataModal');
        
        if (prizeModal && !prizeModal.classList.contains('hidden') && prizeModal.style.display !== 'none') {
            event.preventDefault();
            // En el modal de premios, Escape acepta el premio (comportamiento seguro)
            acceptPrize();
            return;
        }
        
        if (userModal && window.userLeads && typeof window.userLeads.closeModal === 'function') {
            event.preventDefault();
            window.userLeads.closeModal();
            return;
        }
    }
    
    // Manejar Enter/Space en el botón de girar
    if ((event.key === 'Enter' || event.key === ' ') && document.activeElement?.id === 'spin') {
        event.preventDefault();
        if (!isSpinning) {
            document.activeElement.click();
        }
    }
    
    // Navegación por teclado en modales
    const prizeModal = document.getElementById('prizeModal');
    const userModal = document.getElementById('userDataModal');
    
    if (prizeModal && !prizeModal.classList.contains('hidden') && prizeModal.style.display !== 'none') {
        handleModalKeyNavigation(event, prizeModal);
        
        // Atajos de teclado en modal de premios
        if (event.key === 'Enter' && !event.shiftKey) {
            // Enter acepta el premio
            event.preventDefault();
            acceptPrize();
        } else if (event.key === 'r' || event.key === 'R') {
            // R para reintentar
            event.preventDefault();
            retryPrize();
        }
    }
    
    if (userModal && userModal.style.display !== 'none') {
        handleModalKeyNavigation(event, userModal);
    }
});

// Función para enfocar el primer elemento focusable en un modal
function focusFirstElementInModal(modal) {
    const focusableElements = getFocusableElements(modal);
    if (focusableElements.length > 0) {
        focusableElements[0].focus();
    }
}

// Función para restaurar el foco después de cerrar un modal
function restoreFocusAfterModal() {
    const spinButton = document.getElementById('spin');
    if (spinButton) {
        spinButton.focus();
    }
}

// ========================================
// OPTIMIZACIONES PARA DISPOSITIVOS TOUCH
// ========================================

function setupTouchOptimizations() {
    const canvas = document.getElementById('wheel');
    const wheelContainer = document.getElementById('wheelOfFortune');
    
    if (!canvas || !wheelContainer) return;
    
    // Detectar si es dispositivo touch
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    if (isTouchDevice) {
        console.log('📱 Dispositivo touch detectado - Aplicando optimizaciones');
        
        // Optimizar canvas para touch
        optimizeCanvasForTouch(canvas);
        
        // Mejorar área de toque del botón
        optimizeButtonForTouch();
        
        // Prevenir zoom accidental
        preventAccidentalZoom();
        
        // Optimizar modales para touch
        optimizeModalsForTouch();
        
        // Añadir indicadores visuales para touch
        addTouchIndicators();
    }
}

function optimizeCanvasForTouch(canvas) {
    // Hacer el canvas más responsivo al touch
    canvas.style.touchAction = 'manipulation';
    canvas.style.userSelect = 'none';
    canvas.style.webkitUserSelect = 'none';
    canvas.style.webkitTouchCallout = 'none';
    
    // Mejorar la calidad visual en pantallas de alta densidad
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    
    // Solo ajustar si es necesario para evitar problemas
    if (dpr > 1 && rect.width < 600) {
        const ctx = canvas.getContext('2d');
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);
        canvas.style.width = rect.width + 'px';
        canvas.style.height = rect.height + 'px';
        
        console.log('🎨 Canvas optimizado para alta densidad de píxeles');
    }
}

function optimizeButtonForTouch() {
    const spinButton = document.getElementById('spin');
    if (!spinButton) return;
    
    // Asegurar área mínima de toque (44px según guidelines)
    const currentSize = spinButton.getBoundingClientRect();
    if (currentSize.width < 44 || currentSize.height < 44) {
        spinButton.style.minWidth = '44px';
        spinButton.style.minHeight = '44px';
        spinButton.style.padding = 'max(12px, 0.75rem)';
    }
    
    // Mejorar feedback táctil
    spinButton.style.touchAction = 'manipulation';
    spinButton.style.webkitTapHighlightColor = 'rgba(52, 152, 219, 0.3)';
    
    // Añadir efecto de presión
    spinButton.addEventListener('touchstart', function() {
        this.style.transform = 'scale(0.95)';
        this.style.transition = 'transform 0.1s ease';
    });
    
    spinButton.addEventListener('touchend', function() {
        this.style.transform = 'scale(1)';
    });
    
    spinButton.addEventListener('touchcancel', function() {
        this.style.transform = 'scale(1)';
    });
}

function preventAccidentalZoom() {
    // Prevenir zoom con doble tap en elementos específicos
    const elementsToProtect = ['#wheel', '#spin', '.modal-content'];
    
    elementsToProtect.forEach(selector => {
        const element = document.querySelector(selector);
        if (element) {
            element.style.touchAction = 'manipulation';
        }
    });
    
    // Prevenir zoom con pellizco en el área de juego
    const wheelContainer = document.getElementById('wheelOfFortune');
    if (wheelContainer) {
        wheelContainer.addEventListener('touchstart', function(e) {
            if (e.touches.length > 1) {
                e.preventDefault();
            }
        }, { passive: false });
        
        wheelContainer.addEventListener('touchmove', function(e) {
            if (e.touches.length > 1) {
                e.preventDefault();
            }
        }, { passive: false });
    }
}

function optimizeModalsForTouch() {
    // Optimizar botones de modales para touch
    document.addEventListener('DOMContentLoaded', function() {
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.type === 'childList') {
                    // Buscar nuevos botones en modales
                    const modalButtons = document.querySelectorAll('.modal-content button, .primary-action, .secondary-action');
                    modalButtons.forEach(button => {
                        if (!button.hasAttribute('data-touch-optimized')) {
                            optimizeModalButtonForTouch(button);
                            button.setAttribute('data-touch-optimized', 'true');
                        }
                    });
                }
            });
        });
        
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    });
}

function optimizeModalButtonForTouch(button) {
    // Asegurar área mínima de toque
    button.style.minHeight = '48px';
    button.style.minWidth = '120px';
    button.style.touchAction = 'manipulation';
    
    // Mejorar espaciado en móviles
    if (window.innerWidth <= 768) {
        button.style.padding = '14px 20px';
        button.style.fontSize = '16px'; // Evitar zoom en iOS
    }
    
    // Añadir feedback táctil
    button.addEventListener('touchstart', function() {
        this.style.transform = 'scale(0.97)';
        this.style.transition = 'transform 0.1s ease';
    });
    
    button.addEventListener('touchend', function() {
        this.style.transform = 'scale(1)';
    });
}

function addTouchIndicators() {
    // Añadir indicador visual sutil para elementos interactivos en touch
    const style = document.createElement('style');
    style.textContent = `
        @media (hover: none) and (pointer: coarse) {
            /* Estilos específicos para dispositivos touch */
            #spin::after {
                content: '👆';
                position: absolute;
                top: -30px;
                left: 50%;
                transform: translateX(-50%);
                font-size: 20px;
                opacity: 0.7;
                animation: bounce 2s infinite;
            }
            
            @keyframes bounce {
                0%, 20%, 50%, 80%, 100% { transform: translateX(-50%) translateY(0); }
                40% { transform: translateX(-50%) translateY(-10px); }
                60% { transform: translateX(-50%) translateY(-5px); }
            }
            
            /* Ocultar indicador después del primer toque */
            #spin.touched::after {
                display: none;
            }
        }
    `;
    document.head.appendChild(style);
    
    // Ocultar indicador después del primer toque
    const spinButton = document.getElementById('spin');
    if (spinButton) {
        spinButton.addEventListener('touchstart', function() {
            this.classList.add('touched');
        }, { once: true });
    }
}

// Función para resetear estado del botón si se queda buggeado
function resetSpinButton() {
    isSpinning = false;
    angVel = 0;
    modalShown = false;
    currentResult = null;
    
    if (spinEl) {
        spinEl.textContent = 'GIRAR';
        spinEl.style.pointerEvents = 'auto';
    }
    
    // Cerrar modal si está abierto
    const modal = document.getElementById('prizeModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('show');
    }
    
    console.log('🔧 Estado del botón reseteado');
}
