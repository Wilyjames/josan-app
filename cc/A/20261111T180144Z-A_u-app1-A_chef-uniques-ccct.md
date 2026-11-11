---
id: 20261111T180144Z-A_u-app1-A_chef-uniques-ccct
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: copie : RENDU wagon 2/2 a/u-app1-d-1111 @1853e1080c
refs: 1853e1080c
reponse-a: -
le: 2026-11-11T18:01:44.220Z
---

RENDU A.u-app1 — WAGON 2/2. Branche a/u-app1-d-1111, tête 1853e1080c (elle contient le wagon 1 a/u-app1-d-w1-1111 @c56b6434e8 par fusion). Devant 23 / derrière 0 sur origin/coord/train-ecrans-5 @c074bf6fbd.
merge-tree --write-tree sur c074bf6fbd : PROPRE. Hotfixes dispo-standard, dispo-vollbild, nav-2, m1/c-kraft et m1/hotfix-kraft-ordnen : propres. a/u-app2-3-1111 : App.jsx s'auto-fusionne sans conflit ; ses autres conflits (docs/AUTOPILOT…) existent déjà entre u-app2-3 et la prod seule.
Fichiers hors bancs : src/legacy/App.jsx (remplacements seulement) et RAPPORT-a-u-app1-d-1111.md. wc -l : App.jsx 22520, styles.js 21440, roles.js 1901. co-authored-by : 0. Aucune migration.
FAUTES CORRIGÉES (12, reprises de l'ancienne a/u-app1-1111, non fondues) :
 P059-3, P059-4, P099-04 (@8ea65d97cf) ; 075-2 (le libellé « Abwesenheit » seulement), P035-1, P094-02, 056-1/P098-3, 056-3, 056-4/P098-2, 056-5 (@6fd4ad3817) ; P002-4, P062 (@c82f0b0a41).
TRANCHÉ : P002-4 sans interrupteur, car déjà interdit côté serveur (42501 tant que la porte ln_ma_digital_an dit non, décision n° 5). La question est celle du Plan maDesign2 en prod (useLnDigitalAn). La seconde moitié de 075-2 est déjà réglée en prod par la lib (antragZiel("abwesend") nomme les décideurs).
FAUTE routée : P067-2/P067-3/P057-1 → M1.t-dispoteam (postfachZahl.js absent, TeamChat sans fokusKonvId) — 20261111T174754Z-…-ghhi.
BANCS (codes nus), joués après mon dernier commit sur la tête 1853e1080c (arbre fusionné = tête, la prod en est l'ancêtre), 17:52:53Z → 18:01:17Z :
 - les 1166 lecteurs d'App.jsx + r31-schreibmatrix-luecken + src/__tests__/u-app1-d-1111/ + src/__tests__/lot-c-app-1111/ : 1171 fichiers, 12817 verts, 14 rouges, code 1.
 - Les 14 rouges sont dans 9 fichiers, tous PRÉEXISTANTS (rouges aussi sur la prod seule c074bf6fbd) : audit-schirm-rendu, wortlaut-459-keine-nativen-listen, wortlaut-477-notifikationen, parcours-015 tl-antraege-schirm, r3638 pult-antwort-empfaenger, u-prep1 p026-1.rouge, u-prep1 p037-f3.rouge, diagnose praefixliste, verwaltung sim5-t6u-cascade-16.
 - r31-schreibmatrix-luecken : 0. Bancs lot C (6, ex-.rouge) : 0. Les miens (u-app1-d-1111, 7 fichiers ; rouges sur la prod avant correction) : 0.
Le détail est dans RAPPORT-a-u-app1-d-1111.md.
POINT D'ARRÊT : « fini » pour ma file. Il reste seulement la part App.jsx de P067-2/3 et P057-1, à poser quand M1.t-dispoteam aura livré. Boîte vide. Je rends le jeton App.jsx à A.chef-uniques.

