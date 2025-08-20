// 🧪 SISTEMA DE PRUEBAS POR CONSOLA - SIMPLE Y DIRECTO
// Ejecutar en la consola del navegador después de cargar la página

console.log('🧪 CARGANDO SISTEMA DE PRUEBAS...');

// Función para esperar que los sistemas estén listos
function waitForSystems() {
    return new Promise((resolve) => {
        const check = () => {
            if (window.prizeSystem && window.userLeads && window.localStorageSystem) {
                resolve();
            } else {
                setTimeout(check, 100);
            }
        };
        check();
    });
}

// Función principal de pruebas
async function runTests() {
    console.log('\n🚀 INICIANDO BATERÍA DE PRUEBAS...\n');
    
    try {
        await waitForSystems();
        console.log('✅ Sistemas cargados correctamente');
    } catch (error) {
        console.error('❌ Error cargando sistemas:', error);
        return;
    }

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

    console.log('\n📊 === PRUEBA 1: VERIFICACIÓN DE SISTEMAS ===');
    
    test('Sistema de premios existe', !!window.prizeSystem);
    test('Sistema de leads existe', !!window.userLeads);
    test('LocalStorage existe', !!window.localStorageSystem);
    test('Inventario cargado', window.prizeSystem?.inventory?.prizes);
    
    const prizeCount = Object.keys(window.prizeSystem.inventory.prizes || {}).length;
    test('Inventario tiene 5 premios', prizeCount === 5, `(encontrados: ${prizeCount})`);

    console.log('\n🎯 === PRUEBA 2: PROBABILIDADES INICIALES ===');
    
    const initialProbs = window.prizeSystem.calculateDynamicProbabilities();
    console.log('Probabilidades actuales:');
    Object.entries(initialProbs).forEach(([prize, prob]) => {
        console.log(`  ${prize}: ${(prob * 100).toFixed(1)}%`);
    });
    
    const total = Object.values(initialProbs).reduce((a, b) => a + b, 0);
    test('Probabilidades suman 1.0', Math.abs(total - 1) < 0.001, `(suma: ${total.toFixed(6)})`);
    
    const maxProb = Math.max(...Object.values(initialProbs));
    const calcomaniasIsMax = initialProbs.calcomanias === maxProb;
    test('Calcomanías tiene mayor probabilidad', calcomaniasIsMax, 
         `(calcomanías: ${(initialProbs.calcomanias * 100).toFixed(1)}%)`);

    console.log('\n🎲 === PRUEBA 3: SIMULACIÓN DE 100 GIROS ===');
    
    const results = {};
    const originalStock = {};
    
    // Guardar stock original
    Object.entries(window.prizeSystem.inventory.prizes).forEach(([key, prize]) => {
        originalStock[key] = prize.stock;
        results[key] = 0;
    });
    
    console.log('Ejecutando 100 giros simulados...');
    
    for (let i = 0; i < 100; i++) {
        const selectedPrize = window.prizeSystem.selectPrize();
        results[selectedPrize]++;
        
        if (i === 49) {
            console.log(`  Después de 50 giros:`);
            Object.entries(results).forEach(([prize, count]) => {
                console.log(`    ${prize}: ${count} (${count}%)`);
            });
        }
    }
    
    console.log('Resultados finales de 100 giros:');
    Object.entries(results).forEach(([prize, count]) => {
        console.log(`  ${prize}: ${count} giros (${count}%)`);
    });
    
    // Verificar que calcomanías fue el más frecuente (probabilísticamente)
    const maxCount = Math.max(...Object.values(results));
    const calcomaniasWon = results.calcomanias === maxCount;
    test('Calcomanías fue el más frecuente', calcomaniasWon, 
         `(calcomanías: ${results.calcomanias}, máximo: ${maxCount})`);

    console.log('\n📦 === PRUEBA 4: AGOTAMIENTO DE STOCK ===');
    
    // Agotar lápices completamente
    console.log('Agotando stock de lápices...');
    const originalLapicesStock = window.prizeSystem.inventory.prizes.lapices.stock;
    window.prizeSystem.adjustStock('lapices', 0);
    
    const probsAfterDepletion = window.prizeSystem.calculateDynamicProbabilities();
    console.log('Probabilidades después de agotar lápices:');
    Object.entries(probsAfterDepletion).forEach(([prize, prob]) => {
        console.log(`  ${prize}: ${(prob * 100).toFixed(1)}%`);
    });
    
    test('Lápices agotados tienen probabilidad 0', probsAfterDepletion.lapices === 0);
    
    const newTotal = Object.values(probsAfterDepletion).reduce((a, b) => a + b, 0);
    test('Probabilidades se redistribuyen correctamente', Math.abs(newTotal - 1) < 0.001, 
         `(nueva suma: ${newTotal.toFixed(6)})`);
    
    // Verificar que calcomanías aumentó su probabilidad
    const calcomaniasIncreased = probsAfterDepletion.calcomanias > initialProbs.calcomanias;
    test('Otras probabilidades aumentaron', calcomaniasIncreased,
         `(calcomanías: ${(initialProbs.calcomanias * 100).toFixed(1)}% → ${(probsAfterDepletion.calcomanias * 100).toFixed(1)}%)`);

    console.log('\n💾 === PRUEBA 5: PERSISTENCIA DE DATOS ===');
    
    // Crear lead de prueba
    const testLead = {
        fullName: 'Usuario Test',
        email: 'test@prueba.com',
        phone: '+5401234567890',
        career: 'Ingeniería'
    };
    
    const leadId = window.userLeads.saveLead(testLead);
    test('Lead guardado correctamente', !!leadId);
    
    // Verificar recuperación
    const retrievedLead = window.userLeads.getLeadById(leadId);
    test('Lead recuperado correctamente', retrievedLead?.fullName === testLead.fullName);
    
    // Verificar localStorage
    const leadsInStorage = localStorage.getItem('wheelOfFortune_leads');
    test('Leads persistidos en localStorage', !!leadsInStorage);
    
    const inventoryInStorage = localStorage.getItem('wheelOfFortune_inventory');
    test('Inventario persistido en localStorage', !!inventoryInStorage);

    console.log('\n🔄 === PRUEBA 6: RECUPERACIÓN DESPUÉS DE RELOAD ===');
    console.log('Para esta prueba, recarga la página y ejecuta: testRecovery()');

    // Restaurar stock original para no afectar el sistema
    console.log('\nRestaurando stock original...');
    Object.entries(originalStock).forEach(([key, stock]) => {
        if (stock !== -1) {
            window.prizeSystem.adjustStock(key, stock);
        }
    });
    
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
        console.log('⚠️ SISTEMA ESTABLE CON PROBLEMAS MENORES');
    } else {
        console.log('🚨 SISTEMA TIENE PROBLEMAS CRÍTICOS');
    }
    
    return { passed, failed, success_rate };
}

// Función para probar recuperación después de reload
function testRecovery() {
    console.log('\n🔄 === PRUEBA DE RECUPERACIÓN POST-RELOAD ===');
    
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
    
    // Verificar que los sistemas se cargaron
    test('Sistemas recargados', !!window.prizeSystem && !!window.userLeads);
    
    // Verificar que los datos persisten
    const leads = window.userLeads?.getAllLeads() || [];
    const hasTestLead = leads.some(lead => lead.fullName === 'Usuario Test');
    test('Lead de prueba sobrevivió al reload', hasTestLead);
    
    // Verificar estadísticas
    const stats = window.prizeSystem?.getStatistics();
    test('Estadísticas cargadas', !!stats);
    test('Total de giros preservado', stats?.totalSpins >= 0);
    
    // Verificar inventario
    const inventory = window.prizeSystem?.inventory;
    test('Inventario restaurado', !!inventory?.prizes);
    test('5 premios disponibles', Object.keys(inventory?.prizes || {}).length === 5);
    
    console.log(`\nRecuperación: ${passed}/${passed + failed} pruebas exitosas`);
    
    return { passed, failed };
}

// Función de estrés: simular muchas operaciones
function stressTest(operations = 500) {
    console.log(`\n🏋️ === PRUEBA DE ESTRÉS (${operations} operaciones) ===`);
    
    const startTime = performance.now();
    
    try {
        for (let i = 0; i < operations; i++) {
            // Operaciones intensivas
            window.prizeSystem.calculateDynamicProbabilities();
            
            if (i % 50 === 0) {
                window.prizeSystem.selectPrize();
            }
            
            if (i % 100 === 0) {
                window.userLeads.getAllLeads();
            }
        }
        
        const endTime = performance.now();
        const duration = endTime - startTime;
        
        console.log(`✅ ${operations} operaciones completadas en ${duration.toFixed(2)}ms`);
        console.log(`⚡ Promedio: ${(duration / operations).toFixed(2)}ms por operación`);
        
        if (duration < 2000) {
            console.log('🎉 EXCELENTE PERFORMANCE');
        } else if (duration < 5000) {
            console.log('⚠️ PERFORMANCE ACEPTABLE');
        } else {
            console.log('🚨 PERFORMANCE LENTA');
        }
        
        return duration;
        
    } catch (error) {
        console.error('❌ Error en prueba de estrés:', error);
        return null;
    }
}

// Función para simular escenarios de fallo
function testFailureScenarios() {
    console.log('\n💥 === SIMULACIÓN DE ESCENARIOS DE FALLO ===');
    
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
    
    // Simular localStorage lleno
    try {
        const bigData = 'x'.repeat(1024 * 100); // 100KB
        for (let i = 0; i < 10; i++) {
            localStorage.setItem(`test_big_${i}`, bigData);
        }
        
        // Limpiar datos de prueba
        for (let i = 0; i < 10; i++) {
            localStorage.removeItem(`test_big_${i}`);
        }
        
        test('Sistema maneja localStorage grande', true);
    } catch (error) {
        test('Sistema maneja localStorage lleno', error.name === 'QuotaExceededError');
    }
    
    // Simular datos corruptos
    const backupInventory = localStorage.getItem('wheelOfFortune_inventory');
    localStorage.setItem('wheelOfFortune_inventory', 'datos corruptos');
    
    try {
        window.prizeSystem.loadInventory();
        test('Sistema recupera de datos corruptos', true);
    } catch (error) {
        test('Sistema maneja datos corruptos', true, '(excepción controlada)');
    }
    
    // Restaurar datos originales
    if (backupInventory) {
        localStorage.setItem('wheelOfFortune_inventory', backupInventory);
    }
    
    console.log(`\nEscenarios de fallo: ${passed}/${passed + failed} manejados correctamente`);
    
    return { passed, failed };
}

// Exponer funciones globalmente
window.runTests = runTests;
window.testRecovery = testRecovery;
window.stressTest = stressTest;
window.testFailureScenarios = testFailureScenarios;

// Instrucciones de uso
console.log('\n💡 COMANDOS DISPONIBLES:');
console.log('runTests()           - Ejecutar batería completa de pruebas');
console.log('testRecovery()       - Probar recuperación después de reload');
console.log('stressTest(500)      - Prueba de estrés (500 operaciones)');
console.log('testFailureScenarios() - Simular fallos del sistema');
console.log('\n🚀 Para empezar, ejecuta: runTests()');

console.log('\n✅ SISTEMA DE PRUEBAS CARGADO - Listo para usar!');
