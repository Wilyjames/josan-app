-- ============================================================
--  L5 paie · EXPORT EN LECTURE SEULE (M3.t40e5, 14.11.2026, ordre B1).
--  Rend UNE ligne : un JSON { typ, le, read_from, keys } avec les clés app_state que la paie
--  lit (mêmes clés que src/modules/lohn/lnAbgleichVergleich.js) et la carte read_from.
--  Transaction READ ONLY : toute écriture serait refusée par Postgres lui-même.
--  La sortie contient des noms et des montants : elle va HORS du bus et hors de tout dépôt git.
--  Aucun DELETE, aucun UPDATE, aucun INSERT, aucun appel de fonction qui écrit.
-- ============================================================
begin transaction isolation level repeatable read read only;
select json_build_object(
  'typ', 'l5-export',
  'le', now(),
  'read_from', (select c.value from public.app_config c where c.key = 'read_from'),
  'keys', coalesce((
    select json_object_agg(s.key, s.value::json)
      from public.app_state s
     where s.value is not null
       and (s.key in ('app:stammdaten', 'state:lohnsaetze', 'state:lohnkonfig', 'state:lohnsonderfall',
                      'state:conf', 'state:conf2', 'state:ist', 'state:antraege', 'state:verwaltung',
                      'state:nachweis', 'state:azkkorrektur', 'state:azkeinstellungen',
                      'state:buero', 'state:buerokonfig', 'plan:index')
            or s.key like 'plan:week:%')
  ), '{}'::json)
)::text;
rollback;
