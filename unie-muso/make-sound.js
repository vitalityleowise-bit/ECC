/* Écrit le son des notifications dans l'application Android, à partir de la même formule que la page.
   Usage : node make-sound.js [autre-fichier.wav] */
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, 'src/js/23-sound.js'), 'utf8');
const code = src.slice(src.indexOf('function chimeWave'), src.indexOf('const SOUND_KEY'));
const chimeWave = new Function(code + '; return chimeWave;')();
const RATE = 44100;
const wave = chimeWave(RATE);
const out = Buffer.alloc(44 + wave.length * 2);
out.write('RIFF', 0); out.writeUInt32LE(36 + wave.length * 2, 4); out.write('WAVEfmt ', 8);
out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22); out.writeUInt32LE(RATE, 24);
out.writeUInt32LE(RATE * 2, 28); out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(wave.length * 2, 40);
wave.forEach((v, i) => out.writeInt16LE(Math.round(v * 32767), 44 + i * 2));
const file = process.argv[2] || path.join(__dirname, 'android/app/src/main/res/raw/son_notifikasyon.wav');
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, out);
console.log(file + ' : ' + Math.round(out.length / 1024) + ' Ko');
