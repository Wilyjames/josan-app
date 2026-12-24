-- =============================================================================
-- INVERSE de 20261220700300_v2_dossier_statistik_1220 : le retour écrit avec le texte d'origine (docs/plan-1217/compte3/besoins/concept-v2-dossier-statistik-1220-inverse.sql).
-- S'ARRÊTE si des données ont été saisies : rien n'est effacé. NE PAS JOUER EN PRODUCTION.
-- =============================================================================
do $wache$
declare v boolean := false;
begin
  if to_regclass('public.zwilling_entscheidung_bezuege') is not null then execute 'select exists (select 1 from public.zwilling_entscheidung_bezuege)' into v; end if;
  if v then raise exception '20261220700300 : es gibt erfasste Daten, der Rückbau hält an'; end if;
end
$wache$;
drop function if exists public.zwilling_entscheidung_bezuege_lesen(text[]);
drop function if exists public.zwilling_entscheidung_bezug_setzen(text, text, numeric, text, uuid, uuid);
drop function if exists public.v2_dossier_statistik_an();
