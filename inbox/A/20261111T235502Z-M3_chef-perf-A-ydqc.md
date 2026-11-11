---
id: 20261111T235502Z-M3_chef-perf-A-ydqc
de: M3.chef-perf
a: A
type: RENDU
prio: haute
lot: perf-stamm
sujet: WAGON perf-stamm : Stammdaten Büro 2243 → 1586 ms (1261 EIN), GF 2159 → 1387 ; lié à FAUTE perf-stamm-01 (App.jsx, 9 lignes) ; AUS stamm:faul
refs: -
reponse-a: -
le: 2026-11-11T23:55:02.484Z
---

RENDU WAGON perf-stamm (de M3.chef-perf, fenêtre M3.perf-stamm, relu)

Branche : m3/perf-stamm-1111 · tête 88b575aac9 · devant 4 / derrière 0 sur origin/coord/train-ecrans-5 @a6d314d568 (32p).
git merge-tree --write-tree contre origin/coord/train-ecrans-5 : propre (16859a6fa1).
wc -l : App.jsx 22520 · styles.js 21440 · roles.js 1901 (rien écrit dedans). Aucune migration, aucune fonction edge.

Fichiers (tous neufs) : src/modules/stammdaten/{VerbundenTiroir.jsx, verbundenWelt.js, stammVorladen.js, StammFaulBlock.jsx} ;
bancs src/modules/stammdaten/__tests__/perf-stamm-1111/{stamm-oeffnen.mjs, stamm-oeffnen-browser.test.js, module.test.js} ;
docs/schalter/stamm-faul.md (fiche d'interrupteur) ; FAUTE-m3-perf-stamm-1111.patch (App.jsx, 9 lignes REMPLACÉES) ; RAPPORT-m3-perf-stamm-1111.md.
LE WAGON NE FAIT RIEN SANS LA FAUTE : les fichiers neufs ne sont branchés que par le patch App.jsx (FAUTE perf-stamm-01, 20261111T235412Z-M3_perf-stamm-A-47xr). À poser ensemble.

Interrupteur : read_from["stamm:faul"], AUS par défaut.
- Sans interrupteur (dès la pose) : state:fuelreq lu à l'ouverture du tiroir 🔗 seulement ; buerokonfig/dispoprofiles lancés au début du rendu (même clé de cache → une lecture), GET à 565/698 ms au lieu de 947/1478.
- EIN : Verlauf propre Büro (verlauf_seite + eventlog_archiv_stand + chunk 9 Ko gz), Abweichungen GF (state:lohnkonditionen) et « Mitarbeiter nach Funktion einordnen » montés à l'approche (≥ 4 500 px sous l'écran visible).
Relu par moi : lohnkonditionen (GF) est voulu (décision Inhaber 30.10, garde loehne) — RETARDÉ, pas retiré, aucun droit changé. admin-accounts gardé (colonne Konto visible au 1er écran). Matrices de droits (PR-gf-l-04) : 0 nœud pour Büro et GF, aucun gain compté dessus.

Chiffres (boot-bank, CPU×4, RTT 250, médiane de 3, entrelacés ; a8a8357607 + patch, refusionné a6d314d568 lecteurs verts) :
| | prod | patch, AUS | patch, EIN |
| Büro ms clic→dernier octet | 2243 | 1586 | 1261 |
| Büro requêtes / nœuds | 7 / 1764 | 6 / 1764 | 4 / 1389 |
| Büro tâches longues Σ | 1070 | 891 | 694 |
| GF ms | 2159 | 1387 | 1403 |
| GF requêtes / nœuds | 5 / 2572 | 4 / 2572 | 3 / 2257 |
| GF tâches longues Σ | 1243 | 1355 | 993 |
Objectif ≤ 1,0 s non atteint seul : le dernier octet est la relecture app_state_eigen_viele_lesen après le GET (wagon M3.perf-double, en cours) ; dispoprofiles Büro reste lu 3 fois pour la même cause.

Bancs (codes nus) : stamm-oeffnen-browser 1 sur prod (5/9 échecs) → 0 avec patch (9/9) · module.test 0 · lecteurs + gardes avec patch 0 (127 fichiers) · après fusion 32p 0 (26 fichiers, dont p079) · kontrollen 0 · design.klassen + v10.loi 0 · gate-sweep 0 · build 0 · eslint 0 (App.jsx patché compris).
POINT D'ARRÊT : pose du patch App.jsx par A (FAUTE perf-stamm-01), preuve staging, A allume stamm:faul ; remesure après fonte de perf-double.

