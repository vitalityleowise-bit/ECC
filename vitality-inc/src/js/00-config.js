/* VITALITY INC. — paramèt default, plan kontab chak antite, sèvis */
'use strict';

const APP_VERSION = '2.0.2';
const HQ = 'INC';

/* Tip kont: A = aktif, P = pasif (dèt), K = kapital pwòp, C = chaj, R = revni */
const BASE_ACCOUNTS = [
  ['101', 'Kapital / dotasyon', 'K'],
  ['110', 'Rapò a nouvo', 'K'],
  ['120', 'Rezilta egzèsis la', 'K'],
  ['164', 'Prè bank', 'P'],
  ['2183', 'Materyèl enfòmatik', 'A'],
  ['2184', 'Mobilye ak ekipman biwo', 'A'],
  ['28183', 'Amòtisman materyèl enfòmatik', 'A'],
  ['401', 'Founisè', 'P'],
  ['421', 'Pèsonèl — salè pou peye', 'P'],
  ['4457', 'TCA pou peye (Leta)', 'P'],
  ['512', 'Bank', 'A'],
  ['5121', 'MonCash', 'A'],
  ['5122', 'NatCash', 'A'],
  ['531', 'Kès (lajan kach)', 'A'],
  ['6061', 'Founiti ak ti materyèl', 'C'],
  ['613', 'Lwaye', 'C'],
  ['6226', 'Onorè (kontab, konsiltan)', 'C'],
  ['623', 'Piblisite ak maketing', 'C'],
  ['6251', 'Transpò ak deplasman', 'C'],
  ['626', 'Telefòn ak entènèt', 'C'],
  ['6262', 'Lojisyèl ak sèvis anliy', 'C'],
  ['627', 'Frè bank ak MonCash / NatCash', 'C'],
  ['635', 'Enpo ak taks', 'C'],
  ['641', 'Salè', 'C'],
  ['658', 'Lòt chaj', 'C'],
  ['6811', 'Dotasyon amòtisman', 'C'],
  ['708', 'Lòt revni', 'R'],
  ['758', 'Revni divès', 'R'],
];
/* Konpayi manman an */
const HQ_ACCOUNTS = [
  ['108', 'Kont eksplwatan (apò / retrè pwopriyetè)', 'K'],
  ['4511', 'Avans bay sèvis yo', 'A'],
];
/* Chak sèvis */
const SVC_ACCOUNTS = [
  ['4551', 'Kont kouran VITALITY INC. (avans resevwa)', 'P'],
  ['6588', 'Kontribisyon voye bay VITALITY INC.', 'C'],
  ['706', 'Vant sèvis', 'R'],
  ['709', 'Rabè akòde', 'R'],
];
/* Sèvis kalite MUSO */
const MUSO_ACCOUNTS = [
  ['411', 'MUSO kliyan', 'A'],
  ['4671', 'Afilye — komisyon pou peye', 'P'],
  ['6221', 'Komisyon afilye', 'C'],
  ['7061', 'Enstalasyon sistèm MUSO', 'R'],
  ['7062', 'Antretyen mansyèl MUSO', 'R'],
  ['7063', 'Refè kont MUSO', 'R'],
  ['7068', 'Lòt sèvis MUSO (fòmasyon, enpresyon)', 'R'],
  ['709', 'Rabè akòde (Kado Nwèl, mwa gratis)', 'R'],
];

/* Kont trezori (kote lajan an ye) */
const TREASURY = ['531', '5121', '5122', '512'];

const SVC_TYPES = { muso: 'Sistèm MUSO (kliyan, fakti, abònman, afilyasyon)', jeneral: 'Sèvis jeneral (antre, soti, kontabilite)' };
const DEFAULT_SERVICES = [
  { code: 'VSM', name: 'VITALITY SERVICE MUSO', short: 'Service MUSO', color: '#C9A227', type: 'muso', created: '' },
];

const DEFAULT_SETTINGS = {
  company: 'VITALITY INC.',
  slogan: '',
  phone: '',
  email: '',
  address: '',
  nif: '',
  currency: 'HTG',
  fyStartMonth: 10, // Ane fiskal Ayiti: 1e oktòb → 30 septanm
  lockMin: 5,
  alarmHour: 8,
  vsm: {
    contact: { phone: '', email: '', address: '' }, // sa MUSO yo wè sou fakti yo: pa janm enfòmasyon konpayi manman an
    lastApp: '',
    plans: [
      { id: 'ESA', name: 'Esansyèl', max: 50, install: 20000, monthly: 1500 },
      { id: 'STA', name: 'Estanda', max: 70, install: 27500, monthly: 2250 },
      { id: 'AVA', name: 'Avanse', max: 100, install: 35000, monthly: 3000 },
      { id: 'PRE', name: 'Premyòm', max: 0, install: 45000, monthly: 4000 },
    ],
    promo: { on: true, label: 'Kado Nwèl', pct: 25, from: '2026-12-01', to: '2026-12-31' },
    firstMonthFree: true,
    aff: { rate1: 10, rate2: 15, from: 3, payDays: 7 },
  },
  tca: { on: false, rate: 10 },
};

const JOURNALS = { VT: 'Vant', TR: 'Trezori', AC: 'Acha / depans', OD: 'Operasyon divès', IN: 'Ant antite (INC ↔ sèvis)', AN: 'A nouvo' };
const KIND_LABEL = { install: 'Enstalasyon', monthly: 'Antretyen', refe: 'Refè kont', other: 'Lòt sèvis' };
const KIND_ACCT = { install: '7061', monthly: '7062', refe: '7063', other: '7068' };
const METHODS = { 531: 'Kach', 5121: 'MonCash', 5122: 'NatCash', 512: 'Bank' };
