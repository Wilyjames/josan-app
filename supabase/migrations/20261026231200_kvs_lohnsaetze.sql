-- =============================================================================
-- PLAN KV, ÉTAPE 8b — state:lohnsaetze → lohn_stundensaetze + lohn_funktionszusaetze
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 26.10.2026) : read_from.lohn = tables ;
-- state:lohnsaetze v2 676 depuis le 22.10 ; 1 549 taux au KV, 1 549 lignes,
-- 1 548 égaux, 1 écart (4pu4jhf / eigener_zusatz / 100 — S0x, le KV gagne) ;
-- 0 Funktionszusatz des deux côtés.
--
-- CE QUI EXISTE DÉJÀ ET RESTE : l'écran écrit les taux D'ABORD
-- (lohnsatz_schreiben, sur la valeur lue), puis la copie au KV ; la lecture
-- rapproche (lohnAbgleichen : le KV gagne, un taux absent du KV est retiré).
-- Ce rapprochement reste allumé tant qu'un écrivain du KV existe.
--
-- CE QUE LE MIROIR FAIT : la MÊME règle, au moment où le KV s'écrit, mais
-- seulement sur ce que CETTE écriture change (ancien → nouveau) :
--   · un taux neuf ou changé est posé, SI la ligne dit autre chose (arrondi à
--     4 décimales, la précision de la colonne) — la copie qui suit l'écriture
--     de l'écran ne réécrit donc rien ;
--   · un taux retiré par cette écriture est retiré de la table, comme
--     lohnsatz_schreiben avec `satz` null. GARDE : si une seule écriture en
--     retire plus de 20 (un bloc vidé, une copie appauvrie), RIEN n'est retiré
--     et la garde est notée dans kv_spiegel_fehler (PKV02) — la parité les
--     montre en `ueberzaehlig`, un humain décide ;
--   · sans ancienne valeur (backfill, première écriture) : rien n'est retiré.
--
-- ROLLBACK :
--   delete from public.kv_spiegel_quellen where domaene = 'lohnsaetze';
--   select public.kv_spiegel_ausloeser_bauen();
--   drop function if exists public.kvs_lohnsaetze_paritaet();
--   drop function if exists public.kvs_lohnsaetze(text, text, bigint, text);
-- =============================================================================

create or replace function public.kvs_lohnsaetze(p_alt text, p_neu text, p_version bigint, p_key text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt   jsonb := case when p_alt is null then null else p_alt::jsonb end;
  v_neu   jsonb;
  v_set   int := 0;
  v_zset  int := 0;
  v_weg   text[];
  v_zweg  text[];
  v_n     int := 0;
  v_garde boolean := false;
begin
  if p_neu is null then return jsonb_build_object('geschrieben', 0); end if;
  v_neu := p_neu::jsonb;
  if jsonb_typeof(v_neu) <> 'object' then
    raise exception 'kvs_lohnsaetze : objet attendu, % lu', jsonb_typeof(v_neu) using errcode = '22023';
  end if;
  if v_alt is not null and jsonb_typeof(v_alt) <> 'object' then v_alt := null; end if;

  -- ① Les taux neufs ou changés par cette écriture.
  with n as (select * from public.lohnsaetze_aus_bloc(v_neu)),
       a as (select * from public.lohnsaetze_aus_bloc(coalesce(v_alt, '{}'::jsonb))),
       s as (select n.* from n
              where v_alt is null or not exists (
                select 1 from a where a.ref = n.ref and a.art = n.art
                  and a.funktion is not distinct from n.funktion and a.satz = n.satz)),
       q as (
    insert into public.lohn_stundensaetze as t (mitarbeiter_ref, mitarbeiter_id, art, funktion, satz, gueltig_ab, source_key)
    select s.ref, public.lohn_ma_uuid(s.ref), s.art::public.lohn_satz_art, s.funktion, s.satz, date '1970-01-01',
           public.lohnsatz_quelle(s.ref, s.art, s.funktion)
      from s
    on conflict (source_key) do update set
      satz = excluded.satz, mitarbeiter_id = coalesce(excluded.mitarbeiter_id, t.mitarbeiter_id), geaendert_am = now()
    where t.satz is distinct from round(excluded.satz, 4)
       or t.mitarbeiter_id is distinct from coalesce(excluded.mitarbeiter_id, t.mitarbeiter_id)
    returning 1)
  select count(*) into v_set from q;

  with n as (select f.key funktion, (f.value #>> '{}')::numeric zusatz
               from jsonb_each(public.als_objekt(v_neu -> 'funktionsZusaetze')) f where jsonb_typeof(f.value) = 'number'),
       a as (select f.key funktion, f.value
               from jsonb_each(public.als_objekt(coalesce(v_alt, '{}'::jsonb) -> 'funktionsZusaetze')) f),
       s as (select n.* from n
              where v_alt is null or not exists (
                select 1 from a where a.funktion = n.funktion and a.value = to_jsonb(n.zusatz))),
       q as (
    insert into public.lohn_funktionszusaetze as t (funktion, zusatz, gueltig_ab, source_key)
    select s.funktion, s.zusatz, date '1970-01-01', public.funktionszusatz_quelle(s.funktion) from s
    on conflict (source_key) do update set zusatz = excluded.zusatz, geaendert_am = now()
    where t.zusatz is distinct from round(excluded.zusatz, 4)
    returning 1)
  select count(*) into v_zset from q;

  -- ② Ce que cette écriture retire (jamais sans ancienne valeur).
  if v_alt is not null then
    select coalesce(array_agg(public.lohnsatz_quelle(a.ref, a.art, a.funktion)), '{}') into v_weg
      from public.lohnsaetze_aus_bloc(v_alt) a
     where not exists (select 1 from public.lohnsaetze_aus_bloc(v_neu) n
                        where n.ref = a.ref and n.art = a.art and n.funktion is not distinct from a.funktion);
    select coalesce(array_agg(public.funktionszusatz_quelle(f.key)), '{}') into v_zweg
      from jsonb_each(public.als_objekt(v_alt -> 'funktionsZusaetze')) f
     where jsonb_typeof(f.value) = 'number'
       and not (public.als_objekt(v_neu -> 'funktionsZusaetze') ? f.key);
    if cardinality(v_weg) + cardinality(v_zweg) > 20 then
      v_garde := true;
      insert into public.kv_spiegel_fehler (domaene, schluessel, kv_version, sqlstate, meldung)
      values ('lohnsaetze', p_key, p_version, 'PKV02',
              format('garde : %s taux retirés par une seule écriture, aucun retiré', cardinality(v_weg) + cardinality(v_zweg)));
    else
      delete from public.lohn_stundensaetze
       where gueltig_ab = date '1970-01-01' and source_key = any (v_weg);
      get diagnostics v_n = row_count;
      delete from public.lohn_funktionszusaetze
       where gueltig_ab = date '1970-01-01' and source_key = any (v_zweg);
    end if;
  end if;
  return jsonb_build_object('gesetzt', v_set, 'zusaetze_gesetzt', v_zset, 'entfernt', v_n, 'garde', v_garde);
end;
$$;
revoke all on function public.kvs_lohnsaetze(text, text, bigint, text) from public, anon, authenticated;

-- Comptes seulement : aucun taux, aucun nom.
create or replace function public.kvs_lohnsaetze_paritaet()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with v as (select a.value::jsonb v from public.app_state a
              where a.key = 'state:lohnsaetze' and public.kv_lesbar(a.value, 'objekt')),
  kv as (select public.lohnsatz_quelle(s.ref, s.art, s.funktion) sk, round(s.satz, 4) satz
           from v, public.lohnsaetze_aus_bloc(v.v) s),
  t as (select source_key sk, satz from public.lohn_stundensaetze
         where gueltig_ab = date '1970-01-01' and source_key like 'state:lohnsaetze|loehne|%'),
  kz as (select public.funktionszusatz_quelle(f.key) sk, round((f.value #>> '{}')::numeric, 4) z
           from v, jsonb_each(public.als_objekt(v.v -> 'funktionsZusaetze')) f where jsonb_typeof(f.value) = 'number'),
  tz as (select source_key sk, zusatz z from public.lohn_funktionszusaetze
          where gueltig_ab = date '1970-01-01' and source_key like 'state:lohnsaetze|funktionsZusaetze|%')
  select jsonb_build_object(
    'unlesbar', (select count(*) from public.app_state a where a.key = 'state:lohnsaetze' and not public.kv_lesbar(a.value, 'objekt')),
    'kv', (select count(*) from kv), 'tabelle', (select count(*) from t),
    'fehlt', (select count(*) from kv where not exists (select 1 from t where t.sk = kv.sk)),
    'abweichend', (select count(*) from kv join t using (sk) where kv.satz is distinct from t.satz),
    'ueberzaehlig', (select count(*) from t where not exists (select 1 from kv where kv.sk = t.sk)),
    'zusaetze_kv', (select count(*) from kz), 'zusaetze_tabelle', (select count(*) from tz),
    'zusaetze_fehlt', (select count(*) from kz where not exists (select 1 from tz where tz.sk = kz.sk)),
    'zusaetze_abweichend', (select count(*) from kz join tz using (sk) where kz.z is distinct from tz.z),
    'zusaetze_ueberzaehlig', (select count(*) from tz where not exists (select 1 from kz where kz.sk = tz.sk)),
    'fehler_24h', (select count(*) from public.kv_spiegel_fehler e
                    where e.domaene = 'lohnsaetze' and e.am > now() - interval '24 hours'))
$$;
revoke all on function public.kvs_lohnsaetze_paritaet() from public, anon, authenticated;

insert into public.kv_spiegel_quellen (domaene, schluessel, praefix, funktion, paritaet)
values ('lohnsaetze', 'state:lohnsaetze', false, 'kvs_lohnsaetze', 'kvs_lohnsaetze_paritaet')
on conflict (domaene) do update
  set schluessel = excluded.schluessel, praefix = excluded.praefix,
      funktion = excluded.funktion, paritaet = excluded.paritaet;

select public.kv_spiegel_ausloeser_bauen();
