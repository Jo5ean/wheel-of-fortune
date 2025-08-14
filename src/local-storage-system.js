// Sistema de almacenamiento 100% local - Reemplazo completo de Firebase
class LocalStorageSystem {
    constructor() {
        this.leads = [];
        this.initialized = false;
        this.storageKey = 'ucasal_wheel_leads_local';
        this.backupKey = 'ucasal_wheel_backup';
        this.statisticsKey = 'ucasal_wheel_statistics';
        
        this.init();
    }

    // Inicializar sistema local
    async init() {
        try {
            await this.loadLeads();
            this.initialized = true;
            console.log('💾 Sistema de almacenamiento local inicializado correctamente');
            console.log(`📊 Leads cargados: ${this.leads.length}`);
            
            // Configurar backup automático cada 10 minutos
            this.setupAutoBackup();
            
        } catch (error) {
            console.error('❌ Error inicializando sistema local:', error);
            this.leads = [];
            this.initialized = true;
        }
    }

    // Cargar leads desde localStorage
    async loadLeads() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                const data = JSON.parse(stored);
                this.leads = data.leads || [];
                console.log(`💾 Cargados ${this.leads.length} leads desde localStorage`);
            } else {
                this.leads = [];
                console.log('📝 Iniciando con lista vacía de leads');
            }
        } catch (error) {
            console.error('❌ Error cargando desde localStorage:', error);
            this.leads = [];
        }
    }

    // Guardar leads en localStorage
    saveLeads() {
        try {
            const dataToSave = {
                leads: this.leads,
                lastUpdated: new Date().toISOString(),
                source: 'localStorage',
                version: '4.0.0-local'
            };
            
            localStorage.setItem(this.storageKey, JSON.stringify(dataToSave));
            
            // Actualizar estadísticas
            this.updateStatistics();
            
            return true;
        } catch (error) {
            console.error('❌ Error guardando en localStorage:', error);
            return false;
        }
    }

    // Agregar nuevo lead
    async addLead(leadData) {
        try {
            // Validar datos
            if (!leadData.id || !leadData.fullName || !leadData.timestamp) {
                throw new Error('Datos de lead incompletos');
            }

            // Verificar si el lead ya existe
            const existingIndex = this.leads.findIndex(lead => lead.id === leadData.id);
            
            if (existingIndex !== -1) {
                // Actualizar lead existente
                this.leads[existingIndex] = leadData;
            } else {
                // Agregar nuevo lead al inicio
                this.leads.unshift(leadData);
            }

            // Guardar cambios
            const saved = this.saveLeads();
            
            if (saved) {
                console.log(`💾 Lead guardado localmente: ${leadData.fullName}`);
                return {
                    success: true,
                    message: 'Lead guardado correctamente',
                    lead: leadData,
                    total: this.leads.length,
                    storage: 'localStorage'
                };
            } else {
                throw new Error('Error guardando en localStorage');
            }

        } catch (error) {
            console.error('❌ Error guardando lead:', error);
            return {
                success: false,
                error: error.message,
                total: this.leads.length
            };
        }
    }

    // Obtener todos los leads
    getAllLeads() {
        return {
            success: true,
            leads: this.leads,
            count: this.leads.length,
            storage: 'localStorage',
            lastUpdated: new Date().toISOString()
        };
    }

    // Obtener estadísticas completas
    getStatistics() {
        const today = new Date();
        const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

        let todayCount = 0;
        let yesterdayCount = 0;
        let weekCount = 0;
        let prizesCount = 0;
        let physicalPrizes = 0;
        let virtualPrizes = 0;
        let totalSpins = 0;
        let sigueParticipandoCount = 0;
        const prizeDistribution = {};
        const dailyStats = {};
        const hourlyStats = {};
        const deviceStats = {};
        const conversionByHour = {};

        this.leads.forEach(lead => {
            const leadDate = new Date(lead.timestamp);
            const dateStr = leadDate.toLocaleDateString('es-ES');
            const hourStr = leadDate.getHours();

            // Contar como giro (todos los leads representan un giro)
            totalSpins++;

            // Contadores por período
            if (leadDate.toDateString() === today.toDateString()) {
                todayCount++;
            }
            if (leadDate.toDateString() === yesterday.toDateString()) {
                yesterdayCount++;
            }
            if (leadDate >= weekAgo) {
                weekCount++;
            }

            // Estadísticas de premios
            if (lead.prize) {
                const prizeName = lead.prize.name;
                prizeDistribution[prizeName] = (prizeDistribution[prizeName] || 0) + 1;

                if (prizeName === 'Sigue Participando') {
                    sigueParticipandoCount++;
                } else {
                    prizesCount++;
                    if (lead.prize.isPhysicalPrize) {
                        physicalPrizes++;
                    } else {
                        virtualPrizes++;
                    }
                }
            }

            // Estadísticas diarias
            dailyStats[dateStr] = (dailyStats[dateStr] || 0) + 1;

            // Estadísticas por hora
            hourlyStats[hourStr] = (hourlyStats[hourStr] || 0) + 1;

            // Estadísticas de dispositivos (basado en userAgent)
            const deviceType = this.getDeviceType(lead.userAgent);
            deviceStats[deviceType] = (deviceStats[deviceType] || 0) + 1;

            // Conversión por hora (premios reales ganados por hora)
            if (lead.prize && lead.prize.name !== 'Sigue Participando') {
                conversionByHour[hourStr] = (conversionByHour[hourStr] || 0) + 1;
            }
        });

        const topPrizes = Object.entries(prizeDistribution)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([prize, count]) => ({ prize, count }));

        // Encontrar hora pico
        const peakHour = Object.entries(hourlyStats)
            .sort((a, b) => b[1] - a[1])[0];

        // Calcular tendencia (comparar últimos 3 días vs anteriores)
        const last3Days = this.leads.filter(lead => 
            new Date(lead.timestamp) >= new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000)
        ).length;
        
        const previous3Days = this.leads.filter(lead => {
            const leadDate = new Date(lead.timestamp);
            return leadDate >= new Date(today.getTime() - 6 * 24 * 60 * 60 * 1000) && 
                   leadDate < new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000);
        }).length;

        const trend = previous3Days > 0 ? ((last3Days - previous3Days) / previous3Days * 100).toFixed(1) : '0';

        const statistics = {
            total: this.leads.length,
            today: todayCount,
            yesterday: yesterdayCount,
            week: weekCount,
            spins: {
                total: totalSpins,
                withPrizes: prizesCount,
                withoutPrizes: sigueParticipandoCount,
                successRate: totalSpins > 0 ? ((prizesCount / totalSpins) * 100).toFixed(1) : '0'
            },
            prizes: {
                total: prizesCount,
                physical: physicalPrizes,
                virtual: virtualPrizes,
                distribution: prizeDistribution,
                topPrizes
            },
            engagement: {
                conversionRate: totalSpins > 0 ? (prizesCount / totalSpins * 100).toFixed(2) : 0,
                avgPerDay: Object.keys(dailyStats).length > 0 ? (totalSpins / Object.keys(dailyStats).length).toFixed(1) : 0,
                peakHour: peakHour ? `${peakHour[0]}:00 (${peakHour[1]} participantes)` : 'N/A',
                trend: `${trend >= 0 ? '+' : ''}${trend}%`
            },
            breakdown: {
                daily: dailyStats,
                hourly: hourlyStats,
                devices: deviceStats,
                conversionByHour: conversionByHour
            },
            analysis: {
                mostActiveDay: this.getMostActiveDay(dailyStats),
                averageSessionDuration: '2-3 minutos', // Estimado
                returnUsers: this.getReturnUsers(),
                popularTimeSlots: this.getPopularTimeSlots(hourlyStats)
            },
            storage: {
                type: 'localStorage',
                status: 'local'
            },
            lastUpdated: new Date().toISOString()
        };

        // Guardar estadísticas actualizadas
        this.saveStatistics(statistics);
        
        return statistics;
    }

    // Guardar estadísticas
    saveStatistics(stats) {
        try {
            localStorage.setItem(this.statisticsKey, JSON.stringify(stats));
        } catch (error) {
            console.warn('⚠️ Error guardando estadísticas:', error);
        }
    }

    // Actualizar estadísticas
    updateStatistics() {
        const stats = this.getStatistics();
        this.saveStatistics(stats);
    }

    // Sincronizar datos (simulado - solo recarga local)
    async syncData() {
        try {
            console.log('🔄 Sincronizando datos locales...');
            await this.loadLeads();
            return { 
                success: true, 
                message: 'Datos locales sincronizados correctamente',
                count: this.leads.length 
            };
        } catch (error) {
            console.error('❌ Error sincronizando datos locales:', error);
            return { 
                success: false, 
                message: 'Error en sincronización local',
                error: error.message 
            };
        }
    }

    // Exportar datos
    exportData(format = 'json') {
        const exportData = {
            exportDate: new Date().toISOString(),
            format: format,
            source: 'Rueda de la Fortuna UCASAL - Sistema Local',
            storage: 'localStorage',
            statistics: this.getStatistics(),
            leads: this.leads
        };

        return {
            success: true,
            data: exportData,
            filename: `ucasal-leads-local-${new Date().toISOString().split('T')[0]}.${format}`
        };
    }

    // Limpiar todos los leads
    async clearAllLeads() {
        try {
            this.leads = [];
            
            // Limpiar localStorage
            localStorage.removeItem(this.storageKey);
            localStorage.removeItem(this.statisticsKey);
            localStorage.removeItem(this.backupKey);
            
            // Guardar estado vacío
            this.saveLeads();
            
            console.log('🗑️ Todos los datos locales eliminados');
            
            return { 
                success: true, 
                message: 'Todos los datos eliminados correctamente' 
            };
            
        } catch (error) {
            console.error('❌ Error eliminando datos:', error);
            return { 
                success: false, 
                error: error.message 
            };
        }
    }

    // Información del sistema
    getSystemInfo() {
        return {
            initialized: this.initialized,
            localEnabled: true,
            leadsCount: this.leads.length,
            storage: {
                primary: 'localStorage',
                status: 'local'
            },
            version: '4.0.0-local'
        };
    }

    // Configurar backup automático
    setupAutoBackup() {
        // Backup cada 10 minutos
        setInterval(() => {
            this.createAutoBackup();
        }, 600000); // 10 minutos

        console.log('⏰ Backup automático configurado cada 10 minutos');
    }

    // Crear backup automático
    createAutoBackup() {
        try {
            if (this.leads.length === 0) return;

            const backupData = {
                timestamp: new Date().toISOString(),
                leads: this.leads,
                statistics: this.getStatistics(),
                version: '4.0.0-local'
            };

            const backupKey = `${this.backupKey}_${Date.now()}`;
            localStorage.setItem(backupKey, JSON.stringify(backupData));

            // Mantener solo los últimos 10 backups
            this.cleanOldBackups();

            console.log('💾 Backup automático creado:', backupKey);
        } catch (error) {
            console.warn('⚠️ Error creando backup automático:', error);
        }
    }

    // Limpiar backups antiguos
    cleanOldBackups() {
        try {
            const backupKeys = [];
            
            // Encontrar todas las claves de backup
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith(this.backupKey + '_')) {
                    backupKeys.push(key);
                }
            }

            // Ordenar por timestamp (más reciente primero)
            backupKeys.sort((a, b) => {
                const timeA = parseInt(a.split('_').pop());
                const timeB = parseInt(b.split('_').pop());
                return timeB - timeA;
            });

            // Eliminar backups antiguos (mantener solo los últimos 10)
            if (backupKeys.length > 10) {
                const toDelete = backupKeys.slice(10);
                toDelete.forEach(key => {
                    localStorage.removeItem(key);
                });
                console.log(`🧹 Eliminados ${toDelete.length} backups antiguos`);
            }

        } catch (error) {
            console.warn('⚠️ Error limpiando backups antiguos:', error);
        }
    }

    // Obtener lista de backups disponibles
    getAvailableBackups() {
        const backups = [];
        
        try {
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith(this.backupKey + '_')) {
                    const data = JSON.parse(localStorage.getItem(key));
                    const timestamp = parseInt(key.split('_').pop());
                    
                    backups.push({
                        key: key,
                        timestamp: new Date(timestamp),
                        leadsCount: data.leads ? data.leads.length : 0,
                        size: JSON.stringify(data).length
                    });
                }
            }

            // Ordenar por timestamp (más reciente primero)
            backups.sort((a, b) => b.timestamp - a.timestamp);

        } catch (error) {
            console.error('❌ Error obteniendo backups:', error);
        }

        return backups;
    }

    // Restaurar desde backup
    async restoreFromBackup(backupKey) {
        try {
            const backupData = localStorage.getItem(backupKey);
            if (!backupData) {
                throw new Error('Backup no encontrado');
            }

            const data = JSON.parse(backupData);
            this.leads = data.leads || [];
            
            // Guardar datos restaurados
            this.saveLeads();

            console.log(`🔄 Datos restaurados desde backup: ${this.leads.length} leads`);
            
            return {
                success: true,
                message: `Datos restaurados correctamente: ${this.leads.length} leads`,
                leadsCount: this.leads.length
            };

        } catch (error) {
            console.error('❌ Error restaurando backup:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Importar datos desde archivo JSON
    async importFromJSON(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            
            // Validar estructura de datos
            if (!data.leads || !Array.isArray(data.leads)) {
                throw new Error('Formato de archivo inválido');
            }

            // Fusionar con datos existentes o reemplazar
            const confirmReplace = confirm(
                `¿Reemplazar ${this.leads.length} leads actuales con ${data.leads.length} leads del archivo?`
            );

            if (confirmReplace) {
                this.leads = data.leads;
            } else {
                // Fusionar, evitando duplicados
                data.leads.forEach(importedLead => {
                    const exists = this.leads.find(lead => lead.id === importedLead.id);
                    if (!exists) {
                        this.leads.push(importedLead);
                    }
                });
            }

            // Guardar cambios
            this.saveLeads();

            return {
                success: true,
                message: `Datos importados correctamente: ${this.leads.length} leads totales`,
                leadsCount: this.leads.length
            };

        } catch (error) {
            console.error('❌ Error importando datos:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Actualizar estadísticas de premios (llamado cuando se gana un premio)
    updatePrizeStatistics(prizeResult) {
        try {
            console.log('📊 Actualizando estadísticas de premios:', prizeResult);
            
            // Las estadísticas se actualizarán automáticamente la próxima vez que se llame getStatistics()
            // porque ahora se calculan dinámicamente desde los leads
            
            this.updateStatistics();
            
        } catch (error) {
            console.warn('⚠️ Error actualizando estadísticas de premios:', error);
        }
    }

    // Obtener tipo de dispositivo desde userAgent
    getDeviceType(userAgent) {
        if (!userAgent) return 'Desconocido';
        
        if (/Mobile|Android|iPhone|iPad/.test(userAgent)) {
            if (/iPad/.test(userAgent)) return 'Tablet';
            return 'Móvil';
        }
        
        if (/Windows NT|Mac OS|Linux/.test(userAgent)) {
            return 'Desktop';
        }
        
        return 'Otro';
    }

    // Obtener día más activo
    getMostActiveDay(dailyStats) {
        if (Object.keys(dailyStats).length === 0) return 'N/A';
        
        const sortedDays = Object.entries(dailyStats)
            .sort((a, b) => b[1] - a[1]);
        
        return `${sortedDays[0][0]} (${sortedDays[0][1]} participantes)`;
    }

    // Calcular usuarios que vuelven (aproximado basado en email)
    getReturnUsers() {
        const emailCounts = {};
        
        this.leads.forEach(lead => {
            if (lead.email) {
                emailCounts[lead.email] = (emailCounts[lead.email] || 0) + 1;
            }
        });
        
        const returnUsers = Object.values(emailCounts).filter(count => count > 1).length;
        const uniqueUsers = Object.keys(emailCounts).length;
        
        return uniqueUsers > 0 ? 
            `${returnUsers} de ${uniqueUsers} (${((returnUsers/uniqueUsers)*100).toFixed(1)}%)` : 
            'N/A';
    }

    // Obtener franjas horarias más populares
    getPopularTimeSlots(hourlyStats) {
        if (Object.keys(hourlyStats).length === 0) return 'N/A';
        
        const timeSlots = {
            'Mañana (6-12h)': 0,
            'Tarde (12-18h)': 0,
            'Noche (18-24h)': 0,
            'Madrugada (0-6h)': 0
        };
        
        Object.entries(hourlyStats).forEach(([hour, count]) => {
            const h = parseInt(hour);
            if (h >= 6 && h < 12) timeSlots['Mañana (6-12h)'] += count;
            else if (h >= 12 && h < 18) timeSlots['Tarde (12-18h)'] += count;
            else if (h >= 18 && h < 24) timeSlots['Noche (18-24h)'] += count;
            else timeSlots['Madrugada (0-6h)'] += count;
        });
        
        const mostPopular = Object.entries(timeSlots)
            .sort((a, b) => b[1] - a[1])[0];
        
        return `${mostPopular[0]} - ${mostPopular[1]} participantes`;
    }
}

// Crear instancia global
window.localStorageSystem = new LocalStorageSystem();

// Mantener compatibilidad con nombres anteriores
window.firebaseStorage = window.localStorageSystem;
window.leadsStorage = window.localStorageSystem;

console.log('💾 Sistema de almacenamiento local cargado - 100% independiente');
