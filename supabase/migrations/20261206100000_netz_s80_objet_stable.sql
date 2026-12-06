-- =============================================================================
-- 20261206100000 · M40-P8 (06.12.2026) — S80 « Material nicht bereit » lu au serveur : OBJET STABLE (réponse M10 Q3, D25).
-- =============================================================================
-- LE DÉFAUT (D25, écart écrit du lot T15-bis, remonté à M10) : netz_plan_s80_fakten (20261204202140) nommait son objet
--  `<état>.<id du signalement>`. Quand l'état de propriété change (josan, fremd, unbekannt, eigentum_ungemessen), l'objet
--  change, donc le fait est NEUF : le dossier « material_verlust » déjà ouvert (anlass = objet) n'est plus reconnu, et
--  « signal einmal » (T3, dédoublonnage par objet) ne voit pas le doublon. S108 pouvait proposer DEUX fois le même
--  signalement. Le navigateur, lui, garde la même clé (nichtErhaltenSchluessel) et change seulement de texte.
-- LE CORRECTIF (décision M10, 06.12 ; demande de M3) :
--  l'objet que S80 passe à S108 est l'id du signalement SEUL, stable quel que soit l'état. L'état reste une DONNÉE du
--  fait (`stand`), pas son identité. Un id porté par plusieurs lignes (cas non rencontré) ne rend qu'un fait, avec le
--  plus petit état dans l'ordre "C" (déterministe).
-- CE QUI CHANGE : le corps de netz_plan_s80_fakten(date), et lui seul. Le corps de 20261204202140 est repris tel quel,
--  à la dernière instruction près (marquée « lot S80-objet (20261206100000) »). Même signature, STABLE,
--  SECURITY DEFINER, search_path '', mêmes droits (service_role seul).
-- CE QUI NE CHANGE PAS :
--  · les 7 migrations posées (202100…202140, 202210, 202220), netz_plan_server_fakten, netz_plan_material_offen ;
--  · le navigateur (aucun fichier client) ;
--  · aucune lecture neuve : ni nom, ni Stamm, ni prix, ni paie ; 0 écriture ;
--  · la clé netz:signale_server_plan_1204 reste AUS. Sous AUS, le groupe « plan » ne lit rien : ce corps n'est jamais
--    appelé (netz_plan_server_fakten n'est appelée que clé AN).
-- GARDE (avant toute écriture) : 42883 si netz_plan_s80_fakten ou netz_plan_material_offen manque (20261204202140 d'abord) ;
--  55000 si le corps en place n'est ni celui de 20261204202140 (md5 d67ad5aea54993c11c120b82debecb9a) ni celui que pose ce fichier
--  (md5 0b6fcf8c3341377526f7b88eba2e1927 : rejouable). Rien n'est écrit.
-- INVERSE : supabase/rollback/20261206100000_netz_s80_objet_stable_inverse.sql (55000 sous la clé AN ou sans la marque).
-- Banc : src/__tests__/m10-t15bis/t15bis-s80-objet-stable-pglite.test.js
-- =============================================================================
do $s80_objet$
declare
  v_md5 text;
begin
  if to_regprocedure('public.netz_plan_s80_fakten(date)') is null
     or to_regprocedure('public.netz_plan_material_offen(jsonb, jsonb, jsonb, jsonb, text)') is null then
    raise exception '20261206100000 : netz_plan_s80_fakten / netz_plan_material_offen (20261204202140) does not exist' using errcode = '42883';
  end if;
  select md5(p.prosrc) into v_md5 from pg_proc p where p.oid = to_regprocedure('public.netz_plan_s80_fakten(date)');
  if v_md5 not in ('d67ad5aea54993c11c120b82debecb9a', '0b6fcf8c3341377526f7b88eba2e1927') then
    raise exception '20261206100000 : netz_plan_s80_fakten porte un corps inconnu (md5 %) — ni celui de 20261204202140 ni celui de ce fichier ; rien n''est écrit', v_md5 using errcode = '55000';
  end if;
end
$s80_objet$;

-- netz_plan_s80_fakten : le corps de 20261204202140 + l'objet stable (dernière instruction, marquée)
create or replace function public.netz_plan_s80_fakten(p_heute date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_s jsonb;
  v_l jsonb;
  v_t jsonb;
begin
  if p_heute is null then return '[]'::jsonb; end if;
  begin
    v_s := (select nullif(btrim(a.value::text), '')::jsonb from public.app_state a where a.key = 'state:material');
  exception when others then
    return '[]'::jsonb;   -- une source illisible ne rend aucun fait
  end;
  if jsonb_typeof(v_s) is distinct from 'object' then return '[]'::jsonb; end if;
  -- repository.js#norm : un tiroir faux (absent, null, « », 0, false) est une liste vide
  v_t := jsonb_build_object(
    'n', case when public.netz_plan_js_wahr(v_s -> 'nichtErhalten') then v_s -> 'nichtErhalten' else '[]'::jsonb end,
    'b', case when public.netz_plan_js_wahr(v_s -> 'bewegungen') then v_s -> 'bewegungen' else '[]'::jsonb end,
    'i', case when public.netz_plan_js_wahr(v_s -> 'inventar') then v_s -> 'inventar' else '[]'::jsonb end,
    'g', case when public.netz_plan_js_wahr(v_s -> 'geloeschteStammdaten') then v_s -> 'geloeschteStammdaten' else '[]'::jsonb end);
  v_l := public.netz_plan_material_offen(v_t -> 'n', v_t -> 'b', v_t -> 'i', v_t -> 'g', to_char(p_heute, 'YYYY-MM-DD'));
  -- lot S80-objet (20261206100000) : l'objet est l'id du signalement SEUL, stable quel que soit l'état ; l'état reste une donnée du fait
  return coalesce((
    select jsonb_agg(jsonb_build_object('typ', 'plan:material_nicht_bereit', 'objekt', o.objekt, 'stand', o.stand) order by o.objekt collate "C")
      from (select x ->> 'id' objekt, min(coalesce(nullif(x ->> 'stand', ''), 'josan') collate "C") stand
              from jsonb_array_elements(coalesce(v_l, '[]'::jsonb)) x
             where x ->> 'id' <> ''
             group by x ->> 'id') o
     where o.objekt ~ '^[A-Za-z0-9_.-]{1,71}$'), '[]'::jsonb);
end;
$$;
revoke all on function public.netz_plan_s80_fakten(date) from public, anon, authenticated;
grant execute on function public.netz_plan_s80_fakten(date) to service_role;
