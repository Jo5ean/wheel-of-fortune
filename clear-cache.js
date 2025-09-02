// Script para limpiar localStorage y forzar recarga del inventario actualizado
console.log('🧹 Limpiando cache del inventario...');

// Limpiar localStorage relacionado con premios
localStorage.removeItem('prizeInventory');
localStorage.removeItem('wheelLeads');
localStorage.removeItem('localStorageData');

// Forzar recarga del sistema de premios si existe
if (window.prizeSystem) {
    console.log('🔄 Forzando recarga del inventario...');
    window.prizeSystem.forceReloadInventory().then(() => {
        console.log('✅ Inventario actualizado exitosamente');
        
        // Actualizar panel de administración
        if (window.updateAdminUI) {
            window.updateAdminUI();
        }
        
        // Mostrar nuevo inventario en consola
        console.log('📦 Nuevo inventario cargado:');
        console.table(window.prizeSystem.inventory.prizes);
    });
} else {
    console.log('⚠️ Sistema de premios no disponible, recargando página...');
    window.location.reload();
}
