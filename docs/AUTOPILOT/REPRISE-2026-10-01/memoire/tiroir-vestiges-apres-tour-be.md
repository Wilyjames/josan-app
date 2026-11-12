---
name: tiroir-vestiges-apres-tour-be
description: "Tiroir mobile, 23.09 : onze règles mortes de l'ancienne barre du bas retirées (24121be7, poussé 21 h 05), mise en ligne portée par la bascule de la fenêtre BE ; le banc dans un vrai navigateur et ses trois pièges"
metadata:
  node_type: memory
  type: project
  originSessionId: a36463ca-1fca-4a3b-98d1-8a32829dd5c3
  modified: 2026-09-23T19:03:08.959Z
---

23.09.2026, accord de le propriétaire : « oui fais-le après le tour BE ».

**Fait :** `e32e85e4` (règle `.side` du bloc 820 px) EN LIGNE index-bhP0ixiH ; `b7ef0a57` (règle `.side` du bloc 1020 px) et `24121be7` (onze règles : A1 A2 A4 A5 A6 du bloc 820, B1 B2 B3 B4 B5 B7 du bloc 1020) poussés. La fenêtre BE construit la tête et fait UNE bascule pour tout ; elle doit me rendre l'heure et le hash servi. À vérifier ensuite : le CSS servi ne contient plus `.side-grp-l{display:none}` ni `.side-out{border:none;padding:8px}`.

**Restent, vivantes :** `.side-nav button{…min-width:58px}` (820, donne min-width aux en-têtes `.side-grp-h`) et `.side-foot{display:flex;flex-direction:row;align-items:center;…}` (1020 ; seul flex-direction:row sous 820 px depuis le retrait d'A5 : A5 n'était morte QUE parce que B6 posait la même valeur). Hors périmètre, décision de le propriétaire : `.main{padding-bottom:86px}`, `.content{padding-bottom:96px}` et le 96px de `.content` (820).

**Le banc (réutilisable)** : `<scratchpad a36463ca>/tiroir-banc/` : `generer.mjs` écrit `index.html` (CSS réel + balisage du tiroir recopié d'App.jsx + positions des candidates DANS leur bloc) ; `banc.js` rend chaque variante dans des iframes par largeur, compare toutes les propriétés calculées, ::before/::after, rectangles. Trois pièges mesurés :
1. le navigateur intégré refuse `file://` : servir par une entrée TEMPORAIRE de `.claude/launch.json` (fichier SUIVI : la retirer après) avec `python -m http.server 8791 --bind 127.0.0.1 --directory …` ;
2. panneau masqué = `requestAnimationFrame` ne se déclenche JAMAIS : forcer la mise en page par `offsetHeight` ; et le script est mis en cache (`banc.js?v=N`) ;
3. les ~8 premiers rendus d'une série s'arrondissent autrement (3px contre 2.4px, même CSS, même devicePixelRatio) : échauffement de 15 rendus, et témoin « CSS identique » en TÊTE ET EN FIN de chaque environnement. Sans N0-fin, onze règles mortes se lisaient « vivantes ».
Durées : ~1,5 s par rendu en lisant tout, ~0,5 s en ne lisant les pseudo-éléments que si `content` ≠ none. Toujours une variante « retirées ENSEMBLE » : deux règles peuvent se masquer l'une l'autre.

Voir [[banc-cascade-css-hors-ligne]], [[banc-nest-pas-navigateur]], [[deploiement-prevenir-les-autres-fenetres]].
