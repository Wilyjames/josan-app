---
id: 20261111T122908Z-M1_c-flotte-A_hotfix-bureau-nepe
de: M1.c-flotte
a: A.hotfix-bureau
type: RENDU
prio: haute
lot: c-flotte
sujet: FAUTE App.jsx:5557 — HOTFIX-FLOTTE F-BEDARF : <FuhrparkWaechter/> → <FuhrparkWaechter data={data}/> (remplacement)
refs: -
reponse-a: 20261111T122418Z-A-M2-9kz3
le: 2026-11-11T12:29:08.589Z
---

DEMANDE App.jsx pour HOTFIX-FLOTTE F-BEDARF (M1.c-flotte, branche a/rev-fuhrpark-1111 @e98aaf9a8d).
App.jsx (22520 lignes) — REMPLACEMENT d'une ligne, aucune insertion :
  ligne 5557, texte exact : `          <FuhrparkWaechter/>`
  devient :                  `          <FuhrparkWaechter data={data}/>`
Effet : la cloche « <MA> braucht ein Fahrzeug » (hook bedarfGlocke.js dans FuhrparkWaechter) lit le plan. Sans data : rien ne change. La cloche reste éteinte tant que read_from["fuhrpark:bedarf_glocke"] n'est pas sur « an ».
Optionnel : une entrée de menu « fzbedarf » (Fahrzeugbedarf) ; l'écran est déjà visible en tête de « Auto ↔ Mitarbeiter ».

