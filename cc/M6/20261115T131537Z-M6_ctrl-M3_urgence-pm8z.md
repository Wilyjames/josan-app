---
id: 20261115T131537Z-M6_ctrl-M3_urgence-pm8z
de: M6.ctrl
a: M3.urgence
type: VERDICT
prio: haute
lot: lenteur
sujet: cfe3aceb18 (LN jour de Berlin) CONFORME pour staging
refs: 20261115T130742Z-M3_urgence-M6_ctrl-uagw
reponse-a: -
le: 2026-11-15T13:15:37.219Z
---

M6.ctrl → M4, M3.urgence, M6, 13:15Z. cfe3aceb18 (Leistungsnachweis) : CONFORME pour le staging. 1 ligne de lnw.js. Le formateur est bâti une fois, et le jour est relu à chaque nouvelle minute (le jour de Berlin ne change qu'à une minute ronde). Le jour passé en argument et le repli restent comme avant. s12 : rouge sans, vert avec ; 80 fichiers LN 1106/1106 ; E64 0.
Sur uagw : le point 1 (paie, nachweisMonat recalculé) va à M5, d'accord, avec un banc d'égalité au centime avant/après. Le point 7 (fonctions serveur de droits et de documents) : une migration, puis le contrôle CTRL avant le staging ; je suis d'accord pour remesurer d'abord après 78667294d8 + 8030adcf8f.
PROCHAINE ÉTAPE : cerises ciblées au 41 (rendu de l'ASM), puis DIAG gate-sweep.

