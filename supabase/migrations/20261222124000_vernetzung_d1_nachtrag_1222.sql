-- ============================================================
--  C2-ROUGES-SUITE p14-sql (22.12.2026) — D1 réassemblé (d1-zusammenfuehren : 476 → 488 gestes, catalogue 700 → 705 Abläufe).
--  Les migrations POSÉES 20261217120300 (kette), 20261217120500 (wirkung), 20261217120600 (ereignis), 20261217120700 (luecken)
--  sont régénérées par leurs scripts (scripts/vernetzung/*-bauen.mjs --check 0) ; posées, elles ne se rejouent pas. Ce fichier
--  porte À LA BASE exactement leur différence, et rien d'autre : 15 lignes nouvelles, 1 signal de suite modifié.
--  Uniquement des INSERT … ON CONFLICT DO UPDATE (les mêmes que les fichiers posés) : rejouable, idempotent.
--  Aucune fonction, aucune table, aucune colonne, aucun DELETE. Aucune donnée de paie (paie = false partout).
--  Inverse : supabase/rollback/20261222124000_vernetzung_d1_nachtrag_1222_inverse.sql. Contrôle avant/après : docs/plan-1217/controle/P14-SQL-VERGLEICH.md (bus).
-- ============================================================
-- public.zwilling_ablauf_kette : 5 ligne(s) nouvelle(s), 0 modifiée(s) — comme 20261217120300_vernetzung_kette.sql régénéré (même ON CONFLICT)
insert into public.zwilling_ablauf_kette (ablauf_id, kette, paie) values
  ('D1.app.demoLadenModule', null, false),
  ('D1.bestaetigung.erinnerungMitteilungenAblegen', null, false),
  ('D1.bestaetigung.wochenprojektionSetzen', null, false),
  ('D1.projekte.planLvGlockeSenden', null, false),
  ('D1.stammdaten.wochenkontingentSetzen', null, false)
on conflict (ablauf_id) do update set kette = excluded.kette, paie = excluded.paie;

-- public.zwilling_ablauf_domaene : 5 ligne(s) nouvelle(s), 0 modifiée(s) — comme 20261217120500_vernetzung_wirkung.sql régénéré (même ON CONFLICT)
insert into public.zwilling_ablauf_domaene (ablauf_id, domaene) values
  ('D1.app.demoLadenModule', 'plan'),
  ('D1.bestaetigung.erinnerungMitteilungenAblegen', 'plan'),
  ('D1.bestaetigung.wochenprojektionSetzen', 'plan'),
  ('D1.projekte.planLvGlockeSenden', 'projekte'),
  ('D1.stammdaten.wochenkontingentSetzen', 'verw')
on conflict (ablauf_id) do update set domaene = excluded.domaene;

-- public.vernetzung_folgen : 0 ligne(s) nouvelle(s), 1 modifiée(s) — comme 20261217120600_vernetzung_ereignis.sql régénéré (même ON CONFLICT)
insert into public.vernetzung_folgen (von, nach, schritt, paie, signal) values
  ('D1.bestaetigung.wocheBestaetigen', 'D1.durchfuehrung.feststellen', 'durchfuehrung.durchgefuehrtFesthalten', false, 'écriture du dernier geste : kv:state:conf (projection v1 via onLegacy après Ganze Woche) (aucun signal hors écran)')
on conflict (von, nach) do update set schritt = excluded.schritt, paie = excluded.paie, signal = excluded.signal;

-- public.vernetzung_kettenende : 5 ligne(s) nouvelle(s), 0 modifiée(s) — comme 20261217120700_vernetzung_luecken.sql régénéré (même ON CONFLICT)
insert into public.vernetzung_kettenende (ablauf_id, domaene) values
  ('D1.app.demoLadenModule', 'plan'),
  ('D1.bestaetigung.erinnerungMitteilungenAblegen', 'plan'),
  ('D1.bestaetigung.wochenprojektionSetzen', 'plan'),
  ('D1.projekte.planLvGlockeSenden', 'projekte'),
  ('D1.stammdaten.wochenkontingentSetzen', 'verw')
on conflict (ablauf_id) do update set domaene = excluded.domaene;
