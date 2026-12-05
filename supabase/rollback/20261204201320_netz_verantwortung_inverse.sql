-- =============================================================================
-- INVERSE de 20261204201320_netz_verantwortung.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["zwilling:eskalation_verantwortung_1204"] = "an".
-- REFUSE (55000) aussi tant que netz_motor_ticken ou netz_motor_ausfuehren appellent encore netz_verantwortung_empfaenger (les
--    trois lignes « -- lot T17 » du moteur) : retirer d'abord ces lignes (l'inverse de la migration qui les a posées), sinon le
--    moteur appellerait une fonction tombée.
-- ① netz_eskalation_ketten() reprend le corps de 20261204100050 (lot G2) À L'OCTET (copie exacte ci-dessous, sans la ligne du lot T17) ;
--    SEULEMENT si le corps en place est encore celui de 201320 (il appelle netz_verantwortung_marken) ; sinon gardé (R1, M10-A16c) ;
-- ② les fonctions neuves tombent ; les TABLES RESTENT (état et historique « qui, quand, pourquoi » gardés) et se relisent au
--    re-aller (create table if not exists). Sans les fonctions, aucune ligne de netz_eskalation_verantwortung n'a plus d'effet.
--    0 DELETE.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'zwilling:eskalation_verantwortung_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204201320 refusé : zwilling:eskalation_verantwortung_1204 est an' using errcode = '55000';
  end if;
  if exists (select 1 from pg_catalog.pg_proc p
              where p.oid in (to_regprocedure('public.netz_motor_ticken()'), to_regprocedure('public.netz_motor_ausfuehren(uuid,text)'))
                and strpos(p.prosrc, 'netz_verantwortung_empfaenger(') > 0) then
    raise exception 'Inverse 20261204201320 refusé : le moteur appelle encore netz_verantwortung_empfaenger (retirer d''abord ses lignes « lot T17 »)' using errcode = '55000';
  end if;
end
$inv$;

-- ① les chaînes en vigueur, telles que 20261204100050 les pose (le corps d'hier, à l'octet)
-- M10-A16c (04.12, intégration 6, relecture M40-R2 §15 R1) : réécrit SEULEMENT si le corps en place appelle encore
-- netz_verantwortung_marken (= le corps de 201320, la ligne du lot T17). Si 20261204201900 / 201910 ont reposé ketten après 201320
-- et que l'inverse de 201950 l'a rendu à leur corps (sans la ligne T17), ce corps est GARDÉ tel quel (hier : réécrit sans
-- condition au corps de 100050, ce qui effaçait le plafond 201900 et le jugement par Ablauf 201910 au retrait de T17 seul).
do $ketten$
begin
  if strpos(coalesce((select p.prosrc from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.netz_eskalation_ketten()')), ''),
            'netz_verantwortung_marken(') > 0 then
    execute $ddl$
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
$ddl$;
    revoke all on function public.netz_eskalation_ketten() from public, anon, authenticated;
    grant execute on function public.netz_eskalation_ketten() to service_role;
  end if;
end
$ketten$;

-- ② les fonctions neuves tombent (les tables restent)
drop function if exists public.netz_verantwortung_zurueck(int, text);
drop function if exists public.netz_verantwortung_anwenden(jsonb, text, int, jsonb);
drop function if exists public.netz_verantwortung_lesen();
drop function if exists public.netz_verantwortung_marken();
drop function if exists public.netz_verantwortung_empfaenger(text, text, date, uuid[]);
drop function if exists public.netz_verantwortung_ziel(text);
drop function if exists public.netz_verantwortung_erlaubt(text, text);
drop function if exists public.netz_verantwortung_wer();
drop function if exists public.netz_verantwortung_an();
drop function if exists public.netz_verantwortung_motor();
drop function if exists public.netz_verantwortung_schalter();
