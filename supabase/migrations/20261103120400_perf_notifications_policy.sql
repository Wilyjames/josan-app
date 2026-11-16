-- =============================================================================
-- PERF 03.11.2026 (audit Prod, pg_stat_statements) — DIE SELECT-POLICY VON
-- notifications LIEST ÜBER IHRE INDIZES.
-- =============================================================================
-- BEFUND (Prod uvtruhrykxkvjutbzkup, 03.11., lesend) :
--  · notifications : 11 160 Seq Scans, 24,3 M gelesene Tupel (2 897 Zeilen).
--    Policy notifications_select (20261021235000) :
--      empfaenger_id = (select auth.uid())
--      or (an is not null and an in (select unnest(eigene_meldungs_kanaele())))
--    « an IN (hashed SubPlan) » ist kein Index-Ausdruck : im OR zwingt er den
--    Planer zum Seq Scan über die ganze Tabelle, bei JEDER Lesung jedes Kontos.
--    EXPLAIN ANALYZE (MA- und Master-Konto) : Seq Scan, Filter « hashed SubPlan ».
--  · Mit « an = any ((select eigene_meldungs_kanaele())::text[]) » (EIN InitPlan,
--    ein Array-Parameter) : BitmapOr aus notifications_empfaenger_updated_idx
--    und notifications_an_idx (partiell, an is not null) — kein Seq Scan mehr.
--    Gleiche Zeilen, nachgemessen (md5 der ids) : MA 5 = 5, Master 226 = 226.
--    Die Laufzeit hängt heute an eigene_meldungs_kanaele() selbst (≈ 4 ms,
--    einmal je Abfrage), nicht mehr an der Tabellengröße.
--  · schicht_bestaetigungen (26 616 Updates / 466 Zeilen, 36 % HOT) :
--    schicht_bestaetigungen_status_idx hat idx_scan = 7 (zuletzt 30.10. 08:04)
--    — er WIRD benutzt, also bleibt er (Auftrag : nur ein unbenutzter Index
--    geht). Unbenutzt ist dort schicht_bestaetigungen_zuweisung_id_d01_idx
--    (idx_scan 0) — partiell, er hindert HOT nur, wenn zuweisung_id sich
--    ändert ; nicht Teil dieses Auftrags, nur notiert.
--
-- WAS : notifications_select neu, gleiche Rolle (authenticated), gleiche zwei
--  Fälle. Gleichwertigkeit : « x IN (select unnest(a)) » und « x = any(a) »
--  sind für jedes a (auch mit NULL-Elementen) beide wahr genau dann, wenn x
--  einem Element gleicht ; sonst falsch/NULL — die Policy lässt beides nicht
--  durch. eigene_meldungs_kanaele() rendet nie NULL (coalesce '{}').
--  notifications_update, eigene_meldungs_kanaele(), die Indizes : unberührt.
--  Bank : src/__tests__/perf-0311/perf-notifications-policy-pglite.test.js
--  (gleiche Sichtbarkeit je Rolle, alte gegen neue Policy, und der Plan).
-- REJOUABLE : drop policy if exists + create policy, in EINER Migration.
-- ROLLBACK :
--   drop policy if exists notifications_select on public.notifications;
--   create policy notifications_select on public.notifications for select to authenticated
--     using (empfaenger_id = (select auth.uid())
--            or (an is not null and an in (select unnest(public.eigene_meldungs_kanaele()))));
-- =============================================================================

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

-- Die Wache von 20261021235000, nachgezogen : EINE SELECT-Policy, die Kanäle
-- eingehüllt (nie nackt je Zeile).
do $$
declare n int; q text;
begin
  select count(*) into n from pg_policy
   where polrelid = 'public.notifications'::regclass and polcmd = 'r';
  if n <> 1 then
    raise exception 'notifications porte % policies SELECT, une seule est attendue', n;
  end if;
  select pg_get_expr(polqual, polrelid) into q from pg_policy
   where polrelid = 'public.notifications'::regclass and polcmd = 'r';
  if q !~* 'ANY \(\(\s*SELECT\s+(public\.)?eigene_meldungs_kanaele\(\)' then
    raise exception 'la policy SELECT de notifications n''enveloppe pas eigene_meldungs_kanaele() : %', q;
  end if;
end;
$$;
