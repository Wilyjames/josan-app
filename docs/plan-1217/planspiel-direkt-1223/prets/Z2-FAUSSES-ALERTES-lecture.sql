-- Z2 · 24.12.2026 — FAUSSES ALERTES, AUTRES RÈGLES (Abläufe, Aufgaben, Eskalation, Zwilling) : lectures de contrôle, règle par règle. SELECT seuls, des COMPTES, aucun nom, aucune id.
-- À jouer avant la pose de 20261224005800 (combien de faux aujourd'hui), puis après la pose et la nuit suivante (tout « faux » à 0).

-- @0 empreintes des six corps récrits, à jouer APRÈS la pose de 005500 (les deux premiers sont ceux de P1) et avant 005800 ; la migration s'arrête seule si l'un diffère
select x.name, md5(replace(p.prosrc, E'\r', '')) lu, x.alt attendu, md5(replace(p.prosrc, E'\r', '')) = x.alt egal
  from (values ('v2_befund_l2_ticken', '03405d9b76d4103273cf904279febbeb'), ('zwilling_tag_vorbei_schliessen', '8f02234be2834bc01d14a1eaa0e460bf'), ('zwilling_vorwarnung_melden', '9eaa62d69b0fcf35ff77ba1c3c7bfd25'),
    ('zwilling_mz_auftraege_spiegeln', '2ff667dfcae4b152b30e7e481f35ce10'), ('zwilling_stau_rechnen', '34299b6dd879a8bff57dec47b3544c4c'), ('verw_sicherheitsrisiko_melden', 'd53c2b072d7bc46633b8bbe62ecb55dd')) x(name, alt)
  left join pg_proc p on p.proname = x.name and p.pronamespace = 'public'::regnamespace order by 1;

-- @1 toutes les règles ouvertes, quel que soit le domaine : combien, jour passé, plus redites depuis trois jours
select z.regel, z.quelle, count(*) ouverts, count(*) filter (where z.frist < (now() at time zone 'Europe/Berlin')::date) frist_passee,
       count(*) filter (where z.letzte_am < now() - interval '3 days') plus_redits, min(z.erste_am)::date plus_ancien
  from public.zwilling_fakten z where z.offen group by 1, 2 order by 3 desc, 1;

-- @2 Funktion ungedeckt : ouvertes, dont portées selon le moteur, dont employées nulle part
with f as (select z.objekt_ref id from public.zwilling_fakten z where z.offen and z.herkunft = 'verantwortlich_fehlt')
select count(*) ouvertes, count(*) filter (where coalesce(public.netz_motor_traeger(f.id, (now() at time zone 'Europe/Berlin')::date) ->> 'art', '') <> 'ungedeckt') faux_portees,
       count(*) filter (where not exists (select 1 from public.tagesbericht_zuordnungen z where z.funktion_id = f.id and z.archiviert_am is null)
         and not exists (select 1 from public.tagesbericht_ablaeufe a, jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s(v)
                          where a.archiviert_am is null and jsonb_typeof(s.v) = 'object' and s.v ->> 'funktion_id' = f.id)) faux_inutilisees from f;

-- @3 Frist heute / Frist morgen : ouvertes, dont le cas est réglé ou déplacé, dont « morgen » le jour même, dont un fait déjà arrivé
with h as (select (now() at time zone 'Europe/Berlin')::date d)
select count(*) ouvertes, count(*) filter (where s.id is null or not s.offen or s.frist is null or s.frist not between h.d and h.d + 1) faux_cas_regle_ou_deplace,
       count(*) filter (where v.frist = h.d and v.titel like 'Frist morgen: %') faux_morgen_aujourdhui,
       count(*) filter (where s.regel in ('verantwortlich_fehlt', 'schicht_offen', 'schicht_ende', 'ausfall', 'fahrer_fehlt')) faux_deja_arrive
  from h, public.zwilling_fakten v left join public.zwilling_fakten s on s.id = v.daten ->> 'quelle_fakt' where v.offen and v.id like 'vorwarnung:%';

-- @4 Auftrag noch nicht übernommen : ouverts, dont l'Aufgabe est déjà prise, finie, stornée ou jetée
with t as (select x from public.app_state a, jsonb_array_elements(case when jsonb_typeof(nullif(a.value, '')::jsonb -> 'todos') = 'array' then nullif(a.value, '')::jsonb -> 'todos' else '[]'::jsonb end) x where a.key = 'state:koordination')
select count(*) ouverts, count(*) filter (where exists (select 1 from public.tagesbericht_auftraege a join t on t.x ->> 'id' = a.id where left(md5(a.id), 16) = z.objekt_ref
         and (t.x ->> 'status' in ('in_arbeit', 'erledigt', 'geprueft', 'storniert', 'verworfen') or coalesce(t.x ->> 'besitzerId', '') <> ''))) faux_deja_pris
  from public.zwilling_fakten z where z.offen and z.herkunft = 'tagesbericht_auftrag';

-- @5 Warum geht es nicht weiter : ce que la carte dit (le même fait comptait dans « fakt_ohne_person » et dans « ereignis_offen »)
select x ->> 'id' ursache, (x ->> 'anzahl')::int anzahl from jsonb_array_elements(public.zwilling_stau_rechnen()) x order by 1;

-- @6 Kettenwoche : cloches ouvertes, dont la semaine est écrite
select count(*) cloches, count(*) filter (where exists (select 1 from public.zwilling_kette_woche w where n.quelle_id like 'kette-woche:' || w.montag::text || ':%')) faux_semaine_ecrite
  from public.notifications n where n.typ = 'zwilling_kette_woche_fehlt' and n.zurueckgezogen_am is null;

-- @7 Sicherheitsrisiko : cloches ouvertes, dont le cas est réglé ; cas ouverts sans aucune cloche ouverte
select (select count(*) from public.notifications n where n.typ = 'sicherheitsrisiko' and n.zurueckgezogen_am is null) cloches,
       (select count(*) from public.notifications n where n.typ = 'sicherheitsrisiko' and n.zurueckgezogen_am is null
          and not exists (select 1 from public.zwilling_fakten z where z.offen and n.quelle_id = 'sicherheitsrisiko:' || z.id)) faux_cas_regle,
       (select count(*) from public.zwilling_fakten z where z.offen and z.regel = 'sicherheitsrisiko'
          and not exists (select 1 from public.notifications n where n.quelle_id = 'sicherheitsrisiko:' || z.id and n.zurueckgezogen_am is null)) muets;

-- @8 Aufgabe überfällig / blockiert : ouvertes, dont l'Aufgabe est finie, jetée ou n'existe plus
with t as (select x from public.app_state a, jsonb_array_elements(case when jsonb_typeof(nullif(a.value, '')::jsonb -> 'todos') = 'array' then nullif(a.value, '')::jsonb -> 'todos' else '[]'::jsonb end) x where a.key = 'state:koordination')
select z.regel, count(*) ouverts, count(*) filter (where not exists (select 1 from t where lower(t.x ->> 'id') = lower(z.objekt_ref))) a_regarder_disparue,
       count(*) filter (where exists (select 1 from t where lower(t.x ->> 'id') = lower(z.objekt_ref) and t.x ->> 'status' in ('erledigt', 'geprueft', 'storniert', 'verworfen'))) faux_finie
  from public.zwilling_fakten z where z.offen and z.regel in ('aufgabe_ueberfaellig', 'aufgabe_blockiert') group by 1 order by 1;

-- @9 cloches ouvertes de ces domaines, par type
select n.typ, count(distinct coalesce(n.quelle_id, n.id::text)) cas, count(*) cloches, min(n.created_at)::date plus_ancienne, count(*) filter (where n.created_at < now() - interval '14 days') plus_de_14_jours
  from public.notifications n where n.zurueckgezogen_am is null and (n.typ like 'zwilling%' or n.typ like 'aufgabe%' or n.typ like 'todo%' or n.typ like 'eskalation%' or n.typ like 'tagesbericht%' or n.typ like 'netz%'
    or n.typ like 'qm%' or n.typ like 'sicherheit%' or n.typ like 'system%' or n.typ like 'ablauf%') group by 1 order by 3 desc;
