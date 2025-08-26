// Script temporal para limpiar localStorage y verificar la configuración de Virasoro
console.log('🧹 Limpiando localStorage obsoleto de Gobernador Virasoro...');

// Limpiar localStorage completamente
localStorage.removeItem('wheelOfFortune_inventory');
localStorage.removeItem('wheelLeads');
localStorage.clear();

console.log('✅ localStorage limpiado');

// Función para verificar configuración cuando el sistema esté listo
function verifyVirasoroConfig() {
    if (!window.prizeSystem || !window.prizeSystem.inventory) {
        setTimeout(verifyVirasoroConfig, 1000);
        return;
    }
    
    console.log('🔍 Verificando configuración de Gobernador Virasoro...');
    
    const inventory = window.prizeSystem.inventory;
    const prizes = Object.keys(inventory.prizes);
    
    console.log('📦 Premios disponibles:', prizes);
    
    if (prizes.length === 2 && prizes.includes('vasos') && prizes.includes('sigue_participando')) {
        console.log('✅ CORRECTO: Solo 2 premios (vasos + sigue_participando)');
    } else {
        console.log('❌ ERROR: Configuración incorrecta. Premios encontrados:', prizes);
    }
    
    // Verificar sectores de la rueda
    const sectors = window.prizeSystem.getWheelSectors();
    console.log('🎡 Sectores de la rueda:');
    sectors.forEach((sector, i) => {
        console.log(`  Sector ${i}: ${sector.label} (${sector.id})`);
    });
    
    if (sectors.length === 6) {
        const vasosSectors = sectors.filter(s => s.id === 'vasos').length;
        const sigueSectors = sectors.filter(s => s.id === 'sigue_participando').length;
        
        if (vasosSectors === 3 && sigueSectors === 3) {
            console.log('✅ CORRECTO: 6 sectores (3 vasos + 3 sigue participando)');
        } else {
            console.log('❌ ERROR: Distribución incorrecta de sectores');
        }
    } else {
        console.log('❌ ERROR: Debería haber 6 sectores, encontrados:', sectors.length);
    }
    
    console.log('🔧 Configuración verificada. Recarga la página para aplicar cambios.');
}

// Ejecutar verificación
verifyVirasoroConfig();
