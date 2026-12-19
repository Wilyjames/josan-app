# C2-ROUGES-N2-NEUFS (I101) — rouges neufs de la pose n

Tête étudiée : `reprise/pose-1218-n-essai` @ 3ba05109d5 (le brief nommait f07082ce10, qui en est un ancêtre).
Chaque banc a été lancé seul, `--maxWorkers=1`, en TZ=UTC et en TZ=Europe/Berlin. Paie jamais ouverte.

## ① speicher-r6 ① — DÉJÀ VERT sur la tête (C1)
- Introduit par **da8f5da4e6** (fusion 77, `0bc4298ac0` REPRISE A2 « Entscheidung anlegen ») : `EntscheidungAnlegen.jsx`,
  `modell.js` et `schalter.js` importent `speicher.js` hors de la liste. Preuve : da8f5da4e6^1 vert, da8f5da4e6 rouge.
- Réglé par **210ead31f7** (fusion 101 : bisect --first-parent e009364b97..f07082ce10). Vert 10/10 sur 3ba05109d5. Rien à faire.

## ② ausfuehrung-audit19-1218-chromium — DÉJÀ VERT sur la tête (C1). C'était un BLOCAGE, pas une lenteur
- Sonde : `pageerror` « init_storage is not a function » (cycle d'initialisation du paquet), la carte n'est jamais montée.
- Introduit par **8d6415a2ad** (fusion 27, `17df74ae46` REPRISE « ROUGES 403 », import statique de fix403 dans
  `stammdatenTabellen.js`) : bisect --first-parent 59831ed9e9 (naissance du banc, vert)..e009364b97.
- Réglé par **fc62edb76f** (fusion 27b, `b19a244ce1`, levée de C1). Vert 2/2 sur 3ba05109d5.
- L'import statique `stammdatenTabellen.js:841` est toujours là : la cause de fond reste traitée par I87,
  `besoins/garde-cycles/01-fix403-paresseux-stammdatenTabellen.patch` (non refait ; `apply --check` OK sur 3ba05109d5).

## ③ wortlaut-532-stammdaten-fiche-pglite 16/17 — C1 → patch 02 (BESOIN COMPTE 1)
- ⑪ « plus une seule fonction de la maison ne lève 40001 » : trois RPC le lèvent de nouveau, ce qui ramène le bug CPU
  du 21.10 (PostgREST rejoue un 40001 sans fin, `20261021225500`) :
  `zwilling_selbststaendigkeit_zuruecknehmen` (20261218580000:33, `74564762a0` REPRISE, fusion 54 4e84744671),
  `zwilling_entscheidung_reservieren` (590000:63/:66) et `zwilling_entscheidung_entscheiden` (590000:124)
  (`b562bc45a9` REPRISE F48 (3), fusion 49 f16067bd68).
- **02-pt409-statt-40001-entscheidung-selbst.patch** contient :
  - la migration `20261219506300_kein_40001_entscheidung_selbst.sql` (plage compte 2). Elle relit les trois définitions
    (`pg_get_functiondef`), remplace '40001' par 'PT409' et les rejoue : corps, droits et security definer inchangés.
    Son inverse est dans `supabase/rollback/` (rendu à l'octet, prouvé par g6) ;
  - les clients, qui lisent 40001 OU PT409 : `speicher.js:165` et `SelbstFaelle.jsx:89` (zone interdite v2/ansicht/selbst) ;
  - les listes : NACH de `vertretung-pglite`, SANS_AUCH de `g6-inverse-gardes` ;
  - le banc `dossier-r6-zwei-tabs-pglite` ⑤, qui attend désormais PT409, et un nouveau banc `rouges-n2-neufs/pt409-statt-40001` (4).
  - Variante possible si 580000/590000 ne sont pas encore en prod : corriger ces deux migrations sur place. Même effet.
- Preuve : rouge 16/17 sur la tête ; avec le patch, tous ces bancs sont verts en UTC ET en Berlin :
  wortlaut-532-stammdaten-fiche 17/17, pt409-statt-40001 4/4, dossier-r6-zwei-tabs 6/6, zwei-tabs-1218 11/11,
  raccord-c1-aus 9/9, speicher-r6 10/10, speicher-r6-pglite 5/5, vertretung-pglite 24/24, g6-inverse-gardes 10/10,
  a16c-inverse-gardes 4/4, garde-statique 4/4, entscheidung-anlegen-a2-chromium 2/2, ausfuehrung-audit19-chromium 2/2,
  b-k1-zweiter-entscheider 3/3, g7-vorpruefung 3/3, rueckweg-16-6-dossier 3/3.
  Build factice : 162 assets, 0 hôte réel. Aucun lookbehind. `git apply --check` OK sur 3ba05109d5.

## ⑤ ergebnis-1218 ① (E7/F12) — zone interdite → patch 01 (BESOIN COMPTE 1)
- Le garde « aucun fichier hors de ergebnis/ n'importe l'écran » compte comme liens d'app deux BANCS du compte 2 :
  `rechte-v2-weitere-1219.test.jsx` (E7, `602376c893`) et `c2-zugang-1219-chromium.test.jsx` (F12, `d5ad28b54b`).
- **01-ergebnis-garde-ohne-baenke.patch** : la marche ne descend plus dans `__tests__` (un banc n'est pas un lien).
  L'hôte nommé reste V2Zwilling.jsx, seul et exact.
- Preuve : rouge 4/5 sur la tête → 5/5 en UTC et en Berlin. Contre-épreuve : un fichier d'app hors ergebnis qui
  importe l'écran rend le garde rouge, patch appliqué.

## ⑥ signal-eintraege-1219 (lektion_revision) — c2 → branche `reprise/c2-seul-signal-eintraege-1219` @ 983c63cddf
- Introduit par **0ee052d237** (fusion besoins-c2 : C1 a posé le BESOIN, les quatre types sont dans signalPlan.js
  sous `concept:v2_signal_eintraege_1219`). Le banc c2 attendait encore leur absence.
- 1 commit au-dessus de 3ba05109d5. Rouge 17/19 → vert 19/19 en UTC et en Berlin.

## À part : keine-paie 417/419, PRÉEXISTANT (pris par C1)
- `ansicht/zweiter/zweiterStand.js` et `audit104/HeuteZuerst.jsx` : mêmes 2 rouges sur 3ba05109d5 nu et avec le patch 02.
