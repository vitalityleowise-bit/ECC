# VITALITY INC. 2.0

Aplikasyon jesyon ak kontabilite konpayi manman an (Android ak Windows). Yon sèl moun sèvi avè l.

- **VITALITY INC.**: pwòp liv kontab li, sèvis li yo kòm sous revni, enkòporasyon, papye konpayi a.
- **VITALITY SERVICE MUSO** (sèvis anndan INC): MUSO ki adere yo, fakti, peman, afilyasyon, sipò, pwòp liv kontab li. MUSO yo wè non sèvis sa a sèlman.
- **Asistan**: li reponn sou aparèy la, san Entènèt.
- **Sekirite**: tout done yo chifre (AES-256-GCM). Modpas, kòd sekou, anprent (Android).
- **Anliy** (si pwopriyetè a vle): kopi chifre a sèlman ale sou yon pwojè Firebase prive (`firebase/firestore.rules`).

- **Mizajou**: `make-update.js` siyen paj la (ECDSA P-256, `private/maj-prive.pem`). Aparèy yo verifye siyati a lè l rive ak chak fwa yo louvri (`Updater.java`, `electron/updater.js`, `src/loader.js`). Apre 3 demaraj rate, orijinal la tounen.

## Konstriksyon

```bash
node assets/make-icons.js                          # logo ak ikòn
node tests/engine.test.js                          # motè kontab la
node build.js --test && node tests/ui-check.js     # ekran yo
(cd electron && npm ci) && ./release.sh            # HTML, APK, Windows
```

`private/` pa nan depo a: kle siyati Android, kle mizajou yo, `defaults.json` (telefòn ki sou fakti yo), logo sèvis la.
San menm kle siyati a, yon nouvo APK pa ka ranplase ansyen an: sere l nan 2 kote.
