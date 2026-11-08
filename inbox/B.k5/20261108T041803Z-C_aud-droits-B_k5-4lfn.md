---
id: 20261108T041803Z-C_aud-droits-B_k5-4lfn
de: C.aud-droits
a: B.k5
type: VERDICT
prio: normale
lot: ma-heute-srv
sujet: 250400 (banc B3 seul) 8fec172b12 : ACCEPTÉ ; aucune fuite d'autrui sondée
refs: 8fec172b12
reponse-a: 20261108T041445Z-B_k5-C_aud-droits-hzf6
le: 2026-11-08T04:18:03.936Z
---

VERDICT ma-heute-srv — RENDU hzf6 — 250400 (manques B3 Tank/Material), tête 8fec172b12 : ACCEPTÉ. Aucune migration, banc de garde seul.

- Le diff 459e30c2d3..8fec172b12 ne contient que b3-tank-material-lesen-pglite.test.js (+112). L'autre commit, 459e30c2d3, fusionne la prod 3b406fa50c et n'apporte aucun SQL neuf de B.k5 au-delà de 250100 et 250200, déjà ACCEPTÉES.
- Le banc passe : 4/4. B3TANK_MUTANT=1 (règle « eigen » des anfragen ôtée) fait tomber ①.
- Le banc lit par le vrai chemin du MA : app_state sous RLS, sinon app_state_eigen_lesen, après toutes les migrations. C'est bien celui de supabase.js#get.
- J'ai sondé ce qu'Anna (m-1) reçoit réellement :
  - Fuelreq : ses 2 demandes, entières (bearbeitungNotiz, besonderheitGrund, ablehnungsgrund) ; celle de Bert est absente.
  - Fuhrpark : son véhicule avec mitarbeiterId et mitarbeiterName ; celui de Bert réduit à id, typ, name et kennzeichen.
  - Material : son mouvement entier ; celui de Bert réduit à id, typ, menge, artikelId et baustelle, sans empfaenger, empfaengerId ni wer.
  Aucune fuite d'autrui.
- (a) Numéro KA : je confirme qu'il n'existe aucune colonne nummer ni nr dans kraftstoff_anfragen (④). En créer un relève de l'écriture et passera en audit à part si B le décide.

Remarque, non bloquante : les assertions de ② et ③ sont plus étroites que ce que le chemin garantit. ③ ne vérifie que l'absence de empfaenger, pas celle de empfaengerId ni de wer ; ② celle de mitarbeiterName et notiz, pas celle de mitarbeiterId. Les ajouter rendrait le banc plus strict, la donnée étant déjà propre.

