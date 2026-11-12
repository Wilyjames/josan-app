# RAPPORT m2/p-tl-f-1111 — M2.p-tl-f (Teamleiter, axe F) — chef M2.chef-profils-a

## Fait
- Branche neuve depuis la candidate du train 30 @2a8b95bc09. Aucun fichier de l'app touché.
- Harnais local + tour des 36 écrans du Teamleiter aux 3 tailles (108 ouvertures) : 0 débordement de page, 0 erreur console, 0 réponse ≥ 400, 0 requête étrangère.
- 3 fautes CSS neuves prouvées (PR-tl-f-01 à 03). 1 faute connue retrouvée sur la candidate (P078-F2, vaut aussi pour le Teamleiter).
- Détail : `docs/PROFILS-1111/tl-f.md`.

## Fautes
| n° | gravité | fichier | destinataire | id du message | état |
|---|---|---|---|---|---|
| PR-tl-f-01 | MAJEUR (téléphone) | src/styles.js:4389 | A.u-styles | 20261111T040954Z-M2_p-tl-f-A_u-styles-15h9 | routée — fiche de référence (AVENANT 2) ; attend VERDICT |
| PR-tl-f-02 | mineur | src/styles.js:3337, 2888, 5060 | A.u-styles | 20261111T041001Z-M2_p-tl-f-A_u-styles-t2r1 | routée — fiche de référence (AVENANT 2) ; attend VERDICT |
| PR-tl-f-03 | mineur | src/styles.js:3671, 3673 | A.u-styles | 20261111T041003Z-M2_p-tl-f-A_u-styles-4cu5 | routée ; attend VERDICT |

Trouvées 3 · routées 3 · corrigées 0 · prouvées (fondues) 0 · restantes 3.
Déjà connue, encore là sur la candidate, vaut aussi pour le Teamleiter : **P078-F2** (Kosten & Erlöse, App.jsx:5894, 17075, 17111 ;
sa correction 9acb9cc02e de a/lot-c-sid-1111 n'est pas dans le train 30) — pas de second routage, à suivre par M2.chef-preuves.

## Chiffres (candidate train 30 @2a8b95bc09) — « avant »
| mesure | 390×844 | 820×1180 | 1440×900 |
|---|---|---|---|
| écrans ouverts | 36 | 36 | 36 |
| débordement horizontal de page | 0 | 0 | 0 |
| champs sous 16 px / visibles | 136 / 668 | 236 / 1525 | 246 / 1535 |
| cibles sous 44 px | 8 | 351 | (souris) 1933 |
| réponses ≥ 400, erreurs console, requêtes étrangères | 0 · 0 · 0 | 0 · 0 · 0 | 0 · 0 · 0 |

## Bancs (liste + codes nus)
- `npx vitest run src/__tests__/profils-1111/tl-f-css.rouge.test.js` → **1** (13 rouges voulus : 8 PR-01, 3 PR-02, 2 PR-03 ; 1 témoin vert).
- `TZ=UTC node scripts/profils-1111/tl-f-css-rouge.mjs --dist <dist>` → **1** (PR-01 : 38 champs ; PR-02 : 12 textes ; PR-03 : 3 boutons ; attendu 0 partout).
- `TZ=UTC node scripts/profils-1111/tl-f-rundgang.mjs --dist <dist> --json <f>` → **0** (tour fait, 108 ouvertures).
- `npx eslint scripts/profils-1111 src/__tests__/profils-1111` → **0**.
- `git diff --numstat` sur src/legacy/App.jsx, src/styles.js, src/lib/roles.js → vide.

## Décisions prises seul (PROTOCOLE §5)
- Le Teamleiter est joué comme profil de la Disposition (roles.js l.269) : il n'a pas d'écrans de Mitarbeiter ; ceux-ci sont à M2.p-ma-f.
- WhatsApp « marquer envoyé » par le Teamleiter : pas une faute (vue dans son menu, aucun Bereich ne garde `state:wa`) — voir tl-f.md §8.
- Cibles < 44 px à 1440 : non comptées comme fautes (souris). À 820 : comptées (tablette tactile).
- Kommunikation › Team : non refait (AVENANT 1 §3).

## POINT D'ARRÊT
**Fini sur la candidate du train 30, en attente du prochain train.** Les 36 écrans sont ouverts et mesurés aux 3 tailles ; les
gestes neufs sont joués (Koordination, Ziele, Aufgaben, Überwachung, WhatsApp, cloche, Kosten & Erlöse) ; les 3 fautes sont routées.
Au prochain INFO « TRAIN n en prod @<tête> » : `git merge <tête>` (jamais rebase), refaire le build, rejouer
`tl-f-rundgang.mjs` (chiffres « après ») et les deux bancs rouges ; vert → « prouvée », rouge → rouvrir avec le même n°.
Au VERDICT de PR-tl-f-01/02/03 : même rejeu.

## Rejeu au TRAIN 31 en prod (@05b3aff10f) — par le chef M2.chef-profils, 11:50Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 0.
- `tl-f-css.rouge.test.js` (vitest) : code 1, rouge ; Tests 8 failed | 6 passed (14)

## Rejeu au EXPRESS 31d en prod (@eadc4e6a19) — par le chef M2.chef-profils, 12:56Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 0.
- `tl-f-css.rouge.test.js` (vitest) : code 1, rouge ; Tests 8 failed | 6 passed (14)

## PR-tl-f-01/02/03 jugées au Chromium — par le chef M2.chef-profils, 13:32Z
Sonde `TZ=UTC node scripts/profils-1111/tl-f-css-rouge.mjs --json <f>` (le harnais fait son build de banc), TMPDIR/BANK_TMP neuf /tmp/bk-* par tête :
| tête | PR-tl-f-01 champs < 16 px (390) | PR-tl-f-02 textes < 4,5:1 (1440) | PR-tl-f-03 cibles < 44 px (820 tactile) | code |
|---|---|---|---|---|
| 50d669b315 (candidate du train 30) | 38 | 12 | 3 (40×40) | 1 ROUGE |
| 3a1bdb52c5 (train 31c) | 0 | 0 | 0 | **0 VERT** |
| tête actuelle (express 31d) | 0 | 0 | 0 | **0 VERT** |
→ **PR-tl-f-01, PR-tl-f-02, PR-tl-f-03 prouvées corrigées au train 31.** Le banc statique `tl-f-css.rouge.test.js` reste rouge (8/14) : il ne lit pas `:is()`/`:not(#…)` — faux rouge connu, le verdict est celui du navigateur.

## Sonde HOTFIX NAV (barre latérale du bureau) — préparée par le chef M2.chef-profils, 13:46Z
`TZ=UTC node scripts/profils-1111/nav-hoehe.rouge.mjs --referenz docs/PROFILS-1111/mesures/nav-hoehe-referenz-prod-31d.json` (harnais tl-f, build de banc, /tmp/bk-* neuf). 15 profils de bureau × 1440×900 et 1280×720. Prod 31d @eadc4e6a19 : **code 1, 26 rouges / 4 verts** (Admin/GF = référence). Tous les profils : entrées à 40 px (< 44) ; vide sous la liste jusqu à 111 px à 1440×900 au monde de banc (8 entrées).

## Sonde HOTFIX NAV jouée sur prod 31f @391e5d4592 + a/hotfix-nav-1111 @485e4eb234 — par le chef M2.chef-profils, 14:07Z
Fusion locale (rien poussé sur a/hotfix-nav-1111), /tmp/bk-* neuf, `--referenz docs/PROFILS-1111/mesures/nav-hoehe-referenz-prod-31d.json`. Prod 31f seule : code 1, 26 rouges / 30 (Admin/GF = référence). Prod 31f + hotfix : **code 1, 14 rouges / 30**.
```
VERT  master@1440x900              n=17 h=40-40px vide=-425px scroll=true
VERT  master@1280x720              n=17 h=40-40px vide=-585px scroll=true
VERT  chefin@1440x900              n=17 h=40-40px vide=-425px scroll=true
VERT  chefin@1280x720              n=17 h=40-40px vide=-605px scroll=true
ROUGE teamleiter@1440x900          n=13 h=31-31px vide=24px scroll=false — Eintrag 31px < 44
ROUGE teamleiter@1280x720          n=13 h=28-28px vide=1px scroll=true — Eintrag 28px < 44
ROUGE einsatzleiter@1440x900       n=12 h=35-35px vide=24px scroll=false — Eintrag 35px < 44
ROUGE einsatzleiter@1280x720       n=12 h=30-30px vide=14px scroll=false — Eintrag 30px < 44
VERT  statistiker@1440x900         n=8 h=54-54px vide=24px scroll=false
VERT  statistiker@1280x720         n=8 h=47-47px vide=14px scroll=false
VERT  kraftstoff@1440x900          n=9 h=49-49px vide=24px scroll=false
ROUGE kraftstoff@1280x720          n=9 h=42-42px vide=14px scroll=false — Eintrag 42px < 44
VERT  fuhrpark@1440x900            n=9 h=49-49px vide=24px scroll=false
ROUGE fuhrpark@1280x720            n=9 h=42-42px vide=14px scroll=false — Eintrag 42px < 44
ROUGE verwaltung@1440x900          n=11 h=41-41px vide=24px scroll=false — Eintrag 41px < 44
ROUGE verwaltung@1280x720          n=11 h=35-35px vide=14px scroll=false — Eintrag 35px < 44
VERT  lohn@1440x900                n=10 h=44-44px vide=24px scroll=false
ROUGE lohn@1280x720                n=10 h=38-38px vide=14px scroll=false — Eintrag 38px < 44
VERT  material@1440x900            n=8 h=54-54px vide=24px scroll=false
VERT  material@1280x720            n=8 h=47-47px vide=14px scroll=false
VERT  lnb@1440x900                 n=8 h=49-49px vide=24px scroll=false
ROUGE lnb@1280x720                 n=8 h=42-42px vide=14px scroll=false — Eintrag 42px < 44
VERT  projektmanager@1440x900      n=8 h=54-54px vide=24px scroll=false
VERT  projektmanager@1280x720      n=8 h=47-47px vide=14px scroll=false
VERT  unterkunft@1440x900          n=8 h=49-49px vide=24px scroll=false
ROUGE unterkunft@1280x720          n=8 h=42-42px vide=14px scroll=false — Eintrag 42px < 44
VERT  fahrgemeinschaft@1440x900    n=9 h=44-44px vide=24px scroll=false
ROUGE fahrgemeinschaft@1280x720    n=9 h=38-38px vide=14px scroll=false — Eintrag 38px < 44
ROUGE qm@1440x900                  n=16 h=28-28px vide=1px scroll=true — Eintrag 28px < 44
ROUGE qm@1280x720                  n=16 h=28-28px vide=0px scroll=true — Eintrag 28px < 44
{"sonde":"nav-hoehe","rouges":14,"kaputt":0,"profile":30,"referenz":true}
```

## Sonde HOTFIX NAV sur prod 31g @90577fdbdc + a/hotfix-nav-1111 @8c64105700 — chef M2.chef-profils, 14:35Z
Fusion locale, /tmp/bk-* neuf. `--groessen` ajouté (défaut 1440x900,1280x720).
- 1440×900 / 1280×720 : **code 1, 14 rouges / 30** — identique à @485e4eb234. Le complément met le plancher à 44 px seulement dès 1200 px de haut (side.js : 32 px en dessous, 28 sous 940).
- 1920×1330 (capture de Wilfrid) : **code 0, 15/15 verts** (44–64 px, vide 24 px, pas de scroll ; Admin/GF 40 px, non comparés à la prod à cette taille).
```
VERT  master@1440x900              n=17 h=40-40px vide=-425px scroll=true
VERT  master@1280x720              n=17 h=40-40px vide=-585px scroll=true
VERT  chefin@1440x900              n=17 h=40-40px vide=-425px scroll=true
VERT  chefin@1280x720              n=17 h=40-40px vide=-605px scroll=true
ROUGE teamleiter@1440x900          n=13 h=31-31px vide=24px scroll=false — Eintrag 31px < 44
ROUGE teamleiter@1280x720          n=13 h=28-28px vide=1px scroll=true — Eintrag 28px < 44
ROUGE einsatzleiter@1440x900       n=12 h=35-35px vide=24px scroll=false — Eintrag 35px < 44
ROUGE einsatzleiter@1280x720       n=12 h=30-30px vide=14px scroll=false — Eintrag 30px < 44
VERT  statistiker@1440x900         n=8 h=54-54px vide=24px scroll=false
VERT  statistiker@1280x720         n=8 h=47-47px vide=14px scroll=false
VERT  kraftstoff@1440x900          n=9 h=49-49px vide=24px scroll=false
ROUGE kraftstoff@1280x720          n=9 h=42-42px vide=14px scroll=false — Eintrag 42px < 44
VERT  fuhrpark@1440x900            n=9 h=49-49px vide=24px scroll=false
ROUGE fuhrpark@1280x720            n=9 h=42-42px vide=14px scroll=false — Eintrag 42px < 44
ROUGE verwaltung@1440x900          n=11 h=41-41px vide=24px scroll=false — Eintrag 41px < 44
ROUGE verwaltung@1280x720          n=11 h=35-35px vide=14px scroll=false — Eintrag 35px < 44
VERT  lohn@1440x900                n=10 h=44-44px vide=24px scroll=false
ROUGE lohn@1280x720                n=10 h=38-38px vide=14px scroll=false — Eintrag 38px < 44
VERT  material@1440x900            n=8 h=54-54px vide=24px scroll=false
VERT  material@1280x720            n=8 h=47-47px vide=14px scroll=false
VERT  lnb@1440x900                 n=8 h=49-49px vide=24px scroll=false
ROUGE lnb@1280x720                 n=8 h=42-42px vide=14px scroll=false — Eintrag 42px < 44
VERT  projektmanager@1440x900      n=8 h=54-54px vide=24px scroll=false
VERT  projektmanager@1280x720      n=8 h=47-47px vide=14px scroll=false
VERT  unterkunft@1440x900          n=8 h=49-49px vide=24px scroll=false
ROUGE unterkunft@1280x720          n=8 h=42-42px vide=14px scroll=false — Eintrag 42px < 44
VERT  fahrgemeinschaft@1440x900    n=9 h=44-44px vide=24px scroll=false
ROUGE fahrgemeinschaft@1280x720    n=9 h=38-38px vide=14px scroll=false — Eintrag 38px < 44
ROUGE qm@1440x900                  n=16 h=28-28px vide=1px scroll=true — Eintrag 28px < 44
ROUGE qm@1280x720                  n=16 h=28-28px vide=0px scroll=true — Eintrag 28px < 44
{"sonde":"nav-hoehe","rouges":14,"kaputt":0,"profile":30,"referenz":true}
VERT  master@1920x1330             n=17 h=40-40px vide=25px scroll=false
VERT  chefin@1920x1330             n=17 h=40-40px vide=5px scroll=false
VERT  teamleiter@1920x1330         n=13 h=54-54px vide=24px scroll=false
VERT  einsatzleiter@1920x1330      n=12 h=62-62px vide=24px scroll=false
VERT  statistiker@1920x1330        n=8 h=64-64px vide=24px scroll=false
VERT  kraftstoff@1920x1330         n=9 h=64-64px vide=24px scroll=false
VERT  fuhrpark@1920x1330           n=9 h=64-64px vide=24px scroll=false
VERT  verwaltung@1920x1330         n=11 h=64-64px vide=24px scroll=false
VERT  lohn@1920x1330               n=10 h=64-64px vide=24px scroll=false
VERT  material@1920x1330           n=8 h=64-64px vide=24px scroll=false
VERT  lnb@1920x1330                n=8 h=64-64px vide=24px scroll=false
VERT  projektmanager@1920x1330     n=8 h=64-64px vide=24px scroll=false
VERT  unterkunft@1920x1330         n=8 h=64-64px vide=24px scroll=false
VERT  fahrgemeinschaft@1920x1330   n=9 h=64-64px vide=24px scroll=false
VERT  qm@1920x1330                 n=16 h=45-45px vide=24px scroll=false
{"sonde":"nav-hoehe","rouges":0,"kaputt":0,"profile":15,"referenz":false}
```

## HOTFIX NAV final @6a33b609f2 (v3 a96e273159) sur prod 31g @90577fdbdc — rejoué par le chef M2.chef-profils, 14:45Z
Fusion locale (rien poussé chez A.hotfix-bureau), /tmp/bk-* neuf par passage, référence prod 31d pour Admin/GF. **CONFIRMÉ VERT** : 1440×900 + 1280×720 code 0 (30/30) ; 1920×1330 code 0 (15/15). Toutes les entrées ≥ 44 px ; la liste défile comme en prod quand elle ne tient pas (Teamleiter, Einsatzleiter, QM, Verwaltung ; et à 1280×720 kraftstoff, fuhrpark, lnb, unterkunft, lohn, fahrgemeinschaft — avec 2 à 4 px de reste) ; Admin/GF identiques à la prod.
```
VERT  master@1440x900              n=17 h=40-40px vide=-425px scroll=true
VERT  master@1280x720              n=17 h=40-40px vide=-585px scroll=true
VERT  chefin@1440x900              n=17 h=40-40px vide=-425px scroll=true
VERT  chefin@1280x720              n=17 h=40-40px vide=-605px scroll=true
VERT  teamleiter@1440x900          n=13 h=44-44px vide=-44px scroll=true
VERT  teamleiter@1280x720          n=13 h=44-44px vide=-144px scroll=true
VERT  einsatzleiter@1440x900       n=12 h=44-44px vide=4px scroll=true
VERT  einsatzleiter@1280x720       n=12 h=44-44px vide=-56px scroll=true
VERT  statistiker@1440x900         n=8 h=54-54px vide=24px scroll=false
VERT  statistiker@1280x720         n=8 h=47-47px vide=14px scroll=false
VERT  kraftstoff@1440x900          n=9 h=49-49px vide=24px scroll=false
VERT  kraftstoff@1280x720          n=9 h=44-44px vide=2px scroll=true
VERT  fuhrpark@1440x900            n=9 h=49-49px vide=24px scroll=false
VERT  fuhrpark@1280x720            n=9 h=44-44px vide=2px scroll=true
VERT  verwaltung@1440x900          n=11 h=44-44px vide=5px scroll=true
VERT  verwaltung@1280x720          n=11 h=44-44px vide=0px scroll=true
VERT  lohn@1440x900                n=10 h=44-44px vide=24px scroll=false
VERT  lohn@1280x720                n=10 h=44-44px vide=4px scroll=true
VERT  material@1440x900            n=8 h=54-54px vide=24px scroll=false
VERT  material@1280x720            n=8 h=47-47px vide=14px scroll=false
VERT  lnb@1440x900                 n=8 h=49-49px vide=24px scroll=false
VERT  lnb@1280x720                 n=8 h=44-44px vide=2px scroll=true
VERT  projektmanager@1440x900      n=8 h=54-54px vide=24px scroll=false
VERT  projektmanager@1280x720      n=8 h=47-47px vide=14px scroll=false
VERT  unterkunft@1440x900          n=8 h=49-49px vide=24px scroll=false
VERT  unterkunft@1280x720          n=8 h=44-44px vide=2px scroll=true
VERT  fahrgemeinschaft@1440x900    n=9 h=44-44px vide=24px scroll=false
VERT  fahrgemeinschaft@1280x720    n=9 h=44-44px vide=4px scroll=true
VERT  qm@1440x900                  n=16 h=44-44px vide=-176px scroll=true
VERT  qm@1280x720                  n=16 h=44-44px vide=-276px scroll=true
{"sonde":"nav-hoehe","rouges":0,"kaputt":0,"profile":30,"referenz":true}
VERT  master@1920x1330             n=17 h=40-40px vide=5px scroll=false
VERT  chefin@1920x1330             n=17 h=40-40px vide=5px scroll=false
VERT  teamleiter@1920x1330         n=13 h=54-54px vide=24px scroll=false
VERT  einsatzleiter@1920x1330      n=12 h=62-62px vide=24px scroll=false
VERT  statistiker@1920x1330        n=8 h=64-64px vide=24px scroll=false
VERT  kraftstoff@1920x1330         n=9 h=64-64px vide=24px scroll=false
VERT  fuhrpark@1920x1330           n=9 h=64-64px vide=24px scroll=false
VERT  verwaltung@1920x1330         n=11 h=64-64px vide=24px scroll=false
VERT  lohn@1920x1330               n=10 h=64-64px vide=24px scroll=false
VERT  material@1920x1330           n=8 h=64-64px vide=24px scroll=false
VERT  lnb@1920x1330                n=8 h=64-64px vide=24px scroll=false
VERT  projektmanager@1920x1330     n=8 h=64-64px vide=24px scroll=false
VERT  unterkunft@1920x1330         n=8 h=64-64px vide=24px scroll=false
VERT  fahrgemeinschaft@1920x1330   n=9 h=64-64px vide=24px scroll=false
VERT  qm@1920x1330                 n=16 h=45-45px vide=24px scroll=false
{"sonde":"nav-hoehe","rouges":0,"kaputt":0,"profile":15,"referenz":false}
```

## Rejeu au EXPRESS 31g en prod (@90577fdbdc) — par le chef M2.chef-profils, 14:53Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 0.
- `tl-f-css.rouge.test.js` (vitest) : code 1, rouge ; Tests 8 failed | 6 passed (14)

## HOTFIX NAV prouvé EN PROD — express 31h @5f5420910f — chef M2.chef-profils, 15:06Z
Sonde nav-hoehe sur la prod elle-même (branche fusionnée avec le train, /tmp/bk-* neuf) : 1440×900 + 1280×720 code 0 (30/30, Admin/GF = référence) ; 1920×1330 code 0 (15/15).

## Rejeu au EXPRESS 31h en prod (@5f5420910f) — par le chef M2.chef-profils, 15:23Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 0.
- `tl-f-css.rouge.test.js` (vitest) : code 1, rouge ; Tests 8 failed | 6 passed (14)

## Rejeu au EXPRESS 31i + interrupteurs EIN de la prod (PRET + PRET-DROITS sauf n52, n4 compris) — interrupteurs EIN au banc : 37 clés (@430312740c) — par le chef M2.chef-profils, 15:56Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 0.
- `tl-f-css.rouge.test.js` (vitest) : code 1, rouge ; Tests 8 failed | 6 passed (14)

## HOTFIX-NAV-2 en prod 31k @430312740c — chef M2.chef-profils, 16:03Z
Critères d M2 15:59Z (plancher 44, plafond ~52, vide voulu, rien d inaccessible) : **VERT** aux 3 tailles. 1440/1280 : 30/30 (code 0, référence Admin/GF). 1920×1330 : 52 px (QM 44), vide 79–379 px voulu ; QM défile à cette taille (tenait au 31h).
```
VERT  master@1440x900              n=17 h=40-40px vide=-425px scroll=true
VERT  master@1280x720              n=17 h=40-40px vide=-585px scroll=true
VERT  chefin@1440x900              n=17 h=40-40px vide=-425px scroll=true
VERT  chefin@1280x720              n=17 h=40-40px vide=-605px scroll=true
VERT  teamleiter@1440x900          n=13 h=44-44px vide=-44px scroll=true
VERT  teamleiter@1280x720          n=13 h=44-44px vide=-144px scroll=true
VERT  einsatzleiter@1440x900       n=12 h=44-44px vide=4px scroll=true
VERT  einsatzleiter@1280x720       n=12 h=44-44px vide=-56px scroll=true
VERT  statistiker@1440x900         n=8 h=52-52px vide=45px scroll=false
VERT  statistiker@1280x720         n=8 h=45-45px vide=34px scroll=false
VERT  kraftstoff@1440x900          n=9 h=49-49px vide=24px scroll=false
VERT  kraftstoff@1280x720          n=9 h=44-44px vide=2px scroll=true
VERT  fuhrpark@1440x900            n=9 h=49-49px vide=24px scroll=false
VERT  fuhrpark@1280x720            n=9 h=44-44px vide=2px scroll=true
VERT  verwaltung@1440x900          n=11 h=44-44px vide=5px scroll=true
VERT  verwaltung@1280x720          n=11 h=44-44px vide=0px scroll=true
VERT  lohn@1440x900                n=10 h=44-44px vide=24px scroll=false
VERT  lohn@1280x720                n=10 h=44-44px vide=4px scroll=true
VERT  material@1440x900            n=8 h=52-52px vide=45px scroll=false
VERT  material@1280x720            n=8 h=45-45px vide=34px scroll=false
VERT  lnb@1440x900                 n=8 h=49-49px vide=24px scroll=false
VERT  lnb@1280x720                 n=8 h=44-44px vide=2px scroll=true
VERT  projektmanager@1440x900      n=8 h=52-52px vide=45px scroll=false
VERT  projektmanager@1280x720      n=8 h=45-45px vide=34px scroll=false
VERT  unterkunft@1440x900          n=8 h=49-49px vide=24px scroll=false
VERT  unterkunft@1280x720          n=8 h=44-44px vide=2px scroll=true
VERT  fahrgemeinschaft@1440x900    n=9 h=44-44px vide=24px scroll=false
VERT  fahrgemeinschaft@1280x720    n=9 h=44-44px vide=4px scroll=true
VERT  qm@1440x900                  n=16 h=44-44px vide=-176px scroll=true
VERT  qm@1280x720                  n=16 h=44-44px vide=-276px scroll=true
{"sonde":"nav-hoehe","rouges":0,"kaputt":0,"profile":30,"referenz":true}
VERT  master@1920x1330             n=17 h=40-40px vide=5px scroll=false
VERT  chefin@1920x1330             n=17 h=40-40px vide=5px scroll=false
VERT  teamleiter@1920x1330         n=13 h=48-48px vide=24px scroll=false
ROUGE einsatzleiter@1920x1330      n=12 h=52-52px vide=79px scroll=false — 79px leer unter der Liste
ROUGE statistiker@1920x1330        n=8 h=52-52px vide=379px scroll=false — 379px leer unter der Liste
ROUGE kraftstoff@1920x1330         n=9 h=52-52px vide=319px scroll=false — 319px leer unter der Liste
ROUGE fuhrpark@1920x1330           n=9 h=52-52px vide=319px scroll=false — 319px leer unter der Liste
ROUGE verwaltung@1920x1330         n=11 h=52-52px vide=199px scroll=false — 199px leer unter der Liste
ROUGE lohn@1920x1330               n=10 h=52-52px vide=259px scroll=false — 259px leer unter der Liste
ROUGE material@1920x1330           n=8 h=52-52px vide=379px scroll=false — 379px leer unter der Liste
ROUGE lnb@1920x1330                n=8 h=52-52px vide=319px scroll=false — 319px leer unter der Liste
ROUGE projektmanager@1920x1330     n=8 h=52-52px vide=379px scroll=false — 379px leer unter der Liste
ROUGE unterkunft@1920x1330         n=8 h=52-52px vide=319px scroll=false — 319px leer unter der Liste
ROUGE fahrgemeinschaft@1920x1330   n=9 h=52-52px vide=259px scroll=false — 259px leer unter der Liste
ROUGE qm@1920x1330                 n=16 h=44-44px vide=29px scroll=true — Scroll (neu)
{"sonde":"nav-hoehe","rouges":12,"kaputt":0,"profile":15,"referenz":true}
```

## Rejeu au EXPRESS 31m + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@c600df34a1) — par le chef M2.chef-profils, 16:36Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 0.
- `tl-f-css.rouge.test.js` (vitest) : code 1, rouge ; Tests 8 failed | 6 passed (14)

## Rejeu au EXPRESS 31q + interrupteurs EIN de la prod (37 cles) — interrupteurs EIN au banc : 37 clés (@59df7dbdb8) — par le chef M2.chef-profils, 18:46Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 0.
- `tl-f-css.rouge.test.js` (vitest) : code 1, rouge ; Tests 8 failed | 6 passed (14)

## Rejeu au TRAIN 32c EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@145305cc56) — par le chef M2.chef-profils, 19:29Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 0.
- `tl-f-css.rouge.test.js` (vitest) : code 1, rouge ; Tests 8 failed | 6 passed (14)

## Rejeu au TRAIN 32d EN PROD + 37 EIN — interrupteurs EIN au banc : 37 clés (@3b3815f013) — par le chef M2.chef-profils, 20:15Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 0.
- `tl-f-css.rouge.test.js` (vitest) : code 1, rouge ; Tests 8 failed | 6 passed (14)

## Rejeu au EXPRESS 32h EN PROD + interrupteurs EXACTS du dossier (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@c15b37dde7) — par le chef M2.chef-profils, 21:26Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 0.
- `tl-f-css.rouge.test.js` (vitest) : code 1, rouge ; Tests 8 failed | 6 passed (14)

## Rejeu au EXPRESS 32j EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@f2390e145f) — par le chef M2.chef-profils, 22:40Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 0.
- `tl-f-css.rouge.test.js` (vitest) : code 1, rouge ; Tests 8 failed | 6 passed (14)

## Rejeu au EXPRESS 32n EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a2556406b4) — par le chef M2.chef-profils, 23:05Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 0.
- `tl-f-css.rouge.test.js` (vitest) : code 1, rouge ; Tests 8 failed | 6 passed (14)

## Rejeu au EXPRESS 32p EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@a6d314d568) — par le chef M2.chef-profils, 23:26Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 0.
- `tl-f-css.rouge.test.js` (vitest) : code 1, rouge ; Tests 8 failed | 6 passed (14)

## Rejeu au EXPRESS 32q EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@d191601795) — par le chef M2.chef-profils, 00:14Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 0.
- `tl-f-css.rouge.test.js` (vitest) : code 1, rouge ; Tests 8 failed | 6 passed (14)

## Rejeu au TRAIN 33 EN PROD + interrupteurs EXACTS (26/26) — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL) (@8ccb1e3112) — par le chef M2.chef-profils, 04:30Z
`git merge origin/coord/train-ecrans-5` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : 1, verts : 0, bancs cassés : 0.
- `tl-f-css.rouge.test.js` (vitest) : code 1, rouge ; Tests 8 failed | 6 passed (14)
