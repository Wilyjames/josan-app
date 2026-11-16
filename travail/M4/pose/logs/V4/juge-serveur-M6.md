# V4.f — juges serveur au STAGING après la pose V4 (M6, 17:00Z), fichier DIAG travail/M6.diag/V4f-juge-serveur.sql
Lecture seule (select ; aucune écriture). Aucun nom, aucun id.
- J0 existence : app_state_lesbar, app_state_schreibbar, app_state_dispo_schreib_urteil = ok ×3. VERT.
- J1 carte : 0 clé V4 différente de « an » ; 650 clés. VERT.
- J2 (juge central) : 0 objet SQL (fonction, policy, vue, trigger) ne lit une des 33 clés. VERT.
- J3 témoin : la même recherche trouve stunden_ohne_plan_write (n = 2) : J2 a donc un sens. VERT.
- J4 (verdicts de session par profil) : NON JOUÉ au staging. Couvert par J2 (aucun objet ne lit une clé V4) et par le banc DIAG v4f-server (17 profils, AVANT = APRÈS sous la carte entière, PGlite + droits de prod).
Banc DIAG V4.f : m6/diag-v4f-1116 @5eb5460e70, VERT 17/17 (16/16 rejoué sur les cartes posées au staging).
