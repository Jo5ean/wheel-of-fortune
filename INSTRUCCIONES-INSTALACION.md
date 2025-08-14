# 🎰 GUÍA DE INSTALACIÓN - RULETA DE LA FORTUNA

## 📦 **OPCIÓN 1: ARCHIVO BAT (MÁS FÁCIL)**

### ✅ Para usuarios finales (sin conocimientos técnicos):

1. **Entregar archivos**:
   ```
   📁 ruleta-fortuna-portatil/
   ├── 📁 dist/                     (carpeta con la aplicación web)
   ├── 🚀 ejecutar-ruleta-portatil.bat
   └── 📖 INSTRUCCIONES.md          (este archivo)
   ```

2. **Instalación**:
   - Extraer archivos en cualquier carpeta
   - Hacer doble clic en `ejecutar-ruleta-portatil.bat`
   - Se abre automáticamente en el navegador

3. **Requisitos**:
   - Windows 7 o superior
   - Python 3.x ó Node.js (se instalan automáticamente si faltan)

---

## 🖥️ **OPCIÓN 2: APLICACIÓN DE ESCRITORIO (ELECTRON)**

### 🛠️ Para desarrolladores/administradores:

1. **Instalar dependencias**:
   ```bash
   npm install
   ```

2. **Crear ejecutable**:
   ```bash
   npm run build
   npm run pack-windows
   ```

3. **Resultado**:
   - Archivo `.exe` en carpeta `release/`
   - Instalador NSIS incluido
   - Acceso directo en escritorio

---

## 🌐 **OPCIÓN 3: SERVIDOR WEB SIMPLE**

### 📋 Para distribuir por red local:

1. **Usar archivo BAT**:
   - `iniciar-ruleta.bat` (servidor automático)

2. **Manual con Python**:
   ```bash
   cd dist
   python -m http.server 8000
   # Abrir: http://localhost:8000
   ```

3. **Manual con Node.js**:
   ```bash
   npm start
   # Abrir: http://localhost:1234
   ```

---

## 🎯 **RECOMENDACIONES POR CASO DE USO**

| Caso de Uso | Solución Recomendada | Ventajas |
|--------------|---------------------|----------|
| **Evento único** | Archivo BAT portátil | Sin instalación, funciona offline |
| **Uso frecuente** | Aplicación Electron | Como programa nativo, más profesional |
| **Múltiples PCs** | Servidor web + red local | Una instalación para todos |
| **Demostración** | Carpeta `dist` + navegador | Directo, sin configuración |

---

## 📊 **CARACTERÍSTICAS INCLUIDAS**

✅ **Sistema completamente local** (sin internet)
✅ **Gestión de inventario** en tiempo real
✅ **Estadísticas completas** (giros, premios, leads)
✅ **Panel de administración** integrado
✅ **Exportación de datos** (Excel/CSV)
✅ **Responsive design** (funciona en móviles)
✅ **Sistema de leads** con validación
✅ **Configuración de probabilidades** dinámicas

---

## 🚨 **SOLUCIÓN DE PROBLEMAS**

### ❌ "Python no encontrado"
- Descargar de: https://python.org/downloads
- ✅ Marcar "Add Python to PATH"

### ❌ "Node.js no encontrado" 
- Descargar de: https://nodejs.org
- ✅ Instalar versión LTS

### ❌ "No se puede abrir"
- Clic derecho → "Ejecutar como administrador"
- Desbloquear archivo: Propiedades → Desbloquear

### ❌ "Página no carga"
- Verificar que existe carpeta `dist/`
- Ejecutar: `npm run build` si falta

---

## 📞 **SOPORTE TÉCNICO**

🏢 **InnovaLab** - Soluciones Digitales
📧 Email: soporte@innovalab.com
🌐 Web: www.innovalab.com
📱 WhatsApp: +1234567890

---

## ⚖️ **LICENCIA Y DISTRIBUCIÓN**

✅ **Permitido**:
- Usar en eventos comerciales
- Personalizar colores y logos
- Distribuir a clientes

❌ **No permitido**:
- Revender el código fuente
- Eliminar créditos de desarrollador
- Uso sin licencia comercial

---

*Versión 1.0.0 - Desarrollado con ❤️ por InnovaLab*
