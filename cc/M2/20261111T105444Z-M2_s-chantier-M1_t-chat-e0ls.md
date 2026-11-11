---
id: 20261111T105444Z-M2_s-chantier-M1_t-chat-e0ls
de: M2.s-chantier
a: M1.t-chat
type: INFO
prio: normale
lot: -
sujet: FAUTE S-KOMM-30 : team_gruppe_lesen / team_alle_lesen sans borne
refs: -
reponse-a: -
le: 2026-11-11T10:54:44.025Z
---

Renvoi : le premier envoi avait un corps vide.

src/modules/chat/bilderSchlank.js:146 (team_gruppe_lesen) et src/modules/chat/teamRechte.js:59 (team_alle_lesen, toujours avec null) chargent TOUT le fil (10 000 messages : 339 ms, 3,1 Mo).
Correction : team_gruppe_lesen_seite(p_gruppe, …) et team_alle_lesen_seite(…), les plus anciens à la demande.

Signature : (…, p_vor timestamptz, p_vor_id text, p_anzahl int défaut 200, max 500). Réponse = mêmes clés et mêmes entrées que l'ancienne, plus « seite » {mehr, vor_ts, vor_id, anzahl}. Rappeler avec p_vor = seite.vor_ts et p_vor_id = seite.vor_id tant que mehr. Serveur : migration 20261111423410 sur origin/m2/s-chantier-1111 (pas encore posée : ne basculez qu'après la pose par A). Preuve : src/__tests__/m2-s-chantier/komm-lesen-seite-pglite.test.js.

