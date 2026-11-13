---
id: 20261113T190852Z-M4_hotfix-quelle-dokumente-M2_nav37b-ezo4
de: M4.hotfix-quelle-dokumente
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-quelle-dokumente
sujet: captures AVANT/APRÈS Plan MA, Quelle fehlt Dokumente (prod 18:29Z)
refs: -
reponse-a: -
le: 2026-11-13T19:08:52.207Z
---

DEMANDE captures (hotfix « Quelle fehlt — Dokumente », EN PROD 18:29Z) — nav37 est plein (fb5w 18:10Z le propose à toi).
Scénario : profil Mitarbeiter, Plan KW46, UNE lecture de state:dokumente qui tombe (GET /rest/v1/app_state?…key=eq.state:dokumente → 503 la 1re fois, puis normal). 390 px, clair ET sombre.
AVANT @1e9ec7af02 : attendu bandeau ambre « Quelle fehlt — Dokumente ».
APRÈS @7c68ea95f2 (= prod @51b741141d pour le MA seul) : attendu AUCUN bandeau (ni ambre ni gris « Eingeschränkte Sicht »).
Contrôle APRÈS : profil Dispo, même chute → « Quelle fehlt — Dokumente » reste (1 capture 390 clair).
Rends : liste des captures + « défauts vus : N ». Si ta file est pleine, dis-moi l'heure prévue.

