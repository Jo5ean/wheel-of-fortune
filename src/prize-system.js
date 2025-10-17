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
                const expectedPrizes = ['calcomanias', 'vasos', 'mousepad', 'gorra', 'sigue_participando'];
                const currentPrizes = Object.keys(savedInventory.prizes || {});
                const hasNewStructure = expectedPrizes.every(prize => currentPrizes.includes(prize));
                
                if (hasNewStructure && currentPrizes.length === 5) {
                    this.inventory = savedInventory;
                    // Limpiar wins diarios si cambió el día
                    this.cleanupDailyWins();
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
            
            // Inicializar dailyWins si no existe
            if (!this.inventory.statistics.dailyWins) {
                this.inventory.statistics.dailyWins = {};
                this.saveInventory();
            }
            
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
                calcomanias: {
                    name: "Calcomanías UCASAL", stock: 200, initialStock: 200,
                    baseProbability: 0.80, color: "#3498db", icon: "🏷️",
                    description: "Calcomanías UCASAL"
                },
                vasos: {
                    name: "Vaso Térmico UCASAL", stock: 25, initialStock: 25,
                    baseProbability: 0.10, color: "#9b59b6", icon: "🥤",
                    description: "Vaso térmico UCASAL"
                },
                mousepad: {
                    name: "Mouse Pad UCASAL", stock: 5, initialStock: 5,
                    baseProbability: 0.02, color: "#e67e22", icon: "🖱️",
                    description: "Mouse pad UCASAL"
                },
                gorra: {
                    name: "Gorra UCASAL", stock: 1, initialStock: 1,
                    baseProbability: 0.004, color: "#FFD700", icon: "🧢",
                    description: "¡Gorra UCASAL exclusiva!", isSpecial: true
                },
                sigue_participando: {
                    name: "Sigue Participando", stock: -1, initialStock: -1,
                    baseProbability: 0.076, color: "#95a5a6", icon: "👍",
                    description: "¡Seguí participando!"
                }
            },
            settings: {
                stockInfluenceFactor: 0.2,
                minProbability: 0.001,
                maxProbability: 0.85,
                lastWinInfluence: 0.5,
                saveToLocalStorage: true,
                useDailyLimits: false
            },
            statistics: {
                totalSpins: 0,
                prizesWon: {
                    calcomanias: 0, vasos: 0, mousepad: 0, gorra: 0, sigue_participando: 0
                },
                lastUpdate: null,
                dailyWins: {}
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

    // Limpiar wins diarios si cambió el día
    cleanupDailyWins() {
        const today = new Date().toISOString().split('T')[0];
        const dailyWins = this.inventory.statistics.dailyWins || {};
        
        // Eliminar registros de días anteriores
        for (const date in dailyWins) {
            if (date !== today) {
                delete dailyWins[date];
            }
        }
        
        this.inventory.statistics.dailyWins = dailyWins;
    }

    // Obtener fecha actual (YYYY-MM-DD)
    getTodayDate() {
        return new Date().toISOString().split('T')[0];
    }

    // Verificar si un premio alcanzó su límite diario
    hasReachedDailyLimit(prizeKey) {
        const prize = this.inventory.prizes[prizeKey];
        if (!prize.dailyLimit) return false;
        
        const today = this.getTodayDate();
        const dailyWins = this.inventory.statistics.dailyWins[today] || {};
        const todayWins = dailyWins[prizeKey] || 0;
        
        return todayWins >= prize.dailyLimit;
    }

    // Verificar si un grupo exclusivo ya fue ganado hoy
    hasExclusiveGroupWonToday(exclusiveGroup) {
        if (!exclusiveGroup) return false;
        
        const today = this.getTodayDate();
        const dailyWins = this.inventory.statistics.dailyWins[today] || {};
        
        // Buscar si algún premio del mismo grupo exclusivo ya fue ganado
        for (const [key, prize] of Object.entries(this.inventory.prizes)) {
            if (prize.exclusiveGroup === exclusiveGroup && dailyWins[key] > 0) {
                console.log(`🚫 Grupo exclusivo "${exclusiveGroup}" ya ganado hoy (${key})`);
                return true;
            }
        }
        
        return false;
    }

    // Registrar win diario
    registerDailyWin(prizeKey) {
        const today = this.getTodayDate();
        
        if (!this.inventory.statistics.dailyWins[today]) {
            this.inventory.statistics.dailyWins[today] = {};
        }
        
        if (!this.inventory.statistics.dailyWins[today][prizeKey]) {
            this.inventory.statistics.dailyWins[today][prizeKey] = 0;
        }
        
        this.inventory.statistics.dailyWins[today][prizeKey]++;
        console.log(`📅 Registrado win diario: ${prizeKey} (${this.inventory.statistics.dailyWins[today][prizeKey]}/${this.inventory.prizes[prizeKey].dailyLimit || '∞'})`);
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
                
                // Verificar disponibilidad: stock > 0 Y no alcanzó límite diario Y grupo exclusivo no ganado
                const hasStock = prize.stock > 0;
                const reachedLimit = this.hasReachedDailyLimit(key);
                const exclusiveBlocked = this.hasExclusiveGroupWonToday(prize.exclusiveGroup);
                
                if (hasStock && !reachedLimit && !exclusiveBlocked) {
                    availablePrizes[key] = prize;
                } else if (reachedLimit) {
                    console.log(`⏰ ${key} alcanzó límite diario`);
                } else if (exclusiveBlocked) {
                    console.log(`🚫 ${key} bloqueado por grupo exclusivo`);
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
        if (totalStock === 0 || Object.keys(availablePrizes).length === 0) {
            probabilities['sigue_participando'] = 1.0;
            console.log('⚠️ Sin premios disponibles - Solo "Sigue Participando"');
            return probabilities;
        }
        
        // CÁLCULO DINÁMICO: Probabilidades basadas en STOCK actual
        // Fórmula: probabilidad de cada premio = (stock del premio / stock total) * pool de premios
        
        // Definir pool de premios físicos (el resto es para "Sigue Participando")
        const prizeProbabilityPool = 0.924; // 92.4% para premios físicos
        const sigueParticiparProbability = 0.076; // 7.6% para "Sigue Participando"
        
        // Distribuir el 10% entre los premios según su stock actual
        for (const [key, prize] of Object.entries(availablePrizes)) {
            // Calcular probabilidad proporcional al stock
            let finalProb = (prize.stock / totalStock) * prizeProbabilityPool;
            
            // Evitar repeticiones inmediatas
            if (this.lastWinner === key) {
                finalProb *= 0.6; // Reducir 40% si fue el último
                console.log(`🔄 Reduciendo probabilidad de ${key} (último ganador)`);
            }
            
            // Límites de seguridad
            finalProb = Math.max(0.001, Math.min(0.75, finalProb));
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
        
        // Registrar win diario
        if (selectedPrize !== 'sigue_participando') {
            this.registerDailyWin(selectedPrize);
        }
        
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
        
        // Registrar win diario
        if (selectedPrize !== 'sigue_participando') {
            this.registerDailyWin(selectedPrize);
        }
        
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
        const availablePrizes = [];
        
        // Recopilar premios disponibles
        for (const [key, prize] of Object.entries(this.inventory.prizes)) {
            // Solo incluir premios con stock disponible (> 0) o ilimitados (-1)
            if (prize.stock !== 0) {
                availablePrizes.push({
                    id: key,
                    color: prize.color,
                    label: prize.name,
                    icon: prize.icon,
                    value: prize,
                    stockInfo: prize.stock > 0 ? `(${prize.stock})` : '',
                    isPremium: prize.isSpecial === true
                });
            }
        }
        
        // Ordenar para que premios premium estén en lados opuestos
        const sectors = this.arrangePremiumPrizesOpposite(availablePrizes);
        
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
                stockInfo: '',
                isPremium: false
            });
        }
        
        console.log(`🎯 Sectores de rueda disponibles: ${sectors.map(s => s.label).join(', ')}`);
        console.log(`👑 Premios premium: ${sectors.filter(s => s.isPremium).map(s => s.label).join(', ')}`);
        
        return sectors;
    }

    // Organizar premios para que los premium estén en lados opuestos
    arrangePremiumPrizesOpposite(prizes) {
        const premiumPrizes = prizes.filter(p => p.isPremium);
        const regularPrizes = prizes.filter(p => !p.isPremium);
        
        // Si no hay premios premium o solo hay uno, retornar orden normal
        if (premiumPrizes.length <= 1) {
            return prizes;
        }
        
        // Calcular posiciones para distribuir premios premium equidistantemente
        const totalPrizes = prizes.length;
        const sectors = new Array(totalPrizes);
        
        // Distribuir premios premium en posiciones opuestas
        if (premiumPrizes.length === 2) {
            // Con 2 premios premium, ponerlos en posiciones opuestas
            const halfWay = Math.floor(totalPrizes / 2);
            sectors[0] = premiumPrizes[0];  // Gorra en posición 0
            sectors[halfWay] = premiumPrizes[1];  // Mate en posición opuesta
            
            console.log(`👑 Premios premium distribuidos: ${premiumPrizes[0].label} en pos 0, ${premiumPrizes[1].label} en pos ${halfWay}`);
        } else {
            // Con más de 2, distribuir equidistantemente
            const spacing = Math.floor(totalPrizes / premiumPrizes.length);
            premiumPrizes.forEach((prize, index) => {
                sectors[index * spacing] = prize;
            });
        }
        
        // Llenar espacios vacíos con premios regulares
        let regularIndex = 0;
        for (let i = 0; i < totalPrizes; i++) {
            if (!sectors[i] && regularIndex < regularPrizes.length) {
                sectors[i] = regularPrizes[regularIndex];
                regularIndex++;
            }
        }
        
        return sectors.filter(s => s !== undefined);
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
            mochila: 0, llavero: 0, vasos: 0, lapiceras: 0, sigue_participando: 0
        };
        this.inventory.statistics.dailyWins = {};
        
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

    // 🧪 TEST RÁPIDO: Simulación simple por consola
    quickTest(numSpins = 100) {
        console.log(`\n🎲 Ejecutando ${numSpins} giros de prueba...\n`);
        
        const results = {};
        for (const key in this.inventory.prizes) {
            results[key] = 0;
        }
        
        // Simular giros
        for (let i = 0; i < numSpins; i++) {
            const prize = this.selectPrize();
            results[prize]++;
        }
        
        // Mostrar resultados
        console.log('📊 RESULTADOS:\n');
        for (const [key, count] of Object.entries(results)) {
            const prize = this.inventory.prizes[key];
            const percentage = ((count / numSpins) * 100).toFixed(1);
            console.log(`${prize.icon} ${prize.name}: ${count}/${numSpins} (${percentage}%)`);
        }
        
        const totalPremios = Object.entries(results)
            .filter(([key]) => key !== 'sigue_participando')
            .reduce((sum, [, count]) => sum + count, 0);
        
        console.log(`\n🎁 Total premios físicos: ${totalPremios}/${numSpins} (${((totalPremios/numSpins)*100).toFixed(1)}%)`);
        console.log(`👍 Sigue Participando: ${results.sigue_participando}/${numSpins} (${((results.sigue_participando/numSpins)*100).toFixed(1)}%)\n`);
        
        return results;
    }

}

// Crear instancia global del sistema de premios
window.prizeSystem = new PrizeSystem();

// Exportar para uso en módulos
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PrizeSystem;
} 