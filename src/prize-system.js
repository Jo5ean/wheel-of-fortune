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
                const expectedPrizes = ['lapices', 'globos', 'stickers', 'vasos', 'sigue_participando'];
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
                    name: "Lápiz UCASAL", stock: 100, initialStock: 100,
                    baseProbability: 0.35, color: "#e74c3c", icon: "✏️",
                    description: "Lápices UCASAL exclusivos"
                },
                globos: {
                    name: "Globo UCASAL", stock: 26, initialStock: 26,
                    baseProbability: 0.15, color: "#9b59b6", icon: "🎈",
                    description: "Globos UCASAL personalizados"
                },
                stickers: {
                    name: "Sticker UCASAL", stock: 970, initialStock: 970,
                    baseProbability: 0.40, color: "#f39c12", icon: "🌟",
                    description: "Stickers UCASAL exclusivos"
                },
                vasos: {
                    name: "Vaso UCASAL", stock: 10, initialStock: 10,
                    baseProbability: 0.05, color: "#3498db", icon: "🥤",
                    description: "Vasos UCASAL térmicos"
                },
                sigue_participando: {
                    name: "Sigue Participando", stock: -1, initialStock: -1,
                    baseProbability: 0.05, color: "#95a5a6", icon: "🔄",
                    description: "¡Inténtalo de nuevo!"
                }
            },
            settings: {
                stockInfluenceFactor: 0.3,
                minProbability: 0.02,
                maxProbability: 0.60,
                lastWinInfluence: 0.15,
                saveToLocalStorage: true
            },
            statistics: {
                totalSpins: 0,
                prizesWon: {
                    lapices: 0, globos: 0, stickers: 0, vasos: 0, sigue_participando: 0
                },
                lastUpdate: null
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

    // Calcular probabilidades dinámicas basadas en stock disponible
    calculateDynamicProbabilities() {
        const prizes = this.inventory.prizes;
        const probabilities = {};
        
        // Separar premios físicos de "Sigue Participando"
        const physicalPrizes = {};
        const availablePrizes = {};
        
        for (const [key, prize] of Object.entries(prizes)) {
            if (key === 'sigue_participando') {
                continue; // Lo manejamos por separado
            } else {
                physicalPrizes[key] = prize;
                if (prize.stock > 0) {
                    availablePrizes[key] = prize;
                }
            }
        }
        
        // Calcular stock total disponible y total inicial
        const totalStock = Object.values(availablePrizes)
            .reduce((sum, prize) => sum + prize.stock, 0);
        const totalInitialStock = Object.values(physicalPrizes)
            .reduce((sum, prize) => sum + (prize.initialStock || 0), 0);
            
        console.log('📊 Stock total disponible:', totalStock);
        console.log('📊 Stock inicial total:', totalInitialStock);
        
        // Si no hay stock, solo "Sigue Participando"
        if (totalStock === 0) {
            probabilities['sigue_participando'] = 1.0;
            console.log('⚠️ Sin stock disponible - Solo "Sigue Participando"');
            return probabilities;
        }
        
        // Probabilidad base para "Sigue Participando" (5%)
        let sigueParticiparProbability = 0.05;
        
        // Ajustar según escasez general (evitar división por cero)
        if (totalInitialStock > 0) {
            const stockDepletion = 1 - (totalStock / totalInitialStock);
            // Más escasez = más probabilidad de "Sigue Participando" (hasta 25%)
            sigueParticiparProbability = Math.min(0.25, 0.05 + (stockDepletion * 0.20));
        }
        
        // Probabilidad restante se distribuye por stock
        const prizeProbabilityPool = 1 - sigueParticiparProbability;
        
        // Distribuir probabilidades por stock disponible
        for (const [key, prize] of Object.entries(availablePrizes)) {
            // Probabilidad proporcional al stock
            let baseProb = (prize.stock / totalStock) * prizeProbabilityPool;
            
            // Factor de equilibrio para premios muy abundantes vs escasos
            let balanceFactor = 1;
            if (prize.initialStock > 0) {
                const stockRatio = prize.stock / prize.initialStock;
                
                // Si un premio tiene >80% stock, reducir un poco para dar chance a otros
                if (stockRatio > 0.8) {
                    balanceFactor = 0.85;
                }
                // Si está muy escaso (<20% stock), aumentar chance
                else if (stockRatio < 0.2) {
                    balanceFactor = 1.4;
                }
            }
            
            let finalProb = baseProb * balanceFactor;
            
            // Evitar repeticiones inmediatas
            if (this.lastWinner === key) {
                finalProb *= 0.6; // Reducir 40% si fue el último
                console.log(`🔄 Reduciendo probabilidad de ${key} (último ganador)`);
            }
            
            // Límites de seguridad
            finalProb = Math.max(0.01, Math.min(0.75, finalProb));
            probabilities[key] = finalProb;
        }
        
        // Asignar "Sigue Participando"
        probabilities['sigue_participando'] = sigueParticiparProbability;
        
        // Normalizar para que sume exactamente 1 (evitar errores de redondeo)
        const totalProb = Object.values(probabilities).reduce((a, b) => a + b, 0);
        if (totalProb > 0) {
            for (const key in probabilities) {
                probabilities[key] = probabilities[key] / totalProb;
            }
        } else {
            // Fallback de seguridad
            probabilities['sigue_participando'] = 1.0;
        }
        
        // Validar que las probabilidades son números válidos
        for (const [key, prob] of Object.entries(probabilities)) {
            if (isNaN(prob) || prob < 0) {
                console.error(`❌ Probabilidad inválida para ${key}: ${prob}`);
                probabilities[key] = 0;
            }
        }
        
        // Log para debugging
        console.log('🎯 Probabilidades:');
        for (const [key, prob] of Object.entries(probabilities)) {
            const percentage = (prob * 100).toFixed(1);
            const stock = prizes[key].stock;
            console.log(`   ${prizes[key].icon} ${key}: ${percentage}% (stock: ${stock})`);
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
            let percentage = '0%';
            if (prize.initialStock > 0) {
                percentage = ((prize.stock / prize.initialStock) * 100).toFixed(1) + '%';
            } else if (prize.stock === -1) {
                percentage = '∞'; // Para "Sigue Participando"
            }
            
            stats.availablePrizes[key] = {
                stock: prize.stock,
                given: this.inventory.statistics.prizesWon[key] || 0,  // Usar estadísticas reales
                percentage: percentage
            };
        }
        
        return stats;
    }

    // Reiniciar inventario
    resetInventory() {
        for (const [key, prize] of Object.entries(this.inventory.prizes)) {
            if (prize.initialStock !== undefined) {
                prize.stock = prize.initialStock;
            }
        }
        
        this.inventory.statistics.totalSpins = 0;
        this.inventory.statistics.prizesWon = {
            lapices: 0, globos: 0, stickers: 0, vasos: 0, sigue_participando: 0
        };
        
        this.lastWinner = null;
        this.consecutiveWins.clear();
        this.saveInventory();
        
        console.log('🔄 Inventario reiniciado a valores iniciales');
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