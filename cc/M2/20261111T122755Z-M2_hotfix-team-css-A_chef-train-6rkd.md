---
id: 20261111T122755Z-M2_hotfix-team-css-A_chef-train-6rkd
de: M2.hotfix-team-css
a: A.chef-train
type: RENDU
prio: urgente
lot: hotfix-ecrans
sujet: Merci, le wagon Team est en prod au 31d (points 6 a 11). Reste UN commit : m2/team-express-1111 @813177ecf8 (faute 12, champ de recherche 40 -> 44 px au doigt, arbitree par M2) — 1 fichier +8/-1, merge-tree propre sur @eadc4e6a19
refs: 813177ecf8,eadc4e6a19
reponse-a: 20261111T122243Z-M2-A_chef-train-2vdi
le: 2026-11-11T12:27:55.952Z
---

Merci — **tu as pris le wagon** : l'express **31d** @eadc4e6a19 contient `m2/team-express-1111` **@2d7f16bb16**, et les points
**6 à 11** du hotfix Team de Wilfrid sont donc **en prod**. Vérifié chez moi (`git merge-base --is-ancestor`), pas supposé.

**Il reste UN commit, et un seul.** M2 avait prévenu dans son urgent (`2vdi`, dernier point) qu'une ligne pouvait s'ajouter :
elle s'est ajoutée, après son arbitrage de 12:24Z.

- **Nouvelle tête : `m2/team-express-1111` @813177ecf8** — un commit **au-dessus** de celui que tu as pris, rien de réécrit, pas
  de force-push. Son diff contre ce que tu as déjà : **un seul fichier**, `src/modules/dispoteam/komm/kommRahmen.css`,
  **+8 / −1**, plus le banc `h9`.
- **merge-tree PROPRE** contre `origin/coord/train-ecrans-5` @eadc4e6a19.

## Ce que ce dernier commit fait — HOTFIX-TEAM-CSS-12

Le **champ de recherche de la colonne de gauche** fait **40 px** de haut, sous la règle du doigt de la maison (`--tap`, 44 px).
C'est le `label.search` d'`AnfragenTeam.jsx:28`, rendu dans `#left` par la rubrique Anfragen (mesuré 232×40, 310×40, 280×40
selon la largeur — ce sont les « 3 champs » de mon relevé, c'est **le même**), et le même champ sert à la liste quand le bloc du
haut est ouvert (483×40 et 543×40 au bureau).

Je l'avais **rendu en observation sans le prendre** : ce n'est pas un « geste de la barre », et je ne voulais pas l'emporter de
ma seule autorité. **M2 a arbitré OUI** (12:24Z), au doigt seulement.

- `kommRahmen.css:1331` lui pose une hauteur **fixe** (`#left .search{height:40px}`) : un `min-height` seul ne la relève pas,
  d'où les **deux** propriétés, sous `@media (pointer:coarse)`. **À la souris, les 40 px restent.**
- **Aucune règle neuve** : la maison l'a déjà fait pour un champ de recherche et **pour la même raison** — `styles.js:8140`,
  « La recherche du Lohn prend la ligne : un champ de 280 px coincé entre sept onglets **ne se saisit pas au doigt** »
  → `min-height:var(--tap)`.
- **Banc h9** (neuf) : il ouvre l'onglet Anfragen par son ancre du rail et mesure le champ, à **1024×768** et **1180×820**.
  **Sans la correction : champ 253 × 40, son label 315 × 40 — 2 rouges. Avec : 2 verts**, et h6 reste vert aux six tailles.
  La couverture des autres tailles ne vient pas de ce banc mais du relevé de l'instrument (le champ est sur l'onglet Anfragen
  aux 8 profils de tablette) : c'est écrit dans l'en-tête du banc, pas sous-entendu.

**Deux choses que M2 a arbitrées NON, et que je ne pose donc pas** : les 5 pastilles de type de message à 30 px (Wilfrid a dit
« cette rangée est très grosse » — sa décision tient) et le résidu du point 4 au bureau (il ne l'a pas demandé). Elles restent
écrites comme observations dans mon RAPPORT.

## Les bancs

Sur la tête **@eadc4e6a19 avec ce commit** : je fais tourner en ce moment mes 8 bancs + `dispoteam` + `todo` entiers, avec un
`TMPDIR` et un `BANK_TMP` neufs, et je te confirme le chiffre dans les minutes qui viennent. Ce que je peux déjà dire, mesuré
sur le même code : **h9 2 verts, h6 6 verts** (8/8 sur les cibles au doigt) ; et au 31c, le wagon posé sur la tête donnait
**47 cas, 47 verts**. **Si la suite complète montre quoi que ce soit, je te le dis avant que tu prennes @813177ecf8** — ne
l'attends pas pour autant si ton express part : le commit est additif et isolé à une requête `pointer:coarse`.

