const { ipcRenderer } = require('electron');
const path = require('path');
const os = require('os');

window.ipcRenderer = ipcRenderer;

// Absolut stabiler Pfad — NICHT auf process.env angewiesen
window.__jdsStorePath = path.join(
  os.homedir(),
  'AppData',
  'Roaming',
  'jds-management',
  'passkeys.json'
);
