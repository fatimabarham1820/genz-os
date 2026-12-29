const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('genzOS', {
  exec: (cmd) => ipcRenderer.invoke('os:exec', cmd),
  getStats: () => ipcRenderer.invoke('os:stats'),
  setBrightness: (pct) => ipcRenderer.invoke('os:brightness', pct),
  setVolume: (pct) => ipcRenderer.invoke('os:volume', pct),
  power: (action) => ipcRenderer.invoke('os:power', action)
});
