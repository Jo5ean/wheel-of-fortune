# 📦 PAQUETE DE DISTRIBUCIÓN - RULETA DE LA FORTUNA

## ✅ **CONTENIDO DEL PAQUETE**

Este paquete contiene todo lo necesario para ejecutar la Ruleta de la Fortuna sin instalación:

```
📁 RULETA-DE-LA-FORTUNA-PORTABLE/
├── 🚀 EJECUTAR-RULETA.bat           (Ejecutable principal)
├── 📁 dist/                         (Aplicación web compilada)
│   ├── index.html                   (Página principal)
│   ├── *.js                         (JavaScript compilado)
│   ├── *.css                        (Estilos)
│   └── *.png, *.ico                 (Imágenes y iconos)
├── 📖 INSTRUCCIONES-DISTRIBUCIÓN.md (Este archivo)
└── 📋 REQUISITOS-SISTEMA.md         (Requisitos mínimos)
```

---

## 🚀 **INSTALACIÓN Y USO**

### ⚡ **Instalación Rápida (1 clic)**
1. Descomprimir archivos en cualquier carpeta
2. **Doble clic en `EJECUTAR-RULETA.bat`**
3. ¡Listo! Se abre automáticamente en el navegador

### 🖥️ **Instalación Manual**
1. Asegurar que Python 3.x o Node.js estén instalados
2. Abrir carpeta donde descomprimiste los archivos
3. Doble clic en `EJECUTAR-RULETA.bat`

---

## 📋 **REQUISITOS DEL SISTEMA**

### ✅ **Mínimos (Requeridos)**
- **Windows**: 7, 8, 10, 11 (32/64 bits)
- **RAM**: 2 GB mínimo
- **Espacio**: 50 MB libres
- **Navegador**: Chrome, Firefox, Edge, Safari

### 🚀 **Recomendados**
- **Python 3.8+** o **Node.js 16+**
- **RAM**: 4 GB o más
- **Conexión**: No requerida (funciona offline)

---

## 🔧 **SOLUCIÓN DE PROBLEMAS**

### ❌ **"Python no encontrado"**
```bash
# Descargar e instalar Python
https://python.org/downloads/
# ✅ IMPORTANTE: Marcar "Add Python to PATH"
```

### ❌ **"No se puede abrir"**  
1. Clic derecho en `EJECUTAR-RULETA.bat`
2. Seleccionar "Ejecutar como administrador"
3. Si persiste, desbloquear archivo:
   - Propiedades → Desbloquear → Aplicar

### ❌ **"Página no carga"**
1. Verificar que carpeta `dist/` existe
2. Verificar que `index.html` está dentro de `dist/`
3. Probar abrir `dist/index.html` directamente

### ❌ **"Puerto ocupado"**
- El script detecta automáticamente puertos libres
- Usar puertos alternativos: 8001, 8002, etc.

---

## 🌐 **USO EN RED LOCAL**

Para compartir en múltiples PCs de la misma red:

1. Ejecutar en PC principal
2. Obtener IP local: `ipconfig`
3. Otros PCs acceder a: `http://IP:8000`
4. Ejemplo: `http://192.168.1.100:8000`

---

## 📊 **FUNCIONALIDADES INCLUIDAS**

### ✅ **Rueda de la Fortuna**
- Sistema de giros con probabilidades dinámicas
- Animaciones suaves y responsive
- Control de stock en tiempo real

### ✅ **Panel de Administración**
- Estadísticas completas (giros, premios, leads)
- Gestión de inventario
- Exportación de datos (Excel/CSV)
- Reset y backup de datos

### ✅ **Sistema de Leads**
- Captura de datos de contacto
- Validación de campos
- Almacenamiento local seguro
- Análisis de comportamiento

### ✅ **Características Técnicas**
- **100% Local**: No requiere internet
- **Multiplataforma**: Windows, Mac, Linux
- **Responsive**: Funciona en móviles y tablets
- **Seguro**: Datos almacenados localmente

---

## 🎯 **CASOS DE USO**

| Situación | Instrucciones |
|-----------|---------------|
| **Evento único** | Ejecutar en laptop, usar durante evento |
| **Oficina** | Instalar en PC, compartir por red local |
| **Demostración** | USB con carpeta completa, plug & play |
| **Multiple locations** | Copiar carpeta a cada ubicación |

---

## 🔄 **ACTUALIZACIONES**

Para actualizar a versión nueva:
1. Respaldar carpeta actual (por datos guardados)
2. Reemplazar archivos con nueva versión
3. Los datos de leads se mantienen en navegador

---

## 📞 **SOPORTE TÉCNICO**

### 🏢 **InnovaLab - Desarrollo Digital**
- **Email**: soporte@innovalab.com  
- **WhatsApp**: +1234567890
- **Web**: www.innovalab.com
- **Horario**: Lun-Vie 9:00-18:00

### 🐛 **Reportar Problemas**
Incluir en el reporte:
1. Versión de Windows
2. Navegador utilizado  
3. Pasos para reproducir error
4. Captura de pantalla (si aplica)

---

## ⚖️ **LICENCIA Y TÉRMINOS**

### ✅ **Permitido**
- Uso comercial en eventos
- Personalización de colores/logos
- Distribución a clientes finales
- Modificación para uso interno

### ❌ **No Permitido**  
- Reventa del software
- Distribución del código fuente
- Eliminación de créditos
- Uso sin licencia válida

---

## 🏆 **CRÉDITOS**

**Desarrollado con ❤️ por InnovaLab**
- Framework: JavaScript ES6+, HTML5, CSS3
- Build System: Parcel 2.x  
- Local Storage: IndexedDB + localStorage
- Compatible: Todos los navegadores modernos

---

*Versión 1.0.0 - Agosto 2025*  
*© 2025 InnovaLab. Todos los derechos reservados.*
