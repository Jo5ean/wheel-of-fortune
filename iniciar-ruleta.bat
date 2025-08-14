@echo off
echo.
echo ========================================
echo    🎰 INICIANDO RULETA DE LA FORTUNA 🎰
echo ========================================
echo.

REM Verificar si Python está instalado
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python no encontrado. Intentando con Node.js...
    goto :nodejs
)

echo ✅ Python encontrado. Iniciando servidor...
cd /d "%~dp0dist"
echo 📂 Sirviendo desde: %cd%
echo 🌐 Abriendo en: http://localhost:8000
echo.
echo 💡 Para cerrar: Presiona Ctrl+C
echo.
start http://localhost:8000
python -m http.server 8000
goto :end

:nodejs
REM Verificar si Node.js está instalado
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Ni Python ni Node.js encontrados.
    echo 📋 Por favor instala uno de estos:
    echo    - Python: https://python.org
    echo    - Node.js: https://nodejs.org
    pause
    goto :end
)

echo ✅ Node.js encontrado. Iniciando servidor...
cd /d "%~dp0"
echo 📂 Proyecto: %cd%
echo 🌐 Abriendo en: http://localhost:1234
echo.
echo 💡 Para cerrar: Presiona Ctrl+C
echo.
npm start

:end
echo.
echo 👋 ¡Gracias por usar la Ruleta de la Fortuna!
pause
