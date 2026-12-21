-- =============================================================================
-- 20261201003000 · NETZ — LE JUMEAU TESTE UN RÉGLAGE : L'HISTORIQUE DES 4 DERNIÈRES SEMAINES (concept Josan-Netz §8
-- « simulé avant d'être appliqué », §10.2 ; étape 8). BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO.
-- Prérequis : 20261201001000, 001100, 001200 (le moteur, lot B). AUCUNE fonction de B n'est redéfinie ici.
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:zwilling_verlauf_1201.
--   AUS = la RPC répond 55000 (« ausgeschaltet ») sans rien lire d'autre ; personne d'autre ne l'appelle : hier à l'octet.
--
-- CE QUE CE FICHIER POSE : UNE fonction neuve, en LECTURE (stable ; aucune table, aucune écriture, aucun DELETE) :
--   netz_zwilling_verlauf(p_tage int default 28) — RPC de la Leitung, MÊME garde que netz_motor_lesen
--   (netz_motor_leitung() : tagesbericht_ablauf_konto() = 'leitung' ET netz:motor_1201 ; sinon 42501), puis la clé
--   (55000). p_tage : 1…56 (sinon 22023). Rend, pour rejouer la fenêtre [aujourd'hui − p_tage ; aujourd'hui] (jour
--   de Berlin, tagesbericht_heute) dans src/lib/zwilling/reglerSimulation.js :
--     stichtag, von, tage ; schalter (stufen_an, testmodus) ; einstellungen (version, werte effectifs) ; stufen (les
--     lignes de niveau) ; uhr (an_seit, echt_seit) ; ablaeufe (id, étapes : nr, fonction, délai — SANS titre) ;
--     schutz (la catégorie de garde-fou du SERVEUR, netz_motor_schutz_element, par Ablauf, étape, signal vus) ;
--     feiertage (jours de semaine non ouvrés RP, fenêtre − 7 j … + 120 j) ; funktionen (par fonction : les jours SANS
--     porteur — tagesbericht_traeger_am —, les jours SANS remplaçant — netz_motor_empfaenger(2) — : des dates) ;
--     gf_anzahl (le nombre de destinataires du palier GF) ; vorschlaege, vorgaenge, aktionen (ids, dates, nombres,
--     états ; porteur et auteur réduits à oui/non) ; dossiers (netz_motor_dossiers : modèle, clé, étapes et états).
--   AUCUN nom, AUCUN uuid de personne, AUCUN texte d'Anlass ou de titre ; chaque liste plafonnée à 5000 lignes.
-- PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue.
-- Inverse : supabase/rollback/20261201003000_netz_zwilling_verlauf_inverse.sql (JAMAIS JOUÉ D'OFFICE ; refuse 55000
-- tant que la clé est "an" ou que la Steuerung (20261201003100) est posée).
-- Fiche : docs/schalter/netz-zwilling-verlauf-1201.md
-- Bancs : src/lib/zwilling/__tests__/netz-zwilling-verlauf-1201-pglite.test.js, netz-regler-simulation.test.js
-- =============================================================================

create or replace function public.netz_zwilling_verlauf(p_tage int default 28)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
  v_heute date;
  v_von date;
  v_von_ts timestamptz;
  e public.netz_motor_einstellungen;
  u public.netz_motor_uhr;
begin
  if not coalesce((select c.value ->> 'netz:zwilling_verlauf_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Der Verlauf für den Zwilling ist ausgeschaltet' using errcode = '55000';
  end if;
  if p_tage is null or p_tage not between 1 and 56 then
    raise exception 'Zeitraum ungültig (1–56 Tage)' using errcode = '22023';
  end if;
  v_heute := public.tagesbericht_heute();
  v_von := v_heute - p_tage;
  v_von_ts := (v_von::timestamp at time zone 'Europe/Berlin');
  select * into e from public.netz_motor_einstellungen where id = 1;
  select * into u from public.netz_motor_uhr where id = 1;
  return jsonb_build_object(
    'format', 1, 'stichtag', v_heute, 'von', v_von, 'tage', p_tage,
    'schalter', jsonb_build_object('stufen_an', public.netz_motor_schalter('netz:stufen_1201'), 'testmodus', public.netz_motor_testmodus()),
    'einstellungen', jsonb_build_object('version', e.version, 'geaendert_am', e.geaendert_am, 'werte', public.netz_motor_werte()),
    'stufen', coalesce((select jsonb_agg(jsonb_build_object('art', s.art, 'element', s.element, 'aktion', s.aktion, 'stufe', s.stufe,
                 'gewollt', s.gewollt, 'schutz', s.schutz, 'geaendert_am', s.geaendert_am) order by s.art, s.element, s.aktion)
               from public.netz_motor_stufen s), '[]'::jsonb),
    'uhr', jsonb_build_object('an_seit', u.an_seit, 'echt_seit', u.echt_seit),
    'ablaeufe', coalesce((select jsonb_agg(jsonb_build_object('id', a.id,
                 'schritte', coalesce((select jsonb_agg(jsonb_build_object('nr', (s ->> 'nr')::int, 'funktion_id', s ->> 'funktion_id',
                                  'frist_werktage', case when jsonb_typeof(s -> 'frist_werktage') = 'number' then (s ->> 'frist_werktage')::numeric::int else 0 end)
                                  order by (s ->> 'nr')::int)
                               from jsonb_array_elements(a.schritte) s where (s ->> 'nr') ~ '^[1-8]$'), '[]'::jsonb)) order by a.id)
               from public.tagesbericht_ablaeufe a where a.archiviert_am is null), '[]'::jsonb),
    'schutz', (with el(art, element) as (
                 select 'ablauf', a.id from public.tagesbericht_ablaeufe a where a.archiviert_am is null
                 union select 'schritt', a.id || '#' || (s ->> 'nr') from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s
                  where a.archiviert_am is null and (s ->> 'nr') ~ '^[1-8]$'
                 union select 'ablauf', v.ablauf_id from public.netz_motor_vorgaenge v where v.eroeffnet_am >= v_von_ts or v.stand = 'offen'
                 union select 'schritt', v.ablauf_id || '#' || v.nr from public.netz_motor_vorgaenge v where v.eroeffnet_am >= v_von_ts or v.stand = 'offen'
                 union select 'signal', v.signal from public.netz_motor_vorgaenge v where v.signal is not null and (v.eroeffnet_am >= v_von_ts or v.stand = 'offen')
                 union select 'ablauf', p.ablauf_id from public.tagesbericht_netz_vorschlaege p where p.erstellt_am >= v_von_ts
                 union select 'schritt', p.ablauf_id || '#1' from public.tagesbericht_netz_vorschlaege p where p.erstellt_am >= v_von_ts
                 union select 'signal', p.quelle from public.tagesbericht_netz_vorschlaege p where p.erstellt_am >= v_von_ts
                 union select 'signal', x.signal from public.netz_motor_aktionen x where x.signal is not null and x.erstellt_am >= v_von_ts
                 union select s.art, s.element from public.netz_motor_stufen s)
               select coalesce(jsonb_object_agg(el.art || ':' || el.element, public.netz_motor_schutz_element(el.art, el.element)), '{}'::jsonb)
                 from el where el.element is not null),
    'feiertage', coalesce((select jsonb_agg(g.t::date order by g.t) from generate_series(v_von - 7, v_heute + 120, interval '1 day') g(t)
                 where extract(isodow from g.t) < 6 and not public.netz_motor_werktag(g.t::date)), '[]'::jsonb),
    'funktionen', coalesce((select jsonb_agg(jsonb_build_object('id', f.id,
                 'ohne_traeger', coalesce((select jsonb_agg(g.t::date order by g.t) from generate_series(v_von, v_heute, interval '1 day') g(t)
                                   where nullif(public.netz_motor_traeger(f.id, g.t::date) ->> 'traeger', '') is null), '[]'::jsonb),
                 'ohne_vertretung', coalesce((select jsonb_agg(g.t::date order by g.t) from generate_series(v_von, v_heute, interval '1 day') g(t)
                                   where cardinality(public.netz_motor_empfaenger(2, f.id, g.t::date)) = 0), '[]'::jsonb)) order by f.id)
               from public.tagesbericht_funktionen f where f.archiviert_am is null or f.archiviert_am >= v_von_ts), '[]'::jsonb),
    'gf_anzahl', cardinality(public.netz_motor_empfaenger(4, null, v_heute)),
    'vorschlaege', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'tun', p.tun, 'ablauf_id', p.ablauf_id, 'nr', p.nr, 'anlass', p.anlass,
                 'quelle', p.quelle, 'stand', p.stand, 'erstellt_am', p.erstellt_am, 'entschieden_am', p.entschieden_am) order by p.erstellt_am, p.id)
               from (select * from public.tagesbericht_netz_vorschlaege x where x.erstellt_am >= v_von_ts order by x.erstellt_am desc limit 5000) p), '[]'::jsonb),
    'vorgaenge', coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'ablauf_id', v.ablauf_id, 'nr', v.nr, 'anlass', v.anlass, 'signal', v.signal,
                 'herkunft', v.herkunft, 'funktion_id', v.funktion_id, 'traeger_da', v.traeger is not null, 'traeger_art', v.traeger_art, 'frist', v.frist,
                 'eroeffnet_am', v.eroeffnet_am, 'stand', v.stand, 'geschlossen_am', v.geschlossen_am, 'durch_motor', v.geschlossen_von = 'motor',
                 'grund', v.grund, 'vorschlag_id', v.vorschlag_id) order by v.eroeffnet_am, v.id)
               from (select * from public.netz_motor_vorgaenge x where x.eroeffnet_am >= v_von_ts or x.stand = 'offen' or x.geschlossen_am >= v_von_ts
                      order by x.eroeffnet_am desc limit 5000) v), '[]'::jsonb),
    'aktionen', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'schluessel', a.schluessel, 'aktion', a.aktion, 'vorgang_id', a.vorgang_id,
                 'vorschlag_id', a.vorschlag_id, 'ablauf_id', a.ablauf_id, 'nr', a.nr, 'signal', a.signal, 'palier', a.palier, 'grund', a.grund,
                 'stufe', a.stufe, 'gewollt', a.gewollt, 'schutz', a.schutz, 'simuliert', a.simuliert, 'zustand', a.zustand, 'faellig_ab', a.faellig_ab,
                 'erstellt_am', a.erstellt_am, 'erledigt_am', a.erledigt_am, 'durch_motor', a.erledigt_von = 'motor',
                 'durch_mensch', coalesce(a.erledigt_von <> 'motor', false), 'empfaenger_n', coalesce(cardinality(a.empfaenger), 0)) order by a.erstellt_am, a.id)
               from (select * from public.netz_motor_aktionen x where x.erstellt_am >= v_von_ts or x.erledigt_am >= v_von_ts or x.zustand in ('vorgeschlagen', 'wartet')
                      order by x.erstellt_am desc limit 5000) a), '[]'::jsonb),
    'dossiers', public.netz_motor_dossiers());
end;
$$;
revoke all on function public.netz_zwilling_verlauf(int) from public, anon;
grant execute on function public.netz_zwilling_verlauf(int) to authenticated, service_role;
