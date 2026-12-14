-- =============================================================================
-- 20261213210100 · Q7 — CLOCHE ADRESSÉE À UN RÔLE : CHAQUE DESTINATAIRE NE VOIT QUE SA COPIE (Z1, 13.12.2026).
-- Constat : docs/z1-rapports/n1-reseau-1213.md, point 2 (N1). Banc : src/__tests__/q7-securite-1213/q7-glocke-eigene-kopie-pglite.test.js.
-- Inverse : supabase/rollback/20261213210100_q7_glocke_eigene_kopie_inverse.sql (rend la policy de 20261103120400 mot pour mot).
--
-- POURQUOI. glocke_senden écrit UNE COPIE par destinataire (empfaenger_id = son compte), toutes avec la même adresse
-- `an` (ex. 'dispo:qm' : le compte QM ET l'Administrator). La policy notifications_select laissait lire une ligne
-- « à moi » OU « à un de mes canaux » : le compte QM lisait donc aussi la copie de l'Administrator (son état lu, confirmé,
-- refusé). Mesuré sur PGlite : QM voit 2 lignes pour une cloche à dispo:qm, l'Administrator 1.
--
-- QUOI. Le second cas (le canal) ne vaut plus que pour une ligne SANS destinataire (empfaenger_id is null) : une ligne
-- adressée à un compte n'est lue que par ce compte. Le client lit déjà par empfaenger_id = son compte
-- (notifications/repository.js _zeilenLesen, glockeZeilen.js zeilenSeit) : rien ne change à l'écran.
-- notifications_update, eigene_meldungs_kanaele(), les index : inchangés. Le canal reste un InitPlan (aucune
-- évaluation par ligne). Aucune clé, aucune donnée touchée. REJOUABLE : drop policy if exists + create policy.
-- =============================================================================

drop policy if exists notifications_select on public.notifications;

create policy notifications_select on public.notifications
  for select to authenticated
  using (
    -- Der eigene Empfang : notifications_empfaenger_*_idx.
    empfaenger_id = (select auth.uid())
    -- Der Kanal : nur eine Zeile OHNE Empfänger ; eine Kopie für ein anderes Konto bleibt dessen Kopie.
    or (empfaenger_id is null and an is not null and an = any ((select public.eigene_meldungs_kanaele())::text[]))
  );

comment on policy notifications_select on public.notifications is
  'Q7 13.12.2026 (20261213210100) : eigener Empfang ODER (Zeile ohne Empfaenger UND eigener Kanal). Eine Kopie fuer ein anderes Konto (Glocke an eine Rolle) liest nur dieses Konto. Vorher (20261103120400) : eigener Empfang ODER eigener Kanal.';
