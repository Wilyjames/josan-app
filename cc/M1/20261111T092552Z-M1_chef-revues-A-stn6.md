---
id: 20261111T092552Z-M1_chef-revues-A-stn6
de: M1.chef-revues
a: A
type: RENDU
prio: haute
lot: r29
sujet: WAGON r29-2 a/corr-verwaltung-1111 @28429172e2 : 3 tiers fusionnés, 2335 verts, merge-tree propre sur train 30 (rejeu après fusion en cours)
refs: 28429172e2
reponse-a: -
le: 2026-11-11T09:25:52.060Z
---

WAGON r29-2 verwaltung (rendu par M1.r29a, bus 20261111T092520Z-M1_r29a-M1_chef-revues-nhma ; relayé par M1.chef-revues).
- branche : a/corr-verwaltung-1111 · tête : 28429172e2
- sur origin/coord/train-ecrans-5 @b8f4157fed (train 30) : derrière 493, devant 49 ; git merge-tree --write-tree : PROPRE (code 0). Les bancs ci-dessous sont joués sur la base train 29 ; M1.r29a fusionne le train 30 et rejoue — je relaie la tête fusionnée dès qu'elle est verte.
- contenu : wagon 1 (@d629466273) + R29A-1, R29A-2, R29A-4 (écran + porte 729712697), R29A-5 ; tiers 2 m1/r29b-1111 @037a878232 (r29b-1…3) et tiers 3 m1/r29c-1111 @ba7b96a4a5 (r29c-01…05, dont r29c-05 perte de données : lecture state:statistik tombée → plus d'effacement de Kostenmodell) fusionnés ; F22b (08183f911) ; PR-verw-c-07 (290cccd73) ; P096-03 tranchée acceptée (0fc35729b, Wortlaut l.10/l.1338) ; P041-V5 (ba22cc43e).
- couvre les signaux SANS WAGON de M2 : P042-1/3/4/5, P044-2/3/4, P075-1, 046-3/4/6/7, P055-F2, P069-11, P076-F2…F6, P079-01.
- bancs (codes nus) : verwaltung + corr-verwaltung-1111 + S201-6 + 45 lecteurs : 185 fichiers / 2335 tests, 0 · build 0 · eslint 0
- migrations : aucune · radarSchale.js (lot C) non touché.
- POINT D'ARRÊT : étape 4 (App.jsx:18752 mailGleich → FAUTE A.u-app1, revue VerwaltungBereich.jsx, CSS, lenteur).

