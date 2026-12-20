-- =============================================================================
-- INVERSE de 20261204201910_netz_eskalation_ablauf.sql — JAMAIS JOUÉ D'OFFICE (acte de M10 après GO de M3, à la main).
-- REFUSE (55000) tant que read_from["zwilling:eskalation_1204"] = "an".
-- netz_eskalation_ketten reprend le corps de 20261204201900 À L'OCTET (le plafond, sans le pré-test par Ablauf).
-- Aucune table, aucune donnée, 0 DELETE.
-- ORDRE : cet inverse AVANT celui de 20261204201900 (qui rend le corps de 20261204100050).
-- =============================================================================
-- M40-G6 (05.12, intégration 6, décision M10 120 = R1 de M40-R17) : REFUSE (55000) tant que netz_eskalation_ketten porte une marque de
-- l'intégration 6 (« -- lot T17 » ; 201320, 201950) : une migration de l'int6 l'a reposée APRÈS celle-ci ; jouer d'abord les inverses de l'int6
-- (ordre inverse strict), sinon ses lignes seraient effacées sans bruit. Sans ces marques : comme hier (même garde que la décision 108).
do $g120$
begin
  if exists (select 1 from pg_catalog.pg_proc p
              where p.pronamespace = 'public'::regnamespace and p.proname in ('netz_eskalation_ketten')
                and (strpos(p.prosrc, '-- lot T17') > 0)) then
    raise exception 'Inverse 20261204201910 refusé : netz_eskalation_ketten porte encore des lignes de l''intégration 6 (jouer d''abord ses inverses)' using errcode = '55000';
  end if;
end
$g120$;

do $inv$
begin
  if coalesce((select c.value ->> 'zwilling:eskalation_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204201910 refusé : zwilling:eskalation_1204 est an' using errcode = '55000';
  end if;
end
$inv$;

do $da$
begin
  if to_regprocedure('public.netz_eskalation_deckel()') is null then return; end if;   -- 20261204201900 déjà retirée : rien à rendre
  execute $f$
create or replace function public.netz_eskalation_ketten()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  r record;
  v jsonb := '{}'::jsonb;
  v_k jsonb;
  v_ab text[] := '{}';   -- lot A1 : les Abläufe dont une chaîne avec vertretung / gf est jugée dans cette lecture (au plus netz_eskalation_deckel())
begin
  for r in
    select a.id ablauf_id, (s ->> 'nr')::int nr, coalesce(ks.kette, ka.kette) kette
      from public.tagesbericht_ablaeufe a
      cross join lateral jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
      left join public.netz_eskalation_ketten ks on ks.ablauf_id = a.id and ks.nr = (s ->> 'nr')::int
      left join public.netz_eskalation_ketten ka on ka.ablauf_id = a.id and ka.nr = 0
     where a.archiviert_am is null and (s ->> 'nr') ~ '^[1-8]$' and coalesce(ks.kette, ka.kette) is not null
     order by a.id collate "C", 2
  loop
    v_k := r.kette;
    continue when public.netz_eskalation_pruefen(v_k) is not null;   -- une forme illisible : l'échelle d'hier (dans le doute)
    -- garde-fou : rappeler ou prévenir la Leitung, rien d'autre. Le juge n'est appelé que si la chaîne a vertretung ou gf (sinon
    -- le filtre ne retire rien : même résultat, sans le coût du juge par étape)
    if exists (select 1 from jsonb_array_elements(v_k) x where x ->> 'palier' not in ('erinnerung', 'leitung')) then   -- lot A1 : PLAFOND — le juge (≈ 4 ms par étape) ne court que pour netz_eskalation_deckel() Abläufe par lecture
      if r.ablauf_id = any (v_ab) then null;   -- lot A1 : Ablauf déjà compté
      elsif coalesce(array_length(v_ab, 1), 0) < public.netz_eskalation_deckel() then v_ab := v_ab || r.ablauf_id;   -- lot A1 : compté (ordre des ids, collate "C")
      else   -- lot A1 : au-delà du plafond (table écrite hors Übernehmen) — dans le doute : rappeler ou prévenir la Leitung, rien d'autre, SANS appeler le juge
        v_k := (select jsonb_agg(x.e order by x.o) from jsonb_array_elements(v_k) with ordinality x(e, o)   -- lot A1
                 where x.e ->> 'palier' in ('erinnerung', 'leitung'));   -- lot A1
        continue when v_k is null;   -- lot A1
      end if;   -- lot A1
    end if;   -- lot A1
    if exists (select 1 from jsonb_array_elements(v_k) x where x ->> 'palier' not in ('erinnerung', 'leitung')) then
      if public.netz_reglage_schutz(r.ablauf_id, r.nr) is not null then
        v_k := (select jsonb_agg(x.e order by x.o) from jsonb_array_elements(v_k) with ordinality x(e, o)
                 where x.e ->> 'palier' in ('erinnerung', 'leitung'));
        continue when v_k is null;
      end if;
    end if;
    v := v || jsonb_build_object(r.ablauf_id || '#' || r.nr::text, v_k);
  end loop;
  return v;
end;
$$;
$f$;
  execute 'revoke all on function public.netz_eskalation_ketten() from public, anon, authenticated';
  execute 'grant execute on function public.netz_eskalation_ketten() to service_role';
end
$da$;
