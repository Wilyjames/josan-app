-- =============================================================================
-- 20261204201910 · ZWILLING — G2 : JUGER UNE FOIS PAR ABLAUF (M10-A1b, 04.12, intégration 5 ; lot G2, clé zwilling:eskalation_1204
-- — AUCUNE clé neuve ; se pose APRÈS 20261204201900, dans le même train).
-- BROUILLON M10-A1b — POSÉ PAR M10 APRÈS GO DE M3 (staging puis prod).
-- Pourquoi : décision M10 n° 50 (04.12) — pire cas G2 ≤ 700 ms visé ; « juger une fois par Ablauf », optimisation SANS
--   changement de comportement, banc d'égalité avant / après ; aucune borne relevée.
-- Ce que fait ce fichier : SEULE netz_eskalation_ketten() est redéfinie — le corps EN VIGUEUR (20261204201900) À L'OCTET + les
--   lignes « -- lot A1b » : avant d'appeler le juge netz_reglage_schutz (20261204100040, lu, jamais modifié) étape par étape,
--   la partie « Ablauf » du juge est lue UNE fois par Ablauf : netz_schutz_klasse_von(Ablauf, null, null). Si elle n'est pas
--   « frei », le juge refuserait chaque étape de cet Ablauf (il ne rend null que si la classe de l'étape est « frei », et
--   netz_schutz_klasse_von ne rend « frei » pour une étape que si l'Ablauf parent est « frei ») : vertretung / gf sont retirés
--   SANS l'appeler — exactement le retrait d'avant. Sinon (Ablauf « frei », fonction absente, erreur) : le juge par étape, comme
--   avant. Même résultat à l'octet (banc d'égalité md5) ; le moteur et le verlauf appellent cette lecture, ils ne sont pas
--   redéfinis.
-- Clé AUS : rien ne change (le moteur ne lit pas les chaînes ; les RPC répondent 55000).
-- Mêmes droits (service_role), search_path '', SECURITY DEFINER. Aucune table, aucune donnée, 0 DELETE, aucune paie lue.
-- Inverse : supabase/rollback/20261204201910_netz_eskalation_ablauf_inverse.sql (JAMAIS JOUÉ D'OFFICE ; refuse 55000 sous la
--   clé ; à jouer AVANT l'inverse de 20261204201900).
-- Banc : src/modules/tagesbericht/__tests__/netz-eskalation-ablauf-1204-pglite.test.js
-- =============================================================================
do $vor$
begin
  if to_regprocedure('public.netz_eskalation_ketten()') is null or to_regprocedure('public.netz_eskalation_deckel()') is null then
    raise exception '20261204201910 : 20261204201900 (plafond G2) doit être posée avant' using errcode = '55000';
  end if;
end
$vor$;

-- la lecture : le corps de 20261204201900 à l'octet + les lignes « -- lot A1b » -------------------------------------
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
  v_pa text;   -- lot A1b : l'Ablauf du dernier pré-test
  v_pk text;   -- lot A1b : sa classe d'Ablauf (netz_schutz_klasse_von(Ablauf, null, null)) ; null = pas de pré-test, le juge par étape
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
    if exists (select 1 from jsonb_array_elements(v_k) x where x ->> 'palier' not in ('erinnerung', 'leitung')) then   -- lot A1b : JUGER UNE FOIS PAR ABLAUF (décision M10 n° 50) — la partie « Ablauf » du juge, une fois par Ablauf
      if r.ablauf_id is distinct from v_pa then   -- lot A1b : premier pas de cet Ablauf dans la lecture (lignes triées par Ablauf)
        v_pa := r.ablauf_id;   -- lot A1b
        v_pk := null;   -- lot A1b
        if to_regprocedure('public.netz_schutz_klasse_von(text,integer,text)') is not null then   -- lot A1b : la même condition que le juge pour lire la classe
          begin   -- lot A1b
            v_pk := public.netz_schutz_klasse_von(r.ablauf_id, null, null);   -- lot A1b : la classe de l'Ablauf SEUL (sans étape)
          exception when others then v_pk := null;   -- lot A1b : pas de réponse → le juge par étape, comme avant
          end;   -- lot A1b
        end if;   -- lot A1b
      end if;   -- lot A1b
      if v_pk is not null and v_pk <> 'frei' then   -- lot A1b : Ablauf non « frei » explicite → le juge refuse CHAQUE étape (son seul « null » exige la classe « frei » de l'étape, qui exige l'Ablauf « frei ») : le même retrait, sans l'appeler
        v_k := (select jsonb_agg(x.e order by x.o) from jsonb_array_elements(v_k) with ordinality x(e, o)   -- lot A1b
                 where x.e ->> 'palier' in ('erinnerung', 'leitung'));   -- lot A1b
        continue when v_k is null;   -- lot A1b
      end if;   -- lot A1b
    end if;   -- lot A1b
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
revoke all on function public.netz_eskalation_ketten() from public, anon, authenticated;
grant execute on function public.netz_eskalation_ketten() to service_role;
