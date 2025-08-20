@echo off
setlocal EnableDelayedExpansion
title Ruleta de la Fortuna - Instalador Completo v1.0
color 0A
mode con: cols=100 lines=35

echo.
echo    ╔════════════════════════════════════════════════════════════════════════════════════════╗
echo    ║                               🎰 RULETA DE LA FORTUNA 🎰                              ║
echo    ║                                                                                        ║
echo    ║                                 ⚡ INSTALADOR AUTOMÁTICO ⚡                             ║
echo    ║                                     by InnovaLab                                       ║
echo    ╚════════════════════════════════════════════════════════════════════════════════════════╝
echo.

REM Verificar si el script se ejecuta desde la carpeta correcta
if not exist "dist-web" (
    echo ❌ ERROR: Carpeta 'dist-web' no encontrada.
    echo.
    echo 📝 SOLUCIÓN:
    echo    1. Asegúrate de ejecutar este archivo desde la carpeta del proyecto
    echo    2. O ejecuta primero: npm run build:web
    echo.
    pause
    exit /b 1
)

echo ✅ Carpeta 'dist-web' encontrada correctamente
echo 📊 Analizando archivos...

REM Contar archivos en dist-web
set fileCount=0
for /f %%A in ('dir "dist-web" /a-d /s /b ^| find /c /v ""') do set fileCount=%%A
echo 📁 Archivos detectados: !fileCount!

echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo                                      🔧 INICIANDO SERVIDOR
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.

REM Detectar puerto disponible
set "port=8000"
for /L %%i in (8000,1,8010) do (
    netstat -an | find ":%%i " >nul
    if errorlevel 1 (
        set port=%%i
        goto :found_port
    )
)

:found_port
echo 🔍 Puerto detectado: !port!
echo 🌐 URL de acceso: http://localhost:!port!
echo 📂 Directorio: %cd%\dist-web
echo.

REM Función para detectar navegador
set "browser="
if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" set "browser=C:\Program Files\Google\Chrome\Application\chrome.exe"
if exist "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe" set "browser=C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
if exist "C:\Program Files\Microsoft\Edge\Application\msedge.exe" set "browser=C:\Program Files\Microsoft\Edge\Application\msedge.exe"
if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" set "browser=C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

if defined browser (
    echo 🌍 Navegador detectado: !browser!
) else (
    echo 🌍 Usando navegador predeterminado del sistema
)

echo.
echo ⚡ INICIANDO EN 3 SEGUNDOS...
echo 💡 Para cerrar el servidor: Presiona Ctrl+C
echo.
timeout /t 3 /nobreak >nul

REM Cambiar al directorio dist-web
cd /d "%~dp0dist-web"

REM Crear archivo temporal para servidor
echo import http.server > temp_server.py
echo import socketserver >> temp_server.py
echo import webbrowser >> temp_server.py
echo import threading >> temp_server.py
echo import time >> temp_server.py
echo. >> temp_server.py
echo PORT = !port! >> temp_server.py
echo. >> temp_server.py
echo class MyHandler(http.server.SimpleHTTPRequestHandler): >> temp_server.py
echo     def end_headers(self): >> temp_server.py
echo         self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate') >> temp_server.py
echo         self.send_header('Pragma', 'no-cache') >> temp_server.py
echo         self.send_header('Expires', '0') >> temp_server.py
echo         super().end_headers() >> temp_server.py
echo. >> temp_server.py
echo def open_browser(): >> temp_server.py
echo     time.sleep(2) >> temp_server.py
echo     webbrowser.open('http://localhost:' + str(PORT)) >> temp_server.py
echo. >> temp_server.py
echo if __name__ == "__main__": >> temp_server.py
echo     with socketserver.TCPServer(("", PORT), MyHandler) as httpd: >> temp_server.py
echo         print(f"🎰 RULETA DE LA FORTUNA - Servidor iniciado en puerto {PORT}") >> temp_server.py
echo         print(f"🌐 Accede desde: http://localhost:{PORT}") >> temp_server.py
echo         print(f"📁 Sirviendo archivos desde: {httpd.server_address}") >> temp_server.py
echo         print("💡 Para detener: Presiona Ctrl+C") >> temp_server.py
echo         print("=" * 60) >> temp_server.py
echo         threading.Thread(target=open_browser, daemon=True).start() >> temp_server.py
echo         try: >> temp_server.py
echo             httpd.serve_forever() >> temp_server.py
echo         except KeyboardInterrupt: >> temp_server.py
echo             print("\n👋 Servidor detenido. ¡Gracias por usar la Ruleta de la Fortuna!") >> temp_server.py

REM Intentar Python 3 primero, luego Python, luego Node.js
python --version >nul 2>&1
if not errorlevel 1 (
    echo 🐍 Usando Python HTTP Server
    python temp_server.py
    goto :cleanup
)

py --version >nul 2>&1
if not errorlevel 1 (
    echo 🐍 Usando Python (py) HTTP Server  
    py temp_server.py
    goto :cleanup
)

node --version >nul 2>&1
if not errorlevel 1 (
    echo 🟢 Usando Node.js HTTP Server
    echo const express = require('express'^); > temp_server.js
    echo const path = require('path'^); >> temp_server.js
    echo const open = require('open'^); >> temp_server.js
    echo const app = express('^); >> temp_server.js
    echo app.use(express.static('.'^)^); >> temp_server.js
    echo const server = app.listen(!port!, ('^) =^> { >> temp_server.js
    echo   console.log('🎰 RULETA DE LA FORTUNA - Servidor iniciado en puerto !port!'^); >> temp_server.js
    echo   console.log('🌐 Accede desde: http://localhost:!port!'^); >> temp_server.js
    echo   console.log('💡 Para detener: Presiona Ctrl+C'^); >> temp_server.js
    echo   console.log('=' + '='.repeat(59)^); >> temp_server.js
    echo   setTimeout(('^) =^> open('http://localhost:!port!'^), 2000^); >> temp_server.js
    echo }^); >> temp_server.js
    
    node temp_server.js
    goto :cleanup
)

REM Si no hay Python ni Node.js, usar servidor básico
echo ❌ No se encontró Python ni Node.js
echo.
echo 📋 OPCIONES DISPONIBLES:
echo.
echo 🔹 OPCIÓN 1: Instalar Python (Recomendado)
echo    - Descargar: https://python.org/downloads/
echo    - ✅ Marcar "Add Python to PATH" durante instalación
echo.
echo 🔹 OPCIÓN 2: Instalar Node.js  
echo    - Descargar: https://nodejs.org/
echo    - Seleccionar versión LTS
echo.
echo 🔹 OPCIÓN 3: Abrir manualmente
echo    - Navegar a carpeta 'dist'
echo    - Abrir archivo 'index.html' en navegador
echo    - NOTA: Algunas funciones pueden no trabajar localmente
echo.
echo 🔹 OPCIÓN 4: Usar servidor web existente
echo    - XAMPP, WAMP, o similar
echo    - Copiar carpeta 'dist' a htdocs
echo.

:cleanup
if exist temp_server.py del temp_server.py >nul 2>&1
if exist temp_server.js del temp_server.js >nul 2>&1

cd ..
echo.
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo                                   👋 ¡GRACIAS POR USAR!
echo                                🎰 RULETA DE LA FORTUNA 🎰
echo                                  Desarrollado por InnovaLab
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.
pause
