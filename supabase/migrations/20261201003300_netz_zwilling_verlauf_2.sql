-- =============================================================================
-- 20261201003300 · NETZ — LE VERLAUF DU JUMEAU, RÉSERVES M3 (lot « netz-steuerung-4 ») : (1) aucun uuid de personne,
-- la paie en COMPTE seulement ; (2) l'EMPREINTE SERVEUR de l'état d'entrée de la simulation.
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO. Prérequis : 20261201003000 (posé tel quel, plus jamais modifié).
--
-- AUCUNE CLÉ NEUVE : netz:zwilling_verlauf_1201 (003000) reste la seule ; AUS = 55000 sans rien lire, comme hier.
--
-- (1) M9 (01.12) : le commentaire de 003000:20 devient (hier : « porteur et auteur réduits à oui/non » et « AUCUN uuid de
--     personne », alors que quelle / signal / anlass portaient les uuid tels quels) :
--     « vorschlaege, vorgaenge, aktionen (ids de LIGNE, dates, nombres, états ; porteur et auteur réduits à oui/non) ;
--       quelle, signal, anlass (et les clés signal:… de schutz, les éléments signal des niveaux, l'anlass des dossiers)
--       PSEUDONYMISÉS : chaque uuid (forme 8-4-4-4-12 ou 32 hex) devient un jeton « pt_<12 hex> » = md5(sel || uuid), le sel
--       tiré au hasard à CHAQUE lecture (gen_random_uuid) : même uuid → même jeton dans UNE réponse (le jumeau rejoue à
--       l'identique, tout n'y est qu'égalité de chaînes), rien de stable d'une lecture à l'autre ;
--       PAIE : une ligne dont la catégorie de garde-fou du serveur (netz_motor_schutz(ablauf, nr, signal)) est « paie »
--       n'est PAS rendue ; seul son COMPTE l'est : paie = { vorschlaege, vorgaenge, aktionen } (jamais un id). »
--     Les ids de LIGNE (vorgang, vorschlag, aktion, et la clé schluessel qui les porte) ne sont pas des personnes et restent
--     (le jumeau rattache les décisions par eux).
-- (2) `stand` : md5 du verlauf SANS pseudonymes (le même contenu, calculé par netz_zwilling_verlauf_roh(p_tage, null)) —
--     l'empreinte de l'ÉTAT D'ENTRÉE (historique, réglages, niveaux, dossiers) sur lequel le client simule. La Steuerung
--     (20261201003400) la recalcule côté serveur à l'annonce de la simulation ET à l'application : un état changé = refus.
--     L'empreinte ne contient aucun uuid lisible (md5 d'un document entier).
--
-- CE QUE CE FICHIER POSE :
--   netz_zwilling_pseudo(text, text) — neuve, immutable ; le jeton (texte inchangé si le sel est null) ;
--   netz_zwilling_verlauf_roh(int, text) — neuve, le corps de lecture de 003000 (mêmes requêtes, plafonds 5000) + paie
--     en compte + pseudonymes ; AUCUNE garde : revoke public/anon/authenticated, service_role seul ;
--   netz_zwilling_verlauf(int) — redéfinie (MÊME signature, MÊMES droits) : la garde de 003000 à l'octet, puis
--     roh(p_tage, sel) + { format: 2, stand }. VOLATILE (hier : stable) — le sel est tiré à chaque appel.
-- Aucune table, aucune écriture, aucun DELETE. PAIE : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund,
-- Stundenzettel n'est lue (la catégorie « paie » est jugée sur les identifiants et titres des Abläufe, comme 001500).
-- Inverse : supabase/rollback/20261201003300_netz_zwilling_verlauf_2_inverse.sql (JAMAIS JOUÉ D'OFFICE ; refuse 55000
-- tant que la clé est "an" ou que la Steuerung lit l'empreinte (20261201003400) ; rend le corps de 003000 à l'octet).
-- Fiche : docs/schalter/netz-zwilling-verlauf-1201.md (« Nachbesserung 4 »)
-- Banc : src/lib/zwilling/__tests__/netz-steuerung-4-1201-pglite.test.js, netz-zwilling-verlauf-1201-pglite.test.js
-- =============================================================================

create or replace function public.netz_zwilling_pseudo(p_text text, p_salz text)
returns text
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  m text;
  v text := p_text;
begin
  if p_text is null or p_salz is null then return p_text; end if;
  for m in select distinct x[1] from regexp_matches(p_text,
             '([0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12})', 'g') x loop
    v := replace(v, m, 'pt_' || left(md5(p_salz || lower(replace(m, '-', ''))), 12));
  end loop;
  return v;
end;
$$;
revoke all on function public.netz_zwilling_pseudo(text, text) from public, anon, authenticated;
grant execute on function public.netz_zwilling_pseudo(text, text) to service_role;

create or replace function public.netz_zwilling_verlauf_roh(p_tage int, p_salz text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_von date := public.tagesbericht_heute() - p_tage;
  v_von_ts timestamptz := ((public.tagesbericht_heute() - p_tage)::timestamp at time zone 'Europe/Berlin');
  e public.netz_motor_einstellungen;
  u public.netz_motor_uhr;
begin
  select * into e from public.netz_motor_einstellungen where id = 1;
  select * into u from public.netz_motor_uhr where id = 1;
  return jsonb_build_object(
    'format', 2, 'stichtag', v_heute, 'von', v_von, 'tage', p_tage,
    'schalter', jsonb_build_object('stufen_an', public.netz_motor_schalter('netz:stufen_1201'), 'testmodus', public.netz_motor_testmodus()),
    'einstellungen', jsonb_build_object('version', e.version, 'geaendert_am', e.geaendert_am, 'werte', public.netz_motor_werte()),
    'stufen', coalesce((select jsonb_agg(jsonb_build_object('art', s.art,
                 'element', case when s.art = 'signal' then public.netz_zwilling_pseudo(s.element, p_salz) else s.element end,
                 'aktion', s.aktion, 'stufe', s.stufe, 'gewollt', s.gewollt, 'schutz', s.schutz, 'geaendert_am', s.geaendert_am) order by s.art, s.element, s.aktion)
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
               select coalesce(jsonb_object_agg(el.art || ':' || case when el.art = 'signal' then public.netz_zwilling_pseudo(el.element, p_salz) else el.element end,
                                                public.netz_motor_schutz_element(el.art, el.element)), '{}'::jsonb)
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
    -- M9 (01.12) netz-steuerung-4 (1) : la paie en COMPTE, jamais un id (hier : les lignes de paie rendues comme les autres)
    'paie', jsonb_build_object(
      'vorschlaege', (select count(*)::int from public.tagesbericht_netz_vorschlaege x where x.erstellt_am >= v_von_ts
                        and public.netz_motor_schutz(x.ablauf_id, x.nr, x.quelle) is not distinct from 'paie'),
      'vorgaenge', (select count(*)::int from public.netz_motor_vorgaenge x where (x.eroeffnet_am >= v_von_ts or x.stand = 'offen' or x.geschlossen_am >= v_von_ts)
                      and public.netz_motor_schutz(x.ablauf_id, x.nr, x.signal) is not distinct from 'paie'),
      'aktionen', (select count(*)::int from public.netz_motor_aktionen x where (x.erstellt_am >= v_von_ts or x.erledigt_am >= v_von_ts or x.zustand in ('vorgeschlagen', 'wartet'))
                     and public.netz_motor_schutz(x.ablauf_id, x.nr, x.signal) is not distinct from 'paie')),
    'vorschlaege', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'tun', p.tun, 'ablauf_id', p.ablauf_id, 'nr', p.nr,
                 'anlass', public.netz_zwilling_pseudo(p.anlass, p_salz), 'quelle', public.netz_zwilling_pseudo(p.quelle, p_salz),   -- M9 (01.12) netz-steuerung-4 (1) (hier : anlass, quelle tels quels)
                 'stand', p.stand, 'erstellt_am', p.erstellt_am, 'entschieden_am', p.entschieden_am) order by p.erstellt_am, p.id)
               from (select * from public.tagesbericht_netz_vorschlaege x where x.erstellt_am >= v_von_ts
                        and public.netz_motor_schutz(x.ablauf_id, x.nr, x.quelle) is distinct from 'paie'   -- M9 (01.12) netz-steuerung-4 (1) (hier : sans)
                      order by x.erstellt_am desc limit 5000) p), '[]'::jsonb),
    'vorgaenge', coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'ablauf_id', v.ablauf_id, 'nr', v.nr,
                 'anlass', public.netz_zwilling_pseudo(v.anlass, p_salz), 'signal', public.netz_zwilling_pseudo(v.signal, p_salz),   -- M9 (01.12) netz-steuerung-4 (1) (hier : tels quels)
                 'herkunft', v.herkunft, 'funktion_id', v.funktion_id, 'traeger_da', v.traeger is not null, 'traeger_art', v.traeger_art, 'frist', v.frist,
                 'eroeffnet_am', v.eroeffnet_am, 'stand', v.stand, 'geschlossen_am', v.geschlossen_am, 'durch_motor', v.geschlossen_von = 'motor',
                 'grund', v.grund, 'vorschlag_id', v.vorschlag_id) order by v.eroeffnet_am, v.id)
               from (select * from public.netz_motor_vorgaenge x where (x.eroeffnet_am >= v_von_ts or x.stand = 'offen' or x.geschlossen_am >= v_von_ts)
                        and public.netz_motor_schutz(x.ablauf_id, x.nr, x.signal) is distinct from 'paie'   -- M9 (01.12) netz-steuerung-4 (1) (hier : sans)
                      order by x.eroeffnet_am desc limit 5000) v), '[]'::jsonb),
    'aktionen', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'schluessel', a.schluessel, 'aktion', a.aktion, 'vorgang_id', a.vorgang_id,
                 'vorschlag_id', a.vorschlag_id, 'ablauf_id', a.ablauf_id, 'nr', a.nr, 'signal', public.netz_zwilling_pseudo(a.signal, p_salz),   -- M9 (01.12) netz-steuerung-4 (1) (hier : signal tel quel)
                 'palier', a.palier, 'grund', a.grund,
                 'stufe', a.stufe, 'gewollt', a.gewollt, 'schutz', a.schutz, 'simuliert', a.simuliert, 'zustand', a.zustand, 'faellig_ab', a.faellig_ab,
                 'erstellt_am', a.erstellt_am, 'erledigt_am', a.erledigt_am, 'durch_motor', a.erledigt_von = 'motor',
                 'durch_mensch', coalesce(a.erledigt_von <> 'motor', false), 'empfaenger_n', coalesce(cardinality(a.empfaenger), 0)) order by a.erstellt_am, a.id)
               from (select * from public.netz_motor_aktionen x where (x.erstellt_am >= v_von_ts or x.erledigt_am >= v_von_ts or x.zustand in ('vorgeschlagen', 'wartet'))
                        and public.netz_motor_schutz(x.ablauf_id, x.nr, x.signal) is distinct from 'paie'   -- M9 (01.12) netz-steuerung-4 (1) (hier : sans)
                      order by x.erstellt_am desc limit 5000) a), '[]'::jsonb),
    'dossiers', (select coalesce(jsonb_agg(case when jsonb_typeof(d.d) = 'object' then d.d || jsonb_build_object('anlass', public.netz_zwilling_pseudo(d.d ->> 'anlass', p_salz)) else d.d end
                                           order by d.i), '[]'::jsonb)
                   from jsonb_array_elements(public.netz_motor_dossiers()) with ordinality d(d, i)));   -- M9 (01.12) netz-steuerung-4 (1) : l'anlass du dossier, même jeton que celui des étapes (hier : netz_motor_dossiers() tel quel)
end;
$$;
revoke all on function public.netz_zwilling_verlauf_roh(int, text) from public, anon, authenticated;
grant execute on function public.netz_zwilling_verlauf_roh(int, text) to service_role;

create or replace function public.netz_zwilling_verlauf(p_tage int default 28)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
begin
  if not coalesce((select c.value ->> 'netz:zwilling_verlauf_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Der Verlauf für den Zwilling ist ausgeschaltet' using errcode = '55000';
  end if;
  if p_tage is null or p_tage not between 1 and 56 then
    raise exception 'Zeitraum ungültig (1–56 Tage)' using errcode = '22023';
  end if;
  -- M9 (01.12) netz-steuerung-4 (1)/(2) : pseudonymes (un sel par lecture) et empreinte de l'état d'entrée (hier : le corps de lecture ici, uuid tels quels, sans empreinte)
  return public.netz_zwilling_verlauf_roh(p_tage, gen_random_uuid()::text)
      || jsonb_build_object('stand', md5(public.netz_zwilling_verlauf_roh(p_tage, null)::text));
end;
$$;
revoke all on function public.netz_zwilling_verlauf(int) from public, anon;
grant execute on function public.netz_zwilling_verlauf(int) to authenticated, service_role;
