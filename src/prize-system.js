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
                
                // Verificar si el inventario tiene la estructura nueva (4 premios)
                const expectedPrizes = ['llaveros', 'vasos', 'lapiceras', 'sigue_participando'];
                const currentPrizes = Object.keys(savedInventory.prizes || {});
                const hasNewStructure = expectedPrizes.every(prize => currentPrizes.includes(prize));
                
                if (hasNewStructure && currentPrizes.length === 4) {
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
                llaveros: {
                    name: "Llavero UCASAL", stock: 4, initialStock: 4,
                    baseProbability: 0.30, color: "#e74c3c", icon: "🔑",
                    description: "Llaveros UCASAL exclusivos"
                },
                vasos: {
                    name: "Vaso UCASAL", stock: 4, initialStock: 4,
                    baseProbability: 0.30, color: "#3498db", icon: "🥤",
                    description: "Vasos UCASAL térmicos"
                },
                lapiceras: {
                    name: "Lapicera UCASAL", stock: 4, initialStock: 4,
                    baseProbability: 0.30, color: "#9b59b6", icon: "🖊️",
                    description: "Lapiceras UCASAL de calidad"
                },
                sigue_participando: {
                    name: "Sigue Participando", stock: -1, initialStock: -1,
                    baseProbability: 0.10, color: "#95a5a6", icon: "🔄",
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
                    llaveros: 0, vasos: 0, lapiceras: 0, sigue_participando: 0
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
        
        // Separar premios con stock de "Sigue Participando"
        const availablePrizes = {};
        
        for (const [key, prize] of Object.entries(prizes)) {
            if (key === 'sigue_participando') {
                continue; // Lo manejamos por separado
            } else if (prize.stock > 0) {
                availablePrizes[key] = prize;
            }
        }
        
        // Calcular stock total disponible
        const totalStock = Object.values(availablePrizes)
            .reduce((sum, prize) => sum + prize.stock, 0);
            
        console.log('📊 Stock total disponible:', totalStock);
        
        // Si no hay stock, solo "Sigue Participando"
        if (totalStock === 0) {
            probabilities['sigue_participando'] = 1.0;
            console.log('⚠️ Sin stock disponible - Solo "Sigue Participando"');
            return probabilities;
        }
        
        // SISTEMA CONFIGURABLE: Probabilidades según configuración
        let sigueParticiparProbability = 0.70; // 70% base para "Sigue Participando" (escenario de prueba)
        
        // Ajustar según stock restante - cuando queda menos stock, más "Sigue Participando"
        const totalInitialStock = Object.values(availablePrizes)
            .reduce((sum, prize) => sum + prize.initialStock, 0);
        const stockDepletion = 1 - (totalStock / totalInitialStock);
        
        // A medida que se agotan los premios, aumentar "Sigue Participando" hasta 80%
        sigueParticiparProbability = Math.min(0.80, 0.70 + (stockDepletion * 0.10));
        
        // Probabilidad restante se distribuye por stock
        const prizeProbabilityPool = 1 - sigueParticiparProbability;
        
        // Distribuir probabilidades EQUITATIVAMENTE entre premios físicos disponibles
        // Con stocks iguales, cada premio debe tener la misma probabilidad
        for (const [key, prize] of Object.entries(availablePrizes)) {
            // Probabilidad igual para todos los premios físicos disponibles
            let baseProb = prizeProbabilityPool / Object.keys(availablePrizes).length;
            
            // Evitar repeticiones inmediatas (solo reducir ligeramente)
            if (this.lastWinner === key) {
                baseProb *= 0.8; // Reducir 20% si fue el último
                console.log(`🔄 Reduciendo probabilidad de ${key} (último ganador)`);
            }
            
            // Límites mínimos y máximos para permitir mayor probabilidad de premios físicos
            baseProb = Math.max(0.01, Math.min(0.25, baseProb));
            probabilities[key] = baseProb;
        }
        
        // Asignar "Sigue Participando"
        probabilities['sigue_participando'] = sigueParticiparProbability;
        
        // Normalizar para que sume 1
        const totalProb = Object.values(probabilities).reduce((a, b) => a + b, 0);
        for (const key in probabilities) {
            probabilities[key] = probabilities[key] / totalProb;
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
            if (prize.initialStock !== undefined) {
                prize.stock = prize.initialStock;
            }
        }
        
        this.inventory.statistics.totalSpins = 0;
        this.inventory.statistics.prizesWon = {
            llaveros: 0, vasos: 0, lapiceras: 0, sigue_participando: 0
        };
        
        this.lastWinner = null;
        this.consecutiveWins.clear();
        this.saveInventory();
        
        // Actualizar la rueda visual después del reset
        if (window.wheelOfFortune && window.wheelOfFortune.updateSectors) {
            window.wheelOfFortune.updateSectors();
        }
        
        console.log('🔄 Inventario reiniciado a valores iniciales');
    }

    // Ajustar stock manualmente (para administración)
    adjustStock(prizeKey, newStock) {
        if (this.inventory.prizes[prizeKey]) {
            this.inventory.prizes[prizeKey].stock = newStock;
            this.saveInventory();
            
            // Actualizar la rueda visual después del ajuste
            if (window.wheelOfFortune && window.wheelOfFortune.updateSectors) {
                window.wheelOfFortune.updateSectors();
            }
            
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

    // Función de simulación para validar el sistema (50 tiros máximo)
    simulateSpins(maxSpins = 50) {
        console.log('🎯 Iniciando simulación de', maxSpins, 'tiros...');
        
        const results = {
            spins: 0,
            prizes: { llaveros: 0, vasos: 0, lapiceras: 0, sigue_participando: 0 },
            physicalPrizes: 0,
            completed: false
        };
        
        // Resetear inventario para la simulación
        this.resetInventory();
        
        for (let i = 0; i < maxSpins; i++) {
            const result = this.selectPrize();
            results.spins++;
            results.prizes[result]++;
            
            // Aplicar el resultado si es premio físico
            if (result !== 'sigue_participando') {
                this.inventory.prizes[result].stock--;
                results.physicalPrizes++;
                
                // Verificar si se agotaron todos los premios físicos
                const totalStock = Object.entries(this.inventory.prizes)
                    .filter(([key, _]) => key !== 'sigue_participando')
                    .reduce((sum, [_, prize]) => sum + prize.stock, 0);
                
                if (totalStock === 0) {
                    results.completed = true;
                    console.log('✅ Todos los premios físicos agotados en', i + 1, 'tiros de máximo 50');
                    break;
                }
            }
        }
        
        console.log('📊 Resultados de simulación:');
        console.log('   🎯 Tiros totales:', results.spins);
        console.log('   🏆 Premios físicos:', results.physicalPrizes);
        console.log('   🔄 Sigue Participando:', results.prizes.sigue_participando);
        console.log('   📦 Distribución:', results.prizes);
        console.log('   ✅ Completado:', results.completed ? 'SÍ' : 'NO');
        
        const efficiency = (results.physicalPrizes / results.spins * 100).toFixed(1);
        console.log('   📈 Eficiencia:', efficiency + '% de premios físicos');
        
        return results;
    }

    // Simulación específica con probabilidades personalizadas
    simulateCustomProbabilities(targetPhysicalProb = 0.30, targetSigueProb = 0.70, maxSpins = 100) {
        console.log('🎯 Simulación con probabilidades personalizadas:');
        console.log(`   - Premios físicos: ${(targetPhysicalProb * 100).toFixed(0)}% total`);
        console.log(`   - Sigue Participando: ${(targetSigueProb * 100).toFixed(0)}%`);
        
        // Resetear inventario
        this.resetInventory();
        
        const results = {
            spins: 0,
            prizes: { llaveros: 0, vasos: 0, lapiceras: 0, sigue_participando: 0 },
            physicalPrizes: 0,
            completed: false,
            probabilityHistory: []
        };
        
        for (let i = 0; i < maxSpins; i++) {
            // Calcular probabilidades actuales
            const currentProbs = this.calculateDynamicProbabilities();
            results.probabilityHistory.push({
                spin: i + 1,
                probabilities: { ...currentProbs },
                stocksRemaining: {
                    llaveros: this.inventory.prizes.llaveros.stock,
                    vasos: this.inventory.prizes.vasos.stock,
                    lapiceras: this.inventory.prizes.lapiceras.stock
                }
            });
            
            const result = this.selectPrize();
            results.spins++;
            results.prizes[result]++;
            
            console.log(`Tiro ${i + 1}: ${result} - Probabilidades: 
                Llaveros: ${(currentProbs.llaveros * 100 || 0).toFixed(1)}%
                Vasos: ${(currentProbs.vasos * 100 || 0).toFixed(1)}%
                Lapiceras: ${(currentProbs.lapiceras * 100 || 0).toFixed(1)}%
                Sigue: ${(currentProbs.sigue_participando * 100).toFixed(1)}%`);
            
            if (result !== 'sigue_participando') {
                this.inventory.prizes[result].stock--;
                results.physicalPrizes++;
                
                const totalStock = Object.entries(this.inventory.prizes)
                    .filter(([key, _]) => key !== 'sigue_participando')
                    .reduce((sum, [_, prize]) => sum + prize.stock, 0);
                
                if (totalStock === 0) {
                    results.completed = true;
                    console.log('✅ Todos los premios físicos agotados en', i + 1, 'tiros');
                    break;
                }
            }
        }
        
        console.log('📊 RESULTADO FINAL:');
        console.log('   🎯 Tiros totales:', results.spins);
        console.log('   🏆 Premios físicos obtenidos:', results.physicalPrizes);
        console.log('   📦 Distribución:', results.prizes);
        console.log('   ✅ ¿Completado?:', results.completed ? 'SÍ' : 'NO');
        
        return results;
    }
}

// Crear instancia global del sistema de premios
window.prizeSystem = new PrizeSystem();

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PrizeSystem;
} 