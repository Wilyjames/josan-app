-- =============================================================================
-- 20261204201900 · ZWILLING — LE PLAFOND DES CHAÎNES AVEC VERTRETUNG / GF (M10-A1, 04.12, intégration 4 ; lot G2, clé
-- zwilling:eskalation_1204 — AUCUNE clé neuve : la clé du lot G2 n'a jamais été allumée, sa migration 20261204100050 n'est pas
-- posée ; ce fichier se pose APRÈS elle, dans le même train).
-- BROUILLON M10-A1 — POSÉ PAR M3 SEULEMENT (staging puis prod).
-- Pourquoi : réponse de M3 du 04.12 à la question G2 3 — « oui, plafonne. Le pire cas à 980 ms pour une limite de 1 s ne laisse
--   pas de marge. Vise ≤ 700 ms au pire cas, sur le banc, sans toucher la borne. » Le coût du pire cas est le juge
--   netz_reglage_schutz (lu, jamais modifié), appelé par étape pour chaque chaîne qui porte vertretung / gf, à chaque lecture
--   des chaînes (moteur : une fois par tranche à l'entrée de ⓕ ; verlauf du jumeau ; sans plafond : toutes les étapes de tous
--   les Abläufe).
-- Ce que fait ce fichier (clé AUS : rien — les RPC répondent 55000 avant toute lecture, le moteur ne lit pas les chaînes) :
--  ① netz_eskalation_deckel() → int : le plafond, 3 Abläufe (interne, service_role ; une valeur, changée par une migration).
--  ② netz_eskalation_garde : le corps EN VIGUEUR (20261204100050) À L'OCTET + les lignes « -- lot A1 » : une chaîne avec
--     vertretung / gf est refusée (22023, texte lisible) quand 3 AUTRES Abläufe non archivés en portent déjà une — à
--     l'Übernehmen comme au Zurücksetzen (les deux passent par cette garde) ; sous le verrou de l'écriture. Une chaîne sans
--     vertretung / gf (rappeler, prévenir la Leitung) n'est JAMAIS plafonnée. Retirer une chaîne : jamais refusé.
--  ③ netz_eskalation_ketten() : le corps EN VIGUEUR (20261204100050) À L'OCTET + les lignes « -- lot A1 » : la lecture (moteur
--     et jumeau, la même) ne juge que les 3 premiers Abläufe (ordre des ids) qui portent vertretung / gf ; au-delà (table
--     écrite hors Übernehmen) : vertretung / gf retirés SANS appeler le juge (dans le doute : rappeler ou prévenir la Leitung).
--     Tant que la garde ② tient, la lecture ne retire rien de plus qu'hier : les Abläufe comptés par la lecture sont parmi
--     ceux que compte la garde.
-- Le moteur (netz_motor_ticken) et le verlauf (netz_zwilling_verlauf) ne sont PAS redéfinis : ils appellent ③.
-- Mêmes droits (service_role), search_path '', SECURITY DEFINER. Aucune table, aucune donnée, 0 DELETE, aucune paie lue.
-- Inverse : supabase/rollback/20261204201900_netz_eskalation_deckel_inverse.sql (JAMAIS JOUÉ D'OFFICE ; refuse 55000 sous la
--   clé ; à jouer AVANT l'inverse de 20261204100050, qui fait tomber les fonctions de l'escalade).
-- Banc : src/modules/tagesbericht/__tests__/netz-eskalation-deckel-1204-pglite.test.js
-- =============================================================================
do $vor$
begin
  if to_regprocedure('public.netz_eskalation_ketten()') is null or to_regprocedure('public.netz_eskalation_garde(text,integer,jsonb)') is null then
    raise exception '20261204201900 : 20261204100050 (lot G2) doit être posée avant' using errcode = '55000';
  end if;
end
$vor$;

-- ① le plafond --------------------------------------------------------------------------------
create or replace function public.netz_eskalation_deckel()
returns int
language sql
immutable
security definer
set search_path = ''
as $$
  select 3;
$$;
revoke all on function public.netz_eskalation_deckel() from public, anon, authenticated;
grant execute on function public.netz_eskalation_deckel() to service_role;

-- ② la garde : le corps de 20261204100050 à l'octet + les lignes « -- lot A1 » ------------------------------------
create or replace function public.netz_eskalation_garde(p_ablauf text, p_nr int, p_kette jsonb)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_f text;
  v_s text;
  v_n int;   -- lot A1 : les AUTRES Abläufe (non archivés) qui portent déjà une chaîne avec vertretung / gf
begin
  if p_kette is null then return; end if;   -- sans chaîne propre : l'échelle d'hier (ou celle de l'Ablauf, déjà jugée)
  v_f := public.netz_eskalation_pruefen(p_kette);
  if v_f is not null then
    raise exception 'Entwurf ungültig: %', v_f using errcode = '22023';
  end if;
  if exists (select 1 from jsonb_array_elements(p_kette) x where x ->> 'palier' not in ('erinnerung', 'leitung')) then
    v_s := public.netz_eskalation_schutz(p_ablauf, p_nr);
    if v_s is not null then
      raise exception 'Nicht freigegeben (%): hier darf die Kette nur erinnern oder die Leitung informieren — ein Mensch entscheidet', v_s
        using errcode = '22023';
    end if;
  end if;
  if exists (select 1 from jsonb_array_elements(p_kette) x where x ->> 'palier' not in ('erinnerung', 'leitung')) then   -- lot A1 : PLAFOND (réponse M3 04.12, G2 3) — au plus netz_eskalation_deckel() Abläufe avec vertretung / gf
    perform pg_advisory_xact_lock(hashtext('netz_eskalation_versionen'));   -- lot A1 : le même verrou que l'écriture (deux Übernehmen à la fois ne dépassent pas le plafond)
    select count(distinct k.ablauf_id) into v_n   -- lot A1
      from public.netz_eskalation_ketten k   -- lot A1
      join public.tagesbericht_ablaeufe a on a.id = k.ablauf_id and a.archiviert_am is null   -- lot A1
     where k.ablauf_id is distinct from p_ablauf   -- lot A1
       and exists (select 1 from jsonb_array_elements(case when jsonb_typeof(k.kette) = 'array' then k.kette else '[]'::jsonb end) x   -- lot A1
                    where x ->> 'palier' not in ('erinnerung', 'leitung'));   -- lot A1
    if v_n >= public.netz_eskalation_deckel() then   -- lot A1
      raise exception 'Höchstens % Abläufe dürfen Vertretung oder GF in der Kette haben (jetzt: %) — zuerst bei einem anderen Ablauf entfernen oder nur erinnern / die Leitung informieren', public.netz_eskalation_deckel(), v_n   -- lot A1
        using errcode = '22023';   -- lot A1
    end if;   -- lot A1
  end if;   -- lot A1
end;
$$;
revoke all on function public.netz_eskalation_garde(text, int, jsonb) from public, anon, authenticated;
grant execute on function public.netz_eskalation_garde(text, int, jsonb) to service_role;

-- ③ la lecture : le corps de 20261204100050 à l'octet + les lignes « -- lot A1 » ---------------------------------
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
revoke all on function public.netz_eskalation_ketten() from public, anon, authenticated;
grant execute on function public.netz_eskalation_ketten() to service_role;
