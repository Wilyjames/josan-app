# A4 — t16-verteilung (rapport EN COURS, mis à jour au fil de l'eau)

Branche `m10/a-t16-verteilung-1204` (base prod ecb654f141), poussée. Repris de l'agent précédent (Fable, fichiers non suivis) puis
enrichi par M10-A4 (Opus 5.5).

## Fait
- 18 commits fichier par fichier (migration 20261204200500 + inverse, banc PGlite, client, carte, montage NetzCockpit 1+1,
  bancs AUS md5 et carte, fiches, ETAT-CIBLE, liste NACH de vertretung-pglite).
- Bancs verts UTC ET Berlin : zwilling-verteilung-1204-aus (2), zwilling-verteilung-1204 (5) + 8 voisins (10 fichiers, 124 tests) ;
  audit-schirm-rendu 570 (UTC) ; versions-eindeutig + s01 (8) ; eslint 0.
- Banc AUS : rouge prouvé avant le montage (② « data-cockpit=verteilung » absent), vert après ; ① md5 = base ecb654f141.

## En cours
- Banc PGlite du serveur : correction du montage (netz_schutz_klassen pré-rempli par 20261202000480 → upsert, versions relatives),
  en file d'attente du verrou commun.

## Reste
- PGlite vert UTC/Berlin ; gleichlauf ; vertretung-pglite ; manifest-abweichungen ; build 140 ; comparaison avec m10/zw-verteilung-1204.
