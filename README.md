# 🎁 Rueda de la Fortuna - Sistema de Premios

Un sistema completo de sorteos con rueda de la fortuna que incluye gestión de inventario, probabilidades dinámicas y administración de premios físicos.

## 🎯 Características Principales

### ✨ Sistema de Premios Dinámico
- **4 tipos de premios** con stock limitado
- **Probabilidades ajustables** basadas en stock disponible
- **Persistencia de datos** en localStorage
- **Gestión automática de inventario**
- **Panel de administración** en tiempo real

### 🎁 Premios Disponibles
- **🎒 Mochilas** (10 unidades) - Premio premium
- **🥤 Vasos** (20 unidades) - Premio intermedio  
- **✏️ Lapiceras** (40 unidades) - Premio básico
- **🔄 Sigue Participando** - Opción ilimitada

### 🧮 Sistema de Probabilidades Inteligente
- **Probabilidades base** configurables para cada premio
- **Ajuste automático** según stock disponible (menos stock = menor probabilidad)
- **Prevención de repetición** (reduce probabilidad del último premio ganado)
- **Límites mínimos y máximos** para mantener el balance
- **Normalización automática** para que las probabilidades sumen 100%

## 🚀 Inicio Rápido

### Instalación
```bash
npm install
```

### Desarrollo
```bash
npm start
# o
npm run dev
```

### Build de Producción
```bash
npm run build
```

## 📊 Funcionalidades del Sistema

### 🎮 Para Usuarios
- **Rueda visual** de 500x500px con animaciones suaves
- **Resultados inmediatos** con información del premio
- **Indicador de stock** para cada premio
- **Experiencia responsive** en móviles y tablets

### 👨‍💼 Para Administradores
- **Panel de administración** con estadísticas en vivo
- **Control de inventario** en tiempo real
- **Exportación de datos** completos
- **Alertas automáticas** de stock bajo
- **Simulación de giros** para testing

## 📈 Gestión de Inventario

### Estructura del Inventario (inventory.json)
```json
{
  "prizes": {
    "mochilas": {
      "name": "Mochila",
      "stock": 10,
      "initialStock": 10,
      "baseProbability": 0.15,
      "color": "#e74c3c",
      "icon": "🎒",
      "description": "Mochila deportiva premium"
    }
  },
  "settings": {
    "stockInfluenceFactor": 0.3,
    "minProbability": 0.05,
    "maxProbability": 0.60,
    "lastWinInfluence": 0.15
  }
}
```

### Configuración de Probabilidades
- **stockInfluenceFactor**: Qué tanto afecta el stock a la probabilidad (0.0-1.0)
- **minProbability**: Probabilidad mínima para cualquier premio activo
- **maxProbability**: Probabilidad máxima permitida
- **lastWinInfluence**: Reducción de probabilidad para el último ganador

## 🎲 Cómo Funciona el Sistema de Probabilidades

### Algoritmo de Selección
1. **Probabilidad base** de cada premio
2. **Ajuste por stock**: Menor stock = menor probabilidad
3. **Penalización por repetición**: Último ganador tiene menor probabilidad
4. **Aplicación de límites**: Min/Max probabilidades
5. **Normalización**: Todas suman 100%
6. **Selección aleatoria** basada en probabilidades calculadas

### Ejemplo Práctico
```javascript
// Estado inicial
Mochilas: 10/10 stock → 15% probabilidad base
Vasos: 20/20 stock → 25% probabilidad base
Lapiceras: 40/40 stock → 35% probabilidad base
Sigue Participando: ∞ → 25% probabilidad base

// Después de ganar 5 mochilas
Mochilas: 5/10 stock → 10.5% probabilidad (reducida por stock)
Vasos: 20/20 stock → 27% probabilidad (aumentada por normalización)
Lapiceras: 40/40 stock → 37.5% probabilidad
Sigue Participando: ∞ → 25% probabilidad
```

## 💻 API del Sistema

### Sistema de Premios
```javascript
// Acceder al sistema
window.prizeSystem

// Obtener estadísticas
prizeSystem.getStatistics()

// Procesar un giro (interno)
prizeSystem.processSpinResult()

// Calcular probabilidades actuales
prizeSystem.calculateDynamicProbabilities()

// Ajustar stock manualmente
prizeSystem.adjustStock('mochilas', 15)

// Resetear inventario
prizeSystem.resetInventory()

// Exportar datos
prizeSystem.exportData()
```

### Panel de Administración
```javascript
// Funciones de administración
prizeAdmin.getFullStats()           // Estadísticas completas
prizeAdmin.adjustStock(premio, qty) // Ajustar stock
prizeAdmin.simulateSpins(10)        // Simular giros
prizeAdmin.resetInventory()         // Resetear todo
prizeAdmin.exportData()             // Exportar datos
prizeAdmin.togglePanel()            // Mostrar/ocultar panel

// Análisis de datos
dataAnalysis.analyzePrizeDistribution() // Distribución de premios
dataAnalysis.calculateEfficiency()     // Eficiencia del sistema
```

### Eventos del Sistema
```javascript
// Escuchar cuando se gana un premio
document.addEventListener('prizeWon', (event) => {
    const { prize, isPhysicalPrize, stockRemaining, totalSpins } = event.detail;
    
    if (isPhysicalPrize && stockRemaining === 0) {
        console.log(`¡${prize.name} agotado!`);
    }
});
```

## 🔧 Personalización

### Modificar Premios
Edita `src/inventory.json` para cambiar:
- Stock inicial de cada premio
- Probabilidades base
- Colores e iconos
- Descripciones

### Ajustar Comportamiento
```javascript
// En inventory.json, sección "settings"
{
  "stockInfluenceFactor": 0.3,  // Impacto del stock (0-1)
  "minProbability": 0.05,       // Min 5%
  "maxProbability": 0.60,       // Max 60%
  "lastWinInfluence": 0.15      // Penalización por repetición
}
```

### Agregar Nuevos Premios
```json
{
  "nuevo_premio": {
    "name": "Nuevo Premio",
    "stock": 5,
    "initialStock": 5,
    "baseProbability": 0.10,
    "color": "#9b59b6",
    "icon": "🎉",
    "description": "Descripción del premio"
  }
}
```

## 📱 Características Técnicas

### Persistencia
- **localStorage**: Inventario se guarda automáticamente
- **Recuperación**: Datos persisten entre sesiones
- **Backup**: Exportación manual de datos completos

### Alertas Automáticas
- **Stock bajo**: Alerta cuando quedan ≤2 unidades
- **Stock agotado**: Notificación inmediata
- **Actualización visual**: Rueda se actualiza automáticamente

### Seguridad
- **Validación de datos**: Verificación de integridad del inventario
- **Fallbacks**: Sistema por defecto si falla la carga
- **Límites**: Probabilidades siempre dentro de rangos válidos

## 🎨 Interfaz de Usuario

### Rueda Principal
- **500x500px** para máxima visibilidad
- **Iconos y colores** distintivos por premio
- **Indicador de stock** en cada sector
- **Animación controlada** hacia el premio seleccionado

### Panel de Administración
- **Estadísticas en vivo**: Giros totales, premios otorgados
- **Estado del inventario**: Stock actual y probabilidades
- **Controles rápidos**: Export, reset, ocultar panel
- **Alertas visuales**: Avisos de stock bajo/agotado

## 📊 Reportes y Análisis

### Datos Exportados
```json
{
  "inventory": {/* Estado completo del inventario */},
  "exportDate": "2024-01-15T10:30:00.000Z",
  "probabilities": {/* Probabilidades actuales */}
}
```

### Métricas Disponibles
- **Total de giros realizados**
- **Premios otorgados por tipo**
- **Eficiencia del sistema** (% premios otorgados)
- **Distribución estadística** de resultados
- **Probabilidades actuales** por premio

## 🛠️ Tecnologías

- **Vanilla JavaScript** - Lógica del sistema
- **HTML5 Canvas** - Renderizado de la rueda
- **CSS3** - Animaciones y diseño responsive
- **localStorage** - Persistencia de datos
- **Parcel v2** - Build system moderno

## 🎯 Casos de Uso

### Eventos y Ferias
- Control automático de inventario
- Probabilidades ajustables según disponibilidad
- Panel de administración para staff

### Promociones Comerciales
- Gestión de stock de productos promocionales
- Estadísticas detalladas para análisis
- Exportación de datos para reportes

### Campañas de Marketing
- Premios limitados para crear urgencia
- Análisis de participación y engagement
- Sistema escalable para diferentes productos

## 🚀 Próximas Mejoras

- [ ] **Base de datos**: Integración con backend
- [ ] **Multi-idioma**: Soporte internacional
- [ ] **Temas personalizables**: Diferentes diseños
- [ ] **API REST**: Integración con sistemas externos
- [ ] **Roles de usuario**: Admin, operador, viewer
- [ ] **Programación de eventos**: Sorteos automáticos

---

## 🎉 ¡Comienza a Sortear!

```bash
npm start
```

El sistema está listo para usar. El panel de administración aparecerá automáticamente y podrás comenzar a realizar sorteos inmediatamente.

**¡Que disfrutes sorteando premios con transparencia y control total!** 🎊
