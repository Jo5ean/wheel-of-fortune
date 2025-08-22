// Sistema de Gestión de Premios con Probabilidades Dinámicas
class PrizeSystem {
    constructor() {
        this.inventory = null;
        this.lastWinner = null;
        this.consecutiveWins = new Map();
        this.storageKey = 'wheelOfFortune_inventory';
        
        this.loadInventory();
    }

    // Cargar inventario desde localStorage o archivo JSON
    async loadInventory() {
        try {
            // Intentar cargar desde localStorage primero
            const savedData = localStorage.getItem(this.storageKey);
            if (savedData) {
                const savedInventory = JSON.parse(savedData);
                
                // Verificar si el inventario tiene la estructura nueva (5 premios)
                const expectedPrizes = ['lapices', 'vasos', 'calcomanias', 'llaveros', 'sigue_participando'];
                const currentPrizes = Object.keys(savedInventory.prizes || {});
                const hasNewStructure = expectedPrizes.every(prize => currentPrizes.includes(prize));
                
                if (hasNewStructure && currentPrizes.length === 5) {
                    this.inventory = savedInventory;
                    console.log('📦 Inventario cargado desde localStorage (estructura actualizada)');
                } else {
                    console.log('🔄 Estructura de inventario obsoleta, cargando desde archivo...');
                    // Limpiar localStorage obsoleto
                    localStorage.removeItem(this.storageKey);
                    // Cargar desde archivo JSON inicial
                    const response = await fetch('./src/inventory.json');
                    this.inventory = await response.json();
                    this.saveInventory();
                    console.log('📦 Inventario actualizado desde archivo inicial');
                }
            } else {
                // Cargar desde archivo JSON inicial
                const response = await fetch('./src/inventory.json');
                this.inventory = await response.json();
                this.saveInventory();
                console.log('📦 Inventario cargado desde archivo inicial');
            }
            
            // Verificar integridad del inventario
            this.validateInventory();
            
        } catch (error) {
            console.error('❌ Error cargando inventario:', error);
            // Crear inventario por defecto
            this.createDefaultInventory();
        }
    }

    // Crear inventario por defecto si falla la carga
    createDefaultInventory() {
        this.inventory = {
            prizes: {
                lapices: {
                    name: "Lápices", stock: 50, initialStock: 50,
                    baseProbability: 0.15, color: "#e74c3c", icon: "✏️"
                },
                vasos: {
                    name: "Vasos", stock: 70, initialStock: 70,
                    baseProbability: 0.20, color: "#3498db", icon: "🥤"
                },
                calcomanias: {
                    name: "Calcomanías", stock: 300, initialStock: 300,
                    baseProbability: 0.45, color: "#f39c12", icon: "🌟"
                },
                llaveros: {
                    name: "Llaveros", stock: 110, initialStock: 110,
                    baseProbability: 0.25, color: "#9b59b6", icon: "🔑"
                },
                sigue_participando: {
                    name: "Sigue Participando", stock: -1, initialStock: -1,
                    baseProbability: 0.05, color: "#95a5a6", icon: "🔄"
                }
            },
            settings: {
                stockInfluenceFactor: 0.3,
                minProbability: 0.02,
                maxProbability: 0.60,
                lastWinInfluence: 0.15
            },
            statistics: {
                totalSpins: 0,
                prizesWon: {
                    lapices: 0, vasos: 0, calcomanias: 0, llaveros: 0, sigue_participando: 0
                }
            }
        };
        this.saveInventory();
    }

    // Validar integridad del inventario
    validateInventory() {
        if (!this.inventory || !this.inventory.prizes) {
            throw new Error('Estructura de inventario inválida');
        }
        
        // Validar que todos los premios tengan las propiedades necesarias
        for (const [key, prize] of Object.entries(this.inventory.prizes)) {
            if (!prize.name || prize.stock === undefined || !prize.color) {
                console.warn(`⚠️ Premio ${key} tiene propiedades faltantes`);
            }
        }
    }

    // Guardar inventario en localStorage
    saveInventory() {
        try {
            this.inventory.statistics.lastUpdate = new Date().toISOString();
            localStorage.setItem(this.storageKey, JSON.stringify(this.inventory));
            console.log('💾 Inventario guardado');
        } catch (error) {
            console.error('❌ Error guardando inventario:', error);
        }
    }

    // Calcular probabilidades dinámicas basadas en stock
    calculateDynamicProbabilities() {
        const prizes = this.inventory.prizes;
        const settings = this.inventory.settings;
        const probabilities = {};
        
        // Calcular factor de stock para cada premio
        for (const [key, prize] of Object.entries(prizes)) {
            let probability = prize.baseProbability;
            
            // Si no hay stock, probabilidad es CERO absoluto
            if (prize.stock === 0) {
                probabilities[key] = 0;
                continue;
            }
            
            // Ajustar por stock disponible (menos stock = menor probabilidad)
            if (prize.stock > 0) {
                const stockRatio = prize.stock / prize.initialStock;
                const stockInfluence = (1 - stockRatio) * settings.stockInfluenceFactor;
                probability = probability * (1 - stockInfluence);
            }
            
            // Ajustar por ganador anterior (reducir probabilidad del último ganado)
            if (this.lastWinner === key && prize.stock > 0) {
                probability *= (1 - settings.lastWinInfluence);
            }
            
            // Aplicar límites mínimos y máximos
            probability = Math.max(settings.minProbability, 
                         Math.min(settings.maxProbability, probability));
            
            probabilities[key] = probability;
        }
        
        // Normalizar probabilidades para que sumen 1 (SOLO entre premios con stock > 0)
        const availableProbabilities = {};
        for (const [key, prob] of Object.entries(probabilities)) {
            if (prob > 0) {
                availableProbabilities[key] = prob;
            } else {
                probabilities[key] = 0; // Mantener en 0 los sin stock
            }
        }
        
        const total = Object.values(availableProbabilities).reduce((a, b) => a + b, 0);
        if (total > 0) {
            for (const key in availableProbabilities) {
                probabilities[key] = availableProbabilities[key] / total;
            }
        }
        
        return probabilities;
    }

    // Seleccionar premio basado en probabilidades
    selectPrize() {
        const probabilities = this.calculateDynamicProbabilities();
        const random = Math.random();
        let accumulated = 0;
        
        console.log('🎯 Probabilidades actuales:', probabilities);
        
        for (const [key, probability] of Object.entries(probabilities)) {
            accumulated += probability;
            if (random <= accumulated) {
                return key;
            }
        }
        
        // Fallback (no debería ocurrir)
        return 'sigue_participando';
    }

    // Procesar resultado del giro
    processSpinResult() {
        const selectedPrize = this.selectPrize();
        const prize = this.inventory.prizes[selectedPrize];
        
        // Actualizar estadísticas
        this.inventory.statistics.totalSpins++;
        this.inventory.statistics.prizesWon[selectedPrize]++;
        
        // Decrementar stock si es un premio físico
        if (prize.stock > 0) {
            prize.stock--;
            console.log(`📦 Stock actualizado: ${prize.name} - Quedan: ${prize.stock}`);
        }
        
        // Actualizar último ganador
        this.lastWinner = selectedPrize;
        
        // Guardar cambios
        this.saveInventory();
        
        const result = {
            key: selectedPrize,
            prize: prize,
            isPhysicalPrize: prize.stock !== -1,
            stockRemaining: prize.stock,
            totalSpins: this.inventory.statistics.totalSpins
        };
        
        console.log('🏆 Resultado del sorteo:', result);
        return result;
    }

    // Aplicar resultado de premio cuando el usuario confirma
    applyPrizeResult(result) {
        const { key: selectedPrize, prize } = result;
        
        // Actualizar estadísticas
        this.inventory.statistics.totalSpins++;
        this.inventory.statistics.prizesWon[selectedPrize]++;
        
        // Decrementar stock si es un premio físico
        if (prize.stock > 0) {
            this.inventory.prizes[selectedPrize].stock--;
            console.log(`📦 Stock confirmado: ${prize.name} - Quedan: ${this.inventory.prizes[selectedPrize].stock}`);
        }
        
        // Actualizar último ganador
        this.lastWinner = selectedPrize;
        
        // Guardar cambios
        this.saveInventory();
        
        console.log('✅ Premio aplicado al sistema:', selectedPrize);
    }

    // Obtener sectores para la rueda
    getWheelSectors() {
        const sectors = [];
        
        for (const [key, prize] of Object.entries(this.inventory.prizes)) {
            // Solo incluir premios con stock disponible (> 0) o ilimitados (-1)
            if (prize.stock !== 0) {
                sectors.push({
                    id: key,
                    color: prize.color,
                    label: prize.name,
                    icon: prize.icon,
                    value: prize,
                    stockInfo: prize.stock > 0 ? `(${prize.stock})` : ''
                });
            }
        }
        
        // Si no hay premios físicos disponibles, asegurar que al menos "Sigue Participando" esté disponible
        if (sectors.length === 0) {
            console.warn('⚠️ No hay premios disponibles, forzando "Sigue Participando"');
            const sigueParticipando = this.inventory.prizes.sigue_participando;
            sectors.push({
                id: 'sigue_participando',
                color: sigueParticipando.color,
                label: sigueParticipando.name,
                icon: sigueParticipando.icon,
                value: sigueParticipando,
                stockInfo: ''
            });
        }
        
        console.log(`🎯 Sectores de rueda disponibles: ${sectors.map(s => s.label).join(', ')}`);
        
        return sectors;
    }

    // Obtener estadísticas del sistema
    getStatistics() {
        const stats = {
            ...this.inventory.statistics,
            availablePrizes: {},
            totalPrizesGiven: 0
        };
        
        // Calcular total de premios dados basado SOLO en las estadísticas reales, no en diferencia de stock
        for (const [key, count] of Object.entries(this.inventory.statistics.prizesWon)) {
            if (key !== 'sigue_participando') {  // No contar "Sigue Participando" como premio
                stats.totalPrizesGiven += count;
            }
        }
        
        // Información de inventario (para mostrar en admin)
        for (const [key, prize] of Object.entries(this.inventory.prizes)) {
            stats.availablePrizes[key] = {
                stock: prize.stock,
                given: this.inventory.statistics.prizesWon[key] || 0,  // Usar estadísticas reales
                percentage: prize.stock > 0 ? 
                    ((prize.stock / prize.initialStock) * 100).toFixed(1) + '%' : '0%'
            };
        }
        
        return stats;
    }

    // Reiniciar inventario
    resetInventory() {
        for (const [key, prize] of Object.entries(this.inventory.prizes)) {
            if (prize.initialStock > 0) {
                prize.stock = prize.initialStock;
            }
        }
        
        this.inventory.statistics.totalSpins = 0;
        this.inventory.statistics.prizesWon = {
            lapices: 0, vasos: 0, calcomanias: 0, llaveros: 0, sigue_participando: 0
        };
        
        this.lastWinner = null;
        this.saveInventory();
        
        console.log('🔄 Inventario reiniciado');
    }

    // Ajustar stock manualmente (para administración)
    adjustStock(prizeKey, newStock) {
        if (this.inventory.prizes[prizeKey]) {
            this.inventory.prizes[prizeKey].stock = newStock;
            this.saveInventory();
            console.log(`📝 Stock de ${prizeKey} ajustado a ${newStock}`);
            return true;
        }
        return false;
    }

    // Exportar datos completos
    exportData() {
        const exportData = {
            inventory: this.inventory,
            exportDate: new Date().toISOString(),
            probabilities: this.calculateDynamicProbabilities()
        };
        
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `wheel-prizes-export-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        console.log('📁 Datos exportados');
    }

    // Forzar recarga del inventario desde archivo JSON
    async forceReloadInventory() {
        try {
            console.log('🔄 Forzando recarga del inventario...');
            localStorage.removeItem(this.storageKey);
            
            const response = await fetch('./src/inventory.json');
            this.inventory = await response.json();
            this.saveInventory();
            
            console.log('✅ Inventario recargado exitosamente:', this.inventory);
            
            // Notificar a la rueda para actualizar sectores
            if (window.wheelOfFortune && window.wheelOfFortune.updateSectors) {
                window.wheelOfFortune.updateSectors();
            }
            
            return true;
        } catch (error) {
            console.error('❌ Error recargando inventario:', error);
            return false;
        }
    }
}

// Crear instancia global del sistema de premios
window.prizeSystem = new PrizeSystem();

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PrizeSystem;
} 