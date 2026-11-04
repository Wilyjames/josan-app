-- =============================================================================
-- AUDIT 04.11.2026 · AUD-BACK-G6-001 / 003 — DIE NACHZÜGE, VORBEREITET (NICHT
-- AUSGEFÜHRT).
-- =============================================================================
-- BEFUND :
--  · G6-001 : der backfill (Staging 29.10 22:00:26–23:15:31) schrieb 544
--    mitarbeiter-Zeilen ohne Akteur ; 117 davon tragen seither funktionen = {}
--    statt der Funktionen der Fiche. Die Spur hält das Vorher : event_log typ
--    'mitarbeiter.update', akteur NULL, payload.alt.funktionen ≠ [],
--    payload.neu.funktionen = [].
--  · G6-003 : schicht_zeilen zeigen auf die ausgetretene Namensgleiche (20 + 20)
--    oder tragen trotz kv_id keine uuid (38).
--
-- WAS (zwei Funktionen ; diese Migration RUFT SIE NICHT) :
--  ① public.audit_g6_funktionen_aus_spur(p_trocken, p_von, p_bis) : je Fiche
--     die JÜNGSTE Leerung im Fenster ; zurückgeschrieben wird nur, wenn die
--     Fiche HEUTE noch funktionen = {} trägt (niemand hat sie seither gepflegt)
--     und die Leerung ihre letzte Änderung der Funktionen war. Rückgabe :
--     {kandidaten, zurueck, uebersprungen_seither_geaendert, trocken}.
--     Rejouierbar : ein zweiter Lauf findet nichts mehr.
--  ② public.audit_g6_planzeilen_ma_nachziehen(p_trocken, p_ab) : setzt
--     gemeldet_/abgerechnet_mitarbeiter_id auf plan_zeile_ma_aufloesen(kv_id,
--     name) (20261104030100), NUR wo diese eine Fiche findet und sie von der
--     heutigen abweicht ; p_ab = erster Tag (schichten.datum), Standard : alle.
--     Rückgabe : {gemeldet, abgerechnet, trocken}. Rejouierbar.
--  Beide : SECURITY DEFINER, nur service_role / Eigentümer ; Standard TROCKEN.
--
-- DURCHFÜHRUNG (Koordination, nach Sicherung, erst Staging) :
--   select public.audit_g6_funktionen_aus_spur(true);          -- zählen
--   select public.audit_g6_funktionen_aus_spur(false);         -- schreiben
--   select public.kvs_stammdaten_paritaet();                   -- abweichend ↓
--   select public.audit_g6_planzeilen_ma_nachziehen(true);     -- zählen
--   select public.audit_g6_planzeilen_ma_nachziehen(false, date '2026-10-26');
--  Lohn : G6-003 ändert, WEM Stunden zugeordnet sind. Für einen schon
--  abgeschlossenen Monat (monatsabschluesse) p_ab hinter dessen Ende legen und
--  den Fall dem Lohn vorlegen.
--
-- NICHT GEÄNDERT : keine Zeile beim Einspielen ; keine Policy, kein Recht.
--
-- ROLLBACK : drop function if exists public.audit_g6_funktionen_aus_spur(boolean, timestamptz, timestamptz);
--   drop function if exists public.audit_g6_planzeilen_ma_nachziehen(boolean, date);
--   (ein ausgeführter Nachzug schreibt seine Spur : event_log mitarbeiter.update /
--   schicht_zeilen.update mit payload.alt — daraus zurückzuschreiben.)
-- Bank : src/__tests__/audit-g6/g6-planzeile-kv-id-pglite.test.js
-- =============================================================================

create or replace function public.audit_g6_funktionen_aus_spur(
  p_trocken boolean default true,
  p_von timestamptz default timestamptz '2026-10-29 00:00:00+01',
  p_bis timestamptz default timestamptz '2026-10-31 00:00:00+01')
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_kand int := 0;
  v_zurueck int := 0;
  v_seither int := 0;
  r record;
begin
  for r in
    with leerung as (
      select distinct on (e.ref_id) e.ref_id, e.id, e.am, e.payload -> 'alt' -> 'funktionen' alt_fn
        from public.event_log e
       where e.typ = 'mitarbeiter.update' and e.akteur is null
         and e.am >= p_von and e.am < p_bis
         and jsonb_typeof(e.payload -> 'alt' -> 'funktionen') = 'array'
         and jsonb_array_length(e.payload -> 'alt' -> 'funktionen') > 0
         and e.payload -> 'neu' -> 'funktionen' = '[]'::jsonb
       order by e.ref_id, e.am desc, e.id desc)
    select l.*, m.funktionen heute,
           exists (select 1 from public.event_log s
                    where s.typ = 'mitarbeiter.update' and s.ref_id = l.ref_id and s.id > l.id
                      and s.payload -> 'alt' -> 'funktionen' is distinct from s.payload -> 'neu' -> 'funktionen') spaeter
      from leerung l join public.mitarbeiter m on m.id = l.ref_id
  loop
    v_kand := v_kand + 1;
    if coalesce(cardinality(r.heute), 0) <> 0 or r.spaeter then
      v_seither := v_seither + 1;
      continue;
    end if;
    v_zurueck := v_zurueck + 1;
    if not p_trocken then
      perform set_config('josan.intern', 'on', true);
      update public.mitarbeiter
         set funktionen = array(select jsonb_array_elements_text(r.alt_fn))
       where id = r.ref_id and coalesce(cardinality(funktionen), 0) = 0;
      perform set_config('josan.intern', '', true);
    end if;
  end loop;
  return jsonb_build_object('kandidaten', v_kand, 'zurueck', v_zurueck,
    'uebersprungen_seither_geaendert', v_seither, 'trocken', p_trocken);
end $$;
revoke all on function public.audit_g6_funktionen_aus_spur(boolean, timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.audit_g6_funktionen_aus_spur(boolean, timestamptz, timestamptz) to service_role;

create or replace function public.audit_g6_planzeilen_ma_nachziehen(p_trocken boolean default true, p_ab date default null)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_g int;
  v_a int;
begin
  create temp table if not exists audit_g6_nz (id uuid primary key, g uuid, a uuid, g_neu boolean, a_neu boolean) on commit drop;
  truncate audit_g6_nz;
  insert into audit_g6_nz
  select z.id, x.g, x.a,
         x.g is not null and x.g is distinct from z.gemeldet_mitarbeiter_id,
         x.a is not null and x.a is distinct from z.abgerechnet_mitarbeiter_id
    from public.schicht_zeilen z
    join public.schichten s on s.id = z.schicht_id
    cross join lateral (select public.plan_zeile_ma_aufloesen(z.gemeldet_kv_id, z.gemeldet_name) g,
                               public.plan_zeile_ma_aufloesen(z.abgerechnet_kv_id, z.abgerechnet_name) a) x
   where (p_ab is null or s.datum >= p_ab)
     and ((x.g is not null and x.g is distinct from z.gemeldet_mitarbeiter_id)
       or (x.a is not null and x.a is distinct from z.abgerechnet_mitarbeiter_id));
  select count(*) filter (where g_neu), count(*) filter (where a_neu) into v_g, v_a from audit_g6_nz;
  if not p_trocken then
    perform set_config('josan.intern', 'on', true);
    update public.schicht_zeilen z
       set gemeldet_mitarbeiter_id = case when n.g_neu then n.g else z.gemeldet_mitarbeiter_id end,
           abgerechnet_mitarbeiter_id = case when n.a_neu then n.a else z.abgerechnet_mitarbeiter_id end
      from audit_g6_nz n where n.id = z.id;
    perform set_config('josan.intern', '', true);
  end if;
  return jsonb_build_object('gemeldet', v_g, 'abgerechnet', v_a, 'trocken', p_trocken);
end $$;
revoke all on function public.audit_g6_planzeilen_ma_nachziehen(boolean, date) from public, anon, authenticated;
grant execute on function public.audit_g6_planzeilen_ma_nachziehen(boolean, date) to service_role;
