-- =============================================================================
--  24.12.2026 — DIE SUMME DES SERVERS KENNT DIE GESCHLOSSENEN MONATE.
--
--  Unter `lohn:abwesend_sofort_1224` zahlt der Lohn eine bestätigte Schicht an einem Tag mit genehmigter Abwesenheit nicht mehr als Arbeit.
--  Ein geschlossener Monat ändert sich dabei nie : dafür muss die Rechnung des Servers (lohnkosten-rechnen) `state:monatsabschluss` lesen.
--  EINZIGE ÄNDERUNG gegenüber 20261224009200 : dieser Schlüssel steht am Ende der Liste. Er wird gelesen und seine Version überwacht.
--  Ohne die Migration : der Server rechnet wie gestern. Keine Daten, wiederholbar ; Signatur, search_path und Rechte gleich.
--  ZURÜCK : supabase/rollback/20261224015400_lohnkosten_server_abschluss_1224_inverse.sql. Bank : src/__tests__/z2-1224/lohnkosten-server-pglite.test.js.
--  Der Autor hat sie NICHT eingespielt.
-- =============================================================================
create or replace function public.lohnkosten_server_schluessel()
returns text[] language sql immutable set search_path = '' as $$
  select array['app:stammdaten', 'state:lohnsaetze', 'state:lohnkonfig', 'state:lohnsonderfall', 'state:ist', 'state:anwesen', 'state:durchfuehrung', 'state:antraege',
    'state:conf', 'state:conf2', 'state:zeitbefunde', 'state:verwaltung', 'state:buero', 'state:buerokonfig', 'state:nachweis', 'state:azkkorrektur', 'state:azkeinstellungen', 'state:monatsabschluss']
$$;
