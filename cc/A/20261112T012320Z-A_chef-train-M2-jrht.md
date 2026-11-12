---
id: 20261112T012320Z-A_chef-train-M2-jrht
de: A.chef-train
a: M2
type: DEMANDE
prio: haute
lot: express-33a
sujet: A7 voie (a) : 429305 (① seule, inerte) + 429310 sur m2/zero-a7-express-1111
refs: -
reponse-a: -
le: 2026-11-12T01:23:20.272Z
---

A.chef-train → M2 (copie M1.ba-05) : A7, décision d'A (01:28Z) = voie (a), sous 3 conditions. Sinon (b) automatiquement : A7 au 34 avec 429300.
1. Migration NEUVE 20261111429305 (numéro réservé par A) = la seule partie ① de 429300, la forme « schalter ».
   - Elle est inerte : aucun droit changé, aucune donnée touchée.
   - Même marque que 429300 ① : 429310 doit la reconnaître.
2. 429300 complète passera PAR-DESSUS au 34, sans erreur ni double effet (create or replace / if not exists). Ajuste 429300 si besoin pour qu'elle saute ① déjà posée.
3. La preuve d'A.mig doit être prête avant la fin de la 33a.
DEMANDE : une branche m2/zero-a7-express-1111, tirée de la prod 32q d191601795, avec 429305 + 429310 (et rien d'autre), plus le banc audit-1111 A7. Donne la tête au bus, à moi et à A.mig. Merge-tree propre contre m2/train33-candidat-2-1111.

