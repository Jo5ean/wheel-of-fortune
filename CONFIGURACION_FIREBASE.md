# 🔥 Configuración de Firebase para Rueda de la Fortuna

## ¿Por qué Firebase?

✅ **100% SIN PHP** - Funciona desde JavaScript puro  
✅ **Gratis** hasta 50,000 operaciones por día  
✅ **Los datos persisten** en la nube (no se pierden al apagar PC)  
✅ **Acceso desde cualquier dispositivo**  
✅ **No requiere servidor propio**  
✅ **Configuración en 5 minutos**  

---

## Paso 1: Crear Proyecto Firebase (GRATIS)

1. Ve a [https://console.firebase.google.com/](https://console.firebase.google.com/)
2. Haz clic en **"Crear un proyecto"**
3. Nombre del proyecto: `ucasal-wheel` (o el que quieras)
4. **Desactivar** Google Analytics (no lo necesitamos)
5. Hacer clic en **"Crear proyecto"**

---

## Paso 2: Configurar Firestore Database

1. En el panel de Firebase, buscar **"Firestore Database"**
2. Hacer clic en **"Crear base de datos"**
3. Seleccionar **"Comenzar en modo de producción"**
4. Elegir ubicación: **"southamerica-east1 (São Paulo)"** (más cercano a Argentina)
5. Hacer clic en **"Listo"**

---

## Paso 3: Configurar Reglas de Seguridad

1. En Firestore, ir a la pestaña **"Reglas"**
2. Reemplazar el contenido con:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Permitir lectura y escritura solo en la colección wheel-leads
    match /wheel-leads/{document} {
      allow read, write: if true;
    }
  }
}
```

3. Hacer clic en **"Publicar"**

---

## Paso 4: Obtener Configuración

1. En el panel principal, buscar el ícono **⚙️ (configuración)**
2. Ir a **"Configuración del proyecto"**
3. Bajar hasta **"Tus apps"**
4. Hacer clic en **"</> Web"**
5. Nombre de la app: `rueda-fortuna`
6. **NO** marcar "Configurar Firebase Hosting"
7. Hacer clic en **"Registrar app"**

---

## Paso 5: Copiar Configuración

Te aparecerá algo como esto:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyB_EJEMPLO_API_KEY",
  authDomain: "ucasal-wheel.firebaseapp.com",
  projectId: "ucasal-wheel",
  storageBucket: "ucasal-wheel.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcd1234"
};
```

---

## Paso 6: Actualizar el Código

1. Abre el archivo `src/firebase-storage.js`
2. Encuentra la línea que dice:

```javascript
this.firebaseConfig = {
    apiKey: "AIzaSyBGLxq9WkNTi5k8HjHpWuJ9k_example", // Reemplazar con API key real
    // ... resto de configuración
};
```

3. **Reemplaza** toda la configuración con la que obtuviste de Firebase:

```javascript
this.firebaseConfig = {
    apiKey: "TU_API_KEY_REAL",
    authDomain: "tu-proyecto.firebaseapp.com",
    projectId: "tu-proyecto",
    storageBucket: "tu-proyecto.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcd1234"
};
```

---

## ¡Listo! 🎉

Ahora tu sistema:

- ✅ **Funciona SIN PHP**
- ✅ **Guarda datos en la nube**
- ✅ **Los datos persisten entre sesiones**
- ✅ **Accesible desde cualquier dispositivo**
- ✅ **Backup automático**

---

## Verificar que Funciona

1. Abre las **Herramientas de Desarrollador** (F12)
2. Ve a la pestaña **Console**
3. Deberías ver: `🔥 Firebase inicializado correctamente`
4. Haz una prueba: gira la rueda y llena el formulario
5. Ve a Firebase Console → Firestore → Verás los datos guardados

---

## Plan Gratuito de Firebase

- **50,000 lecturas/día** = Suficiente para 10,000+ usuarios
- **20,000 escrituras/día** = Perfecto para tu evento
- **1 GB de almacenamiento** = Miles de leads
- **10 GB de transferencia/mes**

**Para tu evento de 2 semanas: MÁS QUE SUFICIENTE** 🚀

---

## ¿Problemas?

Si algo no funciona:

1. **Verificar configuración** en `firebase-storage.js`
2. **Revisar reglas** en Firestore
3. **Comprobar console** del navegador (F12)
4. El sistema funciona con **fallback a localStorage** si Firebase falla

---

## Ventajas vs Otras Opciones

| Solución | PHP | Firebase | LocalStorage |
|----------|-----|----------|--------------|
| **Servidor requerido** | ✅ | ❌ | ❌ |
| **Datos persisten** | ✅ | ✅ | ❌ |
| **Funciona en UCASAL** | ❌ | ✅ | ✅ |
| **Acceso multi-dispositivo** | ✅ | ✅ | ❌ |
| **Costo** | Hosting | Gratis | Gratis |
| **Configuración** | Compleja | 5 min | Inmediata |

**Firebase = La mejor opción para tu caso** 🏆 