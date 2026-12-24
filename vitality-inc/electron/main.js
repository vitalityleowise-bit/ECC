'use strict';
/* VITALITY INC. pou Windows: yon fenèt, done chifre nan Documents\VITALITY INC, rapèl bò revèy la. */
const { app, BrowserWindow, ipcMain, shell, Notification, Tray, Menu, nativeImage, dialog, protocol, net, session } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const updater = require('./updater');

const NAME = 'VITALITY INC';
const PAGE = 'app://vitality/VITALITY-INC.html';
const ICON = path.join(__dirname, 'icon.ico');
const START_HIDDEN = process.argv.includes('--hidden');
let win = null;
let tray = null;
let quitting = false;
let told = false;
let timers = [];

app.commandLine.appendSwitch('disable-component-update'); // aplikasyon an pa chèche anyen kay Google poukont li
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);

function folder(sub) { const d = path.join(app.getPath('documents'), NAME, sub || ''); fs.mkdirSync(d, { recursive: true }); return d; }
const clean = (n) => path.basename(String(n)).replace(/[^A-Za-z0-9._-]/g, '_');
/* Ekri yon fichye pwovizwa anvan: yon kouran ki koupe pa ka gate done yo */
function writeSafe(file, data) { const fd = fs.openSync(file + '.tmp', 'w'); try { fs.writeFileSync(fd, data); fs.fsyncSync(fd); } finally { fs.closeSync(fd); } fs.renameSync(file + '.tmp', file); }
const dataFile = () => path.join(folder(), 'done.vitality');
const alarmFile = () => path.join(app.getPath('userData'), 'rapel.json');

function show() { if (!win) { createWindow(); return; } if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
function loadPage() { updater.pick(); win.loadURL(PAGE); }
function createWindow() {
  win = new BrowserWindow({
    width: 1320, height: 860, minWidth: 380, minHeight: 500, title: 'VITALITY INC.', backgroundColor: '#081A33', icon: ICON, autoHideMenuBar: true, show: !START_HIDDEN,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false },
  });
  win.setMenuBarVisibility(false);
  loadPage();
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (url !== PAGE) e.preventDefault(); });
  win.on('close', (e) => {
    if (quitting) return; e.preventDefault(); win.hide();
    if (!told) { told = true; new Notification({ title: 'VITALITY INC. rete bò revèy la', body: 'Rapèl yo ap kontinye. Klike dwat sou ikòn nan pou fèmen l nèt.', icon: ICON }).show(); }
  });
}
function createTray() {
  tray = new Tray(nativeImage.createFromPath(ICON)); tray.setToolTip('VITALITY INC.');
  tray.setContextMenu(Menu.buildFromTemplate([{ label: 'Louvri VITALITY INC.', click: show }, { label: 'Louvri dosye a', click: () => shell.openPath(folder()) }, { type: 'separator' }, { label: 'Fèmen nèt', click: () => { quitting = true; app.quit(); } }]));
  tray.on('click', show);
}
/* Rapèl yo sere (tèks net, san non ni montan): yo mache menm si aplikasyon an poko louvri */
function schedule() {
  timers.forEach(clearTimeout); timers = []; let list = []; try { list = JSON.parse(fs.readFileSync(alarmFile(), 'utf8')); } catch (_e) { /* poko gen */ }
  list.forEach((a) => { const d = a.at - Date.now(); if (d > 0 && d < 86400000) timers.push(setTimeout(() => { const n = new Notification({ title: String(a.title), body: String(a.body), icon: ICON }); n.on('click', show); n.show(); }, d)); });
}

function on(name, fn) { ipcMain.on('vit:' + name, (e, ...a) => { if (!e.senderFrame || !e.senderFrame.url.startsWith('app://vitality/')) { e.returnValue = 'ERR:refize'; return; } try { e.returnValue = fn(...a); } catch (err) { e.returnValue = 'ERR:' + err.message; } }); }
on('loadData', () => (fs.existsSync(dataFile()) ? fs.readFileSync(dataFile(), 'utf8') : ''));
on('saveData', (t) => { writeSafe(dataFile(), String(t)); return 'ok'; });
on('saveBackup', (n, t) => { const f = path.join(folder('sovgad'), clean(n)); writeSafe(f, String(t)); return f; });
on('shareFile', (n, b64) => { const f = path.join(folder('voye'), clean(n)); fs.writeFileSync(f, Buffer.from(b64, 'base64')); if (!process.env.VITALITY_TEST) shell.showItemInFolder(f); return f; });
on('savePdf', (n, b64) => {
  const c = clean(n).replace(/\.pdf$/i, ''); let f = path.join(folder('dokiman'), c + '.pdf'); const b = Buffer.from(b64, 'base64');
  try { fs.writeFileSync(f, b); } catch (_e) { f = path.join(folder('dokiman'), c + '-' + Date.now() + '.pdf'); fs.writeFileSync(f, b); } // PDF la deja louvri nan yon lòt pwogram
  if (!process.env.VITALITY_TEST) shell.openPath(f); return f;
});
on('dataFolder', () => folder());
on('openUrl', (u) => { if (/^https:\/\//.test(u)) shell.openExternal(u); return true; });
on('scheduleAlarms', (j) => { const l = JSON.parse(j); fs.writeFileSync(alarmFile(), JSON.stringify(l)); schedule(); return l.length; });
on('updateState', () => updater.state());
on('updateCheck', (...a) => updater.check(...a));
on('updateInstall', (...a) => updater.install(...a));
on('updateCurrent', () => updater.current());
on('updateOk', () => { updater.ok(); return true; });
on('updateRestart', () => { setTimeout(() => { if (win) loadPage(); }, 50); return true; });

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', show);
  app.setAppUserModelId('com.vitalityinc.app');
  app.whenReady().then(() => {
    const root = path.join(__dirname, 'app');
    protocol.handle('app', (req) => { const page = req.url === PAGE && updater.page(); if (page) return new Response(page, { headers: { 'content-type': 'text/html; charset=utf-8' } }); const f = path.normalize(path.join(root, decodeURIComponent(new URL(req.url).pathname))); return f.startsWith(root + path.sep) ? net.fetch(pathToFileURL(f).toString()) : new Response('', { status: 403 }); });
    session.defaultSession.setPermissionRequestHandler((_w, p, cb) => cb(p === 'clipboard-sanitized-write'));
    session.defaultSession.setSpellCheckerEnabled(false);
    createWindow(); createTray(); schedule(); setInterval(schedule, 6 * 3600000);
    // Yon sèl fichye .exe dekonprese nan yon dosye pwovizwa: se orijinal la ki pou louvri ak Windows
    if (app.isPackaged) try { app.setLoginItemSettings({ openAtLogin: true, path: process.env.PORTABLE_EXECUTABLE_FILE || process.execPath, args: ['--hidden'] }); } catch (_e) { /* pa posib isit la */ }
  }).catch((e) => dialog.showErrorBox('VITALITY INC.', String(e)));
  app.on('before-quit', () => { quitting = true; });
  app.on('window-all-closed', () => { /* rete bò revèy la */ });
}
