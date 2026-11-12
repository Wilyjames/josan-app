-- =============================================================================
-- M2.fautes-serveur · 12.11.2026 — rpc/dokumente_ma_koepfe_lesen (prod : 1267 appels, moyenne 339 ms,
-- max 1937 ms) : P2 de la mesure (bus …z8vn), OUI de M2 pour le 36. Numéro : à confirmer par A.mig.
-- =============================================================================
-- MESURÉ (banc m2-koepfe-mesure-1112) : sur le chemin des têtes, dokumente_ma_koepfe_lesen agrège les
-- 638 têtes en UN jsonb (jsonb_agg(k.kopf)), que dokumente_ma_wurzeln re-déroule aussitôt
-- (jsonb_array_elements) : environ 17 ms par appel, pour rien.
-- CORRECTIF, sous read_from["dokumente:ma_koepfe_direkt"] = "ein" (AUS par défaut) :
--  ① public.dokumente_ma_wurzeln_kopfzeilen(p_key, p_demo) : le corps de dokumente_ma_wurzeln
--    (20261101566100) MOT POUR MOT, à deux lignes près — la source des fiches est
--    « (select k.kopf as x from dokumente_kopf_zeile k where k.key = p_key) d » au lieu de
--    « jsonb_array_elements(p_liste) d(x) », et le test « p_liste n'est pas un tableau » disparaît
--    (un agrégat de têtes est toujours un tableau). Mêmes prédicats, même racine, même array_agg(distinct).
--  ② public.dokumente_ma_koepfe_direkt_an() : l'interrupteur.
--  ③ dokumente_ma_koepfe_lesen : le corps de 20261103171000 mot pour mot ; sous EIN, le chemin des
--    têtes appelle ① au lieu de l'agrégat + dokumente_ma_wurzeln. Le chemin du blob ne change pas.
-- dokumente_ma_koepfe_seit appelle dokumente_ma_koepfe_lesen : elle en profite sans être touchée.
-- AUS : rien ne change. Aucun droit, aucune lecture, aucune donnée ; aucun DELETE.
-- Fiche : docs/schalter/dokumente-ma-koepfe-direkt.md.
-- Banc : src/__tests__/m2-koepfe-mesure-1112/ma-koepfe-direkt-pglite.test.js (égalité, coût, mutants).
-- ROLLBACK : immédiat : update public.app_config set value = value - 'dokumente:ma_koepfe_direkt' where key = 'read_from';
--            complet  : rejouer dokumente_ma_koepfe_lesen de 20261103171000 ;
--                       drop function if exists public.dokumente_ma_wurzeln_kopfzeilen(text, boolean);
--                       drop function if exists public.dokumente_ma_koepfe_direkt_an();
-- =============================================================================

create or replace function public.dokumente_ma_koepfe_direkt_an()
returns boolean
language sql
stable
security definer
set search_path to ''
as $function$
  select coalesce((select c.value ->> 'dokumente:ma_koepfe_direkt' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$function$;
revoke all on function public.dokumente_ma_koepfe_direkt_an() from public, anon;
grant execute on function public.dokumente_ma_koepfe_direkt_an() to authenticated, service_role;
comment on function public.dokumente_ma_koepfe_direkt_an() is
  'P2 koepfe (12.11.2026) : true nur bei app_config.read_from["dokumente:ma_koepfe_direkt"] = "ein". Standard AUS.';

create or replace function public.dokumente_ma_wurzeln_kopfzeilen(p_key text, p_demo boolean)
returns text[]
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_out  text[];
  v_id   text;
  v_name text;
begin
  select a.ma_id, a.ma_name into v_id, v_name from public.app_state_ma_akte() a;
  with k as materialized (select * from public.dokumente_ma_kaesten(p_demo))
  select coalesce(array_agg(distinct coalesce(nullif(d.x ->> 'wurzel', ''), d.x ->> 'id')), '{}'::text[]) into v_out
    from (select k.kopf as x from public.dokumente_kopf_zeile k where k.key = p_key) d
   where jsonb_typeof(d.x) = 'object' and coalesce(d.x ->> 'id', '') <> ''
     and (exists (select 1 from k
                   where k.tag = split_part(coalesce(d.x ->> 'baustelle', ''), '|', 1)
                     and k.bi::text = split_part(coalesce(d.x ->> 'baustelle', ''), '|', 2))
       or (jsonb_typeof(d.x #> '{zeitraum,tage}') is distinct from 'array'
           and coalesce(d.x #>> '{zeitraum,von}', '') ~ '^\d{4}-\d{2}-\d{2}$'
           and coalesce(d.x #>> '{zeitraum,bis}', '') ~ '^\d{4}-\d{2}-\d{2}$'
           and exists (select 1 from k
                        where k.montag is not null
                          and k.montag between (d.x #>> '{zeitraum,von}')::date - 6 and (d.x #>> '{zeitraum,bis}')::date))
       or public.dokumente_ma_beteiligt(d.x, v_id, v_name));
  return v_out;
end;
$$;
revoke all on function public.dokumente_ma_wurzeln_kopfzeilen(text, boolean) from public, anon, authenticated;
comment on function public.dokumente_ma_wurzeln_kopfzeilen(text, boolean) is
  'P2 koepfe (12.11.2026) : dokumente_ma_wurzeln (20261101566100) sur les têtes de dokumente_kopf_zeile lues directement (sans agrégat jsonb).';

create or replace function public.dokumente_ma_koepfe_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_liste  jsonb;
  v_ver    bigint;
  v_am     timestamptz;
  v_laenge bigint;
  v_wurzel text[];
begin
  if not public.dokumente_ma_eingeschraenkt() then return null; end if;
  -- LOT B : aus den Kopf-Zeilen (dokumente_ma_wurzeln liest id, wurzel, baustelle, zeitraum, umlauf, unterschriften — der Kopf trägt sie)
  select a.version, a.updated_at, octet_length(a.value) into v_ver, v_am, v_laenge
    from public.app_state a where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  if public.dokumente_kopf_je_fiche('state:dokumente', v_ver, v_am, v_laenge) is not null then
    if public.dokumente_ma_koepfe_direkt_an() then
      -- 431370 (EIN) : les têtes lues dans la table, sans l'agrégat jsonb (mêmes prédicats, même résultat)
      v_wurzel := public.dokumente_ma_wurzeln_kopfzeilen('state:dokumente', false);
    else
      select coalesce(jsonb_agg(k.kopf order by k.pos), '[]'::jsonb) into v_liste
        from public.dokumente_kopf_zeile k where k.key = 'state:dokumente';
      v_wurzel := public.dokumente_ma_wurzeln(v_liste, false);
    end if;
    return jsonb_build_object(
      'liste', coalesce((
        select jsonb_agg(k.wahl order by k.pos)
          from public.dokumente_kopf_zeile k
         where k.key = 'state:dokumente' and k.wurzel = any (v_wurzel)), '[]'::jsonb),
      'version', v_ver,
      'am', v_am);
  end if;
  -- der Weg von 20261101566000, Wort für Wort
  select a.value::jsonb, a.version, a.updated_at into v_liste, v_ver, v_am
    from public.app_state a where a.key = 'state:dokumente' and a.value is not null;
  if not found then return null; end if;
  v_wurzel := public.dokumente_ma_wurzeln(v_liste, false);
  return jsonb_build_object(
    'liste', case when jsonb_typeof(v_liste) <> 'array' then '[]'::jsonb else coalesce((
      select jsonb_agg((select coalesce(jsonb_object_agg(f.key, f.value), '{}'::jsonb)
                          from jsonb_each(d.dok) f
                         where f.key in ('id', 'wurzel', 'version', 'zustand', 'vorlage', 'baustelle', 'anr', 'zeitraum'))
                       order by d.n)
        from jsonb_array_elements(v_liste) with ordinality d(dok, n)
       where jsonb_typeof(d.dok) = 'object'
         and coalesce(nullif(d.dok ->> 'wurzel', ''), d.dok ->> 'id') = any (v_wurzel)), '[]'::jsonb) end,
    'version', v_ver,
    'am', v_am);
end;
$$;
revoke all on function public.dokumente_ma_koepfe_lesen() from public, anon;
grant execute on function public.dokumente_ma_koepfe_lesen() to authenticated, service_role;
