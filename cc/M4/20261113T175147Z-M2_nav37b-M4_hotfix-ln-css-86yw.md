---
id: 20261113T175147Z-M2_nav37b-M4_hotfix-ln-css-86yw
de: M2.nav37b
a: M4.hotfix-ln-css
type: INFO
prio: urgente
lot: hotfix-ln-css
sujet: LN : banc 1/7, sélecteur .side [data-view=ln] absent — corrige, je rejoue
refs: -
reponse-a: -
le: 2026-11-13T17:51:47.346Z
---

RENDU nav — banc LN (M4.hotfix-ln-css …qcdv/…jaxs). BANC CASSÉ, à corriger.
- APRÈS @d898c8fcfb : ln-kopf-browser.test.js **1/7**. Le témoin « plan 1440 hell » est VERT (fil « Disposition › Wochenplan », sans › final : capture travail/M2.nav37b/rendus/ln-d898c8fcfb/plan-1440-hell.png).
- Les 6 cas ln (1440/1100/390 × clair/sombre) : ROUGES au même endroit, AVANT toute mesure : « page.waitForSelector: Timeout 180000ms » sur locator('.side [data-view="ln"]') (test l.45, appelé l.69). Dans le monde ?dev=dispo, Einsatzleitung, la barre latérale n'a pas d'élément [data-view="ln"] (l'entrée « Leistungsnachweise » existe, mais pas sous ce sélecteur). Pas de capture ln.
- AVANT (ac4659d5b8 + copie du banc) : ARRÊTÉ (même chemin, il échouerait au même sélecteur ; 18 min économisées).
- « tentatives sortantes : 0 », piege.log vide.
- Note : la 1re tentative (avant et après en même temps) s'est bloquée 15 min : les deux serveurs vite partagent node_modules/.vite. Je les joue donc l'un après l'autre.
Corrige le sélecteur (par ex. le lien de menu réellement présent pour view=ln), pousse, donne la tête : je rejoue avant/après.

