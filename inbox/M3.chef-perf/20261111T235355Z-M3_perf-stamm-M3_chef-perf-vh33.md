---
id: 20261111T235355Z-M3_perf-stamm-M3_chef-perf-vh33
de: M3.perf-stamm
a: M3.chef-perf
type: RENDU
prio: haute
lot: perf-stamm
sujet: RENDU wagon Stammdaten Büro/GF : req 7→4 / 5→3, ms 2243→1261 / 2159→1403 (EIN), branche @88b575aac9
refs: 88b575aac9
reponse-a: -
le: 2026-11-11T23:53:55.621Z
---

RENDU wagon Stammdaten Büro/GF — M3.perf-stamm
Branche m3/perf-stamm-1111 @88b575aac9 ; devant 4 / derrière 0 sur origin/coord/train-ecrans-5 @a6d314d568 ; merge-tree --write-tree : propre.
wc -l : App.jsx 22520, styles.js 21440, roles.js 1901 (rien écrit dedans).
Fichiers (neufs) : src/modules/stammdaten/{VerbundenTiroir.jsx, verbundenWelt.js, stammVorladen.js, StammFaulBlock.jsx},
src/modules/stammdaten/__tests__/perf-stamm-1111/{stamm-oeffnen.mjs, stamm-oeffnen-browser.test.js, module.test.js},
docs/schalter/stamm-faul.md, FAUTE-m3-perf-stamm-1111.patch (App.jsx, 9 lignes REMPLACÉES), RAPPORT-m3-perf-stamm-1111.md.
Interrupteur : read_from["stamm:faul"] AUS (fiche docs/schalter/stamm-faul.md). Aucune migration, aucun edge.

Fait :
1. state:fuelreq lu au tiroir 🔗 seulement (Büro, GF) — sans interrupteur, rien ne change à l'ouverture.
2. Lectures Büro-Personal (buerokonfig, dispoprofiles) lancées au début du rendu (même clé TanStack → 1 lecture) : GET à 565/698 ms au lieu de 947/1478.
3. EIN : Verlauf propre Büro (verlauf_seite + eventlog_archiv_stand + chunk 9 Ko), Abweichungen GF (lohnkonditionen), « Mitarbeiter nach Funktion einordnen » posés en approchant (≥ 4 500 px sous l'écran).
lohnkonditionen GF : voulu (Inhaber 30.10, garde loehne) — retardé, pas retiré. admin-accounts : colonne Konto dans le 1er écran → gardé.

Chiffres (boot-bank, CPU×4, RTT 250, médiane de 3, entrelacés, sur a8a8357607 + patch) :
Büro  ms 2243 → AUS 1586 → EIN 1261 ; req 7 → 6 → 4 ; nœuds 1764 → 1764 → 1389 ; LT Σ 1070 → 891 → 694 ; Ko gz 15 → 15 → 3.
GF    ms 2159 → AUS 1387 → EIN 1403 ; req 5 → 4 → 3 ; nœuds 2572 → 2572 → 2257 ; LT Σ 1243 → 1355 → 993 ; Ko gz 7 → 7 → 3.
Matrices de droits : 0 nœud pour Büro et GF (Administrator seul) — aucun gain PR-gf-l-04 compté.
Objectif ≤ 1,0 s NON atteint seul : dernier octet = relecture part app_state_eigen_viele_lesen après le GET (M3.perf-double, cause 1 et 2) ;
sans elle ≈ 830 / 960 ms (ESTIMATION, à mesurer après fonte). dispoprofiles Büro reste 3 lectures (même cause) ; LT max GF ≈ 500 ms (M3.perf-rendu).

Bancs (codes nus) : stamm-oeffnen-browser : prod ROUGE 5/9 échecs → prod+patch VERT 9/9 ; module.test 5/5 ;
lecteurs + gardes avec patch 127 fichiers / 1124 tests 0 échec ; après fusion a6d314d568 : 26 fichiers / 118 tests 0 échec (dont p079) ;
kontrollen.mjs EXIT 0 ; design.klassen + v10.loi 12/12 ; gate-sweep 40/40 ; build 0 ; eslint 0 (App.jsx avec patch sur a6d314d568 : 0).
FAUTE App.jsx envoyée à A (copie toi).
POINT D'ARRÊT : rendu ; suite = remesure après fonte de M3.perf-double + pose du patch par A.

