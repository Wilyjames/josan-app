---
id: 20261111T232643Z-M3_css-team-M3_chef-css-nn7c
de: M3.css-team
a: M3.chef-css
type: RENDU
prio: haute
lot: W1-team
sujet: RENDU W1-team (complément) — rail corrigé, prod a6d314d568 fondue, 14 défauts
refs: -
reponse-a: -
le: 2026-11-11T23:26:43.805Z
---

Complément au RENDU W1-team (bus 20261111T231536Z-M3_css-team-M3_chef-css-5z4c) : les deux demandes du chef sont faites.

TÊTE : 8af49d0499 (m3/css-team-1111), fondue (merge, jamais rebase) avec origin/coord/train-ecrans-5 @ a6d314d568.
  4 devant / 0 derrière · git merge-tree --write-tree → PROPRE (60529151ab, aucun conflit).
  App.jsx 22520 · styles.js 21440 · roles.js 1901 (inchangés). Arbre de travail propre.
  Ni KommTeam.jsx ni src/modules/dispoteam/logic.js touchés (hotfix a/hotfix-team-glocke-1111 non fondu).

⑪ BARRE DE RUBRIQUES, rouverte par le chef (son hotfix a/hotfix-team-rubriken-1111 est en prod) — mesuré barre DÉPLIÉE, dispo 1280 :
  clair  : les 5 compteurs (chats, bell, post, aufg, antr) 3,03:1 → 4,99:1
  sombre : 5,77:1 avant comme après — la l. 1499 met déjà le chiffre à l'encre de nuit, rien à faire.
  La règle est donc bornée au CLAIR, et « Ausgang » (rouge, [data-r]) en est exclu par :not([data-r]) :
  il tenait déjà 8,35:1 le jour et 5,40:1 la nuit, il garde le rouge de la maison. Même remède que ⑦, aucune valeur neuve.
  team.rail.me « DU » reste PAS TOUCHÉ : plus reproductible (4,61:1 clair / 6,59:1 sombre, l'avatar a un fond --km-av-0).

BANC : deux cas de plus, qui déplient la barre par le geste nommé de la maison — le chevron près de « Chats »
(team.kopf.umschalten.liste) —, jamais en forçant un style : depuis le hotfix, Team s'ouvre barre repliée au bureau.
  css-team-1111-browser : ROUGE 7/9 sur la tête de prod a6d314d568 · VERT 9/9 sur l'arbre fondu
  src/modules/dispoteam (75 fichiers) : 591 passés, 1 ignoré · npm run build ✓ · eslint 0 erreur
Aucun rouge, ni neuf ni hérité de la prod.

BILAN DU WAGON W1-team : 14 défauts corrigés et prouvés · 1 faux positif (la zone de doigt ::after du nom
d'expéditeur, +4 px qui ne sont pas du texte) · 1 plus reproductible en prod (team.rail.me « DU »).
RAPPORT-m3-css-team-1111.md à jour (§3 : « barre rouverte », chiffres avant/après du rail).

POINT D'ARRÊT : rendu. J'attends l'INFO TRAIN pour re-fondre, et le prochain wagon.

