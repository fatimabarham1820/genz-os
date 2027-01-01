const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('genzOS', {
  exec: (cmd) => ipcRenderer.invoke('os:exec', cmd),
  getStats: () => ipcRenderer.invoke('os:stats'),
  listDir: (p) => ipcRenderer.invoke('os:listDir', p),
  runExe: (p) => ipcRenderer.invoke('os:runExe', p),
  setBrightness: (pct) => ipcRenderer.invoke('os:brightness', pct),
  setVolume: (pct) => ipcRenderer.invoke('os:volume', pct),
  power: (action) => ipcRenderer.invoke('os:power', action)
});

// GenZ Installer v2.0 IPC Bridge
contextBridge.exposeInMainWorld('genzInstaller', {
  listDisks: () => ipcRenderer.invoke('installer:list-disks'),
  run: (cfg) => ipcRenderer.invoke('installer:run', cfg),
  onProgress: (cb) => ipcRenderer.on('installer:progress', (_, data) => cb(data)),
  reboot: () => ipcRenderer.invoke('installer:reboot')
});
