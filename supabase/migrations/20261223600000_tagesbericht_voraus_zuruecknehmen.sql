-- =============================================================================
-- 20261223600000 · SRV1-FEHLER (23.12.2026) — UNE ABSENCE POSÉE D'AVANCE SE RETIRE.
-- =============================================================================
-- Production, 22.12. : tagesbericht_tag_schreiben → 400 « Im Voraus nur Urlaub oder Frei … » (2×). L'écran propose
-- « — kein Status — » pour un jour futur ; le serveur le refusait toujours : un Urlaub posé par erreur sur son propre
-- jour ne pouvait plus être retiré.
-- Une seule condition change, par greffe sur le corps EN VIGUEUR : pour un jour futur, « sans statut » passe quand SON
-- jour existe déjà (le retrait) ; un jour neuf sans statut, une heure, un texte, un autre statut : 22023 comme hier.
-- La ligne reste, l'ancien statut va dans korrekturen (comme tout changement). Droits, signature, grants : inchangés.
-- INVERSE : supabase/rollback/20261223600000_tagesbericht_voraus_zuruecknehmen_inverse.sql
-- =============================================================================
do $do$
declare
  v_ziel constant regprocedure := to_regprocedure('public.tagesbericht_tag_schreiben(date, jsonb, integer)');
  v_alt  constant text := '(v_status is null or v_status not in (''urlaub'', ''frei'') or v_von is not null';
  v_neu  constant text := '((v_status is null and not exists (select 1 from public.tagesbericht_tage g0 where g0.profil_id = ich and g0.datum = p_datum and g0.archiviert_am is null)) /* 600000 */ or v_status not in (''urlaub'', ''frei'') or v_von is not null';
  v_def  text;
begin
  if v_ziel is null then raise exception '20261223600000 : tagesbericht_tag_schreiben fehlt' using errcode = 'P0001'; end if;
  v_def := pg_get_functiondef(v_ziel);
  if strpos(v_def, '/* 600000 */') > 0 then return; end if;   -- déjà greffé
  if (length(v_def) - length(replace(v_def, v_alt, ''))) / length(v_alt) <> 1 then
    raise exception '20261223600000 : unbekannte Fassung von tagesbericht_tag_schreiben, nichts geändert' using errcode = 'P0001';
  end if;
  execute replace(v_def, v_alt, v_neu);
end
$do$;
