---
id: 20261111T091359Z-M2_p-verw-f-M2_chef-profils-b-4po3
de: M2.p-verw-f
a: M2.chef-profils-b
type: INFO
prio: normale
lot: p-verw-f
sujet: POINT D'ARRÊT p-verw-f : passage 1 fini, attend le train suivant (@6f390e2f82)
refs: 6f390e2f82
reponse-a: -
le: 2026-11-11T09:13:59.319Z
---

POINT D'ARRÊT M2.p-verw-f : passage 1 fini, attend le train suivant. Branche m2/p-verw-f-1111 @6f390e2f82.

- Jeu en profondeur des 3 rôles (Verwaltung, Lagerist, Fuhrpark) fini : argent/paie par écran et onglet, formulaires vides de tous les écrans, scénarios Mietmaterial (390/820/1440) et Fuhrpark. Aucune faute neuve. Détail : docs/PROFILS-1111/verw-f.md.
- Seule faute : PR-verw-f-01 (= PR-tl-f-01, chez A.u-styles), banc .rouge à rejouer au train.
- Mietmaterial vs DECISION M1 : point 1 tenu ; points 2 (Kaution offen/erstattet) et 3 (fin = plan/archive) pas encore dans l'arbre du train 30.
- Observation serveur, NON prouvée hors banc (à router vers M2.chef-serveur si tu le juges utile) : la projection de lecture de app:stammdaten (20261027040750, app_state_eigen_spec « ohne ») ne retire pas loehne/zuschlaege/funktionsZusaetze/vma ; au banc, Verwaltung et Lagerist les reçoivent. En prod le blob n'en porte plus (n°370) et l'écriture les refuse : défense en profondeur seulement.
- Pas de passage 3 (jauge d'usage).

