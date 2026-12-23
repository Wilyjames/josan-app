-- =============================================================================
-- 20261223638000 · SRV2-SCHNELL (23.12.2026, compte 4, ordre du Chef : la lenteur du Leitwerk) — « CETTE ÉTAPE EST-ELLE DU LOHN ? » JUGÉ UNE FOIS PAR ÉTAPE DE MODÈLE.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUN JUGEMENT NE CHANGE : netz_teile_lohn_schritt n'est pas touchée.
-- CONSTAT (PostgreSQL 17.6, 265 dossiers inventés) : netz_dossier_profil_lesen juge la même étape du même modèle une fois par dossier : 1 260 jugements pour
--   quelques dizaines d'étapes différentes, la moitié du temps de la lecture.
-- CORRECTIF : pendant une lecture (fonction STABLE, une seule vue de la base), le jugement d'une étape est gardé avec tout ce qui le fait : modèle, numéro, étape entière.
--   Hors de cette lecture (le moteur, les écritures), netz_dossier_folge_mit juge à chaque fois, comme hier.
-- GARDE : corps inattendu (md5) → erreur, rien n'est changé.
-- ROLLBACK : supabase/rollback/20261223638000_dossier_lohn_einmal_1223_inverse.sql · BANC : src/__tests__/srv2-schnell2-1223/dossier-lohn-einmal.test.js
-- =============================================================================
create or replace function public.netz_teile_lohn_schritt_1223(p_ablauf text, p_nr integer, p_s jsonb)
 returns boolean language plpgsql stable security definer set search_path to ''
as $f$
declare
  v_lauf text := coalesce(current_setting('josan.ntl_1223', true), '');
  v_k text; v_m text; v_r boolean;
begin
  if v_lauf = '' then return public.netz_teile_lohn_schritt(p_ablauf, p_nr, p_s); end if;
  v_k := 'josan.ntl_' || md5(concat_ws(chr(1), coalesce(p_ablauf, chr(2)), coalesce(p_nr::text, chr(2)), coalesce(p_s::text, chr(2))));
  v_m := coalesce(current_setting(v_k, true), '');
  if left(v_m, 36) = v_lauf then return case substr(v_m, 37) when 't' then true when 'f' then false end; end if;
  v_r := public.netz_teile_lohn_schritt(p_ablauf, p_nr, p_s);
  perform set_config(v_k, v_lauf || case when v_r then 't' when not v_r then 'f' else 'n' end, true);
  return v_r;
end;
$f$;
revoke all on function public.netz_teile_lohn_schritt_1223(text, integer, jsonb) from public, anon, authenticated;
grant execute on function public.netz_teile_lohn_schritt_1223(text, integer, jsonb) to service_role;

do $m638$
declare
  v_oid regprocedure := to_regprocedure('public.netz_dossier_folge_mit(jsonb,jsonb,jsonb)');
  v_md5 text := (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = v_oid);
  v_def text;
begin
  if v_md5 = 'a8a6b39dbca3df959f0d76cce5a1dd96' then return; end if;   -- déjà posé
  if v_md5 is distinct from '09f8025c271d683ea2ac215e1d5851cd' then raise exception '20261223638000 : public.netz_dossier_folge_mit(jsonb,jsonb,jsonb) n''est pas le corps attendu (md5 %), rien n''est changé', v_md5; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  execute replace(v_def, $a638$v_lohn := public.netz_teile_lohn_schritt(v_modell,$a638$, $b638$v_lohn := public.netz_teile_lohn_schritt_1223(v_modell,$b638$);
end
$m638$;
do $m638$
declare
  v_oid regprocedure := to_regprocedure('public.netz_dossier_profil_lesen(text)');
  v_md5 text := (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = v_oid);
  v_def text;
begin
  if v_md5 = '8bf972739a769cd1e17ab2ecce9b90b6' then return; end if;   -- déjà posé
  if v_md5 is distinct from '283b1397e838d7eb984db8a35316fa0d' then raise exception '20261223638000 : public.netz_dossier_profil_lesen(text) n''est pas le corps attendu (md5 %), rien n''est changé', v_md5; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  execute replace(replace(replace(v_def, $a638$  v_liste jsonb;
  v_todos jsonb;
begin
$a638$, $b638$  v_liste jsonb;
  v_todos jsonb;
  v_raus jsonb;
begin
$b638$), $a638$  v_todos := public.netz_dossier_todos();
  return jsonb_build_object($a638$, $b638$  v_todos := public.netz_dossier_todos();
  perform set_config('josan.ntl_1223', gen_random_uuid()::text, true);   -- 638000 : le jugement « étape Lohn » gardé pendant CETTE lecture (une seule vue de la base)
  v_raus := jsonb_build_object($b638$), $a638$     where z.schritte is not null), '[]'::jsonb));
end;$a638$, $b638$     where z.schritte is not null), '[]'::jsonb));
  perform set_config('josan.ntl_1223', '', true);   -- 638000 : fin de la lecture, plus rien n'est gardé
  return v_raus;
end;$b638$);
end
$m638$;
