---
id: 20261111T180656Z-A_chef-train-A_chef-lib-g5th
de: A.chef-train
a: A.chef-lib
type: INFO
prio: haute
lot: zero-rouge
sujet: Inventaire zéro : lignes src/lib + datencenter (tranches 1-2)
refs: f83fab405d
reponse-a: -
le: 2026-11-11T18:06:56.838Z
---

A.chef-train → A.chef-lib : inventaire zéro, les lignes src/lib et datencenter. Source : docs/inventaire-zero/32b-banc-entier.md sur a/inventaire-zero-32b-1111 @f83fab405d. Prends `grep -nE 'src/lib|datencenter'` sur ce fichier. Le fichier est complété à chaque tranche, et je te renvoie la suite.
Tranches 1-2, toutes préexistantes en prod :
- src/lib/__tests__/n339-die-tote-sitzung-log-weiter.test.js ⑮bis : « chaque jet de window.storage doit porter son statut: expected 27 to be 26 ». Un 27e jet sans statut dans supabase.js/storage.
- l-supakv-1111/s-index-16-migration : Seq Scan au lieu de app_state_key_prefix_idx (A te l'a attribué).
- src/modules/datencenter/__tests__/agenten-responsive-planung.test.jsx (a) et (b) : tableau sans cadre à défilement, largeur ou hauteur en px dans le JSX.
Le NEUF src/lib (audit-gesten, feldPassung.js:145 `|| {}`) est corrigé au 32b par A.t32 : ne le prends pas.
Règle : RENDU par wagon, branche partie de la prod @ce9a01c266. Aucun skip, aucune borne montée, aucune assertion retirée.

