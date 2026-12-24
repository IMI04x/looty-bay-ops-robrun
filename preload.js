const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('robrunApi', {
  // Persistence
  loadState: () => ipcRenderer.invoke('state:load'),
  saveState: (data) => ipcRenderer.invoke('state:save', data),

  // Overlay Controls
  getWindowState: () => ipcRenderer.invoke('window:get-state'),
  minimize: () => ipcRenderer.invoke('window:minimize'),
  hide: () => ipcRenderer.invoke('window:hide'),
  close: () => ipcRenderer.invoke('window:close'),
  setOpacity: (val) => ipcRenderer.invoke('window:set-opacity', val),
  setAlwaysOnTop: (flag) => ipcRenderer.invoke('window:set-always-on-top', flag),
  toggleClickThrough: (val) => ipcRenderer.invoke('window:toggle-click-through', val),
  toggleMini: (val) => ipcRenderer.invoke('window:toggle-mini', val),
  openExternal: (url) => ipcRenderer.invoke('shell:open-external', url),
  showNotification: (title, body) => ipcRenderer.invoke('notify:show', { title, body }),

  // Live ROB RUN & Steam
  getSteamLive: () => ipcRenderer.invoke('robrun:steam-live'),
  detectClient: () => ipcRenderer.invoke('robrun:detect-client'),
  scanInstall: () => ipcRenderer.invoke('robrun:scan-install'),
  simulateEvent: (evt) => ipcRenderer.invoke('robrun:simulate-event', evt),

  // Event Subscriptions
  onOverlayState: (cb) => {
    const h = (_e, s) => cb(s);
    ipcRenderer.on('overlay-state', h);
    return () => ipcRenderer.removeListener('overlay-state', h);
  },
  onLiveEvent: (cb) => {
    const h = (_e, e) => cb(e);
    ipcRenderer.on('live-event', h);
    return () => ipcRenderer.removeListener('live-event', h);
  },
  onHotkeyAction: (cb) => {
    const h = (_e, a) => cb(a);
    ipcRenderer.on('hotkey-action', h);
    return () => ipcRenderer.removeListener('hotkey-action', h);
  }
});
