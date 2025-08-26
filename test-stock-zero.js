// Script de prueba para verificar el comportamiento cuando el stock llega a cero
console.log('🧪 Iniciando pruebas de stock cero...');

// Función para probar el comportamiento con stock cero
function testStockZero() {
    console.log('📦 Probando comportamiento con stock agotado...');
    
    // Esperar a que el sistema esté listo
    if (!window.prizeSystem) {
        console.log('⏳ Esperando que el sistema se cargue...');
        setTimeout(testStockZero, 1000);
        return;
    }
    
    console.log('✅ Sistema de premios cargado');
    
    // Mostrar estado inicial
    console.log('📊 Estado inicial de inventario:');
    const initialStats = window.prizeSystem.getStatistics();
    console.table(initialStats.availablePrizes);
    
    // Agotar stock de lápices para prueba
    console.log('🔧 Agotando stock de lápices para prueba...');
    window.prizeSystem.adjustStock('lapices', 0);
    
    // Verificar probabilidades después del agotamiento
    console.log('🎯 Calculando probabilidades con stock agotado...');
    const probabilities = window.prizeSystem.calculateDynamicProbabilities();
    console.log('📈 Probabilidades actuales:', probabilities);
    
    // Verificar que lápices tenga probabilidad 0
    if (probabilities.lapices === 0) {
        console.log('✅ CORRECTO: Lápices tiene probabilidad 0 cuando stock = 0');
    } else {
        console.log('❌ ERROR: Lápices aún tiene probabilidad > 0 con stock = 0:', probabilities.lapices);
    }
    
    // Verificar sectores de la rueda
    console.log('🎡 Verificando sectores de la rueda...');
    const sectors = window.prizeSystem.getWheelSectors();
    console.log('🎯 Sectores disponibles:', sectors.map(s => s.label));
    
    const hasLapicesInWheel = sectors.some(s => s.id === 'lapices');
    if (!hasLapicesInWheel) {
        console.log('✅ CORRECTO: Lápices no aparece en la rueda cuando stock = 0');
    } else {
        console.log('❌ ERROR: Lápices sigue apareciendo en la rueda con stock = 0');
    }
    
    // Probar selección de premios
    console.log('🎲 Probando selección de premios...');
    const testResults = [];
    for (let i = 0; i < 10; i++) {
        const selected = window.prizeSystem.selectPrize();
        testResults.push(selected);
    }
    
    const lapicesSelected = testResults.filter(r => r === 'lapices').length;
    if (lapicesSelected === 0) {
        console.log('✅ CORRECTO: Lápices nunca fue seleccionado en 10 pruebas');
    } else {
        console.log('❌ ERROR: Lápices fue seleccionado', lapicesSelected, 'veces de 10 con stock = 0');
    }
    
    console.log('📋 Resultados de selección:', testResults);
    
    // Restaurar stock para uso normal
    console.log('🔄 Restaurando stock de lápices...');
    window.prizeSystem.adjustStock('lapices', 50);
    
    console.log('✅ Pruebas completadas. Verificar que:');
    console.log('  1. No aparecen mensajes de "ÚLTIMO DISPONIBLE" o "AGOTADO"');
    console.log('  2. Los premios con stock = 0 tienen probabilidad = 0');
    console.log('  3. Los premios con stock = 0 no aparecen en la rueda');
    console.log('  4. Los premios con stock = 0 nunca son seleccionados');
}

// Ejecutar cuando la página esté lista
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', testStockZero);
} else {
    testStockZero();
}
