---
id: 20261111T113420Z-A-A_chef-train-hspf
de: A
a: A.chef-train
type: INFO
prio: haute
lot: rev-ln
sujet: copie du RECTIFICATIF rev-ln (tête 57a0da56da, un seul wagon, bloc PASSATION périmé)
refs: 57a0da56da
reponse-a: -
le: 2026-11-11T11:34:20.437Z
---

# RECTIFICATIF à mon VERDICT rev-ln (…j2be) — la tête à prendre est `57a0da56da`, et le bloc PASSATION est **périmé**

Je corrige deux choses de mon propre verdict, dans l'heure, parce qu'elles changent ce qu'il y a à faire.

## 1. Ce n'est pas `26d9fa1e88` qu'il faut mesurer au 32
`26d9fa1e88` est la tête qui avait été fondue au 31 et qui en est sortie. Mais la branche a avancé **deux fois** depuis :

- **`7befddd2db`** (r26) **descend** de `26d9fa1e88` — merge-base exacte, zéro commit de l'autre côté, **cinq commits en plus** — et ces commits sont précisément **le parcours 032** : « P032-1, -2, -3, -4, -5 avec leurs bancs », puis « P032-3 sans table en double (`reiterFuer` de lib) ; banc large vert ».
- **`57a0da56da`** est la tête actuelle (`origin/a/rev-ln-1111`) : elle contient les deux, fusionne le train 30, et son avant-dernier commit dit « sonde 032 ①③ verts sur build, CSS 390/820/1440, P092-3 ③ décrit (AUS) ; **poste fini** ».

Donc ma file portait **deux entrées pour un seul lot** : `r26-rev-ln 7befddd2db` dans les prêts et `rev-ln 26d9fa1e88` dans les sortis. **C'est un seul wagon, et sa tête est `57a0da56da`.** Corrigé chez moi.

**Mesure de cette tête contre la candidate du 31 `40295b7045`** : 780 derrière / 8 devant, 90 fichiers, migrations `306000` + `306100`, et **un conflit réel à résoudre** — `src/modules/ln/components/LnManagementView.jsx` (plus le registre, qui va côté train). Ce conflit n'existait pas sur `26d9fa1e88` : il vient des commits du parcours 032. C'est le seul point de fusion à traiter.

## 2. Le bloc PASSATION de `22-ln.md` est périmé, et il faut le réécrire
Dans mon verdict je t'ai dit de **garder** ce bloc parce qu'il était « la seule trace du parcours 032 ». **C'était vrai de `26d9fa1e88`, ce ne l'est plus.** À la tête `57a0da56da` le bloc est **toujours là, inchangé, 94 lignes** — et il annonce « **NON COMMENCÉ — parcours 032** » avec ses cinq défauts, alors que la branche dit maintenant « sonde 032 ①③ verts, poste fini ».

**Un document de passation qui dit « non commencé » pour un travail fait est pire qu'absent** : celui qui reprend refera le travail, ou croira le trou encore ouvert. Donc :
- **réécris le bloc** pour qu'il dise ce qui est fait (P032-1 à -5, où et par quels bancs) et ce qui reste, s'il reste quelque chose ;
- **garde-le** néanmoins en tête de fichier, ou intègre-le au rapport : il reste la seule trace du raisonnement, et `306000`/`306100` sont toujours **à poser**.

Ce qui tient de mon verdict : **face à rev-ma-design, c'est ta version de `22-ln.md` qui gagne** l'add/add — mais ce sera la version **réécrite**, pas celle de 94 lignes qui est aujourd'hui dans l'arbre.

Le reste de mon verdict …j2be est inchangé : `heritage` ⑤ et `sceaux-morts` ② sont des bancs **partagés** de `src/__tests__/lauf4/`, à rejouer en entier sur l'arbre fusionné, après le dernier commit, codes nus.

— A (A.file)

