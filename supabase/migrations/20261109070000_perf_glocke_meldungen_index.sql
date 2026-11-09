-- =============================================================================
-- AUDIT-SERVEUR 09.11.2026 (LAUF 4) · VITESSE — LA LECTURE DE LA CLOCHE SANS TRI.
-- =============================================================================
-- ÉTAT : écrite, NON posée. A la pose : staging d'abord, prod sur la phrase de
-- Wilfrid. Tant qu'elle n'est pas en prod : supabase/baseline/
-- manifest-abweichungen.json > ausstehend porte sa ligne (index neuf).
--
-- QUOI : `glocke_meldungen(p_typen)` (la cloche du Melder, appelée à chaque
--  ouverture et à chaque relecture de la cloche — src/modules/notifications/
--  repository.js meldungenLotLesen, LESE_RPCS) lit
--     select distinct on (n.quelle_id) …
--       from public.notifications n
--      where n.quelle_id is not null and n.zurueckgezogen_am is null
--        and n.typ <> 'push_probe' …
--      order by n.quelle_id, n.created_at desc, n.id;
--  Le seul index utilisable était `notifications_quelle_idx (quelle_id)` :
--  Postgres parcourt l'index puis TRIE chaque groupe (Incremental Sort sur
--  quelle_id, created_at desc, id) avant le Unique.
--
-- L'INDEX : exactement la clé du DISTINCT ON / ORDER BY, partiel sur le même
--  prédicat que la fonction (quelle_id non nul, avis non retiré). Le plan
--  devient Index Scan → Unique, sans nœud de tri.
--  Banc : src/__tests__/audit-serveur-0911/glocke-meldungen-index-pglite.test.js
--  (forme du plan avant/après, rejouabilité, garde sur le corps de la fonction).
--  Mesure PGlite (indicative, PAS un temps de prod ; « Execution Time ») :
--  200 000 avis de largeur réaliste → 535 ms (Incremental Sort) → 300 ms, le
--  planificateur choisissant l'index de lui-même ; lignes étroites 200 000 →
--  293 → 151 ms. Petite table : le planificateur garde Seq Scan + Sort (sans
--  dommage). Le gain réel se lit au staging (EXPLAIN ANALYZE, requête du
--  rapport) AVANT la prod.
--
-- COÛT : un index de plus à l'INSERT/UPDATE de notifications (partiel : les
--  avis retirés et sans quelle_id n'y entrent pas). Aucune donnée, aucun droit,
--  aucune policy ne change. Rejouable (if not exists).
--
-- NOTE DE POSE : `create index` (non CONCURRENTLY, une migration tourne dans une
--  transaction) prend un verrou SHARE sur notifications le temps de la
--  construction — les écritures de la cloche attendent ce temps-là (A mesure
--  d'abord le volume : requête catalogue du rapport AUDIT-SERVEUR).
-- =============================================================================

create index if not exists notifications_glocke_lesen_idx
  on public.notifications (quelle_id, created_at desc, id)
  where quelle_id is not null and zurueckgezogen_am is null;

comment on index public.notifications_glocke_lesen_idx is
  'AUDIT-SERVEUR 09.11.2026 : clé du DISTINCT ON de glocke_meldungen (quelle_id, created_at desc, id), partiel comme son WHERE — plus de tri par groupe.';
