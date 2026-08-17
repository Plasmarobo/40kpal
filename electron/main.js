/* Electron main process — wraps the static 40K PAL app in a self-contained window.
   The app's files are served via a private `app://` scheme so relative fetches
   (e.g. the bundled sample roster) work exactly as they do over http, with no
   network access and no runtime dependency fetching. */
'use strict';
const { app, BrowserWindow, protocol, shell, Menu } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

// Monorepo root. apps/ and packages/ are both served from here, so an app page
// can reference shared code as ../../packages/... exactly as it does over http.
const APP_ROOT = path.join(__dirname, '..');
const ENTRY = '/apps/pal/index.html';

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }
]);

const MIME = {
  '.html': 'text/html', '.htm': 'text/html',
  '.js': 'text/javascript', '.mjs': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf'
};

function resolveAppFile(requestUrl) {
  let pathname;
  try { pathname = decodeURIComponent(new URL(requestUrl).pathname); }
  catch (e) { return null; }
  if (!pathname || pathname === '/') pathname = ENTRY;
  const resolved = path.normalize(path.join(APP_ROOT, pathname));
  // prevent directory traversal outside the app root
  if (resolved !== APP_ROOT && !resolved.startsWith(APP_ROOT + path.sep)) return null;
  return resolved;
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 880,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#0d0e11',
    title: '40K PAL',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false }
  });
  win.loadURL('app://local' + ENTRY);
  // open any external links in the user's real browser, not inside the app
  win.webContents.setWindowOpenHandler(function (details) {
    if (/^https?:/i.test(details.url)) shell.openExternal(details.url);
    return { action: 'deny' };
  });
}

app.whenReady().then(function () {
  protocol.handle('app', async function (request) {
    const filePath = resolveAppFile(request.url);
    if (!filePath || !fs.existsSync(filePath)) {
      return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain' } });
    }
    const data = await fs.promises.readFile(filePath);
    const type = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    return new Response(data, { status: 200, headers: { 'content-type': type } });
  });

  Menu.setApplicationMenu(null);
  createWindow();

  // Auto-start the LAN relay in-process so the desktop app can host a shared game
  // with no extra steps. Optional + non-fatal: if the port is busy it just logs.
  try { require('../server/relay.js'); } catch (e) { console.warn('relay not started:', e && e.message); }

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') app.quit();
});
