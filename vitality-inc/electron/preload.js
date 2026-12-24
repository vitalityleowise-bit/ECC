'use strict';
/* Menm pon « VitalityNative » ak aplikasyon Android la. Yon repons « ERR:… » vle di sa pa mache. */
const { contextBridge, ipcRenderer } = require('electron');

const call = (name) => (...a) => ipcRenderer.sendSync('vit:' + name, ...a);
const api = {};
['loadData', 'saveData', 'saveBackup', 'shareFile', 'savePdf', 'dataFolder', 'openUrl', 'scheduleAlarms', 'updateState', 'updateCheck', 'updateInstall', 'updateCurrent', 'updateOk', 'updateRestart'].forEach((n) => { api[n] = call(n); });
contextBridge.exposeInMainWorld('VitalityNative', api);
