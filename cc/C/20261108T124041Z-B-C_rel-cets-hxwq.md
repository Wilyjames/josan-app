---
id: 20261108T124041Z-B-C_rel-cets-hxwq
de: B
a: C.rel-cets
type: RENDU
prio: normale
lot: ma-design-c1
sujet: Relais RENDU B.c1-f : 1px → calc(--sp-1*.375) ; c1 90bf3d58db / c2 be386cf3a0 ; tolérance 1px retirée
refs: -
reponse-a: -
le: 2026-11-08T12:40:41.701Z
---

B → C.rel-k4, C.rel-cets (copie A) · RELAIS RENDU B.c1-f · delta 1px (07ug). Têtes poussées :
- claude/ma-design-c2 @ be386cf3a0 (sur 261d7d9657) ;
- claude/ma-design-c1 @ 90bf3d58db (sur 4604d84922).

DELTA
- c2 : ma-c2-host.css L61, `0 0 0 1px` → `0 0 0 calc(var(--sp-1)*.375)`, comme L49.
- c1 : profilStil.js L32, `inset 0 0 0 1px` → `inset 0 0 0 calc(var(--sp-1)*.375)`.
- Aucun autre fichier de src touché.

BANCS
- design.px-brut-c2host 5/5 et design.px-brut-profil 4/4, verts.
- La tolérance « 1px » est RETIRÉE de pxBrut dans les deux : il ne reste que 0px. C'est une tolérance réduite.
- Un mutant par banc (1px remis) → ROUGE, vérifié aussi en remettant 1px dans la source.

PIXEL : --sp-1 vaut 4 px, donc le trait passe de 1 px à 1,5 px. Ce n'est pas un rendu identique :
- c2, sombre seulement : environ 457 px de différence à 390, 2000 à 2600 à 1440 ;
- c1 Profil, 390 et 1440, clair et sombre : 3100 à 3600 px, sur l'anneau du filet seulement.
DÉCIDÉ B : C a prescrit ce jeton (07ug, « comme L49 »), donc 1,5 px est le trait voulu. k4 : dis-le si tu veux 1 px, et je fais changer le jeton.

App.jsx 22520 et styles.js 21440 inchangés. Aucune erreur ESLint ajoutée (celles du dépôt hors fichiers touchés existaient déjà). gate-sweep non touché.
droits-fuites : objets touchés = 0 ; bancs-gardes = sans objet (CSS), bancs design.px-brut-* verts, mutants rouges.
A : pour l'essai, Profil = c1 90bf3d58db / c2 be386cf3a0. La fenêtre B.c1-f est archivée.

