/* Demaraj: ekran PIN, fèmen otomatik */
'use strict';

let IDLE_T = null;
function armIdle() { clearTimeout(IDLE_T); if (DB && DB.pin) IDLE_T = setTimeout(() => showLock(), 15 * 60 * 1000); }
['click', 'keydown', 'touchstart'].forEach((ev) => document.addEventListener(ev, armIdle, { passive: true }));

function showLock(change) {
  const creating = !DB.pin || change;
  $$('.ov').forEach((o) => o.remove());
  $('#app').innerHTML = '<div class="lock"><form class="lock-box" id="lk" autocomplete="off"><div class="brand-mark">V</div><h2>' + esc(DB.settings.company) + '</h2><p>' +
    (creating ? (change ? 'Chwazi nouvo kòd PIN nan (4 a 8 chif).' : 'Premye fwa: chwazi yon kòd PIN (4 a 8 chif) pou pwoteje kontabilite a.') : 'Antre kòd PIN ou') + '</p>' +
    '<input class="pin" id="p1" type="password" inputmode="numeric" maxlength="8" placeholder="••••">' + (creating ? '<input class="pin" id="p2" type="password" inputmode="numeric" maxlength="8" placeholder="Repete l" style="margin-top:10px">' : '') +
    '<div id="lk-err" class="err hide" style="margin-top:12px"></div><button class="btn gold" type="submit">' + (creating ? 'Anrejistre kòd la' : 'Antre') + '</button>' +
    (change ? '<button class="btn" type="button" id="lk-c">Anile</button>' : '') + '</form></div>';
  const err = (m) => { const e = $('#lk-err'); e.textContent = m; e.classList.remove('hide'); };
  setTimeout(() => $('#p1').focus(), 50);
  if (change) $('#lk-c').addEventListener('click', () => render());
  $('#lk').addEventListener('submit', async (ev) => {
    ev.preventDefault(); const p1 = $('#p1').value.trim();
    if (creating) {
      if (!/^\d{4,8}$/.test(p1)) return err('Kòd la dwe gen 4 a 8 chif');
      if (p1 !== $('#p2').value.trim()) return err('2 kòd yo pa menm');
      DB.pin = await hashPin(p1); save(); toast('Kòd PIN nan anrejistre'); armIdle(); render(); return;
    }
    if (await hashPin(p1) !== DB.pin) { $('#p1').value = ''; return err('Kòd la pa bon'); }
    armIdle(); render();
  });
}

function boot() {
  loadDb();
  showLock();
}
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', boot) : boot();
