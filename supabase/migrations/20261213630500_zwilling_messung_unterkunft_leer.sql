-- =============================================================================
-- 20261213630500 · MESURE 311 — Unterkunft « Keine bezahlte Unterkunft ohne Belegung » (clé zwilling:messung_alles_1213).
-- Sources EXISTANTES, jamais croisées : state:unterkunft_vertraege (le contrat, ce qui est payé) × state:unterkunft (les
-- Belegungen de chaque maison). Pour les 28 dernières nuits (Berlin, hier compris) : une nuit est « payée sans
-- occupation » quand un contrat de la maison la couvre (non storniert ; « Beendet » sans fin = ne couvre rien, comme
-- vertraegeImZeitraum) et qu'AUCUNE Belegung de la maison ne la couvre. Un cas = une maison × une semaine ISO, avec son
-- nombre de nuits. Aucun montant, aucun occupant nommé ; le nom de la maison seul.
-- ADDITIF : une fonction neuve. Inverse : supabase/rollback/20261213630500_zwilling_messung_unterkunft_leer_inverse.sql.
-- =============================================================================
create or replace function public.zwilling_messung_q_leer(p_profil text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  v_u jsonb; v_v jsonb;
  v_basis int;
  v_f jsonb;
begin
  if p_profil is distinct from 'unterkunft' or not public.zwilling_messung_darf(p_profil) then
    raise exception 'Nur für die Unterkunft' using errcode = '42501';
  end if;
  v_u := public.zwilling_messung_kv('state:unterkunft');
  v_v := public.zwilling_messung_kv('state:unterkunft_vertraege');
  if v_u is null or v_v is null or jsonb_typeof(v_u -> 'unterkuenfte') <> 'array' or jsonb_typeof(v_v -> 'vertraege') <> 'array' then return null; end if;
  with vertrag as (
    select v ->> 'unterkunftId' as uid, public.zwilling_messung_tag(v -> 'von') as von,
           case when coalesce(v ->> 'bis', '') = '' then null else public.zwilling_messung_tag(v -> 'bis') end as bis
      from jsonb_array_elements(v_v -> 'vertraege') v
     where jsonb_typeof(v) = 'object' and coalesce(btrim(v ->> 'status'), '') <> 'Storniert'
       and not (coalesce(btrim(v ->> 'status'), '') = 'Beendet' and coalesce(v ->> 'bis', '') = '')
  ), haus as (
    select u ->> 'id' as uid, left(coalesce(nullif(btrim(u ->> 'name'), ''), 'Unterkunft'), 60) as name,
           coalesce(case when jsonb_typeof(u -> 'belegungen') = 'array' then u -> 'belegungen' end, '[]'::jsonb) as bel
      from jsonb_array_elements(v_u -> 'unterkuenfte') u
     where jsonb_typeof(u) = 'object' and coalesce(u ->> 'id', '') <> '' and not public.zwilling_messung_weg(u -> 'geloescht')
  ), nacht as (
    select distinct h.uid, h.name, d::date as tag
      from vertrag k join haus h on h.uid = k.uid
      cross join generate_series(v_heute - 28, v_heute - 1, interval '1 day') d
     where k.von is not null and k.von <= d::date and (k.bis is null or k.bis >= d::date)
       and not exists (select 1 from jsonb_array_elements(h.bel) b
                        where jsonb_typeof(b) = 'object' and public.zwilling_messung_tag(b -> 'von') <= d::date
                          and (coalesce(b ->> 'bis', '') = '' or public.zwilling_messung_tag(b -> 'bis') >= d::date))
  ), woche as (
    select uid, name, to_char(tag, 'IYYY-"KW"IW') as kw, to_char(tag, 'IW') as kwnr, count(*) as naechte, min(tag) as erst
      from nacht group by uid, name, to_char(tag, 'IYYY-"KW"IW'), to_char(tag, 'IW')
  )
  select (select count(*) from vertrag k where k.von is not null and k.von <= v_heute - 1 and (k.bis is null or k.bis >= v_heute - 28)),
         coalesce(jsonb_agg(jsonb_build_object('id', 'leer:' || md5(w.uid) || ':' || w.kw,
           'text', w.name || ' · KW ' || w.kwnr || ': ' || w.naechte || ' ' || case when w.naechte = 1 then 'Nacht' else 'Nächte' end || ' bezahlt ohne Belegung',
           'seit', to_char(w.erst, 'YYYY-MM-DD')) order by w.erst, w.name), '[]'::jsonb)
    into v_basis, v_f from woche w;
  return jsonb_build_object('basis', v_basis, 'faelle', v_f);
end;
$$;
revoke all on function public.zwilling_messung_q_leer(text) from public, anon, authenticated;
grant execute on function public.zwilling_messung_q_leer(text) to service_role;
