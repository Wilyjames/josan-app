-- =============================================================================
-- 20261223639000 · SRV2-SCHNELL (23.12.2026, compte 4 ; vu en staging par COORD2 : délai dépassé pour Einsatzleitung et Lohn) — LE OUI / NON DU MÉDICAL, UN JUGEMENT PAR TRANCHE.
-- ÉCRITE SEULEMENT : COORD2 la pose. AUCUNE RÉPONSE NE CHANGE, aucun droit : la règle (motifs, fonctions, exceptions) est celle d'hier, au mot près.
-- CONSTAT : l'app pose jusqu'à 2 000 questions (personne × jour) ; chacune relisait toutes les pièces de la personne, et la liste des réponses était recopiée à chaque ajout.
-- CORRECTIF : le jour n'entre dans la règle que par « échéance >= jour ». Entre deux échéances d'une personne le jugement est donc le même : calculé une fois par tranche.
-- RIEN N'EST GARDÉ après l'appel. GARDE : corps inattendu (md5) → laissé tel quel, avec un avertissement.
-- ROLLBACK : supabase/rollback/20261223639000_planbar_medizin_tranchen_1223_inverse.sql · BANC : src/__tests__/srv2-schnell2-1223/planbar-medizin.test.js
-- =============================================================================
do $m639$
declare
  v_oid regprocedure := to_regprocedure('public.planbar_medizinisch(jsonb)');
  v_md5 text := (select md5(replace(p.prosrc, E'\r', '')) from pg_catalog.pg_proc p where p.oid = v_oid);
  v_def text;
begin
  if v_md5 = 'eaf19ba3934f1e35aed6cf11f073b649' then return; end if;   -- déjà posé
  if v_md5 is distinct from 'c35fc4d9fce37809ecbd8d34671781ed' then raise warning '20261223639000 : public.planbar_medizinisch(jsonb) n''est pas le corps attendu (md5 %), laissée telle quelle', v_md5; return; end if;
  v_def := replace(pg_catalog.pg_get_functiondef(v_oid), E'\r', '');
  execute replace(replace(replace(replace(v_def, $a639$  v_n      int := 0;
begin
$a639$, $b639$  v_n      int := 0;
  v_leute  text[] := '{}';   -- 639000 : les personnes déjà vues dans cet appel
  v_kanten text[] := '{}';   -- 639000 : pour chacune, les échéances de ses pièces (dates différentes, dans l'ordre)
  v_faelle text[] := '{}';   -- 639000 : « personne:nombre d'échéances passées » déjà jugés
  v_urteile jsonb[] := '{}'; -- 639000 : leurs motifs
  v_antw   jsonb[] := '{}';
  v_i      int;
  v_fall   text;
begin
$b639$), $a639$    v_gr := '[]'::jsonb;
$a639$, $b639$    v_gr := '[]'::jsonb;
    -- 639000 : entre deux échéances d'une personne, son jugement est le même chaque jour (le jour n'entre dans la règle que par « échéance >= jour »).
    -- On le calcule une fois par personne et par tranche, avec la règle ci-dessous, inchangée ; hier : une fois par question.
    v_i := array_position(v_leute, v_ma);
    if v_i is null then
      v_leute := v_leute || v_ma; v_i := cardinality(v_leute);
      v_kanten := v_kanten || (select coalesce(array_agg(distinct x.k order by x.k), '{}')::text
                                 from (select public.app_state_js_tag(e -> 'ablaufAm') k from jsonb_array_elements(coalesce(v_docs -> v_ma, '[]'::jsonb)) e) x where x.k is not null);
    end if;
    v_fall := v_i || ':' || (select count(*) from unnest(v_kanten[v_i]::date[]) k where k < v_tag);
    v_i := array_position(v_faelle, v_fall);
    if v_i is not null then v_gr := v_urteile[v_i]; else
$b639$), $a639$    v_gr := coalesce((select jsonb_agg(distinct g) from jsonb_array_elements(v_gr) g), '[]'::jsonb);
    v_aus := v_aus || jsonb_build_array(jsonb_build_object($a639$, $b639$    v_gr := coalesce((select jsonb_agg(distinct g) from jsonb_array_elements(v_gr) g), '[]'::jsonb);
    v_faelle := v_faelle || v_fall; v_urteile := v_urteile || v_gr;
    end if;   -- 639000
    v_antw := v_antw || (jsonb_build_object($b639$), $a639$               'planbar', jsonb_array_length(v_gr) = 0, 'gruende', v_gr));
  end loop;
  return v_aus;$a639$, $b639$               'planbar', jsonb_array_length(v_gr) = 0, 'gruende', v_gr));
  end loop;
  return to_jsonb(v_antw);   -- 639000 : hier la liste entière était recopiée à chaque réponse$b639$);
end
$m639$;
