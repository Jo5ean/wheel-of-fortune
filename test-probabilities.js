// Script para probar las nuevas probabilidades de Gobernador Virasoro
console.log('🎯 Probando nuevas probabilidades (60% vasos - 40% sigue participando)...');

function testProbabilities() {
    if (!window.prizeSystem || !window.prizeSystem.inventory) {
        console.log('⏳ Esperando sistema de premios...');
        setTimeout(testProbabilities, 1000);
        return;
    }
    
    console.log('📊 Ejecutando 100 simulaciones...');
    
    const results = {
        vasos: 0,
        sigue_participando: 0
    };
    
    // Simular 100 giros
    for (let i = 0; i < 100; i++) {
        const selected = window.prizeSystem.selectPrize();
        results[selected]++;
    }
    
    console.log('📈 Resultados de 100 simulaciones:');
    console.log(`🥤 Vasos: ${results.vasos} (${results.vasos}%)`);
    console.log(`🔄 Sigue Participando: ${results.sigue_participando} (${results.sigue_participando}%)`);
    
    // Verificar si está cerca del objetivo (60-40)
    const vasosPercentage = results.vasos;
    const siguePercentage = results.sigue_participando;
    
    if (vasosPercentage >= 55 && vasosPercentage <= 65) {
        console.log('✅ EXCELENTE: Probabilidad de vasos está en rango objetivo (55-65%)');
    } else if (vasosPercentage >= 50 && vasosPercentage <= 70) {
        console.log('⚠️ ACEPTABLE: Probabilidad de vasos está cerca del objetivo');
    } else {
        console.log('❌ FUERA DE RANGO: Necesita ajuste');
    }
    
    // Simular 10 giros específicos para el caso del usuario
    console.log('\n🎲 Simulando 10 giros específicos:');
    const tenSpins = [];
    for (let i = 0; i < 10; i++) {
        const result = window.prizeSystem.selectPrize();
        tenSpins.push(result);
        console.log(`Giro ${i+1}: ${result === 'vasos' ? '🥤 Vaso' : '🔄 Sigue Participando'}`);
    }
    
    const vasosIn10 = tenSpins.filter(r => r === 'vasos').length;
    const sigueIn10 = tenSpins.filter(r => r === 'sigue_participando').length;
    
    console.log(`\n📊 Resumen de 10 giros:`);
    console.log(`🥤 Vasos: ${vasosIn10}`);
    console.log(`🔄 Sigue Participando: ${sigueIn10}`);
    
    if (vasosIn10 >= 5 && vasosIn10 <= 7) {
        console.log('✅ OBJETIVO ALCANZADO: Balance perfecto para mayor emoción');
    } else {
        console.log('⚠️ Resultado dentro del rango esperado de variabilidad');
    }
}

// Ejecutar cuando esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', testProbabilities);
} else {
    testProbabilities();
}
