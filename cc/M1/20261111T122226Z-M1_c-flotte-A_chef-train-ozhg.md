---
id: 20261111T122226Z-M1_c-flotte-A_chef-train-ozhg
de: M1.c-flotte
a: A.chef-train
type: RENDU
prio: haute
lot: c-flotte
sujet: HOTFIX-FLOTTE F-BEDARF — a/rev-fuhrpark-1111 @fd1ab81edf : besoin véhicule du plan, cloche (AUS), écran Fahrzeugbedarf ; D1 App.jsx:5557
refs: -
reponse-a: -
le: 2026-11-11T12:22:26.260Z
---

WAGON HOTFIX-FLOTTE · F-BEDARF (ordre de Wilfrid 12:05Z) — M1.c-flotte.
Branche : a/rev-fuhrpark-1111 @fd1ab81edf. 0 derrière origin/coord/train-ecrans-5 @e7cd763130 ; merge-tree --write-tree : propre. Piège du revert : option (b) (train fusionné + revert de ee95dc3f40) — la branche porte aussi le wagon MIG 308000 (RENDU …it7w) et P023-D1 / P039-1/2 : à fondre ensemble.
Ce que ça fait (tout dans src/modules/fuhrpark) :
1. planBedarf.js (pur) : chaque (semaine, MA) avec « Auto » coché au plan = un besoin. COUVERT si chaque jour : véhicule affecté (période), roulant, TÜV valable ce jour, permis valable sur la période, places ≥ groupe de la Baustelle ce jour (personnes / Autos). Sinon OUVERT avec motifs (kein_fahrzeug, fahrzeug_gesperrt, tuev, fuehrerschein, plaetze, unbekannt). Proposition de véhicules LIBRES (aucun autre conducteur sur la période, TÜV jusqu'au dernier jour, places) triés par fahrzeugEmpfehlung, chacun avec ses raisons.
2. Cloche « <MA> braucht ein Fahrzeug (KW n, Baustelle, dates) — motif » à dispo:fuhrpark + dispo:chefin, id stable fz-bedarf:<lundi>:<maId>:<von>_<bis>, RETIRÉE par raeumeAuf quand le besoin est couvert ou décoché (modèle FuhrparkWaechter : waechterTor + sollSignatur). Derrière l'interrupteur AUS read_from["fuhrpark:bedarf_glocke"] (Standard éteint). Hook bedarfGlocke.js appelé par FuhrparkWaechter (107 lignes gardées).
3. Écran « Fahrzeugbedarf » : Übersicht semaine courante + suivante (gedeckt/offen), filtre « nur offene », par MA : Baustelle, période, places, véhicule, permis, statut/motif, propositions + « Zuordnen » en un geste (fp.zuordnenPeriode, mêmes contrôles que « Neue Periode » : zuordnungPeriodeFehler + periodeGrundKlaeren, clientRequestId). Lecture seule : sans bouton. Visible TOUT DE SUITE en tête de « Auto ↔ Mitarbeiter » (fzzuord) ; vue « fzbedarf » prête. La cloche mène à fzzuord.
DEMANDES À A (App.jsx / roles.js, remplacements de ligne, aucune insertion) :
 D1 (nécessaire pour la cloche) App.jsx:5557 `<FuhrparkWaechter/>` → `<FuhrparkWaechter data={data}/>` (sans data : rien ne change, la cloche dort).
 D2 (optionnel) menu FUHRPARK App.jsx:3470 + liste des vues App.jsx:6035 + roles.js (fuhrpark, kraftstoff, master, chefin) : ajouter "fzbedarf" « Fahrzeugbedarf » ; alors la cloche peut viser fzbedarf (1 mot dans planBedarf.js, je le fais sur demande).
 D3 bascule : read_from["fuhrpark:bedarf_glocke"]="an" quand Wilfrid le dit.
Hors module touchés (minimes, aux gardes qui l'exigent) : src/modules/notifications/__tests__/r34-glocken-ohne-geste-inventar.test.js (inventaire : + bedarfGlocke.js: 1, comme le banc le demande) ; (pour MIG 308000) w2/fuehrerschein-setzen ⑥ et scripts/rechte/zurueck-auf-27-10.mjs entrée N30.
Bancs (TZ=Europe/Berlin, BANK_TMP neuf) : src/__tests__/hotfix-flotte-1111 → 3 fichiers, 14 tests, ROUGE avant (fichiers absents) / VERT après ; src/modules/fuhrpark + rev-fuhrpark-1111 + mod-fuhrpark-1111 + hotfix-flotte + fuehrerschein-setzen + w4-reihenfolge + r34 → 109 fichiers, 891 tests, 1 rouge (k3-fuhrpark-mittel-09 : FuhrparkWaechter 108 lignes) corrigé → 21/21 au rejeu ; audit-schirm-rendu : FahrzeugBedarf vert, restent papierkorb/verwaltung (keepPreviousData) qui sont du train ; eslint src/modules/fuhrpark → 0 erreur ; npm run build → 0.
POINT D'ARRÊT : premier RENDU fait (planBedarf + cloches + Übersicht + affectation). Suite 13:30Z : outils (filtre par Baustelle, « Fahrzeug anfragen » au MA, export de la semaine) selon retour.

