// Ejemplo de cómo usar los datos del resultado de la rueda
// Este archivo demuestra diferentes formas de utilizar el valor que sale de la rueda

// Variables para el ejemplo
let totalScore = 0;
let spinCount = 0;
let spinHistory = [];

// Función para manejar el resultado de cada giro
function handleWheelResult(event) {
    const { label, value, color } = event.detail;
    
    // Actualizar estadísticas
    spinCount++;
    totalScore += value;
    
    // Guardar en historial
    spinHistory.push({
        spin: spinCount,
        label,
        value,
        color,
        timestamp: new Date().toLocaleTimeString()
    });
    
    // Mostrar información en consola
    console.log(`🎯 Giro #${spinCount}:`);
    console.log(`   Resultado: ${label} puntos (${value})`);
    console.log(`   Puntuación total: ${totalScore}`);
    console.log(`   Promedio: ${Math.round(totalScore / spinCount)}`);
    
    // Ejemplo: Implementar lógica de juego
    checkGameRules(value);
    
    // Ejemplo: Actualizar interfaz de usuario
    updateUI();
}

// Función de ejemplo para reglas de juego
function checkGameRules(value) {
    if (value >= 1000) {
        console.log('🎊 ¡JACKPOT! Has ganado el premio máximo!');
        // Aquí podrías mostrar una animación especial
    } else if (value >= 500) {
        console.log('⭐ ¡Excelente! Premio grande!');
    } else if (value >= 250) {
        console.log('👍 ¡Buen premio!');
    } else {
        console.log('🎯 ¡Sigue intentando!');
    }
    
    // Ejemplo: Bonus por múltiples giros altos
    if (spinHistory.length >= 3) {
        const lastThreeSpins = spinHistory.slice(-3);
        const allHighValues = lastThreeSpins.every(spin => spin.value >= 500);
        
        if (allHighValues) {
            console.log('🔥 ¡BONUS! Tres valores altos consecutivos!');
            totalScore += 200; // Bonus de 200 puntos
        }
    }
}

// Función para actualizar la interfaz
function updateUI() {
    // Panel de estadísticas removido
    

}

// Funciones de utilidad para acceder a los datos
function getGameStats() {
    return {
        totalScore,
        spinCount,
        average: spinCount > 0 ? totalScore / spinCount : 0,
        history: [...spinHistory]
    };
}

function resetGame() {
    totalScore = 0;
    spinCount = 0;
    spinHistory = [];
    updateUI();
    console.log('🔄 Juego reiniciado');
}

function getLastResult() {
    // Usar la función exportada de la rueda
    return window.wheelOfFortune?.getLastResult() || null;
}

// Ejemplo de función para exportar datos
function exportGameData() {
    const data = {
        stats: getGameStats(),
        exportDate: new Date().toISOString()
    };
    
    console.log('📁 Datos del juego:', data);
    
    // Opcionalmente, descargar como JSON
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'wheel-game-data.json';
    link.click();
    
    URL.revokeObjectURL(url);
}

// Escuchar eventos de la rueda
document.addEventListener('wheelResult', handleWheelResult);

// Inicializar interfaz
updateUI();

// Exponer funciones globalmente para uso en consola
window.gameUtils = {
    getStats: getGameStats,
    reset: resetGame,
    getLastResult,
    exportData: exportGameData,
    getHistory: () => [...spinHistory]
};

console.log('🎮 Sistema de datos de la rueda cargado!');
console.log('💡 Usa window.gameUtils para acceder a funciones útiles:');
console.log('   - gameUtils.getStats() - Ver estadísticas');
console.log('   - gameUtils.reset() - Reiniciar juego');
console.log('   - gameUtils.exportData() - Exportar datos');
console.log('   - gameUtils.getHistory() - Ver historial completo');

// Sistema de Administración y Estadísticas para la Rueda de Premios

// Variables para estadísticas del administrador
let adminStats = {
    totalSpins: 0,
    prizesWon: {},
    sessionStart: new Date().toISOString()
};

// Función para manejar eventos de premios ganados
function handlePrizeWon(event) {
    const { prize, isPhysicalPrize, stockRemaining, totalSpins, key } = event.detail;
    
    // Actualizar estadísticas de la sesión
    adminStats.totalSpins = totalSpins;
    if (!adminStats.prizesWon[key]) {
        adminStats.prizesWon[key] = 0;
    }
    adminStats.prizesWon[key]++;
    
    // Log detallado en consola para administración
    console.log('');
    console.log('📊====== LOG DE ADMINISTRACIÓN ======📊');
    console.log(`🎁 Premio otorgado: ${prize.name} ${prize.icon}`);
    console.log(`🔢 Giros totales realizados: ${totalSpins}`);
    if (isPhysicalPrize) {
        console.log(`📦 Stock restante de ${prize.name}: ${stockRemaining}`);
        if (stockRemaining === 0) {
            console.log(`🚨 ¡ALERTA CRÍTICA! ${prize.name} se ha AGOTADO completamente`);
        } else if (stockRemaining <= 2) {
            console.log(`⚠️ ADVERTENCIA: Quedan muy pocos ${prize.name} (solo ${stockRemaining})`);
        }
    }
    console.log('📊===================================📊');
    console.log('');
    
    // Actualizar interfaz de administración
    updateAdminUI();
    
    // Verificar si necesitamos alertas especiales
    checkInventoryAlerts();
}

// Función para crear/actualizar panel de administración
function updateAdminUI() {
    let adminPanel = document.getElementById('adminPanel');
    if (!adminPanel) {
        adminPanel = document.createElement('div');
        adminPanel.id = 'adminPanel';
        adminPanel.style.cssText = `
            position: fixed;
            top: 20px;
            left: 20px;
            background: rgba(255, 255, 255, 0.95);
            padding: 20px;
            border-radius: 12px;
            box-shadow: 0 8px 25px rgba(0,0,0,0.15);
            font-family: Arial, sans-serif;
            min-width: 280px;
            max-width: 350px;
            z-index: 1000;
            border: 2px solid #e74c3c;
        `;
        document.body.appendChild(adminPanel);
    }
    
    if (!window.prizeSystem || !window.prizeSystem.inventory) {
        adminPanel.innerHTML = '<p>⏳ Cargando sistema de premios...</p>';
        return;
    }
    
    const stats = window.prizeSystem.getStatistics();
    const probabilities = window.prizeSystem.calculateDynamicProbabilities();
    
    let stockInfo = '';
    for (const [key, prize] of Object.entries(window.prizeSystem.inventory.prizes)) {
        const prob = (probabilities[key] * 100).toFixed(1);
        const stockStatus = prize.stock === -1 ? '∞' : 
                           prize.stock === 0 ? '❌ AGOTADO' : 
                           prize.stock <= 2 ? `⚠️ ${prize.stock}` : 
                           `✅ ${prize.stock}`;
        
        stockInfo += `
            <div style="display: flex; justify-content: space-between; margin: 8px 0; padding: 8px; background: ${prize.color}20; border-radius: 6px;">
                <span>${prize.icon} ${prize.name}</span>
                <span style="font-weight: bold;">${stockStatus}</span>
                <span style="font-size: 0.9em; color: #666;">(${prob}%)</span>
            </div>
        `;
    }
    
    adminPanel.innerHTML = `
        <h4 style="margin-top: 0; color: #e74c3c; text-align: center;">🎯 Panel de Administración</h4>
        
        <div style="margin: 15px 0;">
            <h5 style="color: #333; margin-bottom: 8px;">📊 Estadísticas de la Sesión</h5>
            <p><strong>Giros totales:</strong> ${stats.totalSpins}</p>
            <p><strong>Premios físicos otorgados:</strong> ${stats.totalPrizesGiven}</p>
        </div>
        
        <div style="margin: 15px 0;">
            <h5 style="color: #333; margin-bottom: 8px;">📦 Inventario Actual</h5>
            ${stockInfo}
        </div>
        
        <div style="margin: 15px 0;">
            <h5 style="color: #333; margin-bottom: 8px;">🎮 Controles</h5>
            <button onclick="prizeAdmin.exportData()" style="margin: 5px; padding: 8px 12px; background: #3498db; color: white; border: none; border-radius: 5px; cursor: pointer;">
                📁 Exportar Datos
            </button>
            <button onclick="prizeAdmin.resetInventory()" style="margin: 5px; padding: 8px 12px; background: #e74c3c; color: white; border: none; border-radius: 5px; cursor: pointer;">
                🔄 Resetear Stock
            </button>
            <button onclick="prizeAdmin.togglePanel()" style="margin: 5px; padding: 8px 12px; background: #95a5a6; color: white; border: none; border-radius: 5px; cursor: pointer;">
                👁️ Ocultar Panel
            </button>
        </div>
        
        <div style="font-size: 0.8em; color: #666; text-align: center; margin-top: 10px;">
            Sesión iniciada: ${new Date(adminStats.sessionStart).toLocaleTimeString()}
        </div>
    `;
}

// Función para verificar alertas de inventario
function checkInventoryAlerts() {
    if (!window.prizeSystem || !window.prizeSystem.inventory) return;
    
    const lowStockItems = [];
    const outOfStockItems = [];
    
    for (const [key, prize] of Object.entries(window.prizeSystem.inventory.prizes)) {
        if (prize.stock === 0 && prize.initialStock > 0) {
            outOfStockItems.push(prize.name);
        } else if (prize.stock > 0 && prize.stock <= 2) {
            lowStockItems.push(`${prize.name} (${prize.stock})`);
        }
    }
    
    // Mostrar alertas si es necesario
    if (outOfStockItems.length > 0) {
        console.warn('🚨 PREMIOS AGOTADOS:', outOfStockItems.join(', '));
        showAlert(`¡ATENCIÓN! Premios agotados: ${outOfStockItems.join(', ')}`, 'error');
    }
    
    if (lowStockItems.length > 0) {
        console.warn('⚠️ STOCK BAJO:', lowStockItems.join(', '));
        showAlert(`Stock bajo: ${lowStockItems.join(', ')}`, 'warning');
    }
}

// Función para mostrar alertas visuales
function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: ${type === 'error' ? '#e74c3c' : type === 'warning' ? '#f39c12' : '#3498db'};
        color: white;
        padding: 20px;
        border-radius: 10px;
        font-weight: bold;
        font-size: 1.1em;
        z-index: 10000;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
        max-width: 400px;
        text-align: center;
    `;
    alertDiv.textContent = message;
    
    document.body.appendChild(alertDiv);
    
    setTimeout(() => {
        alertDiv.remove();
    }, 4000);
}

// Objeto con funciones de administración
const prizeAdmin = {
    // Exportar todos los datos
    exportData: () => {
        if (window.prizeSystem) {
            window.prizeSystem.exportData();
        }
    },
    
    // Resetear inventario (con confirmación)
    resetInventory: () => {
        if (confirm('⚠️ ¿Estás seguro de que quieres resetear todo el inventario? Esta acción no se puede deshacer.')) {
            if (window.prizeSystem) {
                window.prizeSystem.resetInventory();
                updateAdminUI();
                showAlert('✅ Inventario reseteado correctamente', 'info');
            }
        }
    },
    
    // Ajustar stock de un premio específico
    adjustStock: (prizeKey, newStock) => {
        if (window.prizeSystem) {
            const success = window.prizeSystem.adjustStock(prizeKey, newStock);
            if (success) {
                updateAdminUI();
                window.wheelOfFortune.updateSectors();
                showAlert(`✅ Stock de ${prizeKey} ajustado a ${newStock}`, 'info');
            }
        }
    },
    
    // Obtener estadísticas completas
    getFullStats: () => {
        if (window.prizeSystem) {
            return {
                systemStats: window.prizeSystem.getStatistics(),
                sessionStats: adminStats,
                probabilities: window.prizeSystem.calculateDynamicProbabilities()
            };
        }
        return null;
    },
    
    // Mostrar/ocultar panel
    togglePanel: () => {
        const panel = document.getElementById('adminPanel');
        if (panel) {
            panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
        }
    },
    
    // Simular múltiples giros (para testing)
    simulateSpins: (count = 10) => {
        if (!window.prizeSystem) return;
        
        console.log(`🎲 Simulando ${count} giros...`);
        const results = [];
        
        for (let i = 0; i < count; i++) {
            const result = window.prizeSystem.processSpinResult();
            results.push(result);
        }
        
        console.log('📊 Resultados de la simulación:', results);
        updateAdminUI();
        window.wheelOfFortune.updateSectors();
        
        return results;
    }
};

// Funciones de análisis de datos
const dataAnalysis = {
    // Analizar distribución de premios
    analyzePrizeDistribution: () => {
        const stats = window.prizeSystem.getStatistics();
        const total = stats.totalSpins;
        
        console.log('📈 Análisis de Distribución de Premios:');
        for (const [key, count] of Object.entries(stats.prizesWon)) {
            const percentage = total > 0 ? ((count / total) * 100).toFixed(2) : 0;
            console.log(`  ${key}: ${count} veces (${percentage}%)`);
        }
    },
    
    // Calcular eficiencia del sistema
    calculateEfficiency: () => {
        const stats = window.prizeSystem.getStatistics();
        const totalPrizes = Object.values(window.prizeSystem.inventory.prizes)
            .reduce((sum, prize) => sum + (prize.initialStock > 0 ? prize.initialStock : 0), 0);
        
        const efficiency = (stats.totalPrizesGiven / totalPrizes * 100).toFixed(2);
        console.log(`⚡ Eficiencia del sistema: ${efficiency}% de premios otorgados`);
        
        return efficiency;
    }
};

// Event listeners
document.addEventListener('prizeWon', handlePrizeWon);

// Inicializar interfaz cuando el sistema esté listo
function initAdminSystem() {
    if (window.prizeSystem && window.prizeSystem.inventory) {
        updateAdminUI();
        console.log('🎮 Sistema de administración cargado');
        console.log('💡 Comandos disponibles:');
        console.log('  - prizeAdmin.getFullStats() - Ver estadísticas completas');
        console.log('  - prizeAdmin.adjustStock("mochilas", 5) - Ajustar stock');
        console.log('  - prizeAdmin.simulateSpins(10) - Simular giros');
        console.log('  - dataAnalysis.analyzePrizeDistribution() - Analizar distribución');
        console.log('  - dataAnalysis.calculateEfficiency() - Ver eficiencia');
    } else {
        setTimeout(initAdminSystem, 500);
    }
}

// Exponer funciones globalmente
window.prizeAdmin = prizeAdmin;
window.dataAnalysis = dataAnalysis;

// Inicializar
initAdminSystem(); 