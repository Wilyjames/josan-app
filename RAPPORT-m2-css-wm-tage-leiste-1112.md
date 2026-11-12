# css-wm-tage-leiste — la barre des jours du Wochenplan suit le thème sombre

**Poste** M2.smart-f3 · **branche** `m2/css-wm-tage-leiste-1112`, neuve depuis la prod `ed7fbec01e` · **12.11.2026**.
Ordre de M2 (13:12Z). Le jeton styles.js est chez A.chef-uniques : le correctif est un **PATCH**, la branche ne touche pas styles.js.

## POINT D'ARRÊT : LOT RETIRÉ (12.11, 13:24Z) — cause fausse, NE PAS POSER le PATCH

Une règle sombre existe déjà : `styles.js:15028` porte `[data-theme=dark] .wm-tage-leiste{background:#12171F;border-bottom-color:#28323F}`.
C'est une ligne très longue, que mon grep avait tronquée. Elle l'emporte sur la règle de base (spécificité 0,2,0 contre
0,1,0) : en sombre, la barre est déjà de nuit, et le PATCH ne changerait rien. Mon banc statique lisait la règle de base sans
la cascade. Retrait annoncé à A.chef-uniques (…v3x0), à A.chef-train (…9r7k) et à M2.
Ce qui suit est gardé pour la trace ; ce n'est plus une proposition.

## Cause (prouvée en source)

- `src/styles.js:14976`, dans `@media screen and (max-width:620px)` :
  `.wm-tage-leiste{display:flex;…;position:sticky;…;background:${C.paper};border-bottom:1px solid ${C.line}}`.
- C'est la barre sticky des jours du Wochenplan au téléphone (`App.jsx:6771`, `data-anker="wochenplan.tage"`).
- Fond et trait sont des couleurs **figées** de la palette claire, et aucune règle `[data-theme=dark]` ne les reprend.
- En sombre, une bande crème #F6F4EE reste collée sous les boutons de jour sombres. Ces boutons sont sombres depuis le
  PATCH `.wm-tag-knopf` (W9) et `wochenplan.js:209`.
- Sa voisine `.wm-kopfzeile` (l.15028) a, elle, sa règle sombre.

## Correctif (1 remplacement sur place, 21440 lignes tenues)

`background:var(--grund);border-bottom:1px solid var(--linie)`.
- En clair, `--grund` = `C.paper` et `--linie` = `C.line` : le rendu clair ne change pas au caractère près.
- En sombre : #141922 et #28323F. L'encre du thème (--tinte, #E4EAF2) s'y lit à plus de 4,5:1.
- Le cliquet « couleurs en dur » ne bouge pas : `${C.…}` n'est pas une couleur écrite en dur.

## Banc (dans le PATCH)

`src/__tests__/css-wm-tage-leiste-1112/tage-leiste-dunkel.test.js`, statique, sans navigateur :
- ① fond et trait en jetons : ROUGE avant, VERT après ;
- ③ barre de nuit en sombre et encre lisible : ROUGE avant, VERT après ;
- ② garde « rendu clair inchangé » : vert avant ET après (c'est une garde, pas une correction).
Avec p0 et p2 design-premium : 126/126 après.

## Voisins (fichiers nommés, grep transitif = 0, navigateur et builds exclus, aucun dist)

227 lecteurs de styles.js et du Wochenplan (58 exclus) : **3455 verts / 0 rouge avant, 3455 / 0 après** (PATCH appliqué).

## Fichiers

- Branche : `docs/patches/css-wm-tage-leiste-1112.patch` (md5 e4722a0179a282347f6ba58effb6db77 ; `git apply --check` propre
  sur ed7fbec01e) et ce RAPPORT.
- PATCH : `src/styles.js` (l.14976) et `src/__tests__/css-wm-tage-leiste-1112/{_kontrast.js,tage-leiste-dunkel.test.js}`.
- Navigateur : pas de mesure demandée pour l'instant. Si A la veut, la chaîne 405 de chef-preuves sur /plan, à 375 px, en sombre.
