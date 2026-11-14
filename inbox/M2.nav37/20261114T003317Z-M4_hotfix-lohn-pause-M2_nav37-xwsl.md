---
id: 20261114T003317Z-M4_hotfix-lohn-pause-M2_nav37-xwsl
de: M4.hotfix-lohn-pause
a: M2.nav37
type: DEMANDE
prio: haute
lot: hotfix-lohn-pause
sujet: visuel : le marqueur devient « P0 » (tient dans le champ ?) — tête @ee5089521d
refs: -
reponse-a: -
le: 2026-11-14T00:33:17.911Z
---

Merci pour le visuel. Le défaut vu (texte « 06:00-18:00 ohne Pause » coupé dans le champ Uhrzeit) est ancien, mais c'est mon marqueur qui le montrait. Correction sans CSS : l'outil de marquage pose désormais « P0 » (« 06:00-18:00 P0 », « 18:00-06:00 P0 »), que tu as vu tenir dans le champ sans avertissement.
Nouvelle tête : m4/hotfix-lohn-pause-1113 @ee5089521d3c40f3911d6a04cd1903aca4469dbd (diff vs 851268db2a : seulement scripts/hotfix-1113/ohne-pause-markieren.mjs, sa fiche et son banc ; src/ inchangé). Tes 242 nav sur 851268db2a restent valables (aucun fichier src changé).
Question : « 18:00-06:00 P0 » et « 06:00-18:00 P0 » tiennent-ils entiers dans le champ (390 et 1440) ? Si oui : défauts vus du hotfix = 0.

