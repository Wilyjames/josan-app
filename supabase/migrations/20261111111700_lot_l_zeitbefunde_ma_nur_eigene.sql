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

-- app_state_ma_projektion : GREFFE sur le corps en place (ancre « else null end; », motif de
-- 20261106120000 / 20261108100300) — une branche « zeitbefunde » de plus, rien d'autre ne bouge.
-- (11.11, 13:5xZ : remplace la copie entière du corps, qui recopiait aussi les branches du lot C
-- (app_state_ma_karte_sicht) dans un monde qui ne les a pas — banc lot-c/eigen-lesen-schnell « vorher ».)
do $do$
declare
  v_def text := pg_get_functiondef('public.app_state_ma_projektion(text, text, jsonb)'::regprocedure);
  v_alt text := E'    else null end;\n';
begin
  if position('app_state_ma_zeitbefunde_sicht' in v_def) > 0 then return; end if;   -- idempotente
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception 'LOT L 111700 : app_state_ma_projektion — le motif « else null end » n''est pas unique' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt,
       E'    -- LOT L (11.11.2026) : les Zeitbefunde de la session seule\n'
    || E'    when ''zeitbefunde'' then public.app_state_ma_zeitbefunde_sicht(p_wert, v_akte.ma_id, v_akte.ma_name)\n'
    || v_alt);
end
$do$;
