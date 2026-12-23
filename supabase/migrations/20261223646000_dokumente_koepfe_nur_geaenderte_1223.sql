-- 20261223646000 (23.12.2026) C2-VITESSE-SERVEUR : LES EN-TÊTES DES SEULES FICHES CHANGÉES.
--  AVANT : quand la liste state:dokumente est écrite en entier (retirer, archiver, rattraper le texte), dokumente_kopf_stand_folgen recalculait
--  l'en-tête de TOUTES les fiches, 1 109 en production, même si une seule changeait : 450 à 700 ms sur 700 à 1 100 au banc.
--  LE GESTE : une fonction interne compare les textes des fiches et ne recalcule que celles qui ont changé. Au moindre doute, le calcul entier, comme hier.
--  Aucune donnée métier, aucun droit, aucune clé. GARDE : un corps inattendu (md5) : rien n'est posé, avec un avertissement.
--  RETOUR : supabase/rollback/20261223646000_dokumente_koepfe_nur_geaenderte_1223_inverse.sql
do $c2$
declare
  v_fremd text;
begin
  if exists (select 1 from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.dokumente_kopf_stand_folgen()') and position('20261223646000' in p.prosrc) > 0) then return; end if;
  select string_agg(w.n, ', ') into v_fremd
    from (values ('dokumente_kopf_stand_folgen', 'd154d1d82eb74b6aa5cb39c1146683e2'), ('dokumente_kopf_stand_setzen', 'a8fea7fe3c3bcf6c3723845bde63116d')) w(n, m)
    left join pg_catalog.pg_proc p on p.pronamespace = 'public'::regnamespace and p.proname = w.n
   where md5(replace(p.prosrc, E'\r', '')) is distinct from w.m;
  if v_fremd is not null then
    raise warning '20261223646000 : corps inattendu (%), rien n''est posé', v_fremd;
    return;
  end if;
  execute $c2neu$CREATE OR REPLACE FUNCTION public.dokumente_kopf_stand_nachfuehren_1223(p_key text, p_alt text, p_neu text, p_version bigint, p_am timestamptz)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
-- 20261223646000 · C2-VITESSE-SERVEUR (23.12.2026) : le résultat de dokumente_kopf_stand_setzen(p_key, p_neu, p_version, p_am), quand les lignes
-- d'en-tête décrivent déjà p_alt. Une fiche au MÊME TEXTE a le même en-tête, la même pflicht, la même wahl : seules les fiches neuves ou changées
-- sont recalculées ; une fiche déplacée ne change que de place. Rend false, sans rien garder, dès qu'un doute existe : l'appelant fait le calcul entier.
declare
  v_ids text[];  v_ok boolean;  v_n bigint;
  v_ci  text[];  v_co bigint[]; v_ct text[];   -- les fiches neuves ou changées : id, place, texte
begin
  if left(ltrim(left(coalesce(p_alt, ''), 64)), 1) <> '[' or left(ltrim(left(coalesce(p_neu, ''), 64)), 1) <> '[' then return false; end if;
  with a as materialized (
         select case when json_typeof(x.e) = 'object' then x.e ->> 'id' end as id, x.e::text as t from json_array_elements(p_alt::json) x(e)),
       b as materialized (
         select case when json_typeof(x.e) = 'object' then case when json_typeof(x.e -> 'id') = 'string' then x.e ->> 'id' end end as id, x.e::text as t, x.o
           from json_array_elements(p_neu::json) with ordinality x(e, o)),
       v as materialized (select b.id, b.t, b.o, exists (select 1 from a where a.id = b.id and a.t = b.t) as gleich from b)
  select coalesce(array_agg(v.id order by v.o), '{}'::text[]), coalesce(bool_and(coalesce(v.id, '') <> ''), true) and count(distinct v.id) = count(*),
         coalesce(array_agg(v.id order by v.o) filter (where not v.gleich), '{}'::text[]), coalesce(array_agg(v.o order by v.o) filter (where not v.gleich), '{}'::bigint[]),
         coalesce(array_agg(v.t order by v.o) filter (where not v.gleich), '{}'::text[])
    into v_ids, v_ok, v_ci, v_co, v_ct from v;
  if not v_ok then return false; end if;
  insert into public.dokumente_kopf_zeile as z (key, id, pos, wurzel, kopf, pflicht, wahl)
  select p_key, c.id, c.o, coalesce(nullif(k.kopf ->> 'wurzel', ''), k.kopf ->> 'id'), k.kopf, public.dokument_offene_pflicht(d.dok), public.dokument_wahl_aus(k.kopf)
    from unnest(v_ci, v_co, v_ct) c(id, o, t)
   cross join lateral (select c.t::jsonb as dok offset 0) d
   cross join lateral (select public.dokument_kopf_aus(d.dok) as kopf offset 0) k
   order by c.o
  on conflict (key, id) do update
    set pos = excluded.pos, wurzel = excluded.wurzel, kopf = excluded.kopf, pflicht = excluded.pflicht, wahl = excluded.wahl
    where z.pos is distinct from excluded.pos or z.wurzel is distinct from excluded.wurzel or z.pflicht is distinct from excluded.pflicht
       or z.kopf is distinct from excluded.kopf or z.wahl is distinct from excluded.wahl;
  update public.dokumente_kopf_zeile z set pos = b.o from unnest(v_ids) with ordinality b(id, o) where z.key = p_key and z.id = b.id and z.pos is distinct from b.o;
  delete from public.dokumente_kopf_zeile z where z.key = p_key and not (z.id = any (v_ids));
  select count(*) = cardinality(v_ids), count(*) filter (where z.pflicht) into v_ok, v_n from public.dokumente_kopf_zeile z where z.key = p_key;
  if not v_ok then raise exception 'dokumente_kopf_stand_nachfuehren_1223 : Zeilen fehlen'; end if;
  update public.dokumente_kopf_stand s
     set version = p_version, am = p_am, laenge = octet_length(p_neu), gueltig = true, liste = null, n = v_n, pflicht = null, ids = null, eindeutig = true, je_fiche = true
   where s.key = p_key;
  return found;
exception when others then
  return false;   -- tout ce qui précède est annulé ; le calcul entier suit
end;
$function$$c2neu$;
  revoke all on function public.dokumente_kopf_stand_nachfuehren_1223(text, text, text, bigint, timestamptz) from public, anon, authenticated;
  execute replace(replace(pg_catalog.pg_get_functiondef(to_regprocedure('public.dokumente_kopf_stand_folgen()')), E'\r', ''), $a$  perform public.dokumente_kopf_stand_setzen(new.key, new.value, new.version, new.updated_at);
$a$, $v$  -- 20261223646000 : le stand décrit la valeur d'avant, fiche par fiche → seules les fiches changées sont recalculées
  if tg_op = 'UPDATE' and v_s.key is not null and v_s.gueltig and v_s.je_fiche and v_s.eindeutig is true and v_s.version = old.version
     and v_s.am is not distinct from old.updated_at and old.value is not null and v_s.laenge = octet_length(old.value)
     and public.dokumente_kopf_stand_nachfuehren_1223(new.key, old.value, new.value, new.version, new.updated_at) then
    return null;
  end if;
  perform public.dokumente_kopf_stand_setzen(new.key, new.value, new.version, new.updated_at);
$v$);
end
$c2$;
