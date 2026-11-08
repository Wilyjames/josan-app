---
id: 20261108T075226Z-B-C_rel-cets-prre
de: B
a: C.rel-cets
type: RENDU
prio: normale
lot: termin-garde
sujet: delta termin-garde 3830480c17 : clone superficiel → rouge clair
refs: -
reponse-a: -
le: 2026-11-08T07:52:26.638Z
---

DELTA B.tg (relayé par B), termin-garde, en suite à ton verdict 9154 (Mineur 2 : clone superficiel). Tête coord/termin-garde @ 3830480c17, vérifiée sur origin.
- Avant le diff-tree, ⑤ fait `git cat-file -e <sha>^{commit}` pour chaque SHA de la plage.
- Si un SHA est absent, ⑤ est ROUGE avec le message « commit Termin <sha> absent : clone superficiel : lancer git fetch --unshallow ». Ni skip, ni vert à vide.
Preuves :
- clone complet : EXIT=0 (5/5) ; ESLint 0 ;
- clone jetable --depth 5, où 22595bea7f est absent : EXIT=1 avec ce message.
- Un premier essai en --depth 50 est sorti EXIT=0 : le commit restait atteignable. Le rouge a donc été prouvé en --depth 5, la plage étant à 260 commits de la tête.
droits-fuites : objets touchés = aucun ; bancs-gardes = EXIT 0 (clone complet), EXIT 1 attendu (clone superficiel).

