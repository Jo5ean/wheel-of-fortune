// Sistema de gestión de leads (actualizado para usar Firebase)
class LeadsSystem {
    constructor() {
        this.leads = [];
        this.currentUserData = null;
        this.storageKey = 'wheelLeads';
        // Usar Firebase como almacenamiento principal
        this.storage = null;
        this.loadLeads();
        this.initializeEvents();
    }

    // Cargar todos los leads desde sistema local
    async loadLeads() {
        try {
            console.log('📡 Cargando leads desde sistema local...');
            
            // Esperar a que el sistema local esté listo
            if (window.localStorageSystem && window.localStorageSystem.initialized) {
                this.storage = window.localStorageSystem;
                const result = this.storage.getAllLeads();
                this.leads = result.leads || [];
                console.log(`📊 Leads cargados: ${this.leads.length} registros (${result.storage})`);
            } else {
                // Fallback a localStorage tradicional
                console.log('⚠️ Sistema local no disponible, usando localStorage básico...');
                this.loadFromLocalStorage();
            }
            
        } catch (error) {
            console.error('❌ Error cargando leads:', error);
            this.loadFromLocalStorage();
        }
    }

    // Fallback: cargar desde localStorage tradicional
    loadFromLocalStorage() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            this.leads = stored ? JSON.parse(stored) : [];
            console.log(`💾 Leads cargados desde localStorage: ${this.leads.length} registros`);
        } catch (error) {
            console.error('Error cargando localStorage:', error);
            this.leads = [];
        }
    }

    // Guardar leads usando sistema local
    async saveLeads() {
        try {
            if (this.storage) {
                // Usar sistema local
                const result = await this.storage.addLead(this.currentUserData);
                if (result.success) {
                    this.leads = this.storage.leads;
                    console.log(`� Lead guardado: ${result.message} (${result.storage})`);
                    return true;
                } else {
                    throw new Error(result.error || 'Error guardando lead');
                }
            } else {
                // Fallback a localStorage tradicional
                localStorage.setItem(this.storageKey, JSON.stringify(this.leads));
                console.log(`💾 Backup local guardado: ${this.leads.length} registros`);
                return true;
            }
        } catch (error) {
            console.error('❌ Error guardando leads:', error);
            // Fallback final
            try {
                if (this.currentUserData) {
                    this.leads.unshift(this.currentUserData);
                }
                localStorage.setItem(this.storageKey, JSON.stringify(this.leads));
                return true;
            } catch (fallbackError) {
                console.error('❌ Error en fallback:', fallbackError);
                return false;
            }
        }
    }

    // Inicializar eventos del formulario
    initializeEvents() {
        const form = document.getElementById('userDataForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        // Validación en tiempo real
        const inputs = ['fullName', 'phone', 'email'];
        inputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.addEventListener('blur', () => this.validateField(inputId));
                input.addEventListener('input', () => this.clearFieldError(inputId));
            }
        });

        // Escuchar cuando el sistema local esté listo
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(() => {
                if (window.localStorageSystem && window.localStorageSystem.initialized) {
                    this.storage = window.localStorageSystem;
                    this.loadLeads();
                    console.log('🔗 Conectado al sistema local de almacenamiento');
                }
            }, 1000); // Dar tiempo para que se inicialice
        });
    }

    // Mostrar modal de captura de datos
    showModal() {
        const modal = document.getElementById('userDataModal');
        if (modal) {
            modal.style.display = 'flex';
            setTimeout(() => {
                modal.classList.add('show');
            }, 10);
            
            // Focus en el primer campo
            const firstInput = document.getElementById('fullName');
            if (firstInput) {
                setTimeout(() => firstInput.focus(), 300);
            }
        }
    }

    // Cerrar modal
    closeModal() {
        const modal = document.getElementById('userDataModal');
        if (modal) {
            modal.classList.remove('show');
            setTimeout(() => {
                modal.style.display = 'none';
                this.clearForm();
            }, 300);
        }
    }

    // Limpiar formulario
    clearForm() {
        const form = document.getElementById('userDataForm');
        if (form) {
            form.reset();
            this.clearAllErrors();
        }
    }

    // Validar campo individual
    validateField(fieldId) {
        const input = document.getElementById(fieldId);
        if (!input) return false;

        const value = input.value.trim();
        let isValid = true;
        let errorMessage = '';

        switch (fieldId) {
            case 'fullName':
                isValid = value.length >= 2 && /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(value);
                errorMessage = 'Ingresa un nombre válido (mínimo 2 caracteres, solo letras)';
                break;
            
            case 'phone':
                // Aceptar varios formatos de teléfono
                const phoneRegex = /^[\+]?[0-9\s\-\(\)]{8,20}$/;
                isValid = phoneRegex.test(value.replace(/\s+/g, ''));
                errorMessage = 'Ingresa un número de teléfono válido';
                break;
            
            case 'email':
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                isValid = emailRegex.test(value);
                errorMessage = 'Ingresa un correo electrónico válido';
                break;
        }

        if (!isValid) {
            this.showFieldError(fieldId, errorMessage);
        } else {
            this.clearFieldError(fieldId);
        }

        return isValid;
    }

    // Mostrar error en campo
    showFieldError(fieldId, message) {
        const input = document.getElementById(fieldId);
        const errorDiv = input.parentNode.querySelector('.error-message');
        
        input.classList.add('error');
        if (errorDiv) {
            errorDiv.textContent = message;
            errorDiv.style.display = 'block';
        }
    }

    // Limpiar error de campo
    clearFieldError(fieldId) {
        const input = document.getElementById(fieldId);
        const errorDiv = input.parentNode.querySelector('.error-message');
        
        input.classList.remove('error');
        if (errorDiv) {
            errorDiv.style.display = 'none';
        }
    }

    // Limpiar todos los errores
    clearAllErrors() {
        const inputs = ['fullName', 'phone', 'email'];
        inputs.forEach(inputId => this.clearFieldError(inputId));
    }

    // Validar formulario completo
    validateForm() {
        const fields = ['fullName', 'phone', 'email'];
        let isValid = true;

        fields.forEach(fieldId => {
            if (!this.validateField(fieldId)) {
                isValid = false;
            }
        });

        return isValid;
    }

    // Manejar envío del formulario
    handleFormSubmit(event) {
        event.preventDefault();
        
        if (!this.validateForm()) {
            return;
        }

        // Capturar datos del formulario
        const formData = new FormData(event.target);
        this.currentUserData = {
            id: this.generateLeadId(),
            fullName: formData.get('fullName').trim(),
            phone: formData.get('phone').trim(),
            email: formData.get('email').trim().toLowerCase(),
            timestamp: new Date().toISOString(),
            ipAddress: null, // Se podría implementar con una API
            userAgent: navigator.userAgent,
            prize: null, // Se llenará después del giro
            prizeTimestamp: null,
            source: 'wheel-of-fortune',
            eventDuration: '2-weeks'
        };

        console.log('👤 Datos de usuario capturados:', this.currentUserData);

        // Cerrar modal y proceder con el giro
        this.closeModal();
        this.proceedToSpin();
    }

    // Generar ID único para el lead
    generateLeadId() {
        return 'lead_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Proceder al giro de la rueda
    proceedToSpin() {
        if (window.wheelOfFortune && typeof window.wheelOfFortune.startSpin === 'function') {
            // Ejecutar el giro original
            window.wheelOfFortune.startSpin();
        } else {
            console.error('❌ Sistema de rueda no disponible');
        }
    }

    // Registrar premio ganado
    async registerPrize(prizeResult) {
        if (!this.currentUserData) {
            console.error('❌ No hay datos de usuario para registrar el premio');
            return;
        }

        // Completar datos del premio
        this.currentUserData.prize = {
            key: prizeResult.key,
            name: prizeResult.prize.name,
            icon: prizeResult.prize.icon,
            description: prizeResult.prize.description,
            isPhysicalPrize: prizeResult.isPhysicalPrize,
            stockRemaining: prizeResult.stockRemaining
        };
        this.currentUserData.prizeTimestamp = new Date().toISOString();

        // Guardar usando sistema local
        try {
            const saved = await this.saveLeads();
            if (saved) {
                console.log('� Lead guardado exitosamente en sistema local');
                
                // Recargar leads para sincronizar
                await this.loadLeads();
                
                // Notificar al sistema local sobre el premio ganado
                if (window.localStorageSystem) {
                    window.localStorageSystem.updatePrizeStatistics(prizeResult);
                }
                
            } else {
                throw new Error('Error guardando lead');
            }
        } catch (error) {
            console.error('❌ Error guardando lead:', error);
            // Fallback: agregar a array local
            this.leads.unshift(this.currentUserData);
            console.log('💾 Lead guardado solo localmente como fallback');
        }

        console.log('🏆 Lead registrado con premio:', this.currentUserData);

        // Limpiar datos actuales
        this.currentUserData = null;

        // Actualizar UI del admin si está visible
        if (window.prizeAdmin && typeof window.updateAdminUI === 'function') {
            window.updateAdminUI();
        }
    }

    // Obtener estadísticas de leads
    getLeadsStatistics() {
        if (this.storage) {
            // Usar estadísticas del sistema local
            return this.storage.getStatistics();
        }

        // Fallback: calcular estadísticas básicas
        const stats = {
            totalLeads: this.leads.length,
            leadsToday: 0,
            leadsThisWeek: 0,
            prizeDistribution: {},
            topPrizes: [],
            engagementData: {
                phoneProvided: 0,
                emailProvided: 0
            }
        };

        const today = new Date();
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

        this.leads.forEach(lead => {
            const leadDate = new Date(lead.timestamp);
            
            // Contar leads de hoy
            if (leadDate.toDateString() === today.toDateString()) {
                stats.leadsToday++;
            }
            
            // Contar leads de esta semana
            if (leadDate >= weekAgo) {
                stats.leadsThisWeek++;
            }

            // Distribución de premios
            if (lead.prize) {
                const prizeName = lead.prize.name;
                stats.prizeDistribution[prizeName] = (stats.prizeDistribution[prizeName] || 0) + 1;
            }

            // Datos de engagement
            if (lead.phone) stats.engagementData.phoneProvided++;
            if (lead.email) stats.engagementData.emailProvided++;
        });

        // Top premios más ganados
        stats.topPrizes = Object.entries(stats.prizeDistribution)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([prize, count]) => ({ prize, count }));

        return stats;
    }

    // Sincronizar datos manualmente
    async syncData() {
        if (this.storage && this.storage.syncData) {
            const result = await this.storage.syncData();
            if (result.success) {
                this.leads = this.storage.leads;
                console.log(`🔄 Sincronización exitosa: ${result.count} leads`);
            }
            return result;
        }
        return { success: false, message: 'Sincronización no disponible' };
    }

    // Exportar leads como JSON
    exportLeadsJSON() {
        if (this.storage) {
            const exportResult = this.storage.exportData('json');
            if (exportResult.success) {
                const dataStr = JSON.stringify(exportResult.data, null, 2);
                const dataBlob = new Blob([dataStr], { type: 'application/json' });
                const url = URL.createObjectURL(dataBlob);

                const link = document.createElement('a');
                link.href = url;
                link.download = exportResult.filename;
                link.click();

                URL.revokeObjectURL(url);
                console.log('📁 Leads exportados en formato JSON');
                return;
            }
        }

        // Fallback: exportación básica
        const exportData = {
            exportDate: new Date().toISOString(),
            totalLeads: this.leads.length,
            leads: this.leads,
            statistics: this.getLeadsStatistics()
        };

        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `wheel-leads-${new Date().toISOString().split('T')[0]}.json`;
        link.click();

        URL.revokeObjectURL(url);
        console.log('📁 Leads exportados en formato JSON');
    }

    // Exportar leads como Excel (CSV compatible con Google Sheets) - MEJORADO
    exportLeadsExcel() {
        if (this.leads.length === 0) {
            alert('No hay leads para exportar');
            return;
        }

        // Crear contenido CSV con formato profesional y claro
        const headers = [
            'ID Lead', 'Nombre Completo', 'Teléfono/WhatsApp', 'Email', 
            'Fecha Participación', 'Hora Participación', 'Premio Obtenido', 
            'Descripción del Premio', 'Tipo de Premio', 'Navegador Utilizado',
            'Estado del Lead', 'Observaciones'
        ];

        // Preparar datos con información más clara y útil
        const data = this.leads.map(lead => {
            const registroDate = new Date(lead.timestamp);
            const hasPrize = lead.prize && lead.prize.name !== 'Sigue Participando';
            const prizeType = lead.prize ? 
                (lead.prize.name === 'Sigue Participando' ? 'Sin Premio' : 
                 (lead.prize.isPhysicalPrize ? 'Premio Físico' : 'Premio Virtual')) : 'Sin Premio';
            
            return [
                lead.id,
                lead.fullName,
                lead.phone,
                lead.email,
                registroDate.toLocaleDateString('es-ES'),
                registroDate.toLocaleTimeString('es-ES'),
                lead.prize ? lead.prize.name : 'Sin premio',
                lead.prize && lead.prize.name !== 'Sigue Participando' ? 
                    (lead.prize.description || lead.prize.name) : 'No aplica',
                prizeType,
                this.getBrowserInfo(lead.userAgent),
                hasPrize ? 'GANADOR' : 'PARTICIPANTE',
                hasPrize ? 'Contactar para entrega de premio' : 'Lead para seguimiento comercial'
            ];
        });

        // Crear archivo CSV con BOM para UTF-8 y nombre más descriptivo
        this.createCSVFileImproved(headers, data);
    }

    // Función para extraer información del navegador de forma más legible
    getBrowserInfo(userAgent) {
        if (!userAgent) return 'Desconocido';
        
        // Detectar navegador principal
        if (userAgent.includes('Chrome')) return 'Chrome';
        if (userAgent.includes('Firefox')) return 'Firefox';
        if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) return 'Safari';
        if (userAgent.includes('Edge')) return 'Edge';
        if (userAgent.includes('Opera')) return 'Opera';
        
        return 'Otro';
    }

    // Exportar leads en formato compatible con Google Sheets
    exportForGoogleSheets() {
        if (this.leads.length === 0) {
            alert('No hay leads para exportar');
            return;
        }

        // Formato específico para Google Sheets
        const headers = [
            'Timestamp', 'Nombre Completo', 'Email', 'Teléfono', 'Premio', 'Tipo Premio'
        ];

        const data = this.leads.map(lead => {
            const registroDate = new Date(lead.timestamp);
            
            return [
                registroDate.toLocaleString('es-ES'),
                lead.fullName,
                lead.email,
                lead.phone,
                lead.prize ? lead.prize.name : 'Sin premio',
                lead.prize ? (lead.prize.isPhysicalPrize ? 'Físico' : 'Virtual') : 'N/A'
            ];
        });

        // Crear archivo CSV optimizado para Google Sheets
        this.createGoogleSheetsCSV(headers, data);
    }

    // Crear archivo CSV optimizado para Google Sheets
    createGoogleSheetsCSV(headers, data) {
        // Para Google Sheets, usar separador de punto y coma si el idioma del sistema es español
        const separator = ','; // Google Sheets detecta automáticamente
        
        const escapeCSVField = (field) => {
            const str = String(field);
            if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
                return '"' + str.replace(/"/g, '""') + '"';
            }
            return str;
        };

        let csvContent = '';
        
        // BOM para UTF-8
        csvContent += '\uFEFF';
        
        // Encabezados
        csvContent += headers.map(escapeCSVField).join(separator) + '\n';
        
        // Datos
        csvContent += data.map(row => 
            row.map(escapeCSVField).join(separator)
        ).join('\n');

        // Crear blob y descargar
        const blob = new Blob([csvContent], { 
            type: 'text/csv;charset=utf-8;' 
        });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `rueda-fortuna-google-sheets-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();

        URL.revokeObjectURL(url);
        console.log('📊 Leads exportados para Google Sheets');
    }

    // Función mejorada para crear estadísticas exportables
    exportStatistics() {
        const stats = this.getLeadsStatistics();
        
        const reportData = {
            generatedAt: new Date().toLocaleString('es-ES'),
            summary: {
                totalLeads: stats.total || stats.totalLeads,
                leadsToday: stats.today || stats.leadsToday,
                leadsThisWeek: stats.week || stats.leadsThisWeek
            },
            prizeDistribution: stats.prizeDistribution || stats.prizes?.distribution,
            topPrizes: stats.topPrizes || stats.prizes?.topPrizes,
            engagement: stats.engagementData || stats.engagement,
            dailyBreakdown: this.getDailyBreakdown(),
            storage: stats.storage || { type: 'localStorage', status: 'offline' }
        };

        const dataStr = JSON.stringify(reportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `estadisticas-rueda-${new Date().toISOString().split('T')[0]}.json`;
        link.click();

        URL.revokeObjectURL(url);
        console.log('📈 Estadísticas exportadas');
    }

    // Obtener desglose diario de participación
    getDailyBreakdown() {
        const breakdown = {};
        
        this.leads.forEach(lead => {
            const date = new Date(lead.timestamp).toLocaleDateString('es-ES');
            if (!breakdown[date]) {
                breakdown[date] = { total: 0, prizes: {} };
            }
            breakdown[date].total++;
            
            if (lead.prize) {
                const prizeName = lead.prize.name;
                breakdown[date].prizes[prizeName] = (breakdown[date].prizes[prizeName] || 0) + 1;
            }
        });
        
        return breakdown;
    }

    // Crear archivo CSV con formato compatible con Excel
    createCSVFile(headers, data) {
        // Función para escapar campos CSV
        const escapeCSVField = (field) => {
            const str = String(field);
            // Si contiene comas, comillas o saltos de línea, necesita ser escapado
            if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
                return '"' + str.replace(/"/g, '""') + '"';
            }
            return str;
        };

        // Crear contenido CSV
        let csvContent = '';
        
        // Agregar BOM para UTF-8 (para que Excel reconozca acentos)
        csvContent += '\uFEFF';
        
        // Agregar encabezados
        csvContent += headers.map(escapeCSVField).join(',') + '\n';
        
        // Agregar datos
        csvContent += data.map(row => 
            row.map(escapeCSVField).join(',')
        ).join('\n');

        // Crear blob y descargar
        const blob = new Blob([csvContent], { 
            type: 'text/csv;charset=utf-8;' 
        });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `leads-rueda-fortuna-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();

        URL.revokeObjectURL(url);
        console.log('📊 Leads exportados en formato CSV (compatible con Excel)');
    }

    // Crear archivo CSV mejorado con información más clara y profesional
    createCSVFileImproved(headers, data) {
        // Función para escapar campos CSV
        const escapeCSVField = (field) => {
            const str = String(field);
            // Si contiene comas, comillas o saltos de línea, necesita ser escapado
            if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
                return '"' + str.replace(/"/g, '""') + '"';
            }
            return str;
        };

        // Crear contenido CSV con información adicional
        let csvContent = '';
        
        // Agregar BOM para UTF-8 (para que Excel reconozca acentos)
        csvContent += '\uFEFF';
        
        // Agregar información del reporte
        const now = new Date();
        csvContent += `"REPORTE DE LEADS - RUEDA DE LA FORTUNA UCASAL"\n`;
        csvContent += `"Generado el: ${now.toLocaleDateString('es-ES')} a las ${now.toLocaleTimeString('es-ES')}"\n`;
        csvContent += `"Total de registros: ${data.length}"\n`;
        csvContent += `"Ganadores: ${data.filter(row => row[10] === 'GANADOR').length}"\n`;
        csvContent += `"Participantes: ${data.filter(row => row[10] === 'PARTICIPANTE').length}"\n`;
        csvContent += '\n'; // Línea vacía
        
        // Agregar encabezados
        csvContent += headers.map(escapeCSVField).join(',') + '\n';
        
        // Agregar datos
        csvContent += data.map(row => 
            row.map(escapeCSVField).join(',')
        ).join('\n');

        // Crear blob y descargar
        const blob = new Blob([csvContent], { 
            type: 'text/csv;charset=utf-8;' 
        });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `LEADS-UCASAL-RuedaFortuna-${now.toISOString().split('T')[0]}.csv`;
        link.click();

        URL.revokeObjectURL(url);
        console.log('📊 Leads exportados en formato CSV mejorado (compatible con Excel)');
    }

    // Limpiar todos los leads (con confirmación)
    clearAllLeads() {
        if (confirm('⚠️ ¿Estás seguro de que quieres eliminar TODOS los leads? Esta acción eliminará todos los datos locales.')) {
            if (this.storage && this.storage.clearAllLeads) {
                this.storage.clearAllLeads().then(result => {
                    if (result.success) {
                        this.leads = [];
                        console.log('🗑️ Todos los leads han sido eliminados del sistema local');
                    } else {
                        console.error('❌ Error eliminando leads:', result.error);
                    }
                });
            } else {
                this.leads = [];
                localStorage.removeItem(this.storageKey);
                console.log('🗑️ Todos los leads locales han sido eliminados');
            }
            
            if (window.prizeAdmin && typeof window.updateAdminUI === 'function') {
                window.updateAdminUI();
            }
        }
    }

    // Obtener lead por ID
    getLeadById(leadId) {
        if (this.storage && this.storage.getLeadById) {
            return this.storage.getLeadById(leadId);
        }
        return this.leads.find(lead => lead.id === leadId);
    }

    // Filtrar leads por criterios
    filterLeads(criteria) {
        if (this.storage && this.storage.filterLeads) {
            return this.storage.filterLeads(criteria);
        }

        // Fallback: filtrado básico
        return this.leads.filter(lead => {
            let matches = true;

            if (criteria.dateFrom) {
                matches = matches && new Date(lead.timestamp) >= new Date(criteria.dateFrom);
            }

            if (criteria.dateTo) {
                matches = matches && new Date(lead.timestamp) <= new Date(criteria.dateTo);
            }

            if (criteria.prize) {
                matches = matches && lead.prize && lead.prize.name.toLowerCase().includes(criteria.prize.toLowerCase());
            }

            if (criteria.name) {
                matches = matches && lead.fullName.toLowerCase().includes(criteria.name.toLowerCase());
            }

            return matches;
        });
    }
}

// Crear instancia global del sistema de leads
window.userLeads = new LeadsSystem();

console.log('📋 Sistema de leads inicializado (con Firebase)'); 