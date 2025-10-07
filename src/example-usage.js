// Ejemplo de cómo usar los datos del resultado de la rueda
// Este archivo demuestra diferentes formas de utilizar el valor que sale de la rulea

// 🔐 SISTEMA DE VALIDACIÓN DE DUPLICADOS IMPLEMENTADO
// - Previene participación múltiple por WhatsApp y/o email
// - Normalización automática de números telefónicos argentinos
// - Validación en tiempo real antes del giro de la rueda
// - Mensajes informativos para usuarios que ya participaron

// Variables para el ejemplo
let totalScore = 0;
let spinCount = 0;
let spinHistory = [];

// 📊 Función para verificar estado de validación de duplicados
function checkDuplicationSystemStatus() {
    if (window.userLeads) {
        const stats = window.userLeads.getDuplicationValidationStats();
        console.log('🔐 Estado del sistema de validación:');
        console.log('   - Participantes únicos (teléfono):', stats.validation.uniquePhones);
        console.log('   - Participantes únicos (email):', stats.validation.uniqueEmails);
        console.log('   - Duplicados de teléfono detectados:', stats.validation.phoneDuplicatesDetected);
        console.log('   - Duplicados de email detectados:', stats.validation.emailDuplicatesDetected);
        console.log('   - Efectividad del sistema:', stats.validation.validationEffectiveness);
        console.log('   - Estado de normalización:', stats.integrity.phoneNormalization, stats.integrity.emailNormalization);
        return stats;
    } else {
        console.warn('⚠️  Sistema de leads no disponible');
        return null;
    }
}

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
    
    // 🔐 Verificar estado del sistema anti-duplicados
    setTimeout(() => checkDuplicationSystemStatus(), 1000);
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
    if (isPhysicalPrize && stockRemaining > 0) {
        console.log(`📦 Stock restante de ${prize.name}: ${stockRemaining}`);
        if (stockRemaining <= 2) {
            console.log(`⚠️ ADVERTENCIA: Quedan pocos ${prize.name} (solo ${stockRemaining})`);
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
    let backdrop = document.getElementById('adminBackdrop');
    
    if (!adminPanel) {
        // Crear backdrop blur
        backdrop = document.createElement('div');
        backdrop.id = 'adminBackdrop';
        backdrop.className = 'admin-backdrop hidden';
        document.body.appendChild(backdrop);
        
        // Crear panel
        adminPanel = document.createElement('div');
        adminPanel.id = 'adminPanel';
        document.body.appendChild(adminPanel);
    }
    
    if (!window.prizeSystem || !window.prizeSystem.inventory) {
        adminPanel.innerHTML = `
            <div class="admin-panel-header">
                <h4>⏳ Cargando sistema...</h4>
            </div>
        `;
        return;
    }
    
    const stats = window.prizeSystem.getStatistics();
    const probabilities = window.prizeSystem.calculateDynamicProbabilities();
    
    let stockInfo = '';
    for (const [key, prize] of Object.entries(window.prizeSystem.inventory.prizes)) {
        // Manejar casos donde la probabilidad es undefined (stock = 0)
        const probability = probabilities[key] || 0;
        const prob = (probability * 100).toFixed(1);
        const isSigueParticipando = key === 'sigue_participando';
        const isDisabled = isSigueParticipando;
        
        let statusClass = 'available';
        let statusText = '✅ Disponible';
        
        if (prize.stock === -1) {
            statusClass = 'infinite';
            statusText = '∞ Infinito';
        } else if (prize.stock === 0) {
            statusClass = 'out';
            statusText = '❌ Agotado';
        } else if (prize.stock <= 2) {
            statusClass = 'low';
            statusText = `⚠️ ${prize.stock}`;
        } else {
            statusText = `✅ ${prize.stock}`;
        }
        
        stockInfo += `
            <div class="inventory-item" style="${isDisabled ? 'opacity: 0.7;' : ''}">
                <div class="inventory-header">
                    <span class="inventory-name">${prize.icon} ${prize.name}</span>
                    <span class="inventory-probability">${prob}%</span>
                </div>
                
                <div class="inventory-controls">
                    <div class="stock-controls">
                        <button class="stock-control-btn decrease" onclick="prizeAdmin.updateStock('${key}', -1)" ${prize.stock <= 0 || isSigueParticipando ? 'disabled' : ''}>
                            −
                        </button>
                        <input type="text" 
                               class="stock-input" 
                               value="${isSigueParticipando ? '∞' : prize.stock}" 
                               ${isSigueParticipando ? 'readonly' : ''}
                               onchange="prizeAdmin.setStock('${key}', this.value)"
                               onkeypress="return event.charCode >= 48 && event.charCode <= 57">
                        <button class="stock-control-btn increase" onclick="prizeAdmin.updateStock('${key}', 1)" ${isSigueParticipando ? 'disabled' : ''}>
                            +
                        </button>
                    </div>
                    
                   
                </div>
                
                ${isSigueParticipando ? '<div style="font-size: 0.75rem; color: #6c757d; text-align: center; margin-top: 8px;">⚠️ Este premio siempre tiene stock infinito</div>' : ''}
            </div>
        `;
    }
    
    adminPanel.innerHTML = `
        <div class="admin-panel-header">
            <h4>⚙️ Panel de Administración</h4>
            <button onclick="prizeAdmin.togglePanel()" class="admin-close-btn">×</button>
        </div>
        
        <div class="admin-panel-content">
            <div class="admin-section">
                <h5>📊 Estadísticas</h5>
                <div class="admin-stats-grid">
                    <div class="admin-stat-card">
                        <span class="admin-stat-number">${stats.totalSpins}</span>
                        <span class="admin-stat-label">Giros</span>
                    </div>
                    <div class="admin-stat-card">
                        <span class="admin-stat-number">${stats.totalPrizesGiven}</span>
                        <span class="admin-stat-label">Premios</span>
                    </div>
                    <div class="admin-stat-card">
                        <span class="admin-stat-number">${window.userLeads ? window.userLeads.leads.length : 0}</span>
                        <span class="admin-stat-label">Leads</span>
                    </div>

                </div>
            </div>

            ${prizeAdmin.getLeadsSection()}
            
            <div class="admin-section">
                <h5>📦 Inventario</h5>
                <div class="inventory-grid">
                    ${stockInfo}
                </div>
            </div>
            
            <div class="admin-section">
                <h5>🛠️ Controles</h5>
                <div class="controls-grid">
                    <button onclick="prizeAdmin.resetInventory()" class="admin-button danger">
                        🔄 Reset
                    </button>
                </div>
            </div>
            
            <div class="admin-footer">
                Sesión: ${new Date(adminStats.sessionStart).toLocaleTimeString()}
            </div>
        </div>
    `;
}

// Función para verificar alertas de inventario
function checkInventoryAlerts() {
    if (!window.prizeSystem || !window.prizeSystem.inventory) return;
    
    const lowStockItems = [];
    
    for (const [key, prize] of Object.entries(window.prizeSystem.inventory.prizes)) {
        // Solo alertar por stock bajo (no por stock agotado)
        if (prize.stock > 0 && prize.stock <= 2 && prize.initialStock > 0) {
            lowStockItems.push(`${prize.name} (${prize.stock})`);
        }
    }
    
    // Solo mostrar alertas de stock bajo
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
    
    // Incrementar stock en 1
    increaseStock: (prizeKey) => {
        if (!window.prizeSystem) return;
        
        // "Sigue Participando" no se puede modificar
        if (prizeKey === 'sigue_participando') {
            showAlert('ℹ️ "Sigue Participando" siempre tiene stock infinito', 'info');
            return;
        }
        
        const prize = window.prizeSystem.inventory.prizes[prizeKey];
        if (!prize) return;
        
        let newStock;
        if (prize.stock === -1) {
            // Si es infinito, no hacer nada
            showAlert('ℹ️ Este premio tiene stock infinito', 'info');
            return;
        } else {
            newStock = Math.min(prize.stock + 1, 999); // Máximo 999
        }
        
        const success = window.prizeSystem.adjustStock(prizeKey, newStock);
        if (success) {
            updateAdminUI();
            window.wheelOfFortune.updateSectors();
            showAlert(`➕ ${prize.name}: Stock aumentado a ${newStock}`, 'info');
        }
    },
    
    // Decrementar stock en 1
    decreaseStock: (prizeKey) => {
        if (!window.prizeSystem) return;
        
        // "Sigue Participando" no se puede modificar
        if (prizeKey === 'sigue_participando') {
            showAlert('ℹ️ "Sigue Participando" siempre tiene stock infinito', 'info');
            return;
        }
        
        const prize = window.prizeSystem.inventory.prizes[prizeKey];
        if (!prize) return;
        
        if (prize.stock === -1) {
            // Si es infinito, no hacer nada
            showAlert('ℹ️ Este premio tiene stock infinito', 'info');
            return;
        }
        
        if (prize.stock <= 0) {
            showAlert('⚠️ No se puede reducir más el stock', 'warning');
            return;
        }
        
        const newStock = Math.max(prize.stock - 1, 0);
        
        const success = window.prizeSystem.adjustStock(prizeKey, newStock);
        if (success) {
            updateAdminUI();
            window.wheelOfFortune.updateSectors();
            showAlert(`➖ ${prize.name}: Stock reducido a ${newStock}`, 'info');
        }
    },
    
    // Establecer stock a un valor específico
    setStock: (prizeKey, value) => {
        if (!window.prizeSystem) return;
        
        // "Sigue Participando" no se puede modificar
        if (prizeKey === 'sigue_participando') {
            showAlert('ℹ️ "Sigue Participando" siempre tiene stock infinito', 'info');
            updateAdminUI(); // Restaurar valor visual
            return;
        }
        
        const prize = window.prizeSystem.inventory.prizes[prizeKey];
        if (!prize) return;
        
        // Validar entrada
        const numValue = parseInt(value);
        if (isNaN(numValue) || numValue < 0 || numValue > 999) {
            showAlert('⚠️ Valor debe ser un número entre 0 y 999', 'warning');
            updateAdminUI(); // Restaurar valor visual
            return;
        }
        
        const success = window.prizeSystem.adjustStock(prizeKey, numValue);
        if (success) {
            updateAdminUI();
            window.wheelOfFortune.updateSectors();
            console.log(`📝 Stock de ${prizeKey} establecido a ${numValue}`);
        }
    },
    
    // Actualizar el panel de administración
    updateAdminUI: updateAdminUI,
    
    // Mostrar/ocultar panel
    togglePanel: () => {
        const panel = document.getElementById('adminPanel');
        
        if (panel) {
            const isHidden = panel.classList.contains('hidden');
            
            if (isHidden) {
                // Mostrar panel
                panel.classList.remove('hidden');
                prizeAdmin.updateBackdrop();
                prizeAdmin.removeShowButton();
            } else {
                // Ocultar panel
                panel.classList.add('hidden');
                prizeAdmin.updateBackdrop();
                prizeAdmin.createShowButton();
            }
        }
    },
    
    // Crear botón flotante para mostrar panel
    createShowButton: () => {
        // Remover botón existente si existe
        prizeAdmin.removeShowButton();
        
        const showButton = document.createElement('button');
        showButton.id = 'showAdminPanel';
        showButton.className = 'admin-toggle';
        showButton.innerHTML = '⚙️ Admin';
        
        showButton.addEventListener('click', () => {
            prizeAdmin.togglePanel();
        });
        
        document.body.appendChild(showButton);
    },
    
    // Remover botón flotante
    removeShowButton: () => {
        const existingButton = document.getElementById('showAdminPanel');
        if (existingButton) {
            existingButton.remove();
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

    getLeadsSection: () => {
        if (!window.userLeads) {
            return `
                <div class="admin-section">
                    <h5>📋 Leads</h5>
                    <div style="padding: 8px; background: #f8f9fa; border-radius: 4px; color: #6c757d; text-align: center; font-size: 0.8rem;">
                        Sistema no disponible
                    </div>
                </div>
            `;
        }

        const leadsStats = window.userLeads.getLeadsStatistics();
        
        return `
            <div class="admin-section">
                <h5>📋 Gestión de Leads</h5>
                
                ${leadsStats.topPrizes && leadsStats.topPrizes.length > 0 ? `
                    <div class="top-prizes">
                        <strong>Top:</strong> ${leadsStats.topPrizes.slice(0, 2).map(item => 
                            `${item.prize}: ${item.count}`
                        ).join(' • ')}
                    </div>
                ` : ''}
                
                <div class="leads-actions">
                    <button onclick="prizeAdmin.exportLeadsExcel()" class="admin-button info">
                        📊 Excel
                    </button>
                    <button onclick="prizeAdmin.refreshLeads()" class="admin-button success">
                        🔄 Actualizar
                    </button>
                    <button onclick="prizeAdmin.clearLeads()" class="admin-button danger">
                        🗑️ Borrar
                    </button>
                </div>
            </div>
        `;
    },

    // Exportar leads como Excel
    exportLeadsExcel: () => {
        if (window.userLeads) {
            window.userLeads.exportLeadsExcel();
        }
    },

    // Refrescar leads desde servidor
    refreshLeads: async () => {
        if (window.userLeads) {
            console.log('🔄 Actualizando leads desde servidor...');
            await window.userLeads.loadLeads();
            updateAdminUI();
            console.log('✅ Leads actualizados');
        }
    },

    // Limpiar leads
    clearLeads: () => {
        if (window.userLeads) {
            window.userLeads.clearAllLeads();
            // Actualizar UI después de limpiar
            setTimeout(() => {
                updateAdminUI();
            }, 500);
        }
    },

    // Manejar backdrop blur
    updateBackdrop: () => {
        const adminPanel = document.getElementById('adminPanel');
        if (!adminPanel) return;

        // Crear o actualizar backdrop
        let backdrop = document.querySelector('.admin-backdrop');
        if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.className = 'admin-backdrop';
            document.body.appendChild(backdrop);
        }
        
        // Limpiar event listeners existentes
        backdrop.removeEventListener('click', prizeAdmin.handleBackdropClick);
        
        // Mostrar/ocultar backdrop según estado del panel
        if (adminPanel.classList.contains('hidden')) {
            backdrop.classList.add('hidden');
            // Restaurar interacción con la rueda
            prizeAdmin.enableWheelInteraction();
        } else {
            backdrop.classList.remove('hidden');
            // Agregar event listener para cerrar al hacer click fuera
            backdrop.addEventListener('click', prizeAdmin.handleBackdropClick);
            // Prevenir que clicks en el panel cierren el backdrop
            adminPanel.addEventListener('click', (e) => {
                e.stopPropagation();
            });
            // Bloquear interacción con la rueda
            prizeAdmin.disableWheelInteraction();
        }
    },

    // Manejar click en backdrop
    handleBackdropClick: (e) => {
        // Cerrar panel si el click es en el backdrop
        console.log('🎯 Click detectado en backdrop - cerrando panel');
        prizeAdmin.togglePanel();
    },

    // Bloquear interacción con la rueda
    disableWheelInteraction: () => {
        const wheelContainer = document.getElementById('wheelOfFortune');
        const spinButton = document.getElementById('spin');
        
        if (wheelContainer) {
            wheelContainer.style.pointerEvents = 'none';
            wheelContainer.style.userSelect = 'none';
        }
        
        if (spinButton) {
            spinButton.style.pointerEvents = 'none';
            spinButton.style.opacity = '0.5';
        }
    },

    // Restaurar interacción con la rueda
    enableWheelInteraction: () => {
        const wheelContainer = document.getElementById('wheelOfFortune');
        const spinButton = document.getElementById('spin');
        
        if (wheelContainer) {
            wheelContainer.style.pointerEvents = 'auto';
            wheelContainer.style.userSelect = 'auto';
        }
        
        if (spinButton) {
            spinButton.style.pointerEvents = 'auto';
            spinButton.style.opacity = '1';
        }
    },

    // Actualizar stock de un premio específico
    updateStock: (prizeKey, increment) => {
        if (!window.prizeSystem) return;
        
        // "Sigue Participando" no se puede modificar
        if (prizeKey === 'sigue_participando') {
            showAlert('ℹ️ "Sigue Participando" siempre tiene stock infinito', 'info');
            return;
        }
        
        const prize = window.prizeSystem.inventory.prizes[prizeKey];
        if (!prize) return;
        
        let newStock;
        if (prize.stock === -1) {
            // Si es infinito, no hacer nada
            showAlert('ℹ️ Este premio tiene stock infinito', 'info');
            return;
        } else {
            newStock = Math.max(0, Math.min(prize.stock + increment, 999));
        }
        
        const success = window.prizeSystem.adjustStock(prizeKey, newStock);
        if (success) {
            updateAdminUI();
            window.wheelOfFortune.updateSectors();
            console.log(`📦 Stock de ${prizeKey} ${increment > 0 ? 'aumentado' : 'reducido'} a ${newStock}`);
        }
    },

    // Limpiar cache del localStorage
    clearCache: () => {
        if (confirm('⚠️ ¿Estás seguro de que quieres limpiar el cache? Esto recargará el inventario desde el archivo original.')) {
            // Limpiar todos los datos relacionados con el inventario
            localStorage.removeItem('prizeInventory');
            localStorage.removeItem('prizeInventory_timestamp');
            
            showAlert('🧹 Cache limpiado. Recargando inventario...', 'info');
            
            // Forzar recarga del inventario desde el archivo
            if (window.prizeSystem && window.prizeSystem.forceReloadInventory) {
                window.prizeSystem.forceReloadInventory().then(() => {
                    updateAdminUI();
                    if (window.wheelOfFortune && window.wheelOfFortune.updateSectors) {
                        window.wheelOfFortune.updateSectors();
                    }
                    showAlert('✅ Inventario actualizado correctamente', 'success');
                });
            } else {
                // Fallback: recargar la página
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            }
        }
    },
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

// Función para asegurar que "Sigue Participando" siempre sea infinito
function ensureSigueParticipandoInfinite() {
    if (window.prizeSystem && window.prizeSystem.inventory && window.prizeSystem.inventory.prizes.sigue_participando) {
        const sigueParticipando = window.prizeSystem.inventory.prizes.sigue_participando;
        if (sigueParticipando.stock !== -1) {
            console.log('🔧 Corrigiendo stock de "Sigue Participando" a infinito');
            window.prizeSystem.adjustStock('sigue_participando', -1);
        }
    }
}

// Event listeners
document.addEventListener('prizeWon', handlePrizeWon);

// Inicializar interfaz cuando el sistema esté listo
function initAdminSystem() {
    if (window.prizeSystem && window.prizeSystem.inventory) {
        // Asegurar que "Sigue Participando" siempre sea infinito
        ensureSigueParticipandoInfinite();
        
        updateAdminUI();
        
        // Inicializar panel oculto con botón flotante
        const panel = document.getElementById('adminPanel');
        if (panel) {
            panel.classList.add('hidden');
            prizeAdmin.createShowButton();
        }
        
        // Asegurar que la rueda esté habilitada inicialmente
        prizeAdmin.enableWheelInteraction();
        
        console.log('🎮 Sistema de administración cargado');
        console.log('💡 Comandos disponibles:');
        console.log('  - prizeAdmin.getFullStats() - Ver estadísticas completas');
        console.log('  - prizeAdmin.adjustStock("lapices", 5) - Ajustar stock');
        console.log('  - prizeAdmin.simulateSpins(10) - Simular giros');
        console.log('  - dataAnalysis.analyzePrizeDistribution() - Analizar distribución');
        console.log('  - dataAnalysis.calculateEfficiency() - Ver eficiencia');
        
        // Verificar periódicamente que "Sigue Participando" siga siendo infinito
        setInterval(ensureSigueParticipandoInfinite, 30000); // Cada 30 segundos
    } else {
        setTimeout(initAdminSystem, 500);
    }
}

// Exponer funciones globalmente
window.prizeAdmin = prizeAdmin;
window.dataAnalysis = dataAnalysis;

// Inicializar
initAdminSystem(); 