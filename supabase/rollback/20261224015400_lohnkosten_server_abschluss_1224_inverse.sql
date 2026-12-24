-- Inverse de 20261224015400 : la liste de 20261224009200. Aucune donnée ne change.
create or replace function public.lohnkosten_server_schluessel()
returns text[] language sql immutable set search_path = '' as $$
  select array['app:stammdaten', 'state:lohnsaetze', 'state:lohnkonfig', 'state:lohnsonderfall', 'state:ist', 'state:anwesen', 'state:durchfuehrung', 'state:antraege',
    'state:conf', 'state:conf2', 'state:zeitbefunde', 'state:verwaltung', 'state:buero', 'state:buerokonfig', 'state:nachweis', 'state:azkkorrektur', 'state:azkeinstellungen']
$$;
