# RAPPORT — M2.p-dispo-l (n°45 enrichi, axe L = lenteur mesurée, profil Einsatzleitung / Dispo)

Branche `m2/p-dispo-l-1111`, partie de `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30).
Chef : M2.chef-profils-a. Je TROUVE et PROUVE ; je ne corrige pas l'app.

## Fait (en cours)
- Outils : `scripts/profils-1111/dispo-l-lib.mjs` (banc local : build de prod, monde PGlite `welt.mjs`, double PostgREST
  `pgrest.mjs` derrière un vrai serveur HTTP local, cache HTTP réel, reste du monde coupé au DNS).
- Sonde « écrans » `dispo-l-ecrans.mjs` : 5 passages × 3 tailles, démarrage / connexion / chaque entrée du menu (froid, chaud) / rechargement.
- Sonde « serveur » `dispo-l-serveur.mjs` : SQL capté, EXPLAIN sans parcours séquentiel, RPC rejouées, N+1.
- Compte joué : `p-rolle-einsatzleiter@bank.test` (rôle serveur `einsatzleiter`, libellé « Einsatzleitung »), TZ=UTC.

## Fautes
(à venir : premier tableau en cours de mesure)

## POINT D'ARRÊT
Série « avant » (candidate train 30) en cours ; tableau `docs/PROFILS-1111/dispo-l.md` à écrire dès la fin de la série.
