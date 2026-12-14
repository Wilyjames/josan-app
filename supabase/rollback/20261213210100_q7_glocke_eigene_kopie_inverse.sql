-- INVERSE de 20261213210100_q7_glocke_eigene_kopie (Z1, 13.12.2026) : rend notifications_select telle que
-- 20261103120400_perf_notifications_policy l'a écrite (eigener Empfang ODER eigener Kanal). N'efface rien.
drop policy if exists notifications_select on public.notifications;

create policy notifications_select on public.notifications
  for select to authenticated
  using (
    -- Der eigene Empfang : notifications_empfaenger_*_idx.
    empfaenger_id = (select auth.uid())
    -- Der Kanal : EIN InitPlan (die Kanäle einmal je Abfrage), als Array-
    -- Parameter → notifications_an_idx (partiell, an is not null).
    or (an is not null and an = any ((select public.eigene_meldungs_kanaele())::text[]))
  );

comment on policy notifications_select on public.notifications is
  'PERF 03.11.2026 : dieselbe Reichweite wie 20261021235000 (eigener Empfang ODER eigener Kanal), der Kanal als an = any(InitPlan-Array) statt an in (hashed SubPlan) : BitmapOr ueber notifications_empfaenger_updated_idx und notifications_an_idx statt Seq Scan.';
