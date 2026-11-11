-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 12 — P009-03 / P010-2 : app:stammdaten, la
-- part du Mitarbeiter ne porte plus la note ★ ni le taux horaire des AUTRES.
-- DERRIÈRE INTERRUPTEUR (AUS par défaut).
--
-- app_state_ma_stammdaten_sicht (dernière définition : 20261103172100 ③) ne
-- retravaille que la liste « mitarbeiter » ; les tiroirs de premier niveau
-- indexés par personne traversent tels quels : « noten » (l'évaluation ★ 0–5
-- de chaque salarié) et, si le blob en porte encore, « loehne » (leurs taux).
-- Mesuré par les parcours 009 et 010 (et le banc l11) par les trois portes du
-- client (app_state_eigen_lesen, app_state_eigen_viele_lesen,
-- kv_tabellen_lesen) ; le client garde ensuite la part en clair dans
-- localStorage. Aucun écran du Mitarbeiter ne montre ces valeurs.
--
-- Correction : la vue passe par app_state_ma_stammdaten_fremd_ohne(valeur, id) :
-- dans « noten » et « loehne », seule reste l'entrée du compte (sa clé = son
-- id de fiche, ou l'un de app_state_eigene_ids()). Le reste du corps est repris
-- MOT POUR MOT (pg_get_functiondef de la base reconstruite), mêmes attributs,
-- grants inchangés. À l'écriture, app_state_eigen_schreiben réinsère ce que le
-- Mitarbeiter n'a pas vu (app_state_ma_einblenden) : les notes et les taux des
-- autres restent intacts (banc l11 ④).
-- INTERRUPTEUR read_from.stammdaten_ma_fremd_ohne = 'ein' (absent = AUS = avant,
-- mot pour mot). Cacher à un profil ce qu'il reçoit aujourd'hui reste une
-- décision du propriétaire. Runbook : docs/schalter/lot-l-sicherheit.md.
-- NON TOUCHÉS, à dessein : zuschlaege, funktionsZusaetze, vma — des règles de
-- paie de la maison, pas la donnée d'une personne ; les retirer pourrait
-- changer un calcul affiché au Mitarbeiter (question posée au rapport).
-- Idempotente. Aucune donnée touchée.
-- =============================================================================
create or replace function public.app_state_ma_stammdaten_fremd_ohne(p_wert jsonb, p_id text)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $fn$
declare
  v_ids text[];
  v_aus jsonb := p_wert;
  f     text;
begin
  if jsonb_typeof(p_wert) is distinct from 'object' or not (p_wert ?| array['noten', 'loehne']) then
    return p_wert;
  end if;
  if coalesce((select c.value ->> 'stammdaten_ma_fremd_ohne' from public.app_config c
                where c.key = 'read_from'), '') <> 'ein' then
    return p_wert;                                                 -- AUS
  end if;
  v_ids := array_remove(array[nullif(btrim(coalesce(p_id, '')), '')], null) || coalesce(public.app_state_eigene_ids(), '{}'::text[]);
  foreach f in array array['noten', 'loehne'] loop
    if jsonb_typeof(p_wert -> f) = 'object' then
      v_aus := jsonb_set(v_aus, array[f], coalesce((select jsonb_object_agg(x.k, x.v)
                 from jsonb_each(p_wert -> f) x(k, v) where btrim(x.k) = any (v_ids)), '{}'::jsonb));
    end if;
  end loop;
  return v_aus;
end $fn$;
revoke all on function public.app_state_ma_stammdaten_fremd_ohne(jsonb, text) from public, anon, authenticated;

-- Garde (11.11, 13:5xZ) : ce corps est celui du LOT C (20261103172100 : app_state_ma_nahe_sicht,
-- app_state_ma_schichten_sicht). Une base qui ne porte pas le lot C (monde « vorher » du banc
-- lot-c/eigen-lesen-schnell) garde sa Sicht telle quelle : rien n'est remplacé (raise notice).
-- En Production le lot C est posé : la garde est sans effet.
do $lotl$
begin
  if to_regprocedure('public.app_state_ma_nahe_sicht(text)') is null then
    raise notice 'LOT L 111920 : app_state_ma_stammdaten_sicht inchangée (cette base ne porte pas le lot C)';
    return;
  end if;
  execute $q$
create or replace function public.app_state_ma_stammdaten_sicht(p_praefix text, p_wert jsonb, p_id text, p_name text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  k_ids   text[];
  k_namen text[];
begin
  -- LOT-C 03.11 : dieselbe Sicht (20261030150000) ; die Kollegen EINMAL als Mengen (ids, Namensschlüssel)
  if jsonb_typeof(p_wert) is distinct from 'object' or jsonb_typeof(p_wert -> 'mitarbeiter') is distinct from 'array' then
    return public.app_state_ma_stammdaten_fremd_ohne(p_wert, p_id);   -- LOT L (11.11.2026)
  end if;
  with z as materialized (select * from public.app_state_ma_schichten_sicht(p_praefix, public.app_state_ma_nahe_sicht(p_praefix), p_id, p_name)),
       schicht as materialized (select distinct m.tag, m.bi, m.d from z m where m.eigen),
       kollegen as materialized (select k.maid, k.nk from z k join schicht s on s.tag = k.tag and s.bi = k.bi and s.d = k.d where not k.eigen)
  select coalesce(array_agg(distinct kollegen.maid) filter (where kollegen.maid is not null), '{}'),
         coalesce(array_agg(distinct kollegen.nk) filter (where kollegen.nk is not null), '{}')
    into k_ids, k_namen
    from kollegen;
  return public.app_state_ma_stammdaten_fremd_ohne(p_wert || jsonb_build_object('mitarbeiter', coalesce((
    select jsonb_agg(case
             when jsonb_typeof(m.e) <> 'object' then null
             when (p_id is not null and m.id = p_id) or (p_name is not null and m.nk = p_name)
             then m.e
             when m.id = any(k_ids) or m.nk = any(k_namen)
             then public.app_state_ma_nur(m.e, array['id', 'name', 'tel', 'funktionen'])
             else public.app_state_ma_nur(m.e, array['id', 'name']) end order by m.n)
      from (select x.e, x.n, btrim(coalesce(x.e ->> 'id', '')) as id, public.app_state_ma_namensschluessel(x.e ->> 'name') as nk
              from jsonb_array_elements(p_wert -> 'mitarbeiter') with ordinality x(e, n) offset 0) m
      -- EXT-15 : eine FREMDE Büro-Fiche erreicht das MA-Konto nie — außer als
      -- Kollege einer eigenen Schicht (ein bestehender Einsatz bleibt sichtbar).
     where not coalesce(jsonb_typeof(m.e) = 'object' and coalesce(m.e ->> 'einsatzbereich', '') = 'buero'
                and not ((p_id is not null and m.id = p_id) or (p_name is not null and m.nk = p_name))
                and not (m.id = any(k_ids) or m.nk = any(k_namen)), false)),
      '[]'::jsonb)), p_id);   -- LOT L (11.11.2026) : sans les notes ni les taux des AUTRES (interrupteur)
end;
$fn$

  $q$;
end
$lotl$;
