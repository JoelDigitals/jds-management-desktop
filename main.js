const { app, BrowserWindow, ipcMain, session, Tray, Menu, nativeImage, safeStorage } = require('electron');
const path = require('path');

app.setAppUserModelId('com.joeldigitals.jdsmanagement');

// ── Deep-Link-Protokoll (jds://typ/id/) ──────────────────────
// Registriert diese App als Handler für jds:// beim Betriebssystem, damit
// Links wie jds://task/42/ (z.B. aus der Weboberfläche oder E-Mails) die
// Desktop-App direkt öffnen, statt nur im Browser zu landen.
const DEEPLINK_SCHEME = 'jds';
if (process.defaultApp) {
  if (process.argv.length >= 2) {
    app.setAsDefaultProtocolClient(DEEPLINK_SCHEME, process.execPath, [path.resolve(process.argv[1])]);
  }
} else {
  app.setAsDefaultProtocolClient(DEEPLINK_SCHEME);
}

let win;
let tray;
let pendingDeepLinkPath = null;

// Wandelt einen jds://-Link in den echten Web-Pfad um.
// Zwei Formen werden unterstützt:
//   - "jds://path/team/tasks/42/"  → 1:1 der aktuelle Seitenpfad (kommt vom
//     sitegweiten Popup, main/templates/main/app_open_popup.html) → öffnet
//     immer exakt die Seite, auf der der Nutzer gerade war.
//   - "jds://task/42/" bzw. "jds://event/42/" → abstrakte Typ/ID-Links (aus
//     Push-Benachrichtigungen/E-Mails, siehe main/views.py::_web_fallback_url)
// /app/{typ}/{id}/ ist KEINE registrierte Route – das führte zuvor zu 404s.
function deepLinkUrlToPath(url) {
  if (!url) return null;
  const match = /^jds:\/\/(.*)$/i.exec(url.trim());
  if (!match) return null;
  const rest = match[1].replace(/^\/+/, '').replace(/\/+$/, '');
  if (!rest) return '/app/';
  if (rest.startsWith('path/')) {
    const literalPath = rest.slice('path/'.length);
    return literalPath ? '/' + literalPath + '/' : '/app/';
  }
  const [objType, objId] = rest.split('/');
  if (objType === 'task' && objId) return `/team/tasks/${objId}/`;
  if (objType === 'event' && objId) return `/team/calendar/event/${objId}/`;
  return '/app/';
}

function handleDeepLink(url) {
  const targetPath = deepLinkUrlToPath(url);
  if (!targetPath) return;
  if (!win) {
    pendingDeepLinkPath = targetPath;
    return;
  }
  win.show();
  win.focus();
  win.webContents.send('jds:navigate', { path: targetPath });
}

// Windows/Linux: zweiter Start (z.B. durch Klick auf jds://-Link) wird als
// 'second-instance' an die bereits laufende Instanz weitergereicht.
const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', (event, argv) => {
    const deepLinkArg = argv.find(arg => arg.toLowerCase().startsWith(`${DEEPLINK_SCHEME}://`));
    if (deepLinkArg) handleDeepLink(deepLinkArg);
    else if (win) { win.show(); win.focus(); }
  });
}

// macOS: Deep Links kommen über 'open-url' statt argv
app.on('open-url', (event, url) => {
  event.preventDefault();
  handleDeepLink(url);
});

// ── Passkey-Verschlüsselung (Windows DPAPI via safeStorage) ──
// Der Schlüssel liegt im Windows-Benutzerkonto, nicht im Quellcode. Der Renderer
// ruft das synchron per IPC auf (Format der gespeicherten Werte: "v2:" + Base64).
ipcMain.on('jds:secure-available', (event) => {
  try { event.returnValue = safeStorage.isEncryptionAvailable(); }
  catch (e) { event.returnValue = false; }
});
ipcMain.on('jds:secure-encrypt', (event, text) => {
  try { event.returnValue = safeStorage.encryptString(String(text)).toString('base64'); }
  catch (e) { event.returnValue = null; }
});
ipcMain.on('jds:secure-decrypt', (event, b64) => {
  try { event.returnValue = safeStorage.decryptString(Buffer.from(String(b64), 'base64')); }
  catch (e) { event.returnValue = null; }
});

const TRAY_LINKS = [
  ['/team/',       'Team / Dashboard'],
  ['/chat/',       'Chat'],
  ['/team/calendar/', 'Kalender'],
  ['/team/tasks/', 'Aufgaben'],
];

function createWindow() {
  win = new BrowserWindow({
    width: 1200,
    height: 800,
    icon: path.join(__dirname, 'icon.ico'),
    frame: false,
    show: false,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      webviewTag: true,
      partition: 'persist:jds_session',
      preload: path.join(__dirname, 'preload.js')
    }
  });

  win.setMenuBarVisibility(false);
  win.loadFile('index.html');

  // Beobachtet die Haupt-Requests der Webview (eigene Session-Partition) und meldet
  // HTTP-Fehlercodes (4xx/5xx) an den Renderer, damit die eigene Fehlerseite statt
  // der rohen Server-Antwort (z.B. Django-Debug-Trace) angezeigt werden kann.
  const wvSession = session.fromPartition('persist:jds_session');
  wvSession.webRequest.onCompleted({ urls: ['*://*/*'] }, details => {
    if (details.resourceType === 'mainFrame' && details.statusCode >= 400 && win) {
      win.webContents.send('jds:http-error', { url: details.url, statusCode: details.statusCode });
    }
  });

  // Diese Session-Partition wird ausschließlich vom eigenen Host-Fenster und der
  // darin eingebetteten jds-management.de-Webview genutzt (kein Fremdinhalt) —
  // Berechtigungen (u.a. Notifications, Kamera/Mikrofon fürs Meeting-Feature)
  // hier pauschal erlauben, statt sie stillschweigend zu blockieren.
  wvSession.setPermissionRequestHandler((webContents, permission, callback) => callback(true));

  win.once('ready-to-show', () => {
    win.maximize();
    win.show();

    // Kaltstart über jds://-Link (Windows übergibt die URL als argv-Argument)
    const argvDeepLink = process.argv.find(arg => arg.toLowerCase().startsWith(`${DEEPLINK_SCHEME}://`));
    const targetPath = pendingDeepLinkPath || deepLinkUrlToPath(argvDeepLink);
    if (targetPath) {
      pendingDeepLinkPath = null;
      win.webContents.send('jds:navigate', { path: targetPath });
    }
  });

  // IPC – jeden Handler einzeln, mit Fehlercheck
  ipcMain.removeAllListeners('win:close');
  ipcMain.removeAllListeners('win:minimize');
  ipcMain.removeAllListeners('win:maximize');

  ipcMain.on('win:close',    () => { if (win) win.close(); });
  ipcMain.on('win:minimize', () => { if (win) win.minimize(); });
  ipcMain.on('win:maximize', () => {
    if (!win) return;
    if (win.isMaximized()) win.unmaximize();
    else win.maximize();
  });

  ipcMain.removeAllListeners('jds:focus-window');
  ipcMain.removeAllListeners('jds:unread-count');

  ipcMain.on('jds:focus-window', () => {
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
  });

  ipcMain.on('jds:unread-count', (event, { count, badgeDataUrl } = {}) => {
    if (!win) return;
    if (count > 0 && badgeDataUrl) {
      try { win.setOverlayIcon(nativeImage.createFromDataURL(badgeDataUrl), count + ' ungelesen'); } catch (e) {}
    } else {
      try { win.setOverlayIcon(null, ''); } catch (e) {}
    }
    if (tray) tray.setToolTip(count > 0 ? `JDS Management — ${count} ungelesen` : 'JDS Management');
  });
}

function createTray() {
  const icon = nativeImage.createFromPath(path.join(__dirname, 'icon.ico')).resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip('JDS Management');
  const menu = Menu.buildFromTemplate([
    ...TRAY_LINKS.map(([urlPath, label]) => ({
      label,
      click: () => {
        if (!win) return;
        win.show();
        win.focus();
        win.webContents.send('jds:navigate', { path: urlPath });
      }
    })),
    { type: 'separator' },
    { label: 'Beenden', click: () => app.quit() },
  ]);
  tray.setContextMenu(menu);
  tray.on('click', () => { if (win) { win.show(); win.focus(); } });
}

app.whenReady().then(() => {
  createWindow();
  createTray();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});