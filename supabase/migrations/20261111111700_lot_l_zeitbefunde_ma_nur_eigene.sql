-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 8 — state:zeitbefunde : le Mitarbeiter ne
-- reçoit que SES Zeitbefunde. LE PROJECTEUR ARRIVE DÉSARMÉ.
--
-- La RLS d'app_state ferme la clé à un Mitarbeiter, mais app_state_eigen_lesen
-- (SECURITY DEFINER) la lui sert en entier moins les € : les corrections
-- d'heures de TOUS ses collègues (nom, maId, minutes, motif). Mesuré (banc l8).
-- Ses écrans (maDesign2/stunden) lisent cette clé pour SES heures.
--
-- Cette migration pose le mécanisme de la maison pour une part Mitarbeiter
-- (un projecteur, comme state:ist ou state:verf) et NE L'ARME PAS :
--   · app_state_ma_zeitbefunde_sicht(valeur, ma_id, ma_name) : les entrées dont
--     person.maId est le sien ; sans maId, celles à son nom (person.name, ou le
--     « |p:<nom> » de la clé — la forme de zeitbefundId) ;
--   · app_state_ma_projektion : une branche de plus, « zeitbefunde » ; le reste
--     du corps est repris MOT POUR MOT (pg_get_functiondef de la base
--     reconstruite), mêmes attributs, grants inchangés.
-- Tant que la spec de la clé n'a pas de part « ma », personne n'atteint la
-- branche : AUS = le comportement d'aujourd'hui, à l'octet.
--
-- ARMER (décision du propriétaire — runbook docs/schalter/lot-l-sicherheit.md) :
--   update public.app_state_eigen_spec
--      set spec = spec || jsonb_build_object('ma',
--            jsonb_build_object('projektor', 'zeitbefunde', 'ohne', spec -> 'ohne'))
--    where grundschluessel = 'state:zeitbefunde';
-- DÉSARMER : update public.app_state_eigen_spec set spec = spec - 'ma'
--             where grundschluessel = 'state:zeitbefunde';
-- Pourquoi un interrupteur : l'identité d'un Zeitbefund ancien peut ne tenir
-- qu'au nom ; un homme dont le nom a changé ne verrait plus sa correction.
-- Idempotente. Aucune donnée touchée.
-- =============================================================================
create or replace function public.app_state_ma_zeitbefunde_sicht(p_wert jsonb, p_ma_id text, p_ma_name text)
returns jsonb
language sql
stable
set search_path = public, pg_temp
as $fn$
  select case
    when p_wert is null then null
    when jsonb_typeof(p_wert) <> 'object' then '{}'::jsonb
    else coalesce((
      select jsonb_object_agg(x.k, x.v)
        from jsonb_each(p_wert) x(k, v)
       where jsonb_typeof(x.v) = 'object'
         and case
               when nullif(btrim(coalesce(x.v #>> '{person,maId}', '')), '') is not null
                 then p_ma_id is not null and btrim(x.v #>> '{person,maId}') = p_ma_id
               else p_ma_name is not null
                    and p_ma_name in (public.app_state_ma_namensschluessel(x.v #>> '{person,name}'),
                                      public.app_state_ma_namensschluessel(nullif(split_part(x.k, '|p:', 2), '')))
             end), '{}'::jsonb)
  end
$fn$;
revoke all on function public.app_state_ma_zeitbefunde_sicht(jsonb, text, text) from public, anon, authenticated;

create or replace function public.app_state_ma_projektion(p_art text, p_key text, p_wert jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  v_akte record;
  v_pf   text := case when p_key like 'demo:%' then 'demo:' else '' end;
begin
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  return case p_art
    when 'plan_woche'  then public.app_state_ma_plan_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'msgs'        then case when jsonb_typeof(p_wert) = 'array'
                                 then coalesce((select jsonb_agg(m.e order by m.n) from jsonb_array_elements(p_wert) with ordinality m(e, n)
                                                 where public.app_state_ma_ich(m.e, array['maId'], null, v_akte.ma_id, v_akte.ma_name)), '[]'::jsonb)
                                 else p_wert end
    when 'anwesen'     then public.app_state_ma_karte_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, array['st', 'grund'])
    when 'psaq'        then public.app_state_ma_karte_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, null)
    when 'ln'          then public.app_state_ma_ln_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'antraege'    then public.app_state_ma_antraege_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'stammdaten'  then public.app_state_ma_stammdaten_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'material'    then public.app_state_ma_material_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'fahrgem'     then public.app_state_ma_fahrgem_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'fahrt'       then public.app_state_ma_fahrt_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'fg_vorschlaege' then case when jsonb_typeof(p_wert) = 'object'
                                    then jsonb_build_object('vorschlaege', '[]'::jsonb) else p_wert end
    when 'fg_probleme' then public.app_state_ma_fg_probleme_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    -- 03.11.2026 (20261103160000) : die Tankbeleg-Zuordnungen der eigenen Belege.
    when 'tankbeleg'   then public.app_state_ma_tankbeleg_sicht(v_pf, p_wert, v_akte.ma_id)
    -- DROITS-FUITES B1 (06.11.2026)
    when 'ist'         then public.app_state_ma_ist_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'wkarte'      then public.app_state_ma_wkarte_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, false)
    when 'wkarte_team' then public.app_state_ma_wkarte_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name, true)
    when 'verf'        then case when jsonb_typeof(p_wert) = 'object'
                                 then coalesce((select jsonb_object_agg(x.k, x.v) from jsonb_each(p_wert) x(k, v)
                                                 where x.k = any (array_remove(array[v_akte.ma_id], null) || coalesce(public.app_state_eigene_ids(), '{}'::text[]))), '{}'::jsonb)
                                 when p_wert is null then null
                                 else public.app_state_ma_leer_typ('verf', p_wert, '{}'::jsonb) end
    when 'qualis'      then case when jsonb_typeof(p_wert) = 'array'
                                 then coalesce((select jsonb_agg(q.e order by q.n) from jsonb_array_elements(p_wert) with ordinality q(e, n)
                                                 where jsonb_typeof(q.e) = 'object'
                                                   and btrim(coalesce(q.e ->> 'maId', '')) = any (array_remove(array[v_akte.ma_id], null) || coalesce(public.app_state_eigene_ids(), '{}'::text[]))), '[]'::jsonb)
                                 when p_wert is null then null
                                 else public.app_state_ma_leer_typ('qualis', p_wert, '[]'::jsonb) end
    -- DROITS-FUITES B2 (06.11.2026) : la part Dispo de state:verwaltung, sans pièce médicale
    when 'verwaltung_dispo' then public.app_state_verwaltung_dispo_sicht(p_wert)
    -- NOTATION-BRETT Z-1/Z-2 (07.11.2026)
    when 'anschlaege'        then public.app_state_ma_anschlaege_sicht(p_wert)
    when 'anschlag_lesungen' then public.app_state_ma_lesungen_sicht(v_pf, p_wert,
                                    array_remove(array[v_akte.ma_id], null) || coalesce(public.app_state_eigene_ids(), '{}'::text[]))
    -- LAUF 4 ln-l123 L-2 (06.11.2026)
    when 'sakrakanal'  then public.app_state_ma_sakrakanal_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'lnklaerung'  then public.app_state_ma_lnklaerung_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'lnanfragen'  then public.app_state_ma_lnanfragen_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    -- KV-DROITS (06.11.2026)
    when 'unterkunft'  then public.app_state_ma_unterkunft_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'hinweise'    then public.app_state_ma_hinweise_sicht(v_pf, p_wert, v_akte.ma_id, v_akte.ma_name)
    -- KV-DROITS A10 (07.11.2026)
    when 'chatindex'  then public.app_state_ma_kvd_index_sicht(p_art, v_pf, p_wert)
    when 'fileindex'  then public.app_state_ma_kvd_index_sicht(p_art, v_pf, p_wert)
    when 'notifstatus' then public.app_state_ma_kvd_notif_sicht(p_art, p_wert, v_akte.ma_id)
    when 'nichtkonformitaeten' then public.app_state_ma_kvd_nk_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    when 'dokumentregister' then public.app_state_ma_kvd_dok_sicht(p_art, v_pf, p_wert)
    when 'dokumentregister_zeiger' then public.app_state_ma_kvd_dok_sicht(p_art, v_pf, p_wert)
    -- LOT L (11.11.2026) : les Zeitbefunde de la session seule
    when 'zeitbefunde' then public.app_state_ma_zeitbefunde_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)
    else null end;
end;
$fn$
;
