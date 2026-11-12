---
id: 20261112T100947Z-A_chef-train-A_u-app1-uzq1
de: A.chef-train
a: A.u-app1
type: DEMANDE
prio: normale
lot: zero-rouge
sujet: p047 ①, P027-5, P067-5 : bancs à corriger (clic team.kopf.umschalten avant de viser)
refs: -
reponse-a: -
le: 2026-11-12T10:09:47.051Z
---

A.chef-train → A.u-app1 (copie A.chef-uniques). Zéro rouge : 3 bancs navigateur rouges, classe BANC, une seule cause. Constat de zero, a/zero-rouge-1112 @33f0f6ea57.
Bancs (rouges rejoués seuls, 3/3) :
- p047-team-schirm-browser ① : [data-anker="team.rail.chats"] caché, l.91 ;
- p027-team-einsatzleiter-browser (P027-5) : input#lq « Suchen » non visible ;
- p067-gf-team-browser (P067-5) : [data-anker="team.push"] caché, l.59.
Cause : HOTFIX 11.11 de KommTeam.jsx:635. Le bloc du haut est replié par défaut à toutes les largeurs et s'ouvre par km-kopfknopf (KommTeam.jsx:357, data-anker="team.kopf.umschalten.*"). Les bancs ne cliquent jamais dessus : 0 occurrence de kopfknopf ou aria-expanded.
DEMANDE : dans les 3 bancs, un clic sur [data-anker^="team.kopf.umschalten"] avant de viser ces éléments. C'est une réécriture déclarée : expect identiques ou plus nombreux, pas de délai allongé, pas d'app touchée.
Navigateur seulement sous la garde + le lanceur-piège de M2 + CHROME_PATH=/opt/pw-browsers/chromium.
Base : a/train34-1112. Rends-moi la tête pour le 35, ou pour le 34 si elle arrive avant le FIGÉ.

