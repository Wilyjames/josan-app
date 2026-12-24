-- =============================================================================
-- 20261224013200 · JUMEAU-3 (24.12.2026) — LA CORBEILLE DU MATERIAL RESTE HORS DE
-- LA PART DU MITARBEITER.
--
-- Le client range un article supprimé et le journal remis à zéro dans
-- state:material.papierkorb (clé material:papierkorb_1224) : des mouvements avec
-- le nom de qui a pris quoi. La part du Mitarbeiter retire des champs nommés
-- (vorschlagEntscheidungen, miete) : un champ neuf y serait visible. Il est retiré
-- comme `miete`. Le bureau lit la ligne entière, comme aujourd'hui.
-- Aucune ligne de la maison touchée, aucun droit changé. Rejouable.
-- À POSER AVANT d'allumer la clé. Retour : supabase/rollback/…_inverse.sql.
-- =============================================================================
do $do$
declare v_def text := pg_get_functiondef('public.app_state_ma_material_sicht(jsonb, text, text)'::regprocedure);
begin
  if position('- ''papierkorb''' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, '- ''miete''', ''))) / length('- ''miete''') <> 1 then
    raise exception 'papierkorb material : le motif « miete » de app_state_ma_material_sicht est introuvable ou multiple' using errcode = 'P0001';
  end if;
  execute replace(v_def, '- ''miete''', '- ''miete'' - ''papierkorb''');
  if to_regclass('public.kv_lese_teil') is not null then
    update public.kv_lese_teil set kv_version = -1
     where public.app_state_grundschluessel(schluessel) = 'state:material' and kv_version <> -1;
  end if;
end
$do$;
