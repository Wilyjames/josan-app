-- =============================================================================
-- 20261224011700 · K7 (24.12.2026) — UNE TRANCHE DE LA SAUVEGARDE CALCULE LA LISTE DES MORCEAUX UNE SEULE FOIS.
-- CONSTAT : sicherung_export_scheibe (20261224005900) appelle sicherung_export_stuecke() deux fois (le morceau, puis le nombre de morceaux).
--   La liste se calcule au catalogue, ~660 morceaux, ~8 ms : presque tout le temps d'une tranche.
-- CE QU'IL FAIT : les deux réponses viennent d'UNE lecture. Même signature, mêmes résultats à l'octet, mêmes refus.
-- DROITS : aucun changé (create or replace garde les droits). DONNÉES : aucune lue autrement, aucune écrite. Rejouable.
-- INVERSE : supabase/rollback/20261224011700_sicherung_scheibe_einmal_1224_inverse.sql
-- BANC : src/__tests__/g1-sicherung-1224/sicherung-scheibe-einmal-1224-pglite.test.js
-- =============================================================================
create or replace function public.sicherung_export_scheibe(p_tabelle text, p_nach tid, p_grenze int)
returns table (zeilen text, n int, bytes bigint, letzter tid, fertig boolean)
language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $$
declare c tid; x text; teile text[] := '{}'; b bigint := 0; v_rel oid; v_stuecke int;
begin
  -- UNE lecture de la liste des morceaux : le morceau demandé (son nom exact d'abord) et le nombre de morceaux de la table.
  select (array_agg(e.rel order by (e.stueck = p_tabelle) desc))[1], count(*) filter (where e.tabelle = p_tabelle)
    into v_rel, v_stuecke
    from public.sicherung_export_stuecke() e where e.stueck = p_tabelle or e.tabelle = p_tabelle;
  if p_tabelle is null or v_rel is null then
    raise exception 'T18: Tabelle nicht im Export' using errcode = '42501';
  end if;
  if p_nach is null or p_grenze is null or p_grenze < 1 then
    raise exception 'T18: Scheibe ungültig (nach, grenze)' using errcode = '22023';
  end if;
  if v_stuecke > 1 then
    raise exception 'T18: % hat mehrere Stücke, jedes einzeln lesen', p_tabelle using errcode = '22023';
  end if;
  letzter := p_nach; fertig := true;
  for c in execute format('select t.ctid from %s t where t.ctid > $1 order by t.ctid', v_rel::regclass) using p_nach loop
    execute format('select to_jsonb(t)::text from %s t where t.ctid = $1', v_rel::regclass) into x using c;
    if cardinality(teile) > 0 and b + octet_length(x) + 1 > p_grenze then
      fertig := false;
      exit;
    end if;
    teile := teile || x;
    b := b + octet_length(x) + case when cardinality(teile) > 1 then 1 else 0 end;
    letzter := c;
  end loop;
  zeilen := array_to_string(teile, chr(10)); n := cardinality(teile); bytes := b;
  return next;
end $$;
