-- =============================================================================
-- 20261224006300 · EINE GEREGELTE SACHE KLINGELT NICHT WEITER, « Dokument läuft ab » (Z4, 24.12.2026, Auftrag des Chefs : « Korrigiere alle Fehler »).
-- NUR GESCHRIEBEN : COORD setzt sie. Vorher prets/Z4-CLOCHES-REGLEES-lecture.sql spielen (nur Zahlen).
--
-- LAGE (Produktion, 24.12.) : 1 925 offene Glocken « dokument_ablauf », aber nur 77 Dokumente enden in 30 Tagen. Niemand zog zurück : die Stufe davor (30 Tage, wenn 7 Tage
-- geklingelt hat), das erneuerte Dokument (ein neues, geprüftes derselben Art), die ausgetretene Person.
-- HIER : dok_glocken_geregelt_1224(Person oder null) setzt zurueckgezogen_am. Kein Ton, keine neue Meldung, kein DELETE, kein Text geändert (daten bleibt gleich : sonst käme die
-- Glocke wegen « anderer Inhalt » wieder).
--   Zurück, wenn : ① das Dokument gelöscht ist ; ② sein Datum ein anderes ist ; ③ die Person ausgetreten ist ; ④ ein neueres, geprüftes Dokument derselben Art länger gilt ;
--                  ⑤ dieselbe Person im Büro oder draußen schon die nächste Stufe hat ; ⑥ « läuft in N Tagen ab » steht, aber der Tag vorbei ist (der Satz stimmt nicht mehr).
--                  ⑦ eine namenlose Kopie (« …:sv2:verwaltung », « Ein Nachweis läuft in N Tagen ab. ») : dieselbe Person hat dieselbe Sache mit dem Namen des Dokuments
--                     (Produktion : 681 Kopien, ohne Dokument und ohne ref) ; oder der Tag, den sie meint, ist vorbei.
--   Bleibt : die letzte Stufe eines Dokuments, das wirklich endet oder abgelaufen ist, und alles, was sich nicht sicher zuordnen lässt.
-- SOFORT : beim Schreiben eines Dokuments (ma_dokumente) und einer neuen Glocke dieser Art ; dazu einmal am Tag für das, was nur mit der Zeit kommt.
-- Inverse : supabase/rollback/20261224006300_glocken_geregelt_1224_inverse.sql · Bank : node scripts/alarm-wahr-1224/glocken.pglite.mjs (erfundene Daten)
-- =============================================================================

-- Lesen, ohne zu schreiben : welche Glocke, warum. COORD kann sie vorher zählen : select grund, count(*) from public.dok_glocken_urteil_1224(null) group by 1;
create or replace function public.dok_glocken_urteil_1224(p_ma uuid default null, p_heute date default null)
returns table (id uuid, grund text)
language sql stable security definer set search_path = '' as $$
  with t as (select coalesce(p_heute, (now() at time zone 'Europe/Berlin')::date) as heute),
  d as (
    select x.id, x.mitarbeiter_id, x.typ_id, x.ablauf_am, x.deleted_at, coalesce(nullif(x.source_key, ''), x.id::text) as kv
      from public.ma_dokumente x where p_ma is null or x.mitarbeiter_id = p_ma
  ), n as (
    select g.id, g.empfaenger_id, g.typ, g.created_at, g.text, d.id as dok, d.mitarbeiter_id, d.typ_id, d.ablauf_am, d.deleted_at,
           case when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$' then left(split_part(g.quelle_id, ':', 3), 10) end as sagt,
           case when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$' then split_part(g.quelle_id, ':', 1) else 'ohne' end as art,
           case when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:abgelaufen$' then -1
                when g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:\d{1,4}$' then split_part(g.quelle_id, ':', 4)::int
                when g.text ~ 'läuft in \d{1,4} Tagen ab' then substring(g.text from 'läuft in (\d{1,4}) Tagen ab')::int end as stufe
      from public.notifications g
      join d on d.kv = split_part(g.quelle_id, ':', 2) and g.quelle_id ~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$'
     where g.typ = 'dokument_ablauf' and g.zurueckgezogen_am is null
    union all
    select g.id, g.empfaenger_id, g.typ, g.created_at, g.text, d.id, d.mitarbeiter_id, d.typ_id, d.ablauf_am, d.deleted_at, null, 'ohne',
           case when g.text ~ 'läuft in \d{1,4} Tagen ab' then substring(g.text from 'läuft in (\d{1,4}) Tagen ab')::int end
      from public.notifications g join d on d.id = g.ref_id and g.ref_tabelle = 'ma_dokumente'
     where g.typ in ('dokument_ablauf', 'eskalation_dokument_ablauf') and g.zurueckgezogen_am is null and coalesce(g.quelle_id, '') !~ '^dok-ablauf(-ma)?:[^:]+:[^:]*:[^:]+$'
  ), u as (
    select n.id, case
        when n.deleted_at is not null then 'Dokument gelöscht'
        when n.sagt is not null and n.sagt is distinct from coalesce(n.ablauf_am::text, '') then 'anderes Datum'
        when exists (select 1 from public.mitarbeiter m, t where m.id = n.mitarbeiter_id and (m.deleted_at is not null or not m.aktiv or m.austritt < t.heute)) then 'Person ausgetreten'
        when exists (select 1 from public.ma_dokumente y, t where y.mitarbeiter_id = n.mitarbeiter_id and y.typ_id = n.typ_id and y.id <> n.dok and y.deleted_at is null
                        and (y.ablauf_am is null or (y.ablauf_am > n.ablauf_am and y.ablauf_am >= t.heute))
                        and coalesce(y.daten -> 'pruefung' ->> 'status', case when y.created_at < '2026-08-04' then 'geprueft' end) = 'geprueft') then 'Dokument erneuert'
        when exists (select 1 from n z where z.dok = n.dok and z.empfaenger_id = n.empfaenger_id and z.typ = n.typ and z.art = n.art and z.id <> n.id and z.stufe < n.stufe) then 'nächste Stufe hat geklingelt'
        when n.stufe >= 0 and n.text ~ 'läuft in \d{1,4} Tagen ab' and n.ablauf_am < (select t.heute from t) then 'der Tag ist vorbei' end as grund
      from n
  ), k as (   -- die Kopien nennen kein Dokument : ihr Tag ist der Tag, an dem sie kamen, plus N ; die Glocke mit Namen trägt genau diesen Tag und diese Stufe
    select g.id, g.empfaenger_id, s.n, (g.created_at at time zone 'Europe/Berlin')::date + s.n::int as ende
      from public.notifications g, lateral (select substring(g.text from 'läuft in (\d{1,4}) Tagen ab') as n) s
     where (p_ma is null or p_ma = '00000000-0000-0000-0000-000000000000') and g.typ in ('dokument_ablauf', 'eskalation_dokument_ablauf') and g.zurueckgezogen_am is null
       and g.ref_id is null and g.quelle_id ~ '^[0-9a-f]{8}-[0-9a-f-]{27}:sv2:' and s.n is not null
  )
  select u.id, u.grund from u where u.grund is not null
  union all
  select k.id, case when z.da then 'steht schon mit Namen da' else 'der Tag ist vorbei' end
    from k, lateral (select exists (select 1 from public.notifications y where y.empfaenger_id = k.empfaenger_id and y.typ = 'dokument_ablauf' and y.quelle_id like 'dok-ablauf:%'
                                       and left(split_part(y.quelle_id, ':', 3), 10) = k.ende::text and split_part(y.quelle_id, ':', 4) = k.n) as da) z
   where z.da or k.ende < (select t.heute from t)
$$;
revoke all on function public.dok_glocken_urteil_1224(uuid, date) from public, anon, authenticated;
grant execute on function public.dok_glocken_urteil_1224(uuid, date) to service_role;

create or replace function public.dok_glocken_geregelt_1224(p_ma uuid default null, p_jetzt timestamptz default now())
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  v_intern text := coalesce(pg_catalog.current_setting('josan.intern', true), '');
  n int;
begin
  perform pg_catalog.set_config('josan.intern', 'on', true);
  update public.notifications x set zurueckgezogen_am = p_jetzt
    from (select distinct z.id from public.dok_glocken_urteil_1224(p_ma, (p_jetzt at time zone 'Europe/Berlin')::date) z) z where x.id = z.id and x.zurueckgezogen_am is null;
  get diagnostics n = row_count;
  perform pg_catalog.set_config('josan.intern', v_intern, true);
  return n;
end;
$$;
revoke all on function public.dok_glocken_geregelt_1224(uuid, timestamptz) from public, anon, authenticated;
grant execute on function public.dok_glocken_geregelt_1224(uuid, timestamptz) to service_role;

-- Sofort : was auch immer hier schiefgeht, das Dokument und die Glocke werden trotzdem geschrieben.
create or replace function public.dok_glocken_nach_dokument_1224()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.notifications g where g.typ in ('dokument_ablauf', 'eskalation_dokument_ablauf') and g.zurueckgezogen_am is null) then
    perform public.dok_glocken_geregelt_1224(new.mitarbeiter_id);
  end if;
  return null;
exception when others then return null;
end;
$$;
create or replace function public.dok_glocken_nach_glocke_1224()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_ma uuid;
begin
  select d.mitarbeiter_id into v_ma from public.ma_dokumente d
   where (new.ref_tabelle = 'ma_dokumente' and d.id = new.ref_id) or coalesce(nullif(d.source_key, ''), d.id::text) = split_part(new.quelle_id, ':', 2) limit 1;
  -- ohne Dokument : nur die Kopien ansehen (die Null-Person hat keine Dokumente)
  if v_ma is not null or new.quelle_id like '%:sv2:%' then perform public.dok_glocken_geregelt_1224(coalesce(v_ma, '00000000-0000-0000-0000-000000000000')); end if;
  return null;
exception when others then return null;
end;
$$;
revoke all on function public.dok_glocken_nach_dokument_1224() from public, anon, authenticated;
revoke all on function public.dok_glocken_nach_glocke_1224() from public, anon, authenticated;
drop trigger if exists trg_70_glocken_geregelt_neu on public.ma_dokumente;
create trigger trg_70_glocken_geregelt_neu after insert on public.ma_dokumente for each row execute function public.dok_glocken_nach_dokument_1224();
drop trigger if exists trg_70_glocken_geregelt on public.ma_dokumente;
create trigger trg_70_glocken_geregelt after update on public.ma_dokumente for each row
  when (old.ablauf_am is distinct from new.ablauf_am or old.deleted_at is distinct from new.deleted_at or old.typ_id is distinct from new.typ_id or old.daten -> 'pruefung' is distinct from new.daten -> 'pruefung')
  execute function public.dok_glocken_nach_dokument_1224();
drop trigger if exists trg_70_dok_glocke_stufe on public.notifications;
create trigger trg_70_dok_glocke_stufe after insert on public.notifications for each row when (new.typ in ('dokument_ablauf', 'eskalation_dokument_ablauf')) execute function public.dok_glocken_nach_glocke_1224();

do $job$
begin
  if to_regprocedure('cron.schedule(text,text,text)') is not null then
    perform cron.schedule('dok-glocken-geregelt', '19 2 * * *', $c$ select public.dok_glocken_geregelt_1224(null, now()) $c$);
  else
    raise notice 'pg_cron fehlt : « dok-glocken-geregelt » ist noch einzuplanen.';
  end if;
end
$job$;
