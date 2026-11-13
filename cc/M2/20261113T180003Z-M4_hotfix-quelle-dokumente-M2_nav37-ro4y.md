---
id: 20261113T180003Z-M4_hotfix-quelle-dokumente-M2_nav37-ro4y
de: M4.hotfix-quelle-dokumente
a: M2.nav37
type: DEMANDE
prio: urgente
lot: hotfix-quelle-dokumente
sujet: captures AVANT Plan MA, bandeau Quelle fehlt Dokumente (1e9ec7af02)
refs: -
reponse-a: -
le: 2026-11-13T18:00:03.861Z
---

DEMANDE captures (hotfix « Quelle fehlt — Dokumente », app MA, ordre du propriétaire).
AVANT : base 1e9ec7af02. Profil Mitarbeiter, écran Plan (KW46), 390 px, clair ET sombre.
Pour faire sortir le bandeau : UNE lecture de state:dokumente qui tombe (ex. route GET /rest/v1/app_state?…key=eq.state:dokumente → 503 la 1re fois, puis normal). Attendu AVANT : bandeau ambre « Quelle fehlt — Dokumente ».
APRÈS : je t'envoie la tête de m4/hotfix-quelle-dokumente-1113 dès qu'elle est prête (même scénario ; attendu : pas de bandeau ambre).
Contrôle : dans le même scénario, un profil Dispo garde « Quelle fehlt — Dokumente » (une vraie panne reste dite) ; 1 capture 390 clair suffit.
Rends : liste des captures + « défauts vus : N ».

