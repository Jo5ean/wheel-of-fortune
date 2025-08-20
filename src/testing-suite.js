// 🧪 SISTEMA DE PRUEBAS UNITARIAS PARA RUEDA DE LA FORTUNA
// Pruebas automatizadas para validar toda la funcionalidad

class TestingSuite {
    constructor() {
        this.results = {
            passed: 0,
            failed: 0,
            total: 0,
            startTime: Date.now()
        };
        this.logs = [];
    }

    log(message, type = 'info') {
        const timestamp = new Date().toLocaleTimeString();
        const logEntry = {
            timestamp,
            message,
            type,
            fullMessage: `[${timestamp}] ${type.toUpperCase()}: ${message}`
        };
        this.logs.push(logEntry);
        console.log(logEntry.fullMessage);
    }

    assert(condition, testName, errorMessage = '') {
        this.results.total++;
        
        if (condition) {
            this.results.passed++;
            this.log(`✅ ${testName}`, 'pass');
            return true;
        } else {
            this.results.failed++;
            this.log(`❌ ${testName} - ${errorMessage}`, 'fail');
            return false;
        }
    }

    async waitForSystem(systemName, maxWait = 5000) {
        const startWait = Date.now();
        
        while (Date.now() - startWait < maxWait) {
            if (window[systemName]) {
                this.log(`✅ Sistema ${systemName} cargado`);
                return true;
            }
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        
        this.log(`❌ Timeout esperando ${systemName}`, 'error');
        return false;
    }

    // PRUEBAS DEL SISTEMA DE PREMIOS
    async testPrizeSystem() {
        this.log('🎁 Iniciando pruebas del sistema de premios...');
        
        // Verificar que el sistema existe
        this.assert(
            window.prizeSystem !== undefined,
            'Sistema de premios cargado',
            'window.prizeSystem no está disponible'
        );

        if (!window.prizeSystem) return;

        // Probar inventario inicial
        const inventory = window.prizeSystem.inventory;
        this.assert(
            inventory && inventory.prizes,
            'Inventario inicializado correctamente',
            'El inventario no tiene estructura válida'
        );

        // Verificar que hay 5 premios
        const prizeCount = Object.keys(inventory.prizes).length;
        this.assert(
            prizeCount === 5,
            'Inventario tiene 5 premios',
            `Encontrados ${prizeCount} premios, esperados 5`
        );

        // Verificar probabilidades
        const probabilities = window.prizeSystem.calculateDynamicProbabilities();
        const totalProb = Object.values(probabilities).reduce((a, b) => a + b, 0);
        
        this.assert(
            Math.abs(totalProb - 1.0) < 0.001,
            'Probabilidades suman 1.0',
            `Suma actual: ${totalProb.toFixed(6)}`
        );

        // Verificar que calcomanías tiene mayor probabilidad
        const maxProb = Math.max(...Object.values(probabilities));
        this.assert(
            probabilities.calcomanias === maxProb,
            'Calcomanías tiene mayor probabilidad',
            `Calcomanías: ${probabilities.calcomanias}, Máximo: ${maxProb}`
        );

        // Probar selección de premios
        let prizeSelected = false;
        try {
            const selectedPrize = window.prizeSystem.selectPrize();
            prizeSelected = inventory.prizes[selectedPrize] !== undefined;
        } catch (error) {
            this.log(`Error en selección: ${error.message}`, 'error');
        }
        
        this.assert(
            prizeSelected,
            'Selección de premio funcional',
            'No se pudo seleccionar un premio válido'
        );

        // Probar ajuste de stock
        const originalStock = inventory.prizes.lapices.stock;
        const adjustResult = window.prizeSystem.adjustStock('lapices', originalStock + 5);
        const newStock = inventory.prizes.lapices.stock;
        
        this.assert(
            adjustResult && newStock === originalStock + 5,
            'Ajuste de stock funcional',
            `Stock original: ${originalStock}, nuevo: ${newStock}`
        );

        // Restaurar stock original
        window.prizeSystem.adjustStock('lapices', originalStock);

        // Probar agotamiento de stock
        window.prizeSystem.adjustStock('lapices', 0);
        const probsAfterDepletion = window.prizeSystem.calculateDynamicProbabilities();
        
        this.assert(
            probsAfterDepletion.lapices === 0,
            'Stock agotado elimina probabilidad',
            `Probabilidad de lápices agotados: ${probsAfterDepletion.lapices}`
        );

        // Restaurar stock
        window.prizeSystem.adjustStock('lapices', originalStock);
    }

    // PRUEBAS DEL SISTEMA DE LEADS
    async testLeadSystem() {
        this.log('👥 Iniciando pruebas del sistema de leads...');

        this.assert(
            window.userLeads !== undefined,
            'Sistema de leads cargado',
            'window.userLeads no está disponible'
        );

        if (!window.userLeads) return;

        // Crear lead de prueba
        const testLead = {
            fullName: 'Test Usuario',
            email: 'test@unittest.com',
            phone: '+5401111111111',
            career: 'Test Career'
        };

        // Probar guardado de lead
        let leadId = null;
        try {
            leadId = window.userLeads.saveLead(testLead);
        } catch (error) {
            this.log(`Error guardando lead: ${error.message}`, 'error');
        }

        this.assert(
            leadId !== null,
            'Guardado de lead funcional',
            'No se pudo guardar el lead de prueba'
        );

        // Probar recuperación de lead
        const retrievedLead = leadId ? window.userLeads.getLeadById(leadId) : null;
        this.assert(
            retrievedLead && retrievedLead.fullName === testLead.fullName,
            'Recuperación de lead funcional',
            'No se pudo recuperar el lead guardado'
        );

        // Probar lista de leads
        const allLeads = window.userLeads.getAllLeads();
        const testLeadInList = allLeads.find(lead => lead.id === leadId);
        
        this.assert(
            testLeadInList !== undefined,
            'Lead aparece en lista completa',
            'El lead no está en la lista de todos los leads'
        );

        // Probar validación de email inválido
        const invalidLead = { ...testLead, email: 'email-invalido' };
        let validationWorked = false;
        
        try {
            window.userLeads.saveLead(invalidLead);
        } catch (error) {
            validationWorked = true;
        }

        this.assert(
            validationWorked,
            'Validación de email funcional',
            'El sistema acepta emails inválidos'
        );

        // Probar exportación CSV
        let csvData = '';
        try {
            csvData = window.userLeads.exportToCSV();
        } catch (error) {
            this.log(`Error exportando CSV: ${error.message}`, 'error');
        }

        this.assert(
            csvData.length > 0,
            'Exportación CSV funcional',
            'La exportación CSV está vacía'
        );

        // Verificar que el CSV contiene el lead de prueba
        const containsTestData = csvData.includes(testLead.fullName);
        this.assert(
            containsTestData,
            'CSV contiene datos de prueba',
            'El lead de prueba no aparece en el CSV'
        );
    }

    // PRUEBAS DE LOCALSTORAGE
    async testLocalStorage() {
        this.log('💾 Iniciando pruebas de localStorage...');

        // Probar escritura básica
        const testKey = 'unittest_test';
        const testData = { test: true, timestamp: Date.now() };
        
        let writeSuccess = false;
        try {
            localStorage.setItem(testKey, JSON.stringify(testData));
            writeSuccess = true;
        } catch (error) {
            this.log(`Error escribiendo en localStorage: ${error.message}`, 'error');
        }

        this.assert(
            writeSuccess,
            'Escritura en localStorage funcional',
            'No se puede escribir en localStorage'
        );

        // Probar lectura
        let readSuccess = false;
        let retrievedData = null;
        
        try {
            const rawData = localStorage.getItem(testKey);
            retrievedData = JSON.parse(rawData);
            readSuccess = retrievedData && retrievedData.test === true;
        } catch (error) {
            this.log(`Error leyendo de localStorage: ${error.message}`, 'error');
        }

        this.assert(
            readSuccess,
            'Lectura de localStorage funcional',
            'No se puede leer correctamente de localStorage'
        );

        // Limpiar datos de prueba
        localStorage.removeItem(testKey);

        // Verificar datos del sistema
        const inventoryData = localStorage.getItem('wheelOfFortune_inventory');
        this.assert(
            inventoryData !== null,
            'Datos de inventario persistidos',
            'No hay datos de inventario en localStorage'
        );

        const leadsData = localStorage.getItem('wheelOfFortune_leads');
        this.assert(
            leadsData !== null,
            'Datos de leads persistidos',
            'No hay datos de leads en localStorage'
        );

        // Calcular tamaño de localStorage
        let totalSize = 0;
        for (let key in localStorage) {
            if (localStorage.hasOwnProperty(key)) {
                totalSize += localStorage[key].length + key.length;
            }
        }

        const sizeInKB = (totalSize / 1024).toFixed(2);
        this.log(`📊 Tamaño actual de localStorage: ${sizeInKB} KB`);

        this.assert(
            totalSize < 5 * 1024 * 1024, // 5MB límite
            'Uso de localStorage dentro de límites',
            `Usando ${sizeInKB} KB, límite ~5MB`
        );
    }

    // PRUEBAS DE RESISTENCIA
    async testStressTests() {
        this.log('🏋️ Iniciando pruebas de resistencia...');

        // Prueba de múltiples operaciones rápidas
        const startTime = performance.now();
        
        try {
            for (let i = 0; i < 100; i++) {
                // Operaciones intensivas
                window.prizeSystem.calculateDynamicProbabilities();
                if (i % 10 === 0) {
                    window.prizeSystem.selectPrize();
                }
                if (i % 20 === 0 && window.userLeads) {
                    window.userLeads.getAllLeads();
                }
            }
        } catch (error) {
            this.log(`Error en prueba de estrés: ${error.message}`, 'error');
        }

        const endTime = performance.now();
        const duration = endTime - startTime;
        
        this.assert(
            duration < 1000, // Menos de 1 segundo
            'Prueba de estrés completada rápidamente',
            `Tiempo: ${duration.toFixed(2)}ms (límite: 1000ms)`
        );

        // Prueba de memoria - crear muchos objetos
        let memoryTestPassed = true;
        try {
            const largeArray = [];
            for (let i = 0; i < 1000; i++) {
                largeArray.push({
                    id: i,
                    data: 'x'.repeat(100),
                    timestamp: Date.now()
                });
            }
            // Limpiar
            largeArray.length = 0;
        } catch (error) {
            memoryTestPassed = false;
            this.log(`Error en prueba de memoria: ${error.message}`, 'error');
        }

        this.assert(
            memoryTestPassed,
            'Manejo de memoria funcional',
            'Error en asignación de memoria'
        );
    }

    // PRUEBAS DE RECUPERACIÓN
    async testRecovery() {
        this.log('🔄 Iniciando pruebas de recuperación...');

        if (!window.prizeSystem) return;

        // Simular pérdida de datos del inventario
        const originalInventory = window.prizeSystem.inventory;
        const backupInventoryData = localStorage.getItem('wheelOfFortune_inventory');
        
        // Eliminar datos temporalmente
        localStorage.removeItem('wheelOfFortune_inventory');
        
        // Probar recuperación automática
        let recoveryWorked = false;
        try {
            await window.prizeSystem.loadInventory();
            recoveryWorked = window.prizeSystem.inventory !== null;
        } catch (error) {
            this.log(`Error en recuperación: ${error.message}`, 'error');
        }

        this.assert(
            recoveryWorked,
            'Recuperación automática funcional',
            'El sistema no pudo recuperar datos perdidos'
        );

        // Restaurar datos originales
        if (backupInventoryData) {
            localStorage.setItem('wheelOfFortune_inventory', backupInventoryData);
            await window.prizeSystem.loadInventory();
        }

        // Probar integridad después de la recuperación
        const inventoryIntact = window.prizeSystem.inventory && 
                               Object.keys(window.prizeSystem.inventory.prizes).length === 5;
        
        this.assert(
            inventoryIntact,
            'Integridad de datos después de recuperación',
            'Los datos no se restauraron completamente'
        );
    }

    // EJECUTAR TODAS LAS PRUEBAS
    async runAllTests() {
        this.log('🚀 Iniciando batería completa de pruebas...');
        
        // Esperar a que los sistemas estén listos
        await this.waitForSystem('prizeSystem');
        await this.waitForSystem('userLeads');
        await this.waitForSystem('localStorageSystem');

        // Ejecutar grupos de pruebas
        await this.testPrizeSystem();
        await this.testLeadSystem();
        await this.testLocalStorage();
        await this.testStressTests();
        await this.testRecovery();

        // Generar reporte final
        this.generateReport();
    }

    generateReport() {
        const duration = Date.now() - this.results.startTime;
        const successRate = ((this.results.passed / this.results.total) * 100).toFixed(1);
        
        this.log('');
        this.log('📊 ============ REPORTE FINAL ============');
        this.log(`✅ Pruebas pasadas: ${this.results.passed}`);
        this.log(`❌ Pruebas fallidas: ${this.results.failed}`);
        this.log(`📈 Total de pruebas: ${this.results.total}`);
        this.log(`🎯 Tasa de éxito: ${successRate}%`);
        this.log(`⏱️ Tiempo total: ${duration}ms`);
        this.log('=====================================');
        this.log('');

        // Mostrar resumen de fallos si los hay
        if (this.results.failed > 0) {
            this.log('❌ FALLOS DETECTADOS:');
            const failures = this.logs.filter(log => log.type === 'fail');
            failures.forEach(failure => {
                this.log(`  - ${failure.message}`);
            });
            this.log('');
        }

        // Recomendaciones
        if (successRate >= 95) {
            this.log('🎉 SISTEMA EN EXCELENTE ESTADO - Listo para producción');
        } else if (successRate >= 85) {
            this.log('⚠️ SISTEMA ESTABLE - Considerar revisar fallos menores');
        } else if (successRate >= 70) {
            this.log('🚨 SISTEMA CON PROBLEMAS - Revisar fallos antes de usar');
        } else {
            this.log('🆘 SISTEMA CRÍTICO - NO usar hasta resolver problemas');
        }

        return {
            ...this.results,
            successRate: parseFloat(successRate),
            duration,
            recommendation: successRate >= 95 ? 'EXCELENTE' : 
                          successRate >= 85 ? 'ESTABLE' : 
                          successRate >= 70 ? 'PROBLEMAS' : 'CRÍTICO'
        };
    }

    exportResults() {
        const report = this.generateReport();
        const exportData = {
            summary: report,
            detailedLogs: this.logs,
            timestamp: new Date().toISOString(),
            browser: navigator.userAgent,
            url: window.location.href
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], 
                             {type: 'application/json'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `test-report-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);

        this.log('📁 Reporte exportado');
    }
}

// Crear instancia global para uso manual
window.testingSuite = new TestingSuite();

// Auto-ejecutar pruebas si está en modo de prueba
if (window.location.search.includes('autotest=true')) {
    window.addEventListener('load', async () => {
        // Esperar un poco para que todo se cargue
        setTimeout(async () => {
            await window.testingSuite.runAllTests();
        }, 2000);
    });
}

// Comandos de consola útiles
console.log('🧪 SISTEMA DE PRUEBAS CARGADO');
console.log('💡 Comandos disponibles:');
console.log('  testingSuite.runAllTests() - Ejecutar todas las pruebas');
console.log('  testingSuite.testPrizeSystem() - Solo pruebas de premios');
console.log('  testingSuite.testLeadSystem() - Solo pruebas de leads');
console.log('  testingSuite.exportResults() - Exportar reporte');
console.log('  testingSuite.generateReport() - Ver resumen');
