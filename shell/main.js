const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { exec, spawn } = require('child_process');

function runSh(cmd) {
  return new Promise((resolve) => {
    exec(cmd, { timeout: 12000, maxBuffer: 1024 * 512 }, (err, stdout, stderr) => {
      resolve({ ok: !err, out: (stdout || '').trim(), err: (stderr || (err ? err.message : '')).trim() });
    });
  });
}

ipcMain.handle('os:exec', async (_e, cmd) => runSh(cmd));

ipcMain.handle('os:stats', async () => {
  const total = os.totalmem() / (1024 ** 3);
  const used = (os.totalmem() - os.freemem()) / (1024 ** 3);
  return { usedGB: used.toFixed(2), totalGB: total.toFixed(1), pct: Math.min(100, Math.round((used / total) * 100)) };
});

ipcMain.handle('os:listDir', async (_e, dirPath) => {
  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    return {
      ok: true,
      items: entries.map((d) => ({ name: d.name, isDir: d.isDirectory(), full: path.join(dirPath, d.name) }))
    };
  } catch (err) {
    return { ok: false, err: err.message, items: [] };
  }
});

ipcMain.handle('os:runExe', async (_e, targetPath) => {
  try {
    const child = spawn('/usr/bin/genz-run-exe', [targetPath], { detached: true, stdio: 'ignore' });
    child.unref();
    return { ok: true };
  } catch (err) {
    return { ok: false, err: err.message };
  }
});

ipcMain.handle('os:brightness', async (_e, pct) => {
  const val = Math.max(0.3, Math.min(1.0, pct / 100)).toFixed(2);
  return runSh(`OUT=$(xrandr --query | awk '/ connected/{print $1; exit}'); [ -n "$OUT" ] && xrandr --output "$OUT" --brightness ${val}`);
});

ipcMain.handle('os:volume', async (_e, pct) => {
  const v = Math.max(0, Math.min(100, Math.round(pct)));
  return runSh(`amixer sset Master ${v}% unmute 2>/dev/null || true`);
});

ipcMain.handle('os:power', async (_e, action) => {
  if (action === 'reboot') return runSh('reboot');
  if (action === 'poweroff') return runSh('poweroff');
  return { ok: false, err: 'Unknown action' };
});

function createShellWindow() {
  const win = new BrowserWindow({
    fullscreen: true,
    frame: false,
    kiosk: true,
    backgroundColor: '#8ea4f8',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webviewTag: true
    }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(createShellWindow);
app.on('window-all-closed', () => app.quit());
