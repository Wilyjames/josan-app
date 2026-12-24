-- INVERSE de 20261223638000 : les deux fonctions reprennent leur corps d'avant à l'octet, la fonction neuve est retirée. Idempotent.
do $m638$
declare
  v_oid regprocedure := to_regprocedure('public.netz_dossier_profil_lesen(text)');
  v_md5 text := (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = v_oid);
  v_def text;
begin
  if v_md5 = '283b1397e838d7eb984db8a35316fa0d' then return; end if;   -- déjà retiré
  if v_md5 is distinct from '8bf972739a769cd1e17ab2ecce9b90b6' then raise exception '20261223638000 : public.netz_dossier_profil_lesen(text) n''est pas le corps attendu (md5 %), rien n''est changé', v_md5; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  execute replace(replace(replace(v_def, $a638$  v_liste jsonb;
  v_todos jsonb;
  v_raus jsonb;
begin
$a638$, $b638$  v_liste jsonb;
  v_todos jsonb;
begin
$b638$), $a638$  v_todos := public.netz_dossier_todos();
  perform set_config('josan.ntl_1223', gen_random_uuid()::text, true);   -- 638000 : le jugement « étape Lohn » gardé pendant CETTE lecture (une seule vue de la base)
  v_raus := jsonb_build_object($a638$, $b638$  v_todos := public.netz_dossier_todos();
  return jsonb_build_object($b638$), $a638$     where z.schritte is not null), '[]'::jsonb));
  perform set_config('josan.ntl_1223', '', true);   -- 638000 : fin de la lecture, plus rien n'est gardé
  return v_raus;
end;$a638$, $b638$     where z.schritte is not null), '[]'::jsonb));
end;$b638$);
end
$m638$;
do $m638$
declare
  v_oid regprocedure := to_regprocedure('public.netz_dossier_folge_mit(jsonb,jsonb,jsonb)');
  v_md5 text := (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = v_oid);
  v_def text;
begin
  if v_md5 = '09f8025c271d683ea2ac215e1d5851cd' then return; end if;   -- déjà retiré
  if v_md5 is distinct from 'a8a6b39dbca3df959f0d76cce5a1dd96' then raise exception '20261223638000 : public.netz_dossier_folge_mit(jsonb,jsonb,jsonb) n''est pas le corps attendu (md5 %), rien n''est changé', v_md5; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  execute replace(v_def, $a638$v_lohn := public.netz_teile_lohn_schritt_1223(v_modell,$a638$, $b638$v_lohn := public.netz_teile_lohn_schritt(v_modell,$b638$);
end
$m638$;
drop function if exists public.netz_teile_lohn_schritt_1223(text, integer, jsonb);
