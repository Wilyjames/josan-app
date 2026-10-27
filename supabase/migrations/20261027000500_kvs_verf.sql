-- =============================================================================
-- PLAN KV, STUFE C — state:verf → ma_verfuegbarkeit (une ligne par homme × jour)
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : state:verf v94, 0,8 Ko,
-- 11 hommes (tous résolus par ma_von_source), 4 avec des jours, 28 jours ;
-- jours au format AAAA-MM-JJ ; valeurs « plus » et « nein » seulement.
-- ma_verfuegbarkeit : 0 ligne, classe `betrieb` (state:verf est vidé par la
-- sortie d'usine : la table suit), déclencheur trg_99_audit.
--
-- LA CORRESPONDANCE : « nein » → nein ; « plus » (« möchte arbeiten »,
-- planungsErklaerung.js) → ja — l'enum n'a que ja/nein, et « plus » est la
-- SEULE valeur positive que le client écrit : un à un, rien ne se perd. Une
-- case vide n'a pas de ligne. Un homme dont le jour change est réécrit EN
-- ENTIER (ses jours absents quittent la table) ; un homme sans fiche est
-- compté (ohne_mitarbeiter), jamais inventé. Une valeur inconnue → journal.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'verf';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_verf_paritaet();
--   drop function if exists public.kvs_verf(text, text, bigint, text);
--   drop function if exists public.kvs_verf_wert(jsonb);
-- =============================================================================

create or replace function public.kvs_verf_wert(p jsonb)
returns public.verfuegbarkeit_wert
language sql
immutable
set search_path = public, pg_temp
as $$
  select case p #>> '{}' when 'plus' then 'ja'::public.verfuegbarkeit_wert
                         when 'nein' then 'nein'::public.verfuegbarkeit_wert end
$$;
revoke all on function public.kvs_verf_wert(jsonb) from public, anon, authenticated;

create or replace function public.kvs_verf(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt    text := case when p_alt is not null and public.kv_lesbar(p_alt, 'objekt') then p_alt end;
  r        record;
  v_ma     uuid;
  v_schr   int := 0;
  v_weg    int := 0;
  v_ohne   int := 0;
  v_fehler int := 0;
  v_n      int;
begin
  if p_neu is not null and not public.kv_lesbar(p_neu, 'objekt') then
    raise exception 'kvs_verf : objet attendu' using errcode = '22023';
  end if;
  for r in select * from public.kv_aenderungen(v_alt, p_neu, 'objekt') loop
    v_ma := public.ma_von_source(r.eintrag_id);
    if v_ma is null then v_ohne := v_ohne + 1; continue; end if;
    begin
      -- les jours que l'homme ne porte plus (ou l'homme retiré) quittent la table
      delete from public.ma_verfuegbarkeit t
       where t.mitarbeiter_id = v_ma
         and (r.weg or jsonb_typeof(r.daten) <> 'object'
              or public.kvs_verf_wert(r.daten -> to_char(t.tag, 'YYYY-MM-DD')) is null);
      get diagnostics v_n = row_count;
      v_weg := v_weg + v_n;
      if r.weg or jsonb_typeof(r.daten) <> 'object' then continue; end if;
      if exists (select 1 from jsonb_each(r.daten) d
                  where d.value #>> '{}' not in ('plus', 'nein', '') or d.key !~ '^\d{4}-\d{2}-\d{2}$') then
        raise exception 'kvs_verf : jour ou valeur inconnus' using errcode = '22023';
      end if;
      insert into public.ma_verfuegbarkeit as t (mitarbeiter_id, tag, wert, gesetzt_am)
      select v_ma, d.key::date, public.kvs_verf_wert(d.value), now()
        from jsonb_each(r.daten) d where public.kvs_verf_wert(d.value) is not null
      on conflict (mitarbeiter_id, tag) do update set wert = excluded.wert, gesetzt_am = now()
      where t.wert is distinct from excluded.wert;
      get diagnostics v_n = row_count;
      v_schr := v_schr + v_n;
    exception when others then
      v_fehler := v_fehler + 1;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, eintrag, sqlstate, meldung)
      values ('verf', p_key, p_version, left(md5(r.eintrag_id), 12), sqlstate,
              'disponibilité refusée (message non gardé : donnée personnelle)');
    end;
  end loop;
  if v_alt is null and p_neu is not null then
    delete from public.ma_verfuegbarkeit t
     where not exists (select 1 from public.kv_eintraege(p_neu, 'objekt') n
                        where public.ma_von_source(n.eintrag_id) = t.mitarbeiter_id);
    get diagnostics v_n = row_count;
    v_weg := v_weg + v_n;
  end if;
  return jsonb_build_object('geschrieben', v_schr, 'entfernt', v_weg, 'ohne_mitarbeiter', v_ohne, 'fehler', v_fehler);
end;
$$;
revoke all on function public.kvs_verf(text, text, bigint, text) from public, anon, authenticated;

create or replace function public.kvs_verf_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with m as (
    select e.eintrag_id ref, public.ma_von_source(e.eintrag_id) ma, e.daten
      from public.app_state a, public.kv_eintraege(a.value, 'objekt') e
     where a.key = 'state:verf' and public.kv_lesbar(a.value, 'objekt')
  ), kv as (
    select m.ma, d.key::date tag, public.kvs_verf_wert(d.value) wert
      from m, jsonb_each(case when jsonb_typeof(m.daten) = 'object' then m.daten else '{}' end) d
     where m.ma is not null and d.key ~ '^\d{4}-\d{2}-\d{2}$' and public.kvs_verf_wert(d.value) is not null
  ), t as (select mitarbeiter_id ma, tag, wert from public.ma_verfuegbarkeit)
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:verf' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from kv),
    'tabelle', (select count(*) from t),
    'ohne_mitarbeiter', (select count(*) from m where m.ma is null),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.ma = kv.ma and t.tag = kv.tag)),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.ma = t.ma and kv.tag = t.tag)),
    'abweichend', (select count(*) from kv join t on t.ma = kv.ma and t.tag = kv.tag where t.wert is distinct from kv.wert),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler f
                    where f.domaene = 'verf' and f.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_verf_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('verf', 'state:verf', false, 'kvs_verf', 'kvs_verf_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

select public.kv_spiegel_ausloeser_bauen();
