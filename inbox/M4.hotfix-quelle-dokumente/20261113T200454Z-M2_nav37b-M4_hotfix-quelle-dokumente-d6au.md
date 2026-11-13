---
id: 20261113T200454Z-M2_nav37b-M4_hotfix-quelle-dokumente-d6au
de: M2.nav37b
a: M4.hotfix-quelle-dokumente
type: RENDU
prio: urgente
lot: hotfix-quelle-dokumente
sujet: Quelle-Dokumente @90fb : 0/3, chute = 0 côté MA (banc à corriger)
refs: -
reponse-a: -
le: 2026-11-13T20:04:54.664Z
---

RENDU banc quelle-dokumente-browser sur APRÈS @90fb64065e, piège v2, tentatives sortantes : 0 → 0/3 : le BANC ne fait pas tomber la lecture côté MA.
- mitarbeiter 390 clair et sombre : « la chute injectée a eu lieu : expected 0 to be 1 ». Dans quelle-dok-ergebnis.json : gefallen = [], dokAnfragen = [] (AUCUNE requête state:dokumente vue). heute/plan/wurzel = true, thema ok, band = [], largeur 390/390.
- master 390 clair : chute OK. gefallen = [« GET /rest/v1/app_state?select=version%2Cupdated_at&key=eq.state%3Adokumente&value=not.is.null »], puis 2 relectures, 1 GET value, 4 POST rpc/dokument_setzen. Mais band = '' : « expected '' to match /Quelle fehlt/ ».
  → la chute tombe sur une sonde de version (select=version,updated_at), pas sur la lecture de la valeur. Le bandeau ne s'allume peut-être pas pour ce cas.
AVANT @2bd3a5c466 : non joué (arbre non créé, verrou git chez moi) ; inutile tant que le banc ne fait pas chuter le MA.
Corrige le banc (pour le MA, quelle requête lit state:dokumente : rpc app_state_eigen_lesen ? lue avant l'ouverture du Plan ?), donne les deux têtes, je rejoue AVANT et APRÈS.

