// Sistema de almacenamiento con Firebase (sin PHP, sin servidor propio)
class FirebaseStorage {
    constructor() {
        this.leads = [];
        this.initialized = false;
        this.useFirebase = true;
        this.fallbackKey = 'ucasal_wheel_leads_local';
        
        // Configuración de Firebase (configuración real de tu proyecto)
        this.firebaseConfig = {
            apiKey: "AIzaSyAGJxADmRwTfGXfTclLBsabwZQr13m5zuQ",
            authDomain: "ucasal-wheel.firebaseapp.com",
            projectId: "ucasal-wheel",
            storageBucket: "ucasal-wheel.firebasestorage.app",
            messagingSenderId: "624310846481",
            appId: "1:624310846481:web:09c9df47aaf6e82bb55db0"
        };
        
        this.init();
    }

    // Inicializar Firebase o fallback a localStorage
    async init() {
        try {
            // Intentar cargar Firebase
            await this.loadFirebaseSDK();
            await this.initializeFirebase();
            console.log('🔥 Firebase inicializado correctamente');
            this.useFirebase = true;
        } catch (error) {
            console.warn('⚠️ Firebase no disponible, usando localStorage:', error);
            this.useFirebase = false;
        }
        
        await this.loadLeads();
        this.initialized = true;
        console.log(`📊 Sistema inicializado (${this.useFirebase ? 'Firebase' : 'localStorage'})`);
    }

    // Cargar SDK de Firebase dinámicamente
    async loadFirebaseSDK() {
        return new Promise((resolve, reject) => {
            // Verificar si Firebase ya está cargado
            if (typeof firebase !== 'undefined') {
                resolve();
                return;
            }

            // Cargar Firebase desde CDN
            const script = document.createElement('script');
            script.src = 'https://www.gstatic.com/firebasejs/9.0.0/firebase-app-compat.js';
            script.onload = () => {
                const firestoreScript = document.createElement('script');
                firestoreScript.src = 'https://www.gstatic.com/firebasejs/9.0.0/firebase-firestore-compat.js';
                firestoreScript.onload = resolve;
                firestoreScript.onerror = reject;
                document.head.appendChild(firestoreScript);
            };
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    // Inicializar Firebase
    async initializeFirebase() {
        if (typeof firebase === 'undefined') {
            throw new Error('Firebase SDK no cargado');
        }

        // Inicializar Firebase solo si no está inicializado
        if (!firebase.apps.length) {
            firebase.initializeApp(this.firebaseConfig);
        }

        this.db = firebase.firestore();
        this.collection = this.db.collection('wheel-leads');
    }

    // Cargar leads desde Firebase o localStorage
    async loadLeads() {
        if (this.useFirebase) {
            try {
                const snapshot = await this.collection.orderBy('timestamp', 'desc').get();
                this.leads = [];
                snapshot.forEach(doc => {
                    this.leads.push({
                        firebaseId: doc.id,
                        ...doc.data()
                    });
                });
                console.log(`🔥 Cargados ${this.leads.length} leads desde Firebase`);
                
                // Backup en localStorage
                this.saveToLocalStorage();
                
            } catch (error) {
                console.error('❌ Error cargando desde Firebase:', error);
                this.loadFromLocalStorage();
            }
        } else {
            this.loadFromLocalStorage();
        }
    }

    // Fallback: cargar desde localStorage
    loadFromLocalStorage() {
        try {
            const stored = localStorage.getItem(this.fallbackKey);
            if (stored) {
                const data = JSON.parse(stored);
                this.leads = data.leads || [];
                console.log(`💾 Cargados ${this.leads.length} leads desde localStorage`);
            } else {
                this.leads = [];
                console.log('📝 Iniciando con lista vacía');
            }
        } catch (error) {
            console.error('❌ Error cargando localStorage:', error);
            this.leads = [];
        }
    }

    // Guardar en localStorage como backup
    saveToLocalStorage() {
        try {
            const dataToSave = {
                leads: this.leads,
                lastUpdated: new Date().toISOString(),
                source: this.useFirebase ? 'firebase' : 'localStorage'
            };
            localStorage.setItem(this.fallbackKey, JSON.stringify(dataToSave));
        } catch (error) {
            console.warn('⚠️ Error guardando en localStorage:', error);
        }
    }

    // Agregar nuevo lead
    async addLead(leadData) {
        try {
            // Validar datos
            if (!leadData.id || !leadData.fullName || !leadData.timestamp) {
                throw new Error('Datos de lead incompletos');
            }

            if (this.useFirebase) {
                // Limpiar datos undefined antes de guardar en Firebase
                const cleanData = this.cleanDataForFirebase(leadData);
                
                // Guardar en Firebase
                const docRef = await this.collection.add({
                    ...cleanData,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });
                
                // Agregar ID de Firebase al lead
                leadData.firebaseId = docRef.id;
                console.log(`🔥 Lead guardado en Firebase: ${leadData.fullName}`);
            }

            // Agregar a la lista local
            const existingIndex = this.leads.findIndex(lead => lead.id === leadData.id);
            if (existingIndex !== -1) {
                this.leads[existingIndex] = leadData;
            } else {
                this.leads.unshift(leadData); // Agregar al inicio
            }

            // Backup local
            this.saveToLocalStorage();

            return {
                success: true,
                message: 'Lead guardado correctamente',
                lead: leadData,
                total: this.leads.length,
                storage: this.useFirebase ? 'firebase' : 'localStorage'
            };

        } catch (error) {
            console.error('❌ Error guardando lead:', error);
            
            // Fallback: solo localStorage
            if (this.useFirebase) {
                console.log('💾 Guardando solo en localStorage como fallback');
                this.leads.unshift(leadData);
                this.saveToLocalStorage();
                
                return {
                    success: true,
                    message: 'Lead guardado (solo local)',
                    lead: leadData,
                    total: this.leads.length,
                    storage: 'localStorage-fallback'
                };
            }
            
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
            storage: this.useFirebase ? 'firebase' : 'localStorage',
            lastUpdated: new Date().toISOString()
        };
    }

    // Obtener estadísticas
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
        const prizeDistribution = {};
        const dailyStats = {};

        this.leads.forEach(lead => {
            const leadDate = new Date(lead.timestamp);
            const dateStr = leadDate.toLocaleDateString('es-ES');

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
                prizesCount++;
                const prizeName = lead.prize.name;
                prizeDistribution[prizeName] = (prizeDistribution[prizeName] || 0) + 1;

                if (lead.prize.isPhysicalPrize) {
                    physicalPrizes++;
                } else {
                    virtualPrizes++;
                }
            }

            // Estadísticas diarias
            dailyStats[dateStr] = (dailyStats[dateStr] || 0) + 1;
        });

        const topPrizes = Object.entries(prizeDistribution)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([prize, count]) => ({ prize, count }));

        return {
            total: this.leads.length,
            today: todayCount,
            yesterday: yesterdayCount,
            week: weekCount,
            prizes: {
                total: prizesCount,
                physical: physicalPrizes,
                virtual: virtualPrizes,
                distribution: prizeDistribution,
                topPrizes
            },
            engagement: {
                conversionRate: this.leads.length > 0 ? (prizesCount / this.leads.length * 100).toFixed(2) : 0,
                avgPerDay: Object.keys(dailyStats).length > 0 ? (this.leads.length / Object.keys(dailyStats).length).toFixed(1) : 0
            },
            breakdown: {
                daily: dailyStats
            },
            storage: {
                type: this.useFirebase ? 'firebase' : 'localStorage',
                status: this.useFirebase ? 'online' : 'offline'
            },
            lastUpdated: new Date().toISOString()
        };
    }

    // Sincronizar datos manualmente
    async syncData() {
        if (!this.useFirebase) {
            return { success: false, message: 'Firebase no disponible' };
        }

        try {
            console.log('🔄 Sincronizando datos...');
            await this.loadLeads();
            return { 
                success: true, 
                message: 'Datos sincronizados correctamente',
                count: this.leads.length 
            };
        } catch (error) {
            console.error('❌ Error sincronizando:', error);
            return { 
                success: false, 
                message: 'Error en sincronización',
                error: error.message 
            };
        }
    }

    // Exportar datos
    exportData(format = 'json') {
        const exportData = {
            exportDate: new Date().toISOString(),
            format: format,
            source: 'Rueda de la Fortuna UCASAL',
            storage: this.useFirebase ? 'Firebase' : 'localStorage',
            statistics: this.getStatistics(),
            leads: this.leads
        };

        return {
            success: true,
            data: exportData,
            filename: `ucasal-leads-${new Date().toISOString().split('T')[0]}.${format}`
        };
    }

    // Limpiar todos los datos
    async clearAllLeads() {
        if (!confirm('⚠️ PELIGRO: Esto eliminará TODOS los leads del servidor Firebase. ¿Continuar?')) {
            return { success: false, message: 'Operación cancelada' };
        }

        try {
            if (this.useFirebase) {
                // Eliminar de Firebase
                const batch = this.db.batch();
                const snapshot = await this.collection.get();
                snapshot.forEach(doc => {
                    batch.delete(doc.ref);
                });
                await batch.commit();
                console.log('🔥 Datos eliminados de Firebase');
            }

            // Limpiar local
            this.leads = [];
            localStorage.removeItem(this.fallbackKey);
            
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
            firebaseEnabled: this.useFirebase,
            leadsCount: this.leads.length,
            storage: {
                primary: this.useFirebase ? 'Firebase' : 'localStorage',
                status: this.useFirebase ? 'online' : 'offline'
            },
            version: '3.1.0-firebase'
        };
    }

    // Limpiar datos para Firebase (eliminar undefined)
    cleanDataForFirebase(data) {
        const cleaned = JSON.parse(JSON.stringify(data));
        
        // Función recursiva para limpiar undefined
        const removeUndefined = (obj) => {
            Object.keys(obj).forEach(key => {
                if (obj[key] === undefined) {
                    delete obj[key];
                } else if (obj[key] !== null && typeof obj[key] === 'object') {
                    removeUndefined(obj[key]);
                }
            });
            return obj;
        };
        
        return removeUndefined(cleaned);
    }

    // Configurar Firebase con credenciales reales
    setFirebaseConfig(config) {
        this.firebaseConfig = config;
        console.log('🔧 Configuración de Firebase actualizada');
        // Reinicializar con nueva configuración
        this.init();
    }
}

// Crear instancia global
window.firebaseStorage = new FirebaseStorage();

// Mantener compatibilidad
window.leadsStorage = window.firebaseStorage;

console.log('🔥 Sistema Firebase cargado'); 