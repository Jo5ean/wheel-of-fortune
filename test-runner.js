#!/usr/bin/env node

/**
 * 🧪 SISTEMA DE PRUEBAS AUTOMATIZADAS - NODEJS
 * Ejecutar: node test-runner.js
 * Este script simula el comportamiento del sistema sin necesidad del navegador
 */

const fs = require('fs');
const path = require('path');

console.log('🧪 INICIANDO SISTEMA DE PRUEBAS AUTOMATIZADAS\n');

// Simulación del sistema de premios
class MockPrizeSystem {
    constructor() {
        // Cargar inventario real
        const inventoryPath = path.join(__dirname, 'src', 'inventory.json');
        const inventoryData = JSON.parse(fs.readFileSync(inventoryPath, 'utf8'));
        this.inventory = inventoryData;
        this.statistics = { totalSpins: 0 };
    }

    calculateDynamicProbabilities() {
        const availablePrizes = {};
        let totalBaseProbability = 0;

        // Solo considerar premios con stock disponible
        Object.entries(this.inventory.prizes).forEach(([key, prize]) => {
            if (prize.stock > 0 || prize.stock === -1) {
                availablePrizes[key] = prize;
                totalBaseProbability += prize.baseProbability;
            }
        });

        // Si no hay premios disponibles, forzar "sigue-participando"
        if (totalBaseProbability === 0) {
            return { 'sigue_participando': 1.0 };
        }

        // Normalizar probabilidades
        const probabilities = {};
        Object.entries(availablePrizes).forEach(([key, prize]) => {
            probabilities[key] = prize.baseProbability / totalBaseProbability;
        });

        return probabilities;
    }

    selectPrize() {
        const probabilities = this.calculateDynamicProbabilities();
        const random = Math.random();
        let accumulator = 0;

        for (const [prize, probability] of Object.entries(probabilities)) {
            accumulator += probability;
            if (random <= accumulator) {
                // Reducir stock si no es infinito
                if (this.inventory.prizes[prize].stock > 0) {
                    this.inventory.prizes[prize].stock--;
                }
                this.statistics.totalSpins++;
                return prize;
            }
        }

        // Fallback (no debería ocurrir)
        return 'sigue_participando';
    }

    adjustStock(prizeKey, newStock) {
        if (this.inventory.prizes[prizeKey]) {
            this.inventory.prizes[prizeKey].stock = newStock;
        }
    }

    getStatistics() {
        return { ...this.statistics };
    }
}

// Función de testing
function runAutomatedTests() {
    let passed = 0;
    let failed = 0;

    function test(name, condition, details = '') {
        if (condition) {
            console.log(`✅ ${name}`);
            passed++;
        } else {
            console.log(`❌ ${name} ${details}`);
            failed++;
        }
    }

    console.log('📊 === PRUEBA 1: CARGA DEL SISTEMA ===');
    
    const prizeSystem = new MockPrizeSystem();
    test('Sistema de premios iniciado', !!prizeSystem);
    test('Inventario cargado', !!prizeSystem.inventory?.prizes);
    
    const prizeCount = Object.keys(prizeSystem.inventory.prizes).length;
    test('5 premios en inventario', prizeCount === 5, `(encontrados: ${prizeCount})`);

    console.log('\n🎯 === PRUEBA 2: CÁLCULO DE PROBABILIDADES ===');
    
    const initialProbs = prizeSystem.calculateDynamicProbabilities();
    console.log('Probabilidades iniciales:');
    Object.entries(initialProbs).forEach(([prize, prob]) => {
        console.log(`  ${prize}: ${(prob * 100).toFixed(2)}%`);
    });

    const total = Object.values(initialProbs).reduce((a, b) => a + b, 0);
    test('Probabilidades suman 1.0', Math.abs(total - 1) < 0.001, 
         `(suma: ${total.toFixed(6)})`);

    console.log('\n🎲 === PRUEBA 3: SIMULACIÓN MASIVA (1000 GIROS) ===');
    
    const results = {};
    const testRuns = 1000;
    
    // Inicializar contadores
    Object.keys(prizeSystem.inventory.prizes).forEach(key => {
        results[key] = 0;
    });

    console.log(`Ejecutando ${testRuns} giros simulados...`);
    const startTime = Date.now();
    
    for (let i = 0; i < testRuns; i++) {
        const selectedPrize = prizeSystem.selectPrize();
        results[selectedPrize]++;
        
        // Progreso cada 200 giros
        if ((i + 1) % 200 === 0) {
            process.stdout.write(`${i + 1}... `);
        }
    }
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`\n⏱️  Completado en ${duration}ms`);
    console.log('\nResultados de 1000 giros:');
    
    Object.entries(results).forEach(([prize, count]) => {
        const percentage = ((count / testRuns) * 100).toFixed(1);
        console.log(`  ${prize}: ${count} (${percentage}%)`);
    });

    // Verificar que se ejecutaron todos los giros
    const totalResults = Object.values(results).reduce((a, b) => a + b, 0);
    test('Total de giros correcto', totalResults === testRuns, 
         `(ejecutados: ${totalResults})`);

    // Verificar que calcomanías fue frecuente (tienen mayor probabilidad)
    const calcomaniasFreq = results.calcomanias || 0;
    const expectedMin = testRuns * 0.30; // Al menos 30% por alta probabilidad
    test('Calcomanías frecuencia esperada', calcomaniasFreq >= expectedMin,
         `(${calcomaniasFreq} >= ${expectedMin.toFixed(0)})`);

    console.log('\n📦 === PRUEBA 4: AGOTAMIENTO GRADUAL DE STOCK ===');
    
    // Resetear sistema para esta prueba
    const testSystem = new MockPrizeSystem();
    
    console.log('Stock inicial:');
    Object.entries(testSystem.inventory.prizes).forEach(([key, prize]) => {
        if (prize.stock !== -1) {
            console.log(`  ${key}: ${prize.stock} unidades`);
        }
    });

    // Agotar lápices gradualmente
    console.log('\nAgotando stock de lápices...');
    const originalLapicesStock = testSystem.inventory.prizes.lapices.stock;
    
    for (let stock = originalLapicesStock; stock >= 0; stock--) {
        testSystem.adjustStock('lapices', stock);
        const probs = testSystem.calculateDynamicProbabilities();
        
        if (stock === 0) {
            const lapicesProb = probs.lapices || 0;
            console.log(`Stock lápices: ${stock} → Probabilidad: ${(lapicesProb * 100).toFixed(1)}%`);
            test('Lápices agotados = probabilidad 0', lapicesProb === 0);
        }
    }

    // Probar redistribución
    const probsAfterDepletion = testSystem.calculateDynamicProbabilities();
    const newTotal = Object.values(probsAfterDepletion).reduce((a, b) => a + b, 0);
    test('Probabilidades redistribuidas correctamente', Math.abs(newTotal - 1) < 0.001,
         `(nueva suma: ${newTotal.toFixed(6)})`);

    console.log('\n🔄 === PRUEBA 5: ESCENARIO EXTREMO - TODOS AGOTADOS ===');
    
    const extremeSystem = new MockPrizeSystem();
    
    // Agotar todos los premios excepto "sigue_participando"
    Object.entries(extremeSystem.inventory.prizes).forEach(([key, prize]) => {
        if (key !== 'sigue_participando' && prize.stock !== -1) {
            extremeSystem.adjustStock(key, 0);
        }
    });

    const extremeProbs = extremeSystem.calculateDynamicProbabilities();
    console.log('Probabilidades con todo agotado:');
    Object.entries(extremeProbs).forEach(([prize, prob]) => {
        console.log(`  ${prize}: ${(prob * 100).toFixed(1)}%`);
    });

    test('Solo "sigue_participando" disponible', 
         Object.keys(extremeProbs).length === 1 && extremeProbs['sigue_participando'] === 1);

    // Verificar que funciona correctamente
    const extremeResults = {};
    for (let i = 0; i < 100; i++) {
        const prize = extremeSystem.selectPrize();
        extremeResults[prize] = (extremeResults[prize] || 0) + 1;
    }

    test('100% "sigue_participando" cuando todo agotado', 
         extremeResults['sigue_participando'] === 100);

    console.log('\n⚡ === PRUEBA 6: PERFORMANCE Y ESTRÉS ===');
    
    const perfSystem = new MockPrizeSystem();
    const perfOps = 5000;
    
    console.log(`Ejecutando ${perfOps} operaciones de cálculo de probabilidades...`);
    const perfStart = Date.now();
    
    for (let i = 0; i < perfOps; i++) {
        perfSystem.calculateDynamicProbabilities();
        
        if (i % 500 === 0) {
            perfSystem.selectPrize(); // Algunas selecciones para variación
        }
    }
    
    const perfEnd = Date.now();
    const perfDuration = perfEnd - perfStart;
    const avgTime = perfDuration / perfOps;
    
    console.log(`⏱️  ${perfOps} operaciones en ${perfDuration}ms`);
    console.log(`📈 Promedio: ${avgTime.toFixed(3)}ms por operación`);
    
    test('Performance aceptable', avgTime < 1, 
         `(${avgTime.toFixed(3)}ms < 1ms por operación)`);

    console.log('\n📈 === RESUMEN FINAL ===');
    const total_tests = passed + failed;
    const success_rate = ((passed / total_tests) * 100).toFixed(1);
    
    console.log(`Total de pruebas: ${total_tests}`);
    console.log(`✅ Exitosas: ${passed}`);
    console.log(`❌ Fallidas: ${failed}`);
    console.log(`🎯 Tasa de éxito: ${success_rate}%`);
    
    if (success_rate >= 95) {
        console.log('🎉 SISTEMA EN EXCELENTE ESTADO');
    } else if (success_rate >= 85) {
        console.log('⚠️ SISTEMA FUNCIONAL CON PROBLEMAS MENORES');
    } else {
        console.log('🚨 SISTEMA REQUIERE ATENCIÓN');
    }

    console.log('\n💡 RECOMENDACIONES:');
    console.log('1. Ejecutar estas pruebas antes de cada deploy');
    console.log('2. Monitorear la distribución de premios en producción');
    console.log('3. Verificar regularmente el estado del stock');
    
    return { passed, failed, success_rate, duration: perfDuration };
}

// Ejecutar si se llama directamente
if (require.main === module) {
    const results = runAutomatedTests();
    
    // Código de salida según resultados
    process.exit(results.success_rate >= 95 ? 0 : 1);
}

module.exports = { MockPrizeSystem, runAutomatedTests };
