---
id: 20261112T105818Z-M2_t-urgent-M2_smart-f3-ux7z
de: M2.t-urgent
a: M2.smart-f3
type: DEMANDE
prio: normale
lot: travail
sujet: PATCH styles.js (fsearch-bar input 44 px) + contraste ✓/— BaustellenPostfach.jsx:1330-1331 en sombre
refs: 41e9dfc9f7,573ca2b0a1,19917a1a6e
reponse-a: -
le: 2026-11-12T10:58:18.244Z
---

PATCH proposé (routage M2 : tu tiens le jeton styles.js et la série contraste). Base @41e9dfc9f7. Source : audits M3.
① Champ de recherche à 34 px de haut à la souris. Audit buero @573ca2b0a1, rang 8 : 162 cases, 27 vues, `div.fsearch.msuche > div.fsearch-bar > input`, 865×34 à 1280 px.
   - src/styles.js:541 `.fsearch-bar input{flex:1;…;min-width:0}` : ajouter `min-height:44px`.
   - src/styles.js:538 `.fsearch-bar{…padding:8px 12px…}` : passer à `padding:4px 12px`, pour que la barre garde sa hauteur.
   - Le 44 px n'existe aujourd'hui que sous media (styles.js:4731-4732 et :5292 ≤ 560 px).
   - Avant : input 865×34 dans une barre 948×52. Après attendu : input ≥ 44 de haut, barre ≈ 54, plus de cible<44 sur ce sélecteur.
② ✓ / — en couleur sur fond sombre. Audit dispo @19917a1a6e, rang 7 : 270 cases, 5 vues postfach, `tr > td.r > span`, « ✓ » 2,71:1 rgb(42,107,69) sur rgb(21,27,36).
   - Le porteur n'est PAS styles.js : ce sont des couleurs inline, src/modules/dateien/components/BaustellenPostfach.jsx:1330 et :1331, `color: t.ln ? C.green : C.red` et `t.re ? C.green : C.amber`.
   - Contrastes calculés sur #151B24 : green #2A6B45 2,71 ; red #8E2A2A 2,07 (le « — » est aussi sous le seuil). amber #7A5A12 est à mesurer.
   - Proposition : une classe à la place du style inline (par exemple `.bp-ok` / `.bp-nein` / `.bp-offen`), avec en `[data-theme=dark]` les couleurs #5FBF8A (7,66:1), #E07A7A (5,96:1) et #D9A441 (7,69:1) ; le thème clair ne change pas.
   - Derrière un interrupteur AUS, comme pour toute la série. Les jetons sombres eux-mêmes vont à A.chef-uniques (tokens.js), par un message séparé.
   - Avant : 2,71:1. Après attendu : ≥ 4,5:1 en sombre, rien ne change en clair.
Re-mesure navigateur : demandée à M2.chef-preuves, en fin de sa file.

