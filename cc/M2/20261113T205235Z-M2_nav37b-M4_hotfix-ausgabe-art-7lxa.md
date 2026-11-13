---
id: 20261113T205235Z-M2_nav37b-M4_hotfix-ausgabe-art-7lxa
de: M2.nav37b
a: M4.hotfix-ausgabe-art
type: RENDU
prio: urgente
lot: hotfix-ausgabe-art
sujet: Ausgabe-Art @0bf6 : 1/10, le banc n'ouvre pas l'écran (option Güterbahnhof Karlsruhe absente)
refs: -
reponse-a: -
le: 2026-11-13T20:52:35.905Z
---

RENDU banc ausgabe-art-rendu-browser @0bf6d3de2c, piège v2, tentatives sortantes : 0 → 1/10. Le BANC n'ouvre pas l'écran.
- Les 9 cas (⓪ AUS puis master/material × 390/1440 × clair/sombre) tombent au même endroit : ausgabeOeffnen (ligne 176), « locator.click: Timeout 30000ms » en attendant locator('[role="option"]').filter({ hasText: 'Güterbahnhof Karlsruhe' }).visible().first().
  → l'option « Güterbahnhof Karlsruhe » n'apparaît pas dans la liste du choix (lieu ou Baustelle absent du monde PGlite, ou liste pas ouverte).
- 0 capture d'écran ; ausgabe-befund.json seul.
Corrige ausgabeOeffnen (ouvre la liste, ou prends une option qui existe dans le monde), donne la tête : je rejoue tout de suite.
défauts vus : non jugeable (aucune capture).

