// Rueda de la Fortuna con Sistema de Premios Dinámico
let sectors = []; // Se cargarán dinámicamente desde el sistema de premios
let currentResult = null;
let modalShown = false;

const rand = (m, M) => Math.random() * (M - m) + m
const spinEl = document.querySelector('#spin')
const resultEl = document.querySelector('#result')
const ctx = document.querySelector('#wheel').getContext('2d')
const dia = ctx.canvas.width
const rad = dia / 2
const PI = Math.PI
const TAU = 2 * PI

const friction = 0.991 // 0.995=soft, 0.99=mid, 0.98=hard
let angVel = 0 // Angular velocity
let ang = 0 // Angle in radians
let isSpinning = false
let predeterminedResult = null // Para el resultado controlado por probabilidades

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
    // CONFIGURACIÓN PARA 6 SECTORES (Virasoro): 3 vasos + 3 sigue participando
    // Cada sector ocupa 360°/6 = 60° del círculo
    const validRangesForGetIndex = {
        0: { min: 301, max: 360 },  // Sector 0: ~301°-360° (+ 0°)
        1: { min: 241, max: 300 },  // Sector 1: ~241°-300°
        2: { min: 181, max: 240 },  // Sector 2: ~181°-240°  
        3: { min: 121, max: 180 },  // Sector 3: ~121°-180°
        4: { min: 61, max: 120 },   // Sector 4: ~61°-120°
        5: { min: 1, max: 60 }      // Sector 5: ~1°-60°
    };
    
    const range = validRangesForGetIndex[targetSectorIndex];
    if (!range) {
        console.error('❌ Sector no válido:', targetSectorIndex);
        return 0;
    }
    
    // Elegir ángulo aleatorio en el rango válido para getIndex()
    let chosenAngle;
    if (targetSectorIndex === 0) {
        // Sector 0: elegir entre 0° o 301°-360°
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
    const expectedIndex = Math.floor(6 - (finalAngleNormalized / TAU) * 6) % 6;
    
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
            <button class="btn-retry" onclick="retryPrize()">
                🔄 Reintentar
            </button>
        </div>
    `;
    
    // Mostrar modal con animación
    modal.style.display = 'flex';
    requestAnimationFrame(() => {
        modal.classList.add('show');
    });
    
    console.log('🎁 Modal mostrado - Premio pendiente:', prize.name);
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
        spinEl.style.background = '#3498db';
        spinEl.style.pointerEvents = 'auto';
    }
}

function showPrizeResult(result) {
    const { prize, isPhysicalPrize, stockRemaining, totalSpins } = result;
    
    if (resultEl) {
        let stockText = '';
        if (isPhysicalPrize && stockRemaining !== -1) {
            stockText = stockRemaining > 0 ? 
                `<p style="font-size: 0.9em; opacity: 0.9;">Quedan ${stockRemaining} disponibles</p>` :
                `<p style="font-size: 0.9em; color: #ff6b6b;"><strong>¡ÚLTIMO DISPONIBLE!</strong></p>`;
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
    if (isPhysicalPrize) {
        console.log(`📦 STOCK RESTANTE: ${stockRemaining}`);
        if (stockRemaining === 0) {
            console.log('🚨 ¡ESTE PREMIO SE HA AGOTADO!');
        } else if (stockRemaining <= 2) {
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
        console.log(`⚠️ ¡${prize.name} agotado! Actualizando rueda...`);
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
    const modal = document.getElementById('prizeModal');
    if (modal) {
        modal.classList.remove('show');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }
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
    
    spinEl.textContent = 'GIRAR';
    spinEl.style.pointerEvents = 'auto';
    
    // Cerrar modal si está abierto
    const modal = document.getElementById('prizeModal');
    if (modal) {
        modal.style.display = 'none';
        modal.classList.remove('show');
    }
    
    console.log('🔧 Estado del botón reseteado');
}
