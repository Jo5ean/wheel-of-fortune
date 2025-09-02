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
    
    ctx.save();
    
    // COLOR DEL SECTOR
    ctx.beginPath();
    ctx.fillStyle = sector.color;
    ctx.moveTo(rad, rad);
    ctx.arc(rad, rad, rad, sectorAngle, sectorAngle + arc);
    ctx.lineTo(rad, rad);
    ctx.fill();
    
    // BORDE DEL SECTOR
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // SOLO ICONO
    ctx.translate(rad, rad);
    ctx.rotate(sectorAngle + arc / 2);
    ctx.textAlign = 'center';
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
        0: { min: 289, max: 360 },  // Lápices: ~289°-360° (+ 0°)
        1: { min: 217, max: 288 },  // Vasos: ~217°-288°
        2: { min: 145, max: 216 },  // Calcomanías: ~145°-216°  
        3: { min: 73, max: 144 },   // Llaveros: ~73°-144°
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
        // Lápices: elegir entre 0° o 289°-360°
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
        <div class="prize-announcement">
            <div class="celebration-header">
                ${isWin ? '🎉 ¡FELICITACIONES! 🎉' : '😊 ¡Sigue Intentando! 😊'}
            </div>
            <div class="prize-icon" style="background: ${prize.color};">
                ${prize.icon}
            </div>
            <h2 class="prize-name">Te ganaste:</h2>
            <h1 class="prize-title">${prize.name}</h1>
            ${prize.description ? `<p class="prize-description">${prize.description}</p>` : ''}
            <p class="spin-counter">Giro #${totalSpins}</p>
        </div>
        <div class="modal-actions">
            <button class="btn-continue" onclick="acceptPrize()">
                ✅ Continuar
            </button>
            <button class="btn-retry" id="retryButton" onclick="retryPrize()">
                🔄 Reintentar (<span id="retryCountdown">5</span>s)
            </button>
        </div>
    `;
    
    // Mostrar modal con animación
    modal.style.display = 'flex';
    requestAnimationFrame(() => {
        modal.classList.add('show');
    });
    
    // Iniciar countdown para reintentar
    startRetryCountdown();
    
    console.log('🎁 Modal mostrado - Premio pendiente:', prize.name);
}

// Función para iniciar el countdown del botón reintentar
function startRetryCountdown() {
    // Limpiar cualquier countdown previo
    if (retryCountdownInterval) {
        clearInterval(retryCountdownInterval);
    }
    
    // Resetear tiempo
    retryTimeLeft = 5;
    
    // Actualizar display inicial
    updateRetryButton();
    
    // Iniciar countdown
    retryCountdownInterval = setInterval(() => {
        retryTimeLeft--;
        updateRetryButton();
        
        // Si llega a 0, auto-aceptar premio
        if (retryTimeLeft <= 0) {
            clearInterval(retryCountdownInterval);
            autoAcceptPrize();
        }
    }, 1000);
    
    console.log('⏰ Countdown de reintentar iniciado: 5 segundos');
}

// Actualizar el botón de reintentar con el tiempo restante
function updateRetryButton() {
    const countdownSpan = document.getElementById('retryCountdown');
    const retryButton = document.getElementById('retryButton');
    
    if (countdownSpan && retryButton) {
        countdownSpan.textContent = retryTimeLeft;
        
        // Cambiar estilo cuando quede poco tiempo
        if (retryTimeLeft <= 2) {
            retryButton.style.backgroundColor = '#e74c3c';
            retryButton.style.animation = 'pulse 0.5s infinite alternate';
        }
        
        // Deshabilitar si llega a 0
        if (retryTimeLeft <= 0) {
            retryButton.style.opacity = '0.5';
            retryButton.style.pointerEvents = 'none';
            countdownSpan.textContent = '0';
        }
    }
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
    modal.innerHTML = `
        <div class="modal-backdrop"></div>
        <div class="modal-content"></div>
    `;
    document.body.appendChild(modal);
    return modal;
}

function acceptPrize() {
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
        setTimeout(() => {
            modal.style.display = 'none';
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
