// Sistema de gestión de leads (actualizado para usar Firebase)
class LeadsSystem {
    constructor() {
        this.leads = [];
        this.currentUserData = null;
        this.storageKey = 'wheelLeads';
        // Usar Firebase como almacenamiento principal
        this.storage = null;
        this.loadLeads();
        
        // Inicializar eventos cuando el DOM esté listo
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initializeEvents());
        } else {
            // DOM ya está listo
            this.initializeEvents();
        }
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

    // Normalizar número de teléfono para comparaciones consistentes
    normalizePhone(phone) {
        if (!phone) return '';
        
        // Remover espacios, guiones, paréntesis, signos +
        let normalized = phone.replace(/[\s\-\(\)\+]/g, '');
        
        // Si empieza con 54 (Argentina), conservar
        // Si empieza con 9, agregar 54 al inicio
        // Si es número local, agregar código de país
        if (normalized.startsWith('549')) {
            return normalized;
        } else if (normalized.startsWith('54')) {
            return normalized;
        } else if (normalized.startsWith('9') && normalized.length >= 10) {
            return '54' + normalized;
        } else if (normalized.length >= 10 && !normalized.startsWith('54')) {
            return '549' + normalized;
        }
        
        return normalized;
    }

    // Normalizar email para comparaciones
    normalizeEmail(email) {
        if (!email) return '';
        return email.toLowerCase().trim();
    }

    // Verificar si un usuario ya participó anteriormente (SOLO POR EMAIL)
    checkExistingParticipation(phone, email) {
        const normalizedEmail = this.normalizeEmail(email);
        
        console.log(`🔍 Verificando participación previa por EMAIL...`);
        console.log(`📧 Email normalizado: ${normalizedEmail}`);
        
        const existingLead = this.leads.find(lead => {
            const leadEmail = this.normalizeEmail(lead.email);
            
            // Solo verificar coincidencia por email
            const emailMatch = leadEmail === normalizedEmail && normalizedEmail.includes('@');
            
            return emailMatch;
        });
        
        if (existingLead) {
            console.log(`❌ Usuario ya participó anteriormente:`, existingLead);
            return {
                hasParticipated: true,
                existingLead: existingLead,
                matchType: 'email',
                lastParticipation: existingLead.timestamp
            };
        }
        
        console.log(`✅ Usuario nuevo, puede participar`);
        return {
            hasParticipated: false,
            existingLead: null,
            matchType: null,
            lastParticipation: null
        };
    }

    // Mostrar advertencia de participación duplicada (sin bloquear el formulario)
    // Mostrar modal elegante de participación anterior con premio
    showDuplicateParticipationWarning(checkResult) {
        const { existingLead, lastParticipation } = checkResult;
        
        const participationDate = new Date(lastParticipation).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        // Obtener información del premio
        const prizeInfo = existingLead.prize ? {
            name: existingLead.prize.name,
            icon: existingLead.prize.icon || '🎁',
            description: existingLead.prize.description || existingLead.prize.name
        } : {
            name: 'Participaste anteriormente',
            icon: '🎯',
            description: 'Ya registramos tu participación'
        };
        
        const modalHTML = `
            <div class="previous-participation-modal" style="
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.7);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 10000;
                opacity: 0;
                transition: opacity 0.3s ease;
            ">
                <div class="previous-participation-content" style="
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    border-radius: 20px;
                    padding: 40px 30px;
                    text-align: center;
                    max-width: 400px;
                    width: 90%;
                    color: white;
                    box-shadow: 0 20px 40px rgba(0,0,0,0.3);
                    transform: scale(0.8);
                    transition: transform 0.3s ease;
                ">
                    <div style="font-size: 4em; margin-bottom: 20px;">
                        ${prizeInfo.icon}
                    </div>
                    
                    <h2 style="margin: 0 0 15px 0; font-size: 1.5em; font-weight: bold;">
                        ¡Ya Participaste Antes!
                    </h2>
                    
                    <div style="background: rgba(255,255,255,0.2); border-radius: 15px; padding: 20px; margin: 20px 0;">
                        <div style="font-size: 1.1em; margin-bottom: 8px;">
                            <strong>Tu premio fue:</strong>
                        </div>
                        <div style="font-size: 1.3em; font-weight: bold; margin-bottom: 10px;">
                            ${prizeInfo.name} ${prizeInfo.icon}
                        </div>
                        <div style="font-size: 0.9em; opacity: 0.9;">
                            ${participationDate}
                        </div>
                    </div>
                    
                    <div style="margin: 30px 0 10px 0;">
                        <button onclick="userLeads.closePreviousParticipationModal()" style="
                            background: rgba(255,255,255,0.9);
                            color: #667eea;
                            border: none;
                            padding: 15px 40px;
                            border-radius: 50px;
                            font-size: 1.1em;
                            font-weight: bold;
                            cursor: pointer;
                            transition: all 0.3s ease;
                            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
                        " onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 8px 25px rgba(0,0,0,0.3)'" 
                           onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 5px 15px rgba(0,0,0,0.2)'">
                            Continuar
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        // Crear y mostrar el modal
        const modalDiv = document.createElement('div');
        modalDiv.innerHTML = modalHTML;
        modalDiv.className = 'previous-participation-overlay';
        document.body.appendChild(modalDiv);
        
        // Animar entrada
        setTimeout(() => {
            const modal = modalDiv.querySelector('.previous-participation-modal');
            const content = modalDiv.querySelector('.previous-participation-content');
            if (modal && content) {
                modal.style.opacity = '1';
                content.style.transform = 'scale(1)';
            }
        }, 50);
        
        // Solo marcar el email con borde rojo (sin mensaje de texto)
        const emailInput = document.getElementById('email');
        if (emailInput) {
            emailInput.style.borderColor = '#e74c3c';
            emailInput.style.borderWidth = '2px';
        }
        
        console.log(`🎁 Modal de participación anterior mostrado - premio: ${prizeInfo.name}`);
    }

    // Cerrar modal de participación anterior y volver a la interfaz normal
    closePreviousParticipationModal() {
        const overlay = document.querySelector('.previous-participation-overlay');
        if (overlay) {
            const modal = overlay.querySelector('.previous-participation-modal');
            const content = overlay.querySelector('.previous-participation-content');
            
            // Animar salida
            if (modal && content) {
                modal.style.opacity = '0';
                content.style.transform = 'scale(0.8)';
            }
            
            // Remover del DOM después de la animación
            setTimeout(() => {
                overlay.remove();
            }, 300);
        }
        
        // Restaurar el borde del input email
        const emailInput = document.getElementById('email');
        if (emailInput) {
            emailInput.style.borderColor = '';
            emailInput.style.borderWidth = '';
        }
        
        console.log('🔙 Modal de participación anterior cerrado');
    }

    initializeEvents() {
        const form = document.getElementById('userDataForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        }

        // Validación en tiempo real para campos simples
        const simpleInputs = ['fullName'];
        simpleInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.addEventListener('blur', () => this.validateField(inputId));
                input.addEventListener('input', () => {
                    this.clearFieldError(inputId);
                });
            }
        });

        // Validación para campos de teléfono
        const phoneInputs = ['phoneArea', 'phoneNumber'];
        phoneInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.addEventListener('blur', () => this.validatePhoneFields());
                input.addEventListener('input', () => {
                    const errorElement = document.getElementById('phone-error');
                    if (errorElement) {
                        errorElement.style.display = 'none';
                    }
                });
            }
        });

        // Validación para campos de email
        const emailInputs = ['emailUser', 'emailDomain'];
        emailInputs.forEach(inputId => {
            const input = document.getElementById(inputId);
            if (input) {
                input.addEventListener('blur', () => this.validateEmailFields());
                input.addEventListener('input', () => {
                    const errorElement = document.getElementById('email-error');
                    if (errorElement) {
                        errorElement.style.display = 'none';
                    }
                });
            }
        });

        // Validación para situación académica
        const academicRadios = document.querySelectorAll('input[name="academicStatus"]');
        academicRadios.forEach(radio => {
            radio.addEventListener('change', () => this.validateAcademicStatus());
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
        const errorElements = document.querySelectorAll('.error-message');
        errorElements.forEach(error => {
            error.style.display = 'none';
        });
        
        const inputElements = document.querySelectorAll('input.error');
        inputElements.forEach(input => {
            input.classList.remove('error');
        });
    }

    // Validar formulario completo
    validateForm() {
        let isValid = true;

        // Validar nombre
        if (!this.validateField('fullName')) {
            isValid = false;
        }

        // Validar teléfono (área + número)
        if (!this.validatePhoneFields()) {
            isValid = false;
        }

        // Validar email (usuario + dominio)
        if (!this.validateEmailFields()) {
            isValid = false;
        }

        // Validar situación académica
        if (!this.validateAcademicStatus()) {
            isValid = false;
        }

        return isValid;
    }

    // Validar campos de teléfono
    validatePhoneFields() {
        const phoneArea = document.getElementById('phoneArea');
        const phoneNumber = document.getElementById('phoneNumber');
        const errorElement = document.getElementById('phone-error');
        
        const area = phoneArea.value.trim();
        const number = phoneNumber.value.trim();
        
        let isValid = true;
        let errorMessage = '';

        if (!area || area.length < 2) {
            errorMessage = 'Ingresa el código de área (ej: 11, 261)';
            isValid = false;
        } else if (!number || number.length < 6) {
            errorMessage = 'Ingresa un número válido (ej: 1234-5678)';
            isValid = false;
        } else if (!/^\d+$/.test(area)) {
            errorMessage = 'El código de área solo debe contener números';
            isValid = false;
        } else if (!/^[\d\-]+$/.test(number)) {
            errorMessage = 'El número solo debe contener números y guiones';
            isValid = false;
        }

        if (isValid) {
            phoneArea.classList.remove('error');
            phoneNumber.classList.remove('error');
            errorElement.style.display = 'none';
        } else {
            phoneArea.classList.add('error');
            phoneNumber.classList.add('error');
            errorElement.textContent = errorMessage;
            errorElement.style.display = 'block';
        }

        return isValid;
    }

    // Validar campos de email
    validateEmailFields() {
        const emailUser = document.getElementById('emailUser');
        const emailDomain = document.getElementById('emailDomain');
        const errorElement = document.getElementById('email-error');
        
        const user = emailUser.value.trim();
        const domain = emailDomain.value.trim();
        
        let isValid = true;
        let errorMessage = '';

        if (!user || user.length < 2) {
            errorMessage = 'Ingresa tu nombre de usuario (ej: tunombre)';
            isValid = false;
        } else if (!domain || domain.length < 4) {
            errorMessage = 'Ingresa un dominio válido (ej: gmail.com)';
            isValid = false;
        } else if (!/^[a-zA-Z0-9áéíóúüñÁÉÍÓÚÜÑ._+-]+$/.test(user)) {
            errorMessage = 'El usuario contiene caracteres no válidos';
            isValid = false;
        } else if (!/^[a-zA-Z0-9áéíóúüñÁÉÍÓÚÜÑ.-]+\.[a-zA-Z]{2,}$/.test(domain)) {
            errorMessage = 'Ingresa un dominio válido (ej: gmail.com, hotmail.com)';
            isValid = false;
        }

        if (isValid) {
            emailUser.classList.remove('error');
            emailDomain.classList.remove('error');
            errorElement.style.display = 'none';
        } else {
            emailUser.classList.add('error');
            emailDomain.classList.add('error');
            errorElement.textContent = errorMessage;
            errorElement.style.display = 'block';
        }

        return isValid;
    }

    // Validar situación académica
    validateAcademicStatus() {
        const academicRadios = document.querySelectorAll('input[name="academicStatus"]');
        const errorElement = document.getElementById('academic-error');
        
        const isSelected = Array.from(academicRadios).some(radio => radio.checked);
        
        if (isSelected) {
            errorElement.style.display = 'none';
            return true;
        } else {
            errorElement.textContent = 'Por favor selecciona tu situación académica';
            errorElement.style.display = 'block';
            return false;
        }
    }

    // Manejar envío del formulario
    handleFormSubmit(event) {
        event.preventDefault();
        
        if (!this.validateForm()) {
            return;
        }

        // Capturar datos del formulario
        const formData = new FormData(event.target);
        
        // Construir teléfono completo
        const phoneArea = formData.get('phoneArea').trim();
        const phoneNumber = formData.get('phoneNumber').trim();
        const phone = `+54 ${phoneArea} ${phoneNumber}`;
        
        // Construir email completo
        const emailUser = formData.get('emailUser').trim();
        const emailDomain = formData.get('emailDomain').trim();
        const email = `${emailUser}@${emailDomain}`.toLowerCase();
        
        // Obtener situación académica
        const academicStatus = formData.get('academicStatus');
        
        // 🔍 VERIFICAR PARTICIPACIÓN DUPLICADA (SOLO EMAIL)
        const participationCheck = this.checkExistingParticipation(phone, email);
        
        if (participationCheck.hasParticipated) {
            // Mostrar modal elegante con premio anterior
            this.showDuplicateParticipationWarning(participationCheck);
            return; // No proceder hasta que se cierre el modal
        }

        // ✅ Usuario nuevo - proceder con normalidad
        this.currentUserData = {
            id: this.generateLeadId(),
            fullName: formData.get('fullName').trim(),
            phone: phone,
            email: email,
            academicStatus: academicStatus,
            timestamp: new Date().toISOString(),
            ipAddress: null, // Se podría implementar con una API
            userAgent: navigator.userAgent,
            prize: null, // Se llenará después del giro
            prizeTimestamp: null,
            source: 'wheel-of-fortune',
            eventDuration: '2-weeks'
        };

        console.log('👤 Datos de usuario capturados (usuario nuevo):', this.currentUserData);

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

    // Exportar leads como Excel (CSV compatible) - VERSIÓN MEJORADA Y SIMPLIFICADA
    exportLeadsExcel() {
        if (this.leads.length === 0) {
            alert('No hay leads para exportar');
            return;
        }

        // Columnas simplificadas y más claras
        const headers = [
            'ID Lead', 'Nombre Completo', 'WhatsApp/Teléfono', 'Email', 
            'Fecha', 'Hora', 'Premio Ganado'
        ];

        // Preparar datos simplificados
        const data = this.leads.map(lead => {
            const registroDate = new Date(lead.timestamp);
            
            return [
                lead.id,
                lead.fullName,
                lead.phone,
                lead.email,
                registroDate.toLocaleDateString('es-ES'),
                registroDate.toLocaleTimeString('es-ES', {hour: '2-digit', minute: '2-digit'}),
                lead.prize ? lead.prize.name : 'Sin premio'
            ];
        });

        // Crear archivo CSV mejorado con colores y formato
        this.createBeautifulCSV(headers, data);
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

    // Crear CSV con formato bonito y profesional
    createBeautifulCSV(headers, data) {
        const escapeCSVField = (field) => {
            const str = String(field);
            if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
                return '"' + str.replace(/"/g, '""') + '"';
            }
            return str;
        };

        let csvContent = '';
        
        // BOM para UTF-8 (acentos en Excel)
        csvContent += '\uFEFF';
        
        // Encabezado del reporte con información general
        const now = new Date();
        const ganadores = data.filter(row => row[6] !== 'Sin premio' && row[6] !== 'Sigue Participando').length;
        
        csvContent += `REPORTE DE LEADS - RUEDA DE LA FORTUNA UCASAL\n`;
        csvContent += `Generado el: ${now.toLocaleDateString('es-ES')} a las ${now.toLocaleTimeString('es-ES')}\n`;
        csvContent += `Total de registros: ${data.length}\n`;
        csvContent += `Ganadores: ${ganadores}\n`;
        csvContent += '\n'; // Línea vacía
        
        // Agregar encabezados
        csvContent += headers.map(escapeCSVField).join(',') + '\n';
        
        // Agregar datos
        csvContent += data.map(row => 
            row.map(escapeCSVField).join(',')
        ).join('\n');

        // Crear blob y descargar con nombre descriptivo
        const blob = new Blob([csvContent], { 
            type: 'text/csv;charset=utf-8;' 
        });
        const url = URL.createObjectURL(blob);

        const fileName = `LEADS-RuedaFortuna-UCASAL-${now.toISOString().split('T')[0]}.csv`;
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.click();

        URL.revokeObjectURL(url);
        console.log('📊 Leads exportados en formato Excel optimizado');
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

    // 📊 Obtener estadísticas de validación de duplicados
    getDuplicationValidationStats() {
        const totalAttempts = this.leads.length;
        
        // Simular intentos de participación duplicada (esto se podría trackear en producción)
        let duplicateAttempts = 0;
        let uniquePhones = new Set();
        let uniqueEmails = new Set();
        let phoneDuplicates = 0;
        let emailDuplicates = 0;
        
        this.leads.forEach(lead => {
            const normalizedPhone = this.normalizePhone(lead.phone);
            const normalizedEmail = this.normalizeEmail(lead.email);
            
            // Contar duplicados de teléfono
            if (normalizedPhone && uniquePhones.has(normalizedPhone)) {
                phoneDuplicates++;
            } else if (normalizedPhone) {
                uniquePhones.add(normalizedPhone);
            }
            
            // Contar duplicados de email
            if (normalizedEmail && uniqueEmails.has(normalizedEmail)) {
                emailDuplicates++;
            } else if (normalizedEmail) {
                uniqueEmails.add(normalizedEmail);
            }
        });
        
        return {
            validation: {
                totalParticipants: totalAttempts,
                uniquePhones: uniquePhones.size,
                uniqueEmails: uniqueEmails.size,
                phoneDuplicatesDetected: phoneDuplicates,
                emailDuplicatesDetected: emailDuplicates,
                validationEffectiveness: totalAttempts > 0 ? 
                    (((uniquePhones.size + uniqueEmails.size) / (totalAttempts * 2)) * 100).toFixed(1) + '%' : 
                    '0%',
                duplicatePreventionActive: true,
                lastValidationCheck: new Date().toISOString()
            },
            integrity: {
                dataIntegrity: '✅ Sistema activo',
                phoneNormalization: '✅ Activo',
                emailNormalization: '✅ Activo',
                duplicateBlocking: '✅ Implementado'
            }
        };
    }
}

// Crear instancia global del sistema de leads
window.userLeads = new LeadsSystem();

console.log('📋 Sistema de leads inicializado (con Firebase)'); 