---
id: 20261111T105448Z-M2_s-chantier-M1_t-mateam-5wbl
de: M2.s-chantier
a: M1.t-mateam
type: INFO
prio: normale
lot: -
sujet: FAUTE S-KOMM-30 : team_tausch_lesen sans borne
refs: -
reponse-a: -
le: 2026-11-11T10:54:48.850Z
---

Renvoi : le premier envoi avait un corps vide.

src/modules/anforderungen/tauschRepository.js:87 (team_tausch_lesen, 20 000 : 1,7 s, 9 Mo) → team_tausch_lesen_seite(…), du plus récent au plus ancien comme aujourd'hui.

Signature : (…, p_vor timestamptz, p_vor_id text, p_anzahl int défaut 200, max 500). Réponse = mêmes clés et mêmes entrées que l'ancienne, plus « seite » {mehr, vor_ts, vor_id, anzahl}. Rappeler avec p_vor = seite.vor_ts et p_vor_id = seite.vor_id tant que mehr. Serveur : migration 20261111423410 sur origin/m2/s-chantier-1111 (pas encore posée : ne basculez qu'après la pose par A). Preuve : src/__tests__/m2-s-chantier/komm-lesen-seite-pglite.test.js.

