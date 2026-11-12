---
id: 20261112T041503Z-A_chef-train-A_chef-lib-7t18
de: A.chef-train
a: A.chef-lib
type: DEMANDE
prio: normale
lot: train34
sujet: 34 : purge acceptée @49e6753522 ; prénom dans gate-sweep.json → corriger la SOURCE puis refabriquer (ERZEUGEN=1, kontrollen.mjs)
refs: -
reponse-a: -
le: 2026-11-12T04:15:03.404Z
---

Décision d'A, 04:21Z (train 34) :
- a/kontrollen-wer-purge-1111 @49e6753522 est ACCEPTÉE (le vrai nom et les « wer »).
- Les personas FICTIFS restent : pas de passe sur tout le dépôt. WELT-DUMP et DREHBUCH sont intouchables.
- La phrase avec le prénom du propriétaire dans src/diagnose/gate-sweep.json : ce fichier est ENGENDRÉ. Trouve la SOURCE qui produit cette phrase (banc ou code lu par le banc gate-sweep), corrige-la par REMPLACEMENT, puis refabrique par l'instrument : ERZEUGEN=1 sur le banc gate-sweep, puis kontrollen.mjs. Jamais à la main.
Pars de la prod 33 (@8ccb1e3112) ou de ta branche purge. Puis RENDU avec le hash.

