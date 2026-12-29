const { app, BrowserWindow } = require('electron');
const path = require('path');

function createShellWindow() {
  const win = new BrowserWindow({
    fullscreen: true,
    frame: false,
    kiosk: true,
    backgroundColor: '#8ea4f8',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  win.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(createShellWindow);

app.on('window-all-closed', () => {
  app.quit();
});
