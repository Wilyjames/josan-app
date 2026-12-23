-- =============================================================================
-- 20261223305000 · JOSAN HANDELN 6 — « AUFGABE ZUWEISEN » ET « FAHRZEUG ZUORDNEN » : JOSAN LES FAIT APRÈS LE OUI (décidé le 23.12.,
-- docs/plan-1217/compte4/DECISIONS-1223.md)
-- =============================================================================
-- CONSTAT : ces deux lignes du catalogue sont au niveau 1 (« Entscheidung ») ; Josan ne pouvait qu'ouvrir l'écran.
-- CE QUE ÇA POSE : leur niveau 3, « prépare et attend un Ja » (jamais 4 : rien ne part seul). Un niveau déjà à 3 ou plus reste ; une ligne
-- dont la limite est plus basse reste aussi, et le dit. Tracé comme un réglage de la Geschäftsführung (zwilling_regler_verlauf).
-- Réglable ensuite dans la Zwilling-Steuerung, comme avant. Aucune clé, aucune donnée de personne.
-- INVERSE : supabase/rollback/20261223305000_josan_stufe_zuweisen_1223_inverse.sql. Rejouable.
-- BANC : src/__tests__/josan-handeln-1223/stufe-zuweisen-pglite.test.js
-- =============================================================================
do $$
declare
  v_id text;
  v_alt int;
begin
  foreach v_id in array array['9963932999', '0cbe5a38d1'] loop
    if not exists (select 1 from public.zwilling_katalog where id = v_id) then
      raise notice 'Zeile % fehlt im Katalog: nichts gesetzt', v_id; continue;
    end if;
    v_alt := public.zwilling_autonomie_stufe(v_id);
    if v_alt >= 3 then continue; end if;
    if public.zwilling_autonomie_grenze(v_id) < 3 then
      raise notice 'Zeile % : Grenze unter 3, bleibt bei %', v_id, v_alt; continue;
    end if;
    insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, grund, von, von_profil)
    values ('autonomie', v_id, jsonb_build_object('stufe', v_alt, 'zeile', (select a.stufe from public.zwilling_autonomie a where a.katalog_id = v_id)),
            jsonb_build_object('stufe', 3), 'Entscheidung 23.12.2026: Josan führt es nach dem Ja aus (20261223305000)', null, 'chefin');
    insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am, geaendert_von) values (v_id, 3, now(), null)
    on conflict (katalog_id) do update set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
  end loop;
end $$;
