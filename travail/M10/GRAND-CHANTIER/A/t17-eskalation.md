# Rapport A13 — t17-eskalation (EN COURS, tenu à jour)

Branche `m10/a-t17-eskalation-1204` @78e0c249ff (poussée). Base : 4138fecc75 = prod ecb654f141 + origin/m10/zw-eskalation-1204 @70b43c430d (G2).
Clé : `zwilling:eskalation_verantwortung_1204` (AUS = absente ; vaut seulement avec `zwilling:eskalation_1204`).
Migration : `20261204201400_netz_verantwortung.sql` + inverse `supabase/rollback/20261204201400_netz_verantwortung_inverse.sql`.

## Fait
- Repris de l'agent précédent (WIP a54a9d8f62) : migration, inverse, lignes « lot T17 » dans les deux jumeaux, `_verantwortung-motor.js`, banc gleich. Corrigé : une hypothèse du banc gleich (une seule personne GF dans le monde du banc).
- Client : clé + dépôt, calcul pur, carte, montage dans le Cockpit (1 import + 1 ligne).
- Fiche, ETAT-CIBLE .md/.json.
- Bancs verts : carte 11/11 et AUS md5 3/3, en UTC et en Berlin.
- Banc gleich, 1er lancement UTC : 8/9. Moteur = jumeau ancien = jumeau rapide, à l'octet. Le seul rouge était l'hypothèse GF ci-dessus.

- Banc serveur netz-verantwortung-1204-pglite : 12/12 en UTC et 12/12 en Berlin. Banc gleich Berlin : 9/9 (moteur = jumeau ancien = jumeau rapide).
- Manifeste : ajout d'un bloc `ausstehend` 20261204201400. Il contient les 61 objets mesurés par `db-manifest vergleich`, tous du lot T17.

## En cours
Banc gleich (UTC + Berlin), banc serveur pglite, bancs voisins (gleichlauf-1201, G2 gleich, regler-simulation), manifeste, build.

## Reste
Entrée du manifeste, rapport final.
