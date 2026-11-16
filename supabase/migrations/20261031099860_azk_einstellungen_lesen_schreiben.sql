-- =============================================================================
-- K1-AZK (30.10.2026) — state:azkeinstellungen : DIE AZK-EINSTELLUNGEN DES
-- LOHNMANAGERS, MIT DENSELBEN RECHTEN WIE state:azkkorrektur.
-- =============================================================================
-- Inhaber : « n'oublie pas les Einstellungen du AZK, avec le Grundlohn usw. »
-- Der Client (src/modules/lohn/azkEinstellungen.js) führt eine LISTE
-- append-only { id, ziel, name, ab, werte, grund, akteur, ts, zurueckgenommen } :
-- Soll (Wochenstunden, Arbeitstage ; die Tagesreferenz bleibt die der ÜZ-Regel), Startsaldo, Grenzen,
-- Grundlohn-Art — je Mitarbeiter (maId) und als Standard, « gültig ab ».
-- Personenbezogene Daten der Paie, wie die Korrekturen.
--
-- LESEN : dieselbe Zeile wie state:azkkorrektur (20261027001300) — eine
-- SCHARFE Zeile in app_state_lesematrix, Recht lohn.select. Wer die
-- Korrekturen liest, liest die Einstellungen ; sonst niemand.
-- SCHREIBEN : dieselbe Zeile wie state:azkkorrektur (20261022233000) —
-- app_state_schreibmatrix, Bereich lohn (Client : torWache("lohn")).
-- Kein neues Recht, kein bestehendes Recht geändert, keine Daten umgeschrieben.
--
-- Rejouable : on conflict.
-- ROLLBACK :
--   delete from public.app_state_lesematrix where grundschluessel = 'state:azkeinstellungen';
--   delete from public.app_state_schreibmatrix where grundschluessel = 'state:azkeinstellungen';
-- =============================================================================

insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
  ('state:azkeinstellungen', 'lohn')
on conflict (grundschluessel, bereich) do nothing;

insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:azkeinstellungen', 'lohn.select', true,
   'K1-AZK 30.10.2026 : AZK-Einstellungen (Soll, Startsaldo, Grenzen, Grundlohn-Art je maId und Standard). Gleiche Leserechte wie state:azkkorrektur (lohn.select, scharf).')
on conflict (grundschluessel) do update
  set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;
