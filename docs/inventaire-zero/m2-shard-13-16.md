# Inventaire zéro — shard 13/16 (M2.inv-s13)

Têtes jouées : tête 32b a/train-32b-assemblage-1111 @40765e9346 (dist/ refait) ; prod coord/train-ecrans-5 @ce9a01c266 (worktree propre, dist/ refait). TZ=Europe/Berlin, `vitest run --shard=13/16`.
Tête 32b : fichiers joués : 423 ; tests : 3766 ; fichiers rouges : 1 (1 cas).
Prod : fichiers joués : 411 ; tests : 3680 ; fichiers rouges : 1 (le même, 1 cas).
Rouges seulement sur la tête : 0.

| shard | fichier | cas (nom du test, mot pour mot) | cause | rouge sur ce9a01c266 | wagon / prod | propriétaire | seul sur la tête |
|---|---|---|---|---|---|---|---|
| 13/16 | `src/__tests__/lot-c/eigen-lesen-schnell-pglite.test.js` | LOT C · ④ Zeit je Part, vorher / nachher (PGlite, Serverzeit) die schweren Parts werden mehrfach schneller, keine wird langsamer | AssertionError: Summe der Parts / einsatzleiter: expected 88.36 to be less than 56.168 — le gain du LOT C pour l'Einsatzleiter a disparu : « vorher » (toutes les migrations sauf celles du lot C) est désormais aussi rapide que « nachher » sur ses parts (zeitbefunde 17,6 → 21,2 ms, stammdaten 13,1 → 15,7, fuelreq 3,8 → 6,3), car des migrations de droits postérieures font passer l'EL par un autre chemin des deux côtés (même cas que DROITS-FUITES B2 pour verwaltung ; candidates : 20261111111700 lot_l_zeitbefunde_ma_nur_eigene, 20261111106300 lot_f_eigen_lesen_viele_eintraege) — déterministe, pas un effet de charge (seul : 83–88 contre < 55, 3/3) | oui (seul : 85,1 < 54,7 et 87,8 < 52,9) | prod (banc b2c5ea621e lot-c, dernier toucher 656c46b322 kv-droits-a10 t25) | A.mig + M2.chef-serveur (droits / chemin EL) ; borne à ne pas monter | ROUGE 1/24 (3/3) |
