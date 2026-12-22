-- ============================================================
--  Inverse de supabase/migrations/20261222124000_vernetzung_d1_nachtrag_1222.sql (C2-ROUGES-SUITE p14-sql, 22.12.2026) : retire les lignes ajoutées, rend aux
--  2 suites leur signal d'avant (seulement si elles portent encore le signal posé par la migration). Idempotent.
--  Une ligne de zwilling_ablauf_kette n'est retirée que si aucun niveau (zwilling_ablauf_stufe) ni plafond (zwilling_ablauf_deckel)
--  ne la vise : ces lignes-là sont des données posées par quelqu'un, l'inverse ne les efface jamais (la ligne reste alors).
--  À jouer APRÈS l'inverse de 20261222124100 (qui retire d'abord les plafonds de ces Abläufe).
-- ============================================================
delete from public.zwilling_ablauf_kette where ablauf_id = 'D1.app.demoLadenModule'
  and not exists (select 1 from public.zwilling_ablauf_stufe x where x.ablauf_id = 'D1.app.demoLadenModule')
  and not exists (select 1 from public.zwilling_ablauf_deckel x where x.ablauf_id = 'D1.app.demoLadenModule');
delete from public.zwilling_ablauf_kette where ablauf_id = 'D1.bestaetigung.erinnerungMitteilungenAblegen'
  and not exists (select 1 from public.zwilling_ablauf_stufe x where x.ablauf_id = 'D1.bestaetigung.erinnerungMitteilungenAblegen')
  and not exists (select 1 from public.zwilling_ablauf_deckel x where x.ablauf_id = 'D1.bestaetigung.erinnerungMitteilungenAblegen');
delete from public.zwilling_ablauf_kette where ablauf_id = 'D1.bestaetigung.wochenprojektionSetzen'
  and not exists (select 1 from public.zwilling_ablauf_stufe x where x.ablauf_id = 'D1.bestaetigung.wochenprojektionSetzen')
  and not exists (select 1 from public.zwilling_ablauf_deckel x where x.ablauf_id = 'D1.bestaetigung.wochenprojektionSetzen');
delete from public.zwilling_ablauf_kette where ablauf_id = 'D1.projekte.planLvGlockeSenden'
  and not exists (select 1 from public.zwilling_ablauf_stufe x where x.ablauf_id = 'D1.projekte.planLvGlockeSenden')
  and not exists (select 1 from public.zwilling_ablauf_deckel x where x.ablauf_id = 'D1.projekte.planLvGlockeSenden');
delete from public.zwilling_ablauf_kette where ablauf_id = 'D1.stammdaten.wochenkontingentSetzen'
  and not exists (select 1 from public.zwilling_ablauf_stufe x where x.ablauf_id = 'D1.stammdaten.wochenkontingentSetzen')
  and not exists (select 1 from public.zwilling_ablauf_deckel x where x.ablauf_id = 'D1.stammdaten.wochenkontingentSetzen');
delete from public.zwilling_ablauf_domaene where ablauf_id = 'D1.app.demoLadenModule';
delete from public.zwilling_ablauf_domaene where ablauf_id = 'D1.bestaetigung.erinnerungMitteilungenAblegen';
delete from public.zwilling_ablauf_domaene where ablauf_id = 'D1.bestaetigung.wochenprojektionSetzen';
delete from public.zwilling_ablauf_domaene where ablauf_id = 'D1.projekte.planLvGlockeSenden';
delete from public.zwilling_ablauf_domaene where ablauf_id = 'D1.stammdaten.wochenkontingentSetzen';
update public.vernetzung_folgen set signal = 'cloche zuweisungStatusNotif woche:true « Ganze Woche bestätigt » an die Einsatzplanung' where von = 'D1.bestaetigung.wocheBestaetigen' and nach = 'D1.durchfuehrung.feststellen' and signal = 'écriture du dernier geste : kv:state:conf (projection v1 via onLegacy après Ganze Woche) (aucun signal hors écran)';
delete from public.vernetzung_kettenende where ablauf_id = 'D1.app.demoLadenModule';
delete from public.vernetzung_kettenende where ablauf_id = 'D1.bestaetigung.erinnerungMitteilungenAblegen';
delete from public.vernetzung_kettenende where ablauf_id = 'D1.bestaetigung.wochenprojektionSetzen';
delete from public.vernetzung_kettenende where ablauf_id = 'D1.projekte.planLvGlockeSenden';
delete from public.vernetzung_kettenende where ablauf_id = 'D1.stammdaten.wochenkontingentSetzen';
