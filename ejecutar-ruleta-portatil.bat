@echo off
title Ruleta de la Fortuna - Servidor Local
color 0A
echo.
echo    ╔══════════════════════════════════════════════╗
echo    ║         🎰 RULETA DE LA FORTUNA 🎰          ║
echo    ║                                              ║
echo    ║         Servidor Local Portátil              ║
echo    ╚══════════════════════════════════════════════╝
echo.

REM Cambiar al directorio del script
cd /d "%~dp0"

REM Verificar si existe la carpeta dist
if not exist "dist" (
    echo ❌ La carpeta 'dist' no existe.
    echo 📝 Ejecutando build automático...
    echo.
    
    REM Verificar si existe npm
    npm --version >nul 2>&1
    if errorlevel 1 (
        echo ❌ NPM no encontrado. No se puede hacer el build.
        echo 📋 Para solucionar esto:
        echo    1. Instala Node.js desde https://nodejs.org
        echo    2. O copia la carpeta 'dist' desde otro equipo
        pause
        exit /b 1
    )
    
    echo ✅ Ejecutando 'npm run build'...
    call npm run build
    echo.
)

REM Verificar nuevamente si existe dist
if not exist "dist" (
    echo ❌ No se pudo crear la carpeta 'dist'.
    echo 📝 Build manual requerido.
    pause
    exit /b 1
)

echo ✅ Carpeta 'dist' encontrada.
echo 📂 Iniciando servidor HTTP local...
echo.

REM Buscar Python (preferido)
python --version >nul 2>&1
if not errorlevel 1 (
    echo 🐍 Usando Python HTTP Server
    echo 🌐 URL: http://localhost:8000
    echo 📁 Directorio: %cd%\dist
    echo.
    echo ⚡ SERVIDOR INICIADO - La ruleta se abrirá automáticamente
    echo 💡 Para detener: Presiona Ctrl+C
    echo.
    
    REM Esperar 2 segundos y abrir navegador
    timeout /t 2 /nobreak >nul
    start http://localhost:8000
    
    cd dist
    python -m http.server 8000
    goto :end
)

REM Buscar Node.js como alternativa
node --version >nul 2>&1
if not errorlevel 1 (
    echo 🟢 Usando Node.js HTTP Server
    echo 🌐 URL: http://localhost:3000
    echo 📁 Directorio: %cd%\dist
    echo.
    echo ⚡ SERVIDOR INICIADO - La ruleta se abrirá automáticamente
    echo 💡 Para detener: Presiona Ctrl+C
    echo.
    
    REM Crear servidor simple con Node.js
    echo const express = require('express'^); > temp_server.js
    echo const path = require('path'^); >> temp_server.js
    echo const app = express('^); >> temp_server.js
    echo app.use(express.static('dist'^)^); >> temp_server.js
    echo app.listen(3000, ('^) =^> console.log('Server running at http://localhost:3000'^)^); >> temp_server.js
    
    REM Esperar 2 segundos y abrir navegador
    timeout /t 2 /nobreak >nul
    start http://localhost:3000
    
    node temp_server.js
    del temp_server.js
    goto :end
)

REM Si no encuentra Python ni Node.js
echo ❌ No se encontró Python ni Node.js
echo.
echo 📋 OPCIONES PARA SOLUCIONAR:
echo.
echo    1. Instalar Python (recomendado):
echo       https://python.org/downloads
echo.
echo    2. Instalar Node.js:
echo       https://nodejs.org/downloads
echo.
echo    3. Usar un servidor web manual:
echo       - Abre 'dist\index.html' directamente
echo       - Usa XAMPP, WAMP u otro servidor local
echo.

:end
echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo 👋 ¡Gracias por usar la Ruleta de la Fortuna!
echo    Desarrollado por InnovaLab 🚀
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.
pause
