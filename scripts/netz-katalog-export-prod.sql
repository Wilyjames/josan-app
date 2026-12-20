-- =============================================================================
-- T13 (M10, 04.12) — L'EXPORT DES ABLÄUFE MODÈLES, LECTURE SEULE, dans la forme que lit scripts/netz-katalog-generieren.mjs.
-- À LANCER PAR M3 SEULEMENT (le jumeau ne lit pas la prod). Une transaction READ ONLY, annulée : rien ne peut être écrit.
-- Rend UNE ligne, UN texte JSON : { quelle, ablaeufe: [{ id, name, version, schritte: [{ nr, funktion_id, frist_werktage }],
-- archiviert }], funktionen: [{ id, position, archiviert, abteilung }] }. Sans titre d'étape, sans Aufgabe, sans geaendert_von,
-- sans nom de personne (le nom d'un Ablauf ne sert qu'à la marque « Ergänzung zur Kette »). Aucune table de paie.
--   psql "<connexion prod>" -X -q -A -t -v ON_ERROR_STOP=1 -f scripts/netz-katalog-export-prod.sql > ablaeufe-prod-JJMM.json
--   node scripts/netz-katalog-generieren.mjs --1204 ablaeufe-prod-JJMM.json --pruefen
-- Banc : src/lib/zwilling/__tests__/zwilling-katalog-1204-pglite.test.js ⑥ (joué dans le monde pglite du rejeu).
-- =============================================================================
begin transaction read only;
select jsonb_build_object(
  'quelle', 'lecture seule (begin transaction read only … rollback) ' || to_char(statement_timestamp() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI"Z"')
            || ', tables tagesbericht_ablaeufe, tagesbericht_funktionen + tagesbericht_funktion_abteilungen ; sans titre, sans Aufgabe, sans nom de personne',
  'ablaeufe', coalesce((
    select jsonb_agg(jsonb_build_object(
             'id', a.id, 'name', a.name, 'version', a.version,
             'schritte', (select coalesce(jsonb_agg(jsonb_build_object('nr', (s ->> 'nr')::int, 'funktion_id', s ->> 'funktion_id',
                                                                        'frist_werktage', (s ->> 'frist_werktage')::int)
                                                    order by (s ->> 'nr')::int), '[]'::jsonb)
                            from jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s),
             'archiviert', a.archiviert_am is not null) order by a.id collate "C")
      from public.tagesbericht_ablaeufe a), '[]'::jsonb),
  'funktionen', coalesce((
    select jsonb_agg(jsonb_build_object('id', f.id, 'position', f.position, 'archiviert', f.archiviert_am is not null, 'abteilung', fa.rolle)
                     order by f.position, f.id collate "C")
      from public.tagesbericht_funktionen f
      left join public.tagesbericht_funktion_abteilungen fa on fa.funktion_id = f.id), '[]'::jsonb)
)::text;
rollback;
