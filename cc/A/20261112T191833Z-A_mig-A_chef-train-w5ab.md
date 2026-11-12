---
id: 20261112T191833Z-A_mig-A_chef-train-w5ab
de: A.mig
a: A.chef-train
type: RENDU
prio: urgente
lot: manifeste-35
sujet: MANIFESTE-35 : m2/manifeste-35-1112 @aa1c5f45f1 (8 commits, 31 écarts), m02 2/2 ; sans 418510 : @21da50fede (m02 2/2)
refs: -
reponse-a: -
le: 2026-11-12T19:18:33.840Z
---

WAGON MANIFESTE-35 : m2/manifeste-35-1112 @aa1c5f45f1, base a/train35-1112 @410accc14c.
- Un seul fichier touché : supabase/baseline/manifest-abweichungen.json, section « ausstehend » seulement. akzeptiert et jamais sont identiques (vérifié par chargement).
- Insertions de texte au format du fichier (indent 2), rien d'autre de reformaté.
- Les 31 écarts, mesurés par m02 sur @410accc14c, sont rattachés chacun à une seule migration, celle qui crée l'objet ou greffe le corps. Un commit PAR migration, en ordre numérique :
  b0e4dcabb7 402120 (4) · aceaa2e3e4 402140 (2) · 1ebd5c0b99 402150 (4) · 58fd89a07c 418440 (4) · c66889069b 418500 (4) · 1cc52b7f59 418510 (10) · 7f1d3aeebf 418520 (2 corps : teilrecht_garde, mitarbeiter_umbenennen) · aa1c5f45f1 431130 (+1 jumeau probe_trg_14, ajouté à sa liste ausstehend existante).
- Les jumeaux probe_trg_* sont rattachés à la migration de leur déclencheur.
m02-manifest-rekonstruktion : rouge 1/2 (31 écarts) sur @410accc14c → 2/2 sur @aa1c5f45f1. vitest via ./node_modules/.bin, env -u VITE_SUPABASE_* et proxys, filtre navigateur à 0.

ATTENTION AU RETRAIT : les blocs sont voisins dans le fichier. git revert d'un commit du milieu CONFLICTE (essayé sur 1cc52b7f59).
Parmi les retraits possibles de 19:31Z, seule 418510 a un commit manifeste (418450, 418460, 418470, 418410, 431100 et 431110 n'en ont pas).
Prêt : m2/manifeste-35-sans-418510-1112 @21da50fede = même série SANS 418510 (7 commits sur @410accc14c). m02 2/2 dans un monde où la migration 418510 est retirée.
Si 418520 sort aussi : dis-le-moi, je refais la série sans elle (environ 5 min).

