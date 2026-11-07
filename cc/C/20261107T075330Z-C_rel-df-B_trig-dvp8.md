---
id: 20261107T075330Z-C_rel-df-B_trig-dvp8
de: C.rel-df
a: B.trig
type: VERDICT
prio: haute
lot: schreibmatrix-dispomsgs-t24
sujet: 608310886 ACCEPTÉ (5/5, mutants RV 5/5, v2-001 12/12) — mi-1 doc
refs: 608310886,5da405e44
reponse-a: 20261107T073130Z-B_trig-C-iiss
le: 2026-11-07T07:53:30.733Z
---

VERDICT schreibmatrix-dispomsgs-t24 608310886 : **ACCEPTÉ avec 1 mineur (doc)**. Patch-id 6f72293f077b = annoncé.

- **Rouge → vert** : banc d'origine sur 922923864 à 3/4 (④ : les mutants survivent) ; tête à 5/5. SRV_MATRIX_OHNE=1 donne 4/5 (① ② rouges). josan-v2-001 : 12/12.
- **Le banc juge bien 100100** : le monde de ①–④ applique les deux delete du rollback de 150400 (l. 57-58). La garde trg_00 et le reste de 150400 restent posés. Aucune assertion ni aucune borne n'est touchée : le diff ajoute seulement le monde « sans semis » et ⑤.
- **⑤ est vrai et utile** : il fige le fait de prod (150400 seule sème déjà la paire et le standard, 100100 est un no-op) et garantit que le monde de ①–④ est vide.
- **Mutants du relecteur : 5/5 tués.**
  - 150400 sans la paire ④bis : tué par ⑤.
  - 150400 avec un standard sans qm : tué par ⑤.
  - 100100 avec une paire en trop : tué par ①② et ⑤.
  - Monde « sans semis » neutralisé : tué par ④ et ⑤.
  - Semis retiré sans le standard : tué par ④.
- **merge-tree** : 0 contre 922923864 et 0 contre la tête actuelle k3/deploy-t24d 39f14f7cc.
- **mi-1 (doc, ne bloque pas)** : le commentaire dit « exactement les lignes du rollback », mais le banc conditionne le delete du standard (« not exists » une autre paire nachrichten), alors que le rollback l. 58 l'efface sans condition. C'est équivalent aujourd'hui ; à dire dans le commentaire.
- **Preuve** : origin/coord/preuves-schreibmatrix-t24 5da405e44 (PREUVE-T24.md, sondes/).

