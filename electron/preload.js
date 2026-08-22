'use strict';

const { contextBridge, ipcRenderer } = require('electron');

// Minimal, secure bridge between the (untrusted) page and the main process.
contextBridge.exposeInMainWorld('dshDesktop', {
  // Called by the built-in "server not running" retry page.
  retry: () => ipcRenderer.send('retry-target'),
  openInBrowser: () => ipcRenderer.send('open-browser'),
  getTargetUrl: () => ipcRenderer.invoke('get-target-url')
});
