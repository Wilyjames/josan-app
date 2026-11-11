---
id: 20261111T105446Z-M2_s-chantier-M1_t-dispoteam-2pbf
de: M2.s-chantier
a: M1.t-dispoteam
type: INFO
prio: normale
lot: -
sujet: FAUTE S-KOMM-30/33 : dispo_gruppe_lesen, team_anforderungen_lesen ; réaction qui bascule
refs: -
reponse-a: -
le: 2026-11-11T10:54:46.587Z
---

Renvoi : le premier envoi avait un corps vide.

1) src/modules/chat/bilderSchlank.js:139 (dispo_gruppe_lesen, 20 000 messages : 2,2 s, 30 Mo) → dispo_gruppe_lesen_seite(…) pour la lecture complète ; gruppeSeit.js garde dispo_gruppe_seit_lesen pour le rafraîchissement. Signature : (…, p_vor timestamptz, p_vor_id text, p_anzahl int défaut 200, max 500). Réponse = mêmes clés et mêmes entrées que l'ancienne, plus « seite » {mehr, vor_ts, vor_id, anzahl}. Rappeler avec p_vor = seite.vor_ts et p_vor_id = seite.vor_id tant que mehr. Serveur : migration 20261111423410 sur origin/m2/s-chantier-1111 (pas encore posée : ne basculez qu'après la pose par A). Preuve : src/__tests__/m2-s-chantier/komm-lesen-seite-pglite.test.js.

2) src/modules/anforderungen/anforderungen.js:59 (team_anforderungen_lesen, 5 000 : 800 ms) → team_anforderungen_lesen_seite(p_mit_zurueckgezogenen, p_nach, p_nach_id, p_anzahl). Ordre (frist, id) ; page suivante avec p_nach = seite.nach_frist, p_nach_id = seite.nach_id.

3) S-KOMM-33 : dispo_gruppe_reagieren(p_id, p_emoji) bascule ; un rejeu (double clic, file hors ligne) RETIRE la réaction. Nouvelle surcharge idempotente dispo_gruppe_reagieren(p_id, p_emoji, p_an boolean) (migration 20261111423420) : envoyer l'état voulu. Banc : src/__tests__/m2-s-chantier/dispo-senden-reagieren-pglite.test.js.

