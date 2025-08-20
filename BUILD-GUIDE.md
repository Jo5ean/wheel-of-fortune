# 🏗️ SISTEMA DE BUILDS MÚLTIPLES - RULETA DE LA FORTUNA

## 📋 **ESTRUCTURA DEL PROYECTO**

```
📁 wheel-of-fortune/
├── 📁 src/                      (Código fuente)
├── 📁 public/                   (Archivos estáticos)
├── 📁 dist-web/                 (Build para web/deployment) 
├── 📁 dist-desktop/             (Build para aplicación Electron)
├── 📁 release/                  (Ejecutables compilados)
├── 🚀 EJECUTAR-RULETA.bat       (Launcher para versión web)
├── ⚡ electron-main.js          (App principal Electron)
└── 📖 BUILD-GUIDE.md            (Esta guía)
```

---

## 🎯 **COMANDOS DE BUILD**

### 🌐 **Para Deployment Web:**
```bash
npm run build:web        # Build optimizado para web
npm run serve:web        # Servir build web localmente
```
**Resultado**: `dist-web/` → Listo para subir a servidor

### 🖥️ **Para Aplicación Desktop:**
```bash
npm run build:desktop    # Build optimizado para Electron
npm run electron:dev     # Probar aplicación desktop
npm run electron:build   # Crear ejecutable .exe
```
**Resultado**: `dist-desktop/` → Optimizado para Electron

### 🔄 **Comandos Adicionales:**
```bash
npm run build:all        # Ambos builds
npm run clean            # Limpiar carpetas build
npm run clean:all        # Limpieza profunda
```

---

## ⚖️ **DIFERENCIAS ENTRE BUILDS**

| Aspecto | Build Web | Build Desktop |
|---------|-----------|---------------|
| **Carpeta** | `dist-web/` | `dist-desktop/` |
| **Optimización** | Web/HTTP | Aplicación local |
| **Archivos extra** | Mínimos | `inventory.json` incluido |
| **Rutas** | Relativas para servidor | Locales para Electron |
| **Cache** | Agresivo | Conservador |
| **Tamaño** | Mínimo | Incluye assets extras |

---

## 🚀 **FLUJOS DE TRABAJO**

### 📤 **Para Deployment (Servidor Web):**
1. `npm run build:web`
2. Subir contenido de `dist-web/` al servidor
3. Configurar servidor web (Apache/Nginx)
4. ✅ Aplicación lista online

### 💿 **Para Distribución (Ejecutable):**
1. `npm run build:desktop`
2. `npm run electron:build`
3. Distribuir archivo `.exe` de `release/`
4. ✅ Instalación sin dependencias

### 🔧 **Para Desarrollo:**
```bash
# Web development
npm start                # Parcel dev server

# Desktop development  
npm run electron:dev     # Build + launch Electron
```

---

## 🎛️ **CONFIGURACIONES ESPECÍFICAS**

### 🌐 **Build Web (`dist-web/`):**
- **Público URL**: `./` (rutas relativas)
- **Optimización**: Web bundle splitting
- **Archivos**: Solo esenciales para navegador
- **Compatible**: Cualquier servidor HTTP

### 🖥️ **Build Desktop (`dist-desktop/`):**
- **Público URL**: `./` (rutas locales)
- **Archivos extra**: `inventory.json` copiado
- **Optimización**: Single bundle para Electron
- **Compatible**: Solo con Electron

---

## 🔧 **PERSONALIZACIÓN DE BUILDS**

### Modificar Build Web:
```json
// package.json - script build:web
"build:web": "parcel build index.html --public-url ./ --dist-dir dist-web --target web"
```

### Modificar Build Desktop:
```json
// package.json - script build:desktop  
"build:desktop": "parcel build index.html --public-url ./ --dist-dir dist-desktop --target electron"
```

---

## 📊 **VENTAJAS DEL SISTEMA DUAL**

### ✅ **Beneficios Web:**
- Builds más pequeños y rápidos
- Optimizado para CDN/caching
- Separación clara de concerns
- Deployment independiente

### ✅ **Beneficios Desktop:**
- Assets específicos incluidos
- Optimización para Electron
- No conflictos de rutas
- Distribución independiente

### ✅ **Beneficios Generales:**
- **Flexibilidad**: Cada target optimizado
- **Mantenimiento**: Lógica separada
- **Testing**: Builds independientes
- **CI/CD**: Pipelines específicos

---

## 🚨 **CONSIDERACIONES IMPORTANTES**

### ⚠️ **Gestión de Archivos:**
- Mantener sincronizado `src/` para ambos builds
- `inventory.json` se copia solo a desktop
- Assets específicos por target

### ⚠️ **Testing:**
- Probar ambas versiones por separado
- Verificar rutas y assets en cada build
- Validar funcionalidades específicas

### ⚠️ **Deployment:**
- Web: Solo `dist-web/` al servidor
- Desktop: Solo `release/` para distribución
- No mezclar carpetas de build

---

## 📝 **SCRIPTS RECOMENDADOS PARA CI/CD**

### Para GitHub Actions:
```yaml
# Build web para deployment
- name: Build Web
  run: npm run build:web

# Build desktop para releases  
- name: Build Desktop
  run: npm run electron:build
```

### Para desarrollo local:
```bash
# Workflow completo
npm run clean:all && npm run build:all
```

---

## 🆘 **TROUBLESHOOTING**

### ❌ **"Carpeta dist-web no encontrada"**
```bash
npm run build:web
```

### ❌ **"Electron no encuentra archivos"**
```bash
npm run build:desktop
```

### ❌ **"Builds corruptos"**
```bash
npm run clean:all && npm run build:all
```

---

*Este sistema proporciona máxima flexibilidad manteniendo la simplicidad operativa.*

**© 2025 InnovaLab - Sistema de builds profesional**
