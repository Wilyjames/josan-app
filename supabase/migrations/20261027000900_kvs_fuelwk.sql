-- =============================================================================
-- PLAN KV, STUFE C — state:fuelwk → kraftstoff_wochen + kraftstoff_tageskosten
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:fuelwk v3, 0,4 Ko,
-- une semaine ; champs km, l, eur, n, fails, undatiert, proTagVollstaendig,
-- ts, proTag { AAAA-MM-JJ : {km, l, eur, n} } (7 jours). Les deux tables :
-- 0 ligne, classe `betrieb` (la sortie d'usine vide state:fuelwk : elles
-- suivent), déclencheur trg_90_updated_at sur la semaine seulement.
--
-- LA CORRESPONDANCE (le dessin de la table, 20260912180000) : km → km,
-- l → liter, eur → eur, n → anzahl, fails → ohne_route, undatiert,
-- proTagVollstaendig → pro_tag_vollstaendig, ts → berechnet_am ; chaque jour
-- de proTag → une ligne de kraftstoff_tageskosten. Une semaine changée est
-- réécrite EN ENTIER (ses jours absents partent) ; une semaine retirée part
-- avec ses jours (on delete cascade). Un nombre qui n'en est pas un → 0,
-- comme le défaut de la table.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'fuelwk';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_fuelwk_paritaet();
--   drop function if exists public.kvs_fuelwk(text, text, bigint, text);
--   drop function if exists public.kvs_zahl(jsonb);
--   alter table public.kraftstoff_wochen drop column if exists kv_version;
-- =============================================================================

alter table public.kraftstoff_wochen add column if not exists kv_version bigint;

create or replace function public.kvs_zahl(p jsonb)
returns numeric
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(p) = 'number' then (p #>> '{}')::numeric else 0 end
$$;
revoke all on function public.kvs_zahl(jsonb) from public, anon, authenticated;

create or replace function public.kvs_fuelwk(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt    text := case when p_alt is not null and public.kv_lesbar(p_alt, 'objekt') then p_alt end;
  r        record;
  v_schr   int := 0;
  v_weg    int := 0;
  v_fehler int := 0;
begin
  if p_neu is not null and not public.kv_lesbar(p_neu, 'objekt') then
    raise exception 'kvs_fuelwk : objet attendu' using errcode = '22023';
  end if;
  for r in select * from public.kv_aenderungen(v_alt, p_neu, 'objekt') loop
    if r.weg or jsonb_typeof(r.daten) <> 'object' then
      delete from public.kraftstoff_wochen where woche_tag = r.eintrag_id and coalesce(kv_version, 0) <= coalesce(p_version, 0);
      v_weg := v_weg + 1;
      continue;
    end if;
    begin
      insert into public.kraftstoff_wochen as w
        (woche_tag, km, liter, eur, anzahl, ohne_route, undatiert, pro_tag_vollstaendig, berechnet_am, kv_version)
      values (r.eintrag_id, public.kvs_zahl(r.daten -> 'km'), public.kvs_zahl(r.daten -> 'l'),
              public.kvs_zahl(r.daten -> 'eur'), public.kvs_zahl(r.daten -> 'n')::int,
              public.kvs_zahl(r.daten -> 'fails')::int, public.kvs_zahl(r.daten -> 'undatiert')::int,
              coalesce(jsonb_typeof(r.daten -> 'proTagVollstaendig') <> 'boolean' or (r.daten ->> 'proTagVollstaendig')::boolean, true),
              coalesce(nullif(r.daten ->> 'ts', '')::timestamptz, now()), p_version)
      on conflict (woche_tag) do update set
        km = excluded.km, liter = excluded.liter, eur = excluded.eur, anzahl = excluded.anzahl,
        ohne_route = excluded.ohne_route, undatiert = excluded.undatiert,
        pro_tag_vollstaendig = excluded.pro_tag_vollstaendig, berechnet_am = excluded.berechnet_am,
        kv_version = excluded.kv_version
      where coalesce(w.kv_version, 0) <= coalesce(excluded.kv_version, 0);
      delete from public.kraftstoff_tageskosten t
       where t.woche_tag = r.eintrag_id
         and not (coalesce(jsonb_typeof(r.daten -> 'proTag'), '') = 'object' and (r.daten -> 'proTag') ? to_char(t.tag, 'YYYY-MM-DD'));
      insert into public.kraftstoff_tageskosten as t (woche_tag, tag, km, liter, eur, anzahl)
      select r.eintrag_id, d.key::date, public.kvs_zahl(d.value -> 'km'), public.kvs_zahl(d.value -> 'l'),
             public.kvs_zahl(d.value -> 'eur'), public.kvs_zahl(d.value -> 'n')::int
        from jsonb_each(case when jsonb_typeof(r.daten -> 'proTag') = 'object' then r.daten -> 'proTag' else '{}' end) d
       where d.key ~ '^\d{4}-\d{2}-\d{2}$'
      on conflict (woche_tag, tag) do update set
        km = excluded.km, liter = excluded.liter, eur = excluded.eur, anzahl = excluded.anzahl
      where (t.km, t.liter, t.eur, t.anzahl) is distinct from (excluded.km, excluded.liter, excluded.eur, excluded.anzahl);
      v_schr := v_schr + 1;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('fuelwk', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate, left(sqlerrm, 500));
    end;
  end loop;
  if v_alt is null and p_neu is not null then
    delete from public.kraftstoff_wochen t
     where coalesce(t.kv_version, 0) <= coalesce(p_version, 0)
       and not exists (select 1 from public.kv_eintraege(p_neu, 'objekt') n where n.eintrag_id = t.woche_tag);
    get diagnostics v_weg = row_count;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_fuelwk(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_fuelwk_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with kv as (
    select e.eintrag_id, e.daten
      from public.app_state a, public.kv_eintraege(a.value, 'objekt') e
     where a.key = 'state:fuelwk' and public.kv_lesbar(a.value, 'objekt') and jsonb_typeof(e.daten) = 'object'
  ), kt as (
    select kv.eintrag_id woche, d.key::date tag, d.value
      from kv, jsonb_each(case when jsonb_typeof(kv.daten -> 'proTag') = 'object' then kv.daten -> 'proTag' else '{}' end) d
     where d.key ~ '^\d{4}-\d{2}-\d{2}$'
  )
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:fuelwk' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from public.kraftstoff_wochen),
    'fehlt', (select count(*) from kv where not exists (select 1 from public.kraftstoff_wochen w where w.woche_tag = kv.eintrag_id)),
    'ueberzaehlig', (select count(*) from public.kraftstoff_wochen w where not exists (select 1 from kv where kv.eintrag_id = w.woche_tag)),
    'abweichend', (select count(*) from kv join public.kraftstoff_wochen w on w.woche_tag = kv.eintrag_id
                    where (w.km, w.liter, w.eur, w.anzahl) is distinct from
                          (public.kvs_zahl(kv.daten -> 'km'), public.kvs_zahl(kv.daten -> 'l'),
                           public.kvs_zahl(kv.daten -> 'eur')::numeric(12,2), public.kvs_zahl(kv.daten -> 'n')::int))
                + (select count(*) from kt where not exists (
                    select 1 from public.kraftstoff_tageskosten t where t.woche_tag = kt.woche and t.tag = kt.tag
                       and (t.km, t.liter, t.eur, t.anzahl) = (public.kvs_zahl(kt.value -> 'km'), public.kvs_zahl(kt.value -> 'l'),
                                                               public.kvs_zahl(kt.value -> 'eur')::numeric(12,2), public.kvs_zahl(kt.value -> 'n')::int)))
                + (select count(*) from public.kraftstoff_tageskosten t
                    where not exists (select 1 from kt where kt.woche = t.woche_tag and kt.tag = t.tag)),
    'tage_kv', (select count(*) from kt),
    'tage_tabelle', (select count(*) from public.kraftstoff_tageskosten),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'fuelwk' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_fuelwk_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('fuelwk', 'state:fuelwk', false, 'kvs_fuelwk', 'kvs_fuelwk_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

select public.kv_spiegel_ausloeser_bauen();
