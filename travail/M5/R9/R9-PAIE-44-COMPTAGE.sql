-- =============================================================================
--  R9 · PAIE 44 — COMPTAGE vp25, LECTURE PURE (17.11.2026, M5)
--  Pour M6. Au staging, puis, si M6 le décide, en PROD (lecture seule).
--  Que des SELECT : aucune écriture, aucun nom, aucun id, aucun montant.
--  Le même bloc est la partie « A comptage » de R9-PAIE-44-JUGE.sql.
--  Lecture : « genommen > 0 SANS tageListe » = comptes qui RESTENT lun–ven
--  (non convertibles, signalés) ; « déjà einheit » et « arbeitstage déjà
--  posés » doivent valoir 0 avant tout allumage.
-- =============================================================================
begin transaction read only;

with v as (select value::jsonb as j from public.app_state where key = 'state:verwaltung'),
     k as (select e.key as ma, e.value as konto from v, jsonb_each(coalesce(v.j -> 'urlaubKonto', '{}'::jsonb)) e),
     d as (select ma, konto,
                  case when konto ->> 'genommen' ~ '^-?[0-9]+([.][0-9]+)?$' then (konto ->> 'genommen')::numeric else 0 end as genommen,
                  case when konto ->> 'uebertrag' ~ '^-?[0-9]+([.][0-9]+)?$' then (konto ->> 'uebertrag')::numeric else 0 end as uebertrag,
                  (select count(*) from jsonb_each(coalesce(konto -> 'gebuchteAntraege', '{}'::jsonb)) g
                    where jsonb_typeof(g.value -> 'tageListe') = 'array' and jsonb_array_length(g.value -> 'tageListe') > 0) as mit_liste
             from k)
select x.k as comptage, x.n as nombre, x.d as sens from (
  select 1 o, 'comptes Urlaub' k, count(*) n, 'urlaubKonto, total' d from d
  union all select 2, 'genommen > 0 SANS aucune tageListe', count(*) filter (where genommen > 0 and mit_liste = 0), 'restent lun–ven, signalés (GRUND_KEINE_LISTE)' from d
  union all select 3, 'genommen > 0 AVEC des tageListe', count(*) filter (where genommen > 0 and mit_liste > 0), 'convertibles (recompte des jours datés)' from d
  union all select 4, 'anspruch saisi', count(*) filter (where coalesce(konto ->> 'anspruch', '') <> ''), 'intouchés, signalés (GRUND_ANSPRUCH_SAISI)' from d
  union all select 5, 'déjà einheit = personne', count(*) filter (where konto ->> 'einheit' = 'personne'), 'doit être 0 avant allumage' from d
  union all select 6, 'vides (rien à perdre)', count(*) filter (where genommen = 0 and mit_liste = 0 and uebertrag = 0), 'suivent la personne dès AN' from d
) x order by x.o;

with s as (select value::jsonb as j from public.app_state where key = 'app:stammdaten'),
     m as (select e as ma from s, jsonb_array_elements(coalesce(s.j -> 'mitarbeiter', '[]'::jsonb)) e)
select x.k as comptage, x.n as nombre, x.d as sens from (
  select 1 o, 'fiches Mitarbeiter' k, count(*) n, 'app:stammdaten.mitarbeiter' d from m
  union all select 2, 'contrat teilzeit*', count(*) filter (where ma ->> 'vertrag' like 'teilzeit%'), 'approché par l''id du contrat' from m
  union all select 3, 'contrat minijob*', count(*) filter (where ma ->> 'vertrag' like 'minijob%'), 'case Minijob (capture)' from m
  union all select 4, 'arbeitstage déjà posés', count(*) filter (where ma ? 'arbeitstage' and ma -> 'arbeitstage' <> 'null'::jsonb), 'doit être 0 avant allumage' from m
  union all select 5, 'urlaubTage vide', count(*) filter (where coalesce(ma ->> 'urlaubTage', '') = ''), 'point C : reçoivent la règle sous AN' from m
) x order by x.o;

rollback;
