# 🎡 Rueda de la Fortuna UCASAL

Sistema interactivo de rueda de la fortuna con captura de leads y gestión de premios para UCASAL Educación Digital.

## 🚀 Características Principales

- **Rueda interactiva** con animaciones suaves y efectos visuales
- **Captura de leads** mediante formulario modal elegante
- **Sistema de premios** configurable con inventario
- **Gestión de datos** 100% local (JavaScript + localStorage)
- **Panel de administración** con estadísticas en tiempo real
- **Exportación múltiple**: CSV (Excel), Google Sheets y JSON
- **Diseño responsive** optimizado para dispositivos móviles
- **Sin dependencias de backend** - Funciona en cualquier servidor estático
- **Sistema de backup automático** cada 10 minutos

## 📁 Estructura del Proyecto

```
wheel-of-fortune/
├── index.html              # Página principal de la rueda
├── admin-leads.html         # Panel de administración 
├── src/
│   ├── local-storage-system.js # Sistema de almacenamiento 100% local
│   ├── leads-system.js         # Sistema de gestión de leads
│   ├── prize-system.js         # Sistema de premios e inventario
│   ├── index.js               # Lógica principal de la rueda
│   ├── example-usage.js        # Ejemplos y configuraciones
│   ├── styles.css             # Estilos principales
│   └── inventory.json         # Configuración de premios
└── public/
    ├── logos/              # Logos institucionales
    └── images/             # Imágenes adicionales
```

## 🔧 Instalación y Configuración

### Requisitos Previos
- **Solo un servidor web** (no requiere PHP, base de datos ni configuraciones especiales)
- Compatible con **servidores estáticos** (Netlify, Vercel, GitHub Pages, etc.)

### Pasos de Instalación

1. **Subir archivos al servidor**
   ```bash
   # Subir todos los archivos a tu directorio web
   # No requiere permisos especiales ni configuración de servidor
   ```

2. **Verificar funcionamiento**
   - Acceder a `index.html` para la rueda
   - Acceder a `admin-leads.html` para administración
   - Los datos se guardan automáticamente en localStorage

3. **Configurar premios** (opcional)
   - Editar `src/inventory.json` para personalizar premios
   - Ajustar probabilidades y stocks

## 💾 Sistema de Almacenamiento Local

### Tecnología 100% JavaScript + localStorage
El sistema es **completamente independiente** de cualquier backend o servicio externo:

- **Almacenamiento**: localStorage + indexedDB del navegador
- **Persistencia**: Los datos se mantienen entre sesiones
- **Backup automático**: Sistema de respaldo cada 10 minutos
- **Restauración**: Desde backups automáticos o manuales
- **Exportación**: Múltiples formatos disponibles
- **Sin límites de servidor**: Funciona incluso sin conexión después de la primera carga
- **Sin dependencias externas**: No requiere Firebase, MySQL, ni servicios de terceros

### Estructura de Datos
```json
{
  "id": "lead_1234567890_abc123",
  "fullName": "Juan Pérez",
  "phone": "+54 9 11 1234-5678",
  "email": "juan@email.com",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "prize": {
    "key": "premio1",
    "name": "Descuento 20%",
    "description": "20% de descuento en cursos",
    "isPhysicalPrize": false
  },
  "prizeTimestamp": "2024-01-15T10:30:15.000Z",
  "userAgent": "Mozilla/5.0..."
}
```

## 🎯 Panel de Administración

Accede a `admin-leads.html` para:

### 📈 Estadísticas en Tiempo Real
- Total de participantes
- Participantes del día
- Participantes de la semana
- Premios otorgados
- Estado del sistema de almacenamiento

### 🔍 Filtros Avanzados
- **Búsqueda por nombre** con autocompletado
- **Filtro por email** para localizar usuarios específicos
- **Rango de fechas** para análisis temporal
- **Filtros en tiempo real** que se aplican automáticamente

### 📋 Gestión de Datos
- **Visualización** de todos los leads en tabla responsive
- **Actualización** automática de datos
- **Sistema de backup** manual y automático
- **Restauración** desde respaldos anteriores

### 📤 Opciones de Exportación

#### 1. **CSV para Excel**
```javascript
// Incluye todos los campos detallados
leadsAdmin.exportToCSV();
```

#### 2. **CSV para Google Sheets** 
```javascript
// Formato optimizado para importar a Google Sheets
leadsAdmin.exportForGoogleSheets();
```

#### 3. **JSON Completo**
```javascript
// Exporta datos + estadísticas en formato JSON
leadsAdmin.exportJSON();
```

#### 4. **Estadísticas Detalladas**
```javascript
// Incluye desglose diario y análisis de premios
leadsAdmin.exportStatistics();
```

## 🎮 Uso de la Rueda

### Para Participantes:
1. **Acceder** a la página principal (`index.html`)
2. **Completar** el formulario modal con datos personales
3. **Girar** la rueda y descubrir el premio
4. **Recibir** notificación del premio ganado

### Para Administradores:
1. **Monitorear** participación en tiempo real
2. **Filtrar** y buscar participantes específicos
3. **Exportar** datos según necesidades
4. **Analizar** estadísticas de engagement
5. **Gestionar** backups y respaldos

## 🔧 Configuración de Premios

Edita `src/inventory.json` para personalizar:

```json
{
  "premio1": {
    "name": "Descuento 20%",
    "description": "20% de descuento en todos los cursos",
    "icon": "💸",
    "isPhysicalPrize": false,
    "stock": 100,
    "probability": 25
  }
}
```

### Parámetros Configurables
- **name**: Nombre del premio mostrado
- **description**: Descripción detallada
- **icon**: Emoji o icono visual
- **isPhysicalPrize**: true para premios físicos, false para digitales
- **stock**: Cantidad disponible (-1 para ilimitado)
- **probability**: Probabilidad de aparición (0-100)

## 🌐 Integración con Google Sheets

### Método Recomendado
1. **Exportar** usando "📈 Exportar para Google Sheets"
2. **Abrir** Google Sheets
3. **Importar** el archivo CSV:
   - Archivo → Importar
   - Subir → Seleccionar archivo
   - Configurar separador: "Detectar automáticamente"
   - Confirmar importación

### Automatización (Opcional)
Para actualizaciones automáticas, considera:
- Google Apps Script para sincronización
- Webhooks para notificaciones en tiempo real
- API de Google Sheets para integración directa

## 🚀 Despliegue en Producción

### ✅ **Servidor UCASAL**
- **URL**: `https://www.ucasal.edu.ar/landing/wheel-of-fortune/`
- **Compatibilidad**: ✅ Funciona perfectamente (sin PHP)
- **Ventajas**: Carga más rápido, sin dependencias

### ✅ **Servidores Estáticos**
Funciona en cualquier servicio de hosting:
- **Netlify** ✅
- **Vercel** ✅ 
- **GitHub Pages** ✅
- **Firebase Hosting** ✅
- **AWS S3 + CloudFront** ✅

### Optimizaciones
1. **Compresión**: Habilitar gzip para archivos JS/CSS
2. **CDN**: Servir assets desde CDN para mejor rendimiento
3. **HTTPS**: Asegurar conexión SSL
4. **Service Worker**: Funcionalidad offline (opcional)

## 🔐 Seguridad y Privacidad

### Datos Protegidos
- Los datos se almacenan **solo en el navegador del usuario**
- **No se envían** a servidores externos
- **Control total** del usuario sobre sus datos
- **Exportación** controlada por el administrador

### Consideraciones
- **localStorage**: Limitado a ~5-10MB por dominio
- **Privacidad**: Los datos no salen del navegador
- **Backup**: Recomendable exportar datos regularmente

## 🔄 Sistema de Backup

### Backup Automático
- **Frecuencia**: Cada 10 minutos si hay datos
- **Almacenamiento**: localStorage separado
- **Restauración**: Disponible desde panel de administración

### Backup Manual
1. **Crear Backup**: Botón "💾 Crear Backup" en panel admin
2. **Restaurar**: Botón "🔄 Restaurar Backup" con confirmación
3. **Exportar**: JSON completo como backup externo

## 🆘 Solución de Problemas

### Errores Comunes

#### "Sistema no disponible"
- **Causa**: localStorage bloqueado o error en JavaScript
- **Solución**: Verificar permisos del navegador, actualizar página

#### "No se pueden exportar datos"
- **Causa**: Navegador bloquea descargas automáticas
- **Solución**: Permitir descargas en configuración del navegador

#### "Datos perdidos al cambiar de navegador"
- **Causa**: localStorage es específico por navegador/dispositivo
- **Solución**: Exportar datos antes de cambiar dispositivos

### Contacto de Soporte
Para asistencia técnica, contactar al equipo de desarrollo de UCASAL.

## 📝 Changelog

### v4.0.0 - Sistema 100% Local
- ✅ **Eliminado Firebase** completamente - Sin dependencias externas
- ✅ **Nuevo sistema de almacenamiento local** con backup automático
- ✅ **Panel de administración mejorado** con estadísticas locales
- ✅ **Sistema de backup automático** cada 10 minutos
- ✅ **Funcionalidad de restauración** desde backups
- ✅ **Estadísticas mejoradas** con análisis temporal detallado
- ✅ **Filtros en tiempo real** en panel de administración
- ✅ **Compatible con servidores estáticos** (sin backend)
- ✅ **Mejoras en exportación** con múltiples formatos optimizados
- ✅ **Sistema de verificación** de integridad de datos
- ✅ **Mejor rendimiento** sin dependencias de red
- ✅ **Mayor privacidad** - datos solo en navegador local

### v2.0.0 - Sistema Simplificado
- ✅ Eliminados archivos PHP innecesarios
- ✅ Simplificado para usar JSON local
- ✅ Agregadas opciones de exportación múltiple
- ✅ Creado panel de administración

### v1.0.0 - Versión Inicial
- Rueda de la fortuna básica
- Sistema de leads con MySQL
- Funcionalidad de premios
- Diseño responsive

## 🎯 Ventajas del Nuevo Sistema

### ✅ **Para Desarrolladores**
- Sin configuración de servidor
- Sin dependencias de backend
- Fácil de desplegar
- Funciona offline después de cargar

### ✅ **Para Administradores**
- Acceso inmediato a datos
- Exportación instantánea
- Filtros avanzados
- Sistema de backup robusto

### ✅ **Para la Organización**
- Reducción de costos de servidor
- Mayor velocidad de carga
- Independencia tecnológica
- Fácil migración y respaldo

---

🎡 **Rueda de la Fortuna UCASAL v4.0.0** - 100% Sistema Local  
🔗 **URL**: https://www.ucasal.edu.ar/landing/wheel-of-fortune/  
💾 **Sin dependencias externas, máximo rendimiento** - Sistema completamente independiente
