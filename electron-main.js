const { app, BrowserWindow, Menu, dialog, shell } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
    // Crear ventana del navegador
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        icon: path.join(__dirname, 'public/logos/favicon.ico'),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            enableRemoteModule: false,
            webSecurity: true
        },
        show: false // No mostrar hasta que esté listo
    });

    // Cargar la aplicación desde dist-desktop
    const indexPath = path.join(__dirname, 'dist-desktop/index.html');
    mainWindow.loadFile(indexPath);

    // Mostrar ventana cuando esté listo
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        
        // Mensaje de bienvenida en consola
        console.log('🎰 Ruleta de la Fortuna - Versión de Escritorio');
        console.log('📍 Directorio:', __dirname);
    });

    // Abrir enlaces externos en navegador por defecto
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
        shell.openExternal(url);
        return { action: 'deny' };
    });

    // Manejar cierre de ventana
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// Crear menú de aplicación
function createMenu() {
    const template = [
        {
            label: 'Ruleta',
            submenu: [
                {
                    label: 'Acerca de',
                    click: () => {
                        dialog.showMessageBox(mainWindow, {
                            type: 'info',
                            title: 'Acerca de Ruleta de la Fortuna',
                            message: 'Ruleta de la Fortuna v1.0.0',
                            detail: 'Desarrollado por InnovaLab\n\n🎰 Aplicación de escritorio para sorteos y dinámicas interactivas.\n\n✨ Funcionalidades:\n• Sistema local (sin internet)\n• Gestión de inventario\n• Estadísticas completas\n• Administración de leads',
                            buttons: ['OK']
                        });
                    }
                },
                {
                    type: 'separator'
                },
                {
                    label: 'Recargar',
                    accelerator: 'F5',
                    click: () => {
                        mainWindow.reload();
                    }
                },
                {
                    label: 'DevTools',
                    accelerator: 'F12',
                    click: () => {
                        mainWindow.webContents.toggleDevTools();
                    }
                },
                {
                    type: 'separator'
                },
                {
                    label: 'Salir',
                    accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
                    click: () => {
                        app.quit();
                    }
                }
            ]
        },
        {
            label: 'Ayuda',
            submenu: [
                {
                    label: 'Instrucciones',
                    click: () => {
                        dialog.showMessageBox(mainWindow, {
                            type: 'info',
                            title: 'Instrucciones de Uso',
                            message: 'Cómo usar la Ruleta de la Fortuna',
                            detail: '🎯 PASOS BÁSICOS:\n\n1. Haz clic en "GIRAR" para iniciar\n2. Espera a que se detenga la ruleta\n3. Completa los datos si ganas un premio físico\n\n🔧 ADMINISTRACIÓN:\n\n• Botón "👤" en la esquina para panel admin\n• Ver estadísticas en tiempo real\n• Gestionar inventario de premios\n• Exportar datos de leads\n\n📊 ESTADÍSTICAS:\n\n• Total de giros realizados\n• Premios entregados\n• Leads capturados\n• Análisis de tendencias',
                            buttons: ['Entendido']
                        });
                    }
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

// Este método se llamará cuando Electron haya terminado la inicialización
app.whenReady().then(() => {
    createWindow();
    createMenu();

    app.on('activate', () => {
        // En macOS es común recrear la ventana cuando se hace clic en el ícono del dock
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

// Salir cuando todas las ventanas estén cerradas
app.on('window-all-closed', () => {
    // En macOS es común que las apps permanezcan activas hasta que el usuario las cierre explícitamente
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// Prevenir navegación a URLs externas
app.on('web-contents-created', (event, contents) => {
    contents.on('will-navigate', (event, url) => {
        const parsedUrl = new URL(url);
        
        // Permitir solo archivos locales
        if (parsedUrl.protocol !== 'file:') {
            event.preventDefault();
        }
    });
});
