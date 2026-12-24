-- =============================================================================
-- INVERSE de 20261220700100_v2_dossier_phasen_1220 : le retour écrit avec le texte d'origine (docs/plan-1217/compte3/besoins/concept-v2-dossier-phasen-1220_inverse.sql).
-- S'ARRÊTE si des données ont été saisies : rien n'est effacé. NE PAS JOUER EN PRODUCTION.
-- =============================================================================
do $wache$
declare v boolean := false;
begin
  if to_regclass('public.zwilling_entscheidung_phasen') is not null then execute 'select exists (select 1 from public.zwilling_entscheidung_phasen)' into v; end if;
  if v then raise exception '20261220700100 : es gibt erfasste Daten, der Rückbau hält an'; end if;
end
$wache$;
drop function if exists public.zwilling_entscheidung_phasen_lesen(text[]);
drop function if exists public.zwilling_entscheidung_phase_notieren(text, text, text);
drop function if exists public.v2_dossier_phasen_pfeil(text, text);
drop function if exists public.v2_dossier_phasen_an();
drop table if exists public.zwilling_entscheidung_phasen;
