-- =============================================================================
-- 20261202000310 · NETZ — PERF (lot « m9/netz-perf ») ② : TROIS LECTURES RÉÉCRITES À SORTIE IDENTIQUE.
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO. Prérequis : 20261202000300 (les index), 20261201002000, 20261201004100.
--
-- AUCUNE CLÉ, et pourquoi : chaque fonction est redéfinie (create or replace, MÊME signature, MÊMES droits, MÊME volatilité)
-- avec une SORTIE IDENTIQUE à l'octet pour toute entrée — seule la manière de calculer change ; une clé AUS/AN choisirait
-- entre deux chemins qui rendent la même chose. Le banc d'équivalence (netz-perf-1202-pglite.test.js) joue l'ancien corps
-- et le nouveau sur le même monde (500 dossiers, 3 mois) et compare les réponses entières. Lignes changées marquées
-- « M9 (02.12) netz-perf … (hier : …) » ; le reste à l'octet.
--
--  ① netz_zwilling_verlauf_roh(int, text) (corps de 20261201004100) et netz_zwilling_verlauf(int) — LA LECTURE DE 1,1 s : netz_zwilling_verlauf (écran
--     « Steuerung », Zwilling) appelle roh DEUX fois (sel, puis empreinte md5), et roh jugeait netz_motor_schutz (lecture de
--     l'Ablauf + netz_motor_werte + 6 regex) POUR CHAQUE LIGNE des trois fenêtres, deux fois (compte de paie, puis filtre).
--     Désormais : un tableau v_paie des triples (ablauf, étape, signal) DISTINCTS jugés « paie », calculé une fois ; les six
--     prédicats deviennent « triple = any (v_paie) ». netz_motor_schutz est stable : même triple, même verdict. Et
--     « funktionen » lit le porteur (netz_motor_traeger) UNE fois par fonction et par jour ; « sans remplaçant » applique à ce
--     porteur le prédicat même de netz_motor_empfaenger(2, …) (20261201001100) (hier : le porteur relu dans empfaenger).
--     netz_zwilling_verlauf(int) (corps de 20261201003300) : roh lu UNE fois, sans sel ; la réponse pseudonymisée en est tirée
--     par netz_perf_salzen (NEUVE, immutable, service_role : exactement les champs que roh pseudonymise, le même jeton) et
--     l'empreinte « stand » est le md5 du même document — hier deux lectures complètes (roh(sel), roh(null)).
--  ② netz_motor_fakt_da(text, text, jsonb) (corps de 20261201001000) — une Glocke : si p_lage porte la carte « glocken »
--     du type (posée par le passage du moteur, 20261202000400), la réponse y est lue ; sinon la requête d'hier. Mêmes
--     prédicats (typ, zurueckgezogen_am is null, objekt nettoyé). Autres appelants (netz_motor_ausfuehren) : inchangés.
--  ③ netz_leitstand(date) (corps de 20261201002000) — les lignes et les mesures étaient accumulées par concaténation jsonb
--     (une copie du tableau entier par dossier : quadratique, 10 s à 2 000 dossiers) ; désormais array_append en place, puis
--     to_jsonb (même tableau, même ordre). tagesbericht_ablauf_traeger(fonction, jour) lu une fois par fonction (stable).
--  ④ netz_leitung_entscheiden(text, text) (corps de 20261201004200) — LE CHEMIN D'UNE DÉCISION DE LA LEITUNG : la recherche du
--     geste par son jeton appelait netz_zwilling_pseudo (une requête regexp_matches) pour CHAQUE geste du journal (350 ms à
--     15 000 gestes) ; le jeton est désormais calculé en ligne, la même expression que pseudo rend pour un uuid seul.
-- Aucune table, aucune donnée, aucun droit nouveau. Le nombre de fonctions netz_motor_% ne change pas (28).
-- Inverse : supabase/rollback/20261202000310_netz_perf_lesen_inverse.sql (JAMAIS JOUÉ D'OFFICE ; refuse 55000 tant qu'une
-- clé netz:* est "an" ; rend les cinq corps d'hier à l'octet ; netz_perf_salzen reste, inerte).
-- Fiche : docs/schalter/netz-perf-1202.md
-- =============================================================================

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
  v_paie text[];
  v_funktionen jsonb;   -- M9 (02.12) netz-perf : les jours sans porteur / sans remplaçant, par fonction   -- M9 (02.12) netz-perf : les triples (ablauf, étape, signal) de paie, jugés UNE fois chacun (hier : netz_motor_schutz par ligne, ×2)
begin
  -- M9 (02.12) netz-perf : netz_motor_schutz (stable) est jugée une fois par triple DISTINCT des trois fenêtres, au lieu d'une fois par
  -- ligne et par liste (97 000 appels à 500 dossiers / 3 mois). Même fonction, mêmes arguments : même verdict, même sortie.
  select coalesce(array_agg(t.k), '{}') into v_paie
    from (select distinct jsonb_build_array(z.a, z.n, z.s)::text k, z.a, z.n, z.s
            from (select x.ablauf_id a, x.nr n, x.quelle s from public.tagesbericht_netz_vorschlaege x where x.erstellt_am >= v_von_ts
                  union select x.ablauf_id, x.nr, x.signal from public.netz_motor_vorgaenge x
                   where x.eroeffnet_am >= v_von_ts or x.stand = 'offen' or x.geschlossen_am >= v_von_ts
                  union select x.ablauf_id, x.nr, x.signal from public.netz_motor_aktionen x
                   where x.erstellt_am >= v_von_ts or x.erledigt_am >= v_von_ts or x.zustand in ('vorgeschlagen', 'wartet')) z
          offset 0) t   -- la barrière : le verdict n'est pas poussé sous le distinct (sinon : une fois par ligne)
   where public.netz_motor_schutz(t.a, t.n, t.s) is not distinct from 'paie';
  -- M9 (02.12) netz-perf : « funktionen » — le porteur du jour (netz_motor_traeger) lu UNE fois par fonction et par jour ; « sans remplaçant »
  -- = le prédicat de netz_motor_empfaenger(2, f, jour) (20261201001100) sur CE porteur : un remplaçant en vigueur, autre que le
  -- porteur, présent, sans « Kann nicht » ce jour (hier : netz_motor_empfaenger(2, …) relisait le porteur)
  select coalesce(jsonb_agg(jsonb_build_object('id', f.id, 'ohne_traeger', coalesce(x.ot, '[]'::jsonb), 'ohne_vertretung', coalesce(x.ov, '[]'::jsonb)) order by f.id), '[]'::jsonb)
    into v_funktionen
    from public.tagesbericht_funktionen f
   cross join lateral (
     select jsonb_agg(g.t::date order by g.t) filter (where g.tr is null) ot,
            jsonb_agg(g.t::date order by g.t) filter (where not g.vertreten) ov
       from (select g1.t, g1.tr,
                    exists (select 1 from public.tagesbericht_zuordnungen z
                             where z.funktion_id = f.id and z.art = 'vertretung' and z.archiviert_am is null
                               and z.gueltig_ab <= g1.t::date and (z.gueltig_bis is null or z.gueltig_bis >= g1.t::date)
                               and z.profil_id is distinct from g1.tr
                               and not public.tagesbericht_abwesend_am(z.profil_id, g1.t::date)
                               and not exists (select 1 from public.tagesbericht_absagen a where a.funktion_id = f.id and a.profil_id = z.profil_id
                                                  and a.datum = g1.t::date and a.archiviert_am is null)) vertreten
               from (select g0.t, nullif(public.netz_motor_traeger(f.id, g0.t::date) ->> 'traeger', '')::uuid tr
                       from generate_series(v_von, v_heute, interval '1 day') g0(t) offset 0) g1) g) x
   where f.archiviert_am is null or f.archiviert_am >= v_von_ts;
  select * into e from public.netz_motor_einstellungen where id = 1;
  select * into u from public.netz_motor_uhr where id = 1;
  return jsonb_build_object(
    'format', 2, 'stichtag', v_heute, 'von', v_von, 'tage', p_tage,
    'schalter', jsonb_build_object('stufen_an', public.netz_motor_schalter('netz:stufen_1201'), 'testmodus', public.netz_motor_testmodus(),
                              'echtbetrieb_freigabe', coalesce((select value->>'netz:echtbetrieb_freigabe' from public.app_config where key='read_from'),'') = 'an'),   -- M9 (01.12) netz-steuerung-6 (1') : le jumeau sait si la décision écrite est posée — sans elle, il rejoue en test comme le serveur (hier : stufen_an, testmodus seuls)
    'einstellungen', jsonb_build_object('version', e.version, 'geaendert_am', e.geaendert_am, 'werte', public.netz_zwilling_pseudo_werte(public.netz_motor_werte(), p_salz)),   -- M9 (01.12) netz-steuerung-6 (1) : les valeurs du réglage (schutz_extra, schritt_ende — clés et quelle —, leitung_funktion, toute chaîne) pseudonymisées par le même sel que quelle / signal / anlass ; sel null = inchangées, l'empreinte « stand » garde sa définition (hier : netz_motor_werte() tel quel, uuid en clair)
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
    'funktionen', v_funktionen,   -- M9 (02.12) netz-perf : calculé plus haut, un porteur par fonction et par jour (hier : l'expression ci-dessus, le porteur lu deux fois par jour — ohne_traeger, puis dans netz_motor_empfaenger(2))
    'gf_anzahl', cardinality(public.netz_motor_empfaenger(4, null, v_heute)),
    -- M9 (01.12) netz-steuerung-4 (1) : la paie en COMPTE, jamais un id (hier : les lignes de paie rendues comme les autres)
    'paie', jsonb_build_object(
      'vorschlaege', (select count(*)::int from public.tagesbericht_netz_vorschlaege x where x.erstellt_am >= v_von_ts
                        and jsonb_build_array(x.ablauf_id, x.nr, x.quelle)::text = any (v_paie)),
      'vorgaenge', (select count(*)::int from public.netz_motor_vorgaenge x where (x.eroeffnet_am >= v_von_ts or x.stand = 'offen' or x.geschlossen_am >= v_von_ts)
                      and jsonb_build_array(x.ablauf_id, x.nr, x.signal)::text = any (v_paie)),
      'aktionen', (select count(*)::int from public.netz_motor_aktionen x where (x.erstellt_am >= v_von_ts or x.erledigt_am >= v_von_ts or x.zustand in ('vorgeschlagen', 'wartet'))
                     and jsonb_build_array(x.ablauf_id, x.nr, x.signal)::text = any (v_paie))),
    'vorschlaege', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'tun', p.tun, 'ablauf_id', p.ablauf_id, 'nr', p.nr,
                 'anlass', public.netz_zwilling_pseudo(p.anlass, p_salz), 'quelle', public.netz_zwilling_pseudo(p.quelle, p_salz),   -- M9 (01.12) netz-steuerung-4 (1) (hier : anlass, quelle tels quels)
                 'stand', p.stand, 'erstellt_am', p.erstellt_am, 'entschieden_am', p.entschieden_am) order by p.erstellt_am, p.id)
               from (select * from public.tagesbericht_netz_vorschlaege x where x.erstellt_am >= v_von_ts
                        and not (jsonb_build_array(x.ablauf_id, x.nr, x.quelle)::text = any (v_paie))   -- M9 (01.12) netz-steuerung-4 (1) (hier : sans)
                      order by x.erstellt_am desc limit 5000) p), '[]'::jsonb),
    'vorgaenge', coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'ablauf_id', v.ablauf_id, 'nr', v.nr,
                 'anlass', public.netz_zwilling_pseudo(v.anlass, p_salz), 'signal', public.netz_zwilling_pseudo(v.signal, p_salz),   -- M9 (01.12) netz-steuerung-4 (1) (hier : tels quels)
                 'herkunft', v.herkunft, 'funktion_id', v.funktion_id, 'traeger_da', v.traeger is not null, 'traeger_art', v.traeger_art, 'frist', v.frist,
                 'eroeffnet_am', v.eroeffnet_am, 'stand', v.stand, 'geschlossen_am', v.geschlossen_am, 'durch_motor', v.geschlossen_von = 'motor',
                 'grund', v.grund, 'vorschlag_id', v.vorschlag_id) order by v.eroeffnet_am, v.id)
               from (select * from public.netz_motor_vorgaenge x where (x.eroeffnet_am >= v_von_ts or x.stand = 'offen' or x.geschlossen_am >= v_von_ts)
                        and not (jsonb_build_array(x.ablauf_id, x.nr, x.signal)::text = any (v_paie))   -- M9 (01.12) netz-steuerung-4 (1) (hier : sans)
                      order by x.eroeffnet_am desc limit 5000) v), '[]'::jsonb),
    'aktionen', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'schluessel', a.schluessel, 'aktion', a.aktion, 'vorgang_id', a.vorgang_id,
                 'vorschlag_id', a.vorschlag_id, 'ablauf_id', a.ablauf_id, 'nr', a.nr, 'signal', public.netz_zwilling_pseudo(a.signal, p_salz),   -- M9 (01.12) netz-steuerung-4 (1) (hier : signal tel quel)
                 'palier', a.palier, 'grund', a.grund,
                 'stufe', a.stufe, 'gewollt', a.gewollt, 'schutz', a.schutz, 'simuliert', a.simuliert, 'zustand', a.zustand, 'faellig_ab', a.faellig_ab,
                 'erstellt_am', a.erstellt_am, 'erledigt_am', a.erledigt_am, 'durch_motor', a.erledigt_von = 'motor',
                 'durch_mensch', coalesce(a.erledigt_von <> 'motor', false), 'empfaenger_n', coalesce(cardinality(a.empfaenger), 0)) order by a.erstellt_am, a.id)
               from (select * from public.netz_motor_aktionen x where (x.erstellt_am >= v_von_ts or x.erledigt_am >= v_von_ts or x.zustand in ('vorgeschlagen', 'wartet'))
                        and not (jsonb_build_array(x.ablauf_id, x.nr, x.signal)::text = any (v_paie))   -- M9 (01.12) netz-steuerung-4 (1) (hier : sans)
                      order by x.erstellt_am desc limit 5000) a), '[]'::jsonb),
    'dossiers', (select coalesce(jsonb_agg(case when jsonb_typeof(d.d) = 'object' then d.d || jsonb_build_object('anlass', public.netz_zwilling_pseudo(d.d ->> 'anlass', p_salz)) else d.d end
                                           order by d.i), '[]'::jsonb)
                   from jsonb_array_elements(public.netz_motor_dossiers()) with ordinality d(d, i)));   -- M9 (01.12) netz-steuerung-4 (1) : l'anlass du dossier, même jeton que celui des étapes (hier : netz_motor_dossiers() tel quel)
end;
$$;
revoke all on function public.netz_zwilling_verlauf_roh(int, text) from public, anon, authenticated;
grant execute on function public.netz_zwilling_verlauf_roh(int, text) to service_role;

create or replace function public.netz_perf_salzen(p_roh jsonb, p_salz text)
returns jsonb
language sql
immutable
security definer
set search_path = ''
as $$
  -- M9 (02.12) netz-perf : roh(t, sel) tiré de roh(t, null) — EXACTEMENT les champs que netz_zwilling_verlauf_roh passe par
  -- netz_zwilling_pseudo / netz_zwilling_pseudo_werte (20261201003300, 003900) : stufen.element (signal), les clés signal:… de
  -- schutz, einstellungen.werte, vorschlaege.anlass / quelle, vorgaenge.anlass / signal, aktionen.signal, dossiers.anlass ;
  -- l'ordre des listes inchangé (il suit les valeurs brutes, des deux côtés). Un texte sans 8 hexadécimaux de suite n'a pas
  -- d'uuid : netz_zwilling_pseudo le rendrait tel quel (on ne l'appelle pas).
  select case when p_roh is null or p_salz is null then p_roh else p_roh || jsonb_build_object(
    'stufen', coalesce((select jsonb_agg(case when s.v ->> 'art' = 'signal' then s.v || jsonb_build_object('element', public.netz_zwilling_pseudo(s.v ->> 'element', p_salz)) else s.v end order by s.i)
                          from jsonb_array_elements(p_roh -> 'stufen') with ordinality s(v, i)), '[]'::jsonb),
    'schutz', coalesce((select jsonb_object_agg(case when starts_with(s.k, 'signal:') then 'signal:' || public.netz_zwilling_pseudo(substr(s.k, 8), p_salz) else s.k end, s.v)
                          from jsonb_each(p_roh -> 'schutz') s(k, v)), '{}'::jsonb),
    'einstellungen', (p_roh -> 'einstellungen') || jsonb_build_object('werte', public.netz_zwilling_pseudo_werte(p_roh #> '{einstellungen,werte}', p_salz)),
    'vorschlaege', coalesce((select jsonb_agg(x.v || jsonb_build_object(
                     'anlass', case when (x.v ->> 'anlass') ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(x.v ->> 'anlass', p_salz) else x.v ->> 'anlass' end,
                     'quelle', case when (x.v ->> 'quelle') ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(x.v ->> 'quelle', p_salz) else x.v ->> 'quelle' end) order by x.i)
                          from jsonb_array_elements(p_roh -> 'vorschlaege') with ordinality x(v, i)), '[]'::jsonb),
    'vorgaenge', coalesce((select jsonb_agg(x.v || jsonb_build_object(
                     'anlass', case when (x.v ->> 'anlass') ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(x.v ->> 'anlass', p_salz) else x.v ->> 'anlass' end,
                     'signal', case when (x.v ->> 'signal') ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(x.v ->> 'signal', p_salz) else x.v ->> 'signal' end) order by x.i)
                          from jsonb_array_elements(p_roh -> 'vorgaenge') with ordinality x(v, i)), '[]'::jsonb),
    'aktionen', coalesce((select jsonb_agg(x.v || jsonb_build_object(
                     'signal', case when (x.v ->> 'signal') ~ '[0-9A-Fa-f]{8}' then public.netz_zwilling_pseudo(x.v ->> 'signal', p_salz) else x.v ->> 'signal' end) order by x.i)
                          from jsonb_array_elements(p_roh -> 'aktionen') with ordinality x(v, i)), '[]'::jsonb),
    'dossiers', coalesce((select jsonb_agg(case when jsonb_typeof(x.v) = 'object' then x.v || jsonb_build_object('anlass', public.netz_zwilling_pseudo(x.v ->> 'anlass', p_salz)) else x.v end order by x.i)
                          from jsonb_array_elements(p_roh -> 'dossiers') with ordinality x(v, i)), '[]'::jsonb)) end;
$$;
revoke all on function public.netz_perf_salzen(jsonb, text) from public, anon, authenticated;
grant execute on function public.netz_perf_salzen(jsonb, text) to service_role;

create or replace function public.netz_zwilling_verlauf(p_tage int default 28)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
  v_roh jsonb;   -- M9 (02.12) netz-perf
begin
  if not coalesce((select c.value ->> 'netz:zwilling_verlauf_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Der Verlauf für den Zwilling ist ausgeschaltet' using errcode = '55000';
  end if;
  if p_tage is null or p_tage not between 1 and 56 then
    raise exception 'Zeitraum ungültig (1–56 Tage)' using errcode = '22023';
  end if;
  -- M9 (01.12) netz-steuerung-4 (1)/(2) : pseudonymes (un sel par lecture) et empreinte de l'état d'entrée (hier : le corps de lecture ici, uuid tels quels, sans empreinte)
  -- M9 (02.12) netz-perf : roh lu UNE fois (sans sel) ; la réponse pseudonymisée en est tirée par netz_perf_salzen (les mêmes champs, le même
  -- jeton) ; l'empreinte est celle du même document (hier : roh(p_tage, sel) || { stand: md5(roh(p_tage, null)) } — deux lectures)
  v_roh := public.netz_zwilling_verlauf_roh(p_tage, null);
  return public.netz_perf_salzen(v_roh, gen_random_uuid()::text) || jsonb_build_object('stand', md5(v_roh::text));
end;
$$;
revoke all on function public.netz_zwilling_verlauf(int) from public, anon;
grant execute on function public.netz_zwilling_verlauf(int) to authenticated, service_role;

create or replace function public.netz_motor_fakt_da(p_quelle text, p_anlass text, p_lage jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_art text := split_part(coalesce(p_quelle, ''), ':', 1);
  v_typ text;
  v_objekt text;
  v_heute date := coalesce((p_lage ->> 'heute')::date, public.tagesbericht_heute());
  v_modell text;
  v_nr int;
  d jsonb;
begin
  if coalesce(p_quelle, '') !~ '^[a-z]+:.+$' then return null; end if;
  v_typ := substr(p_quelle, length(v_art) + 2);
  v_objekt := case when starts_with(coalesce(p_anlass, ''), v_typ || ':') then substr(p_anlass, length(v_typ) + 2) end;
  if v_art = 'glocke' then
    if to_regclass('public.notifications') is null then return null; end if;
    -- M9 (02.12) netz-perf : le passage a lu UNE fois les Glocken actives des types qu'il juge (p_lage.glocken : { typ: { objekt: true } }) ;
    -- même prédicat que ci-dessous (typ, non retirée, objekt = quelle_id / ref_id nettoyé, 120 car.) (hier : un parcours de
    -- notifications par appel). Un type absent de la carte, ou pas de carte (autres appelants) : la requête d'hier.
    if jsonb_typeof(p_lage -> 'glocken') = 'object' and jsonb_typeof(p_lage #> array['glocken', v_typ]) = 'object' then
      return case when v_objekt is null then (p_lage #> array['glocken', v_typ]) <> '{}'::jsonb
                  else (p_lage #> array['glocken', v_typ]) ? v_objekt end;
    end if;
    return exists (select 1 from public.notifications n
                    where n.typ = v_typ and n.zurueckgezogen_am is null
                      and (v_objekt is null
                        or left(regexp_replace(coalesce(n.quelle_id, n.ref_id::text, ''), '[^A-Za-z0-9_:./-]', '_', 'g'), 120) = v_objekt));
  elsif v_art = 'ereignis' then
    if v_objekt is null or not ((p_lage #> '{ereignisse,gelesen}') ? split_part(v_typ, ':', 1)) then return null; end if;
    return exists (select 1 from jsonb_array_elements(coalesce(p_lage #> '{ereignisse,liste}', '[]'::jsonb)) e
                    where e ->> 'typ' = v_typ and e ->> 'objekt' = v_objekt);
  elsif v_art = 'kalender' then
    if v_objekt is null then return null; end if;
    return v_objekt = case v_typ
      when 'woechentlich' then to_char(v_heute, 'IYYY') || '-W' || to_char(v_heute, 'IW')
      when 'monatlich' then to_char(v_heute, 'YYYY-MM')
      when 'quartal' then to_char(v_heute, 'YYYY') || '-Q' || to_char(v_heute, 'Q')
      when 'halbjaehrlich' then to_char(v_heute, 'YYYY') || '-H' || case when extract(month from v_heute) <= 6 then '1' else '2' end
      when 'jaehrlich' then to_char(v_heute, 'YYYY')
    end;
  elsif v_art in ('schritt', 'ende') then
    if v_objekt is null then return null; end if;
    v_modell := split_part(v_typ, '#', 1);
    v_nr := case when split_part(v_typ, '#', 2) ~ '^[1-8]$' then split_part(v_typ, '#', 2)::int end;
    select x into d from jsonb_array_elements(coalesce(p_lage -> 'dossiers', '[]'::jsonb)) x
     where x ->> 'modell' = v_modell and x ->> 'anlass' = v_objekt limit 1;
    if d is null then return false; end if;
    if (d ->> 'abgebrochen')::boolean then return false; end if;
    if v_art = 'ende' then
      return not exists (select 1 from jsonb_array_elements(d -> 'schritte') s where s ->> 'stand' <> 'erledigt');
    end if;
    return v_nr is not null and v_nr = (select min((s ->> 'nr')::int) from jsonb_array_elements(d -> 'schritte') s where s ->> 'stand' <> 'erledigt');
  end if;
  return null;
end;
$$;
revoke all on function public.netz_motor_fakt_da(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.netz_motor_fakt_da(text, text, jsonb) to service_role;

create or replace function public.netz_leitstand(p_stichtag date default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto   text;
  v_heute   date;
  v_tag     date;
  v_rollen  text[];
  v_profil  text;
  v_el      boolean := false;
  v_fel     text[] := '{}';   -- les fonctions de l'Einsatzleitung
  v_fabt    text[] := '{}';   -- les fonctions des Abteilungen du compte
  v_abt     jsonb;            -- fonction → clé d'Abteilung (rolle), ou null
  v_meine   text[] := '{}';   -- les clés d'Abteilung du compte (rolle), pour l'en-tête
  v_frei    date[] := '{}';
  v_roh     text;
  v_ketten  jsonb;
  v_todos   jsonb;
  v_tmap    jsonb := '{}'::jsonb;
  v_ok_d    boolean := true;
  v_ok_a    boolean := true;
  v_d       jsonb;
  v_s       jsonb;
  v_t       jsonb;
  v_id      text;
  v_modell  text;
  v_ganz    boolean;
  v_abbr    boolean;
  v_storn   boolean;
  v_vor     boolean;
  v_akt     jsonb;
  v_nr      int;
  v_f       text;
  v_st      text;
  v_motiv   text;
  v_frist   date;
  v_von     date;
  v_bis     date;
  v_wt      int;
  v_lauf    jsonb := '[]'::jsonb;
  v_mess    jsonb := '[]'::jsonb;
  v_fvis    jsonb;
  v_avis    text[];
  v_lauf_a  jsonb[] := '{}';   -- M9 (02.12) netz-perf : les lignes, ajoutées en place (hier : v_lauf || …, une copie du tableau par dossier)
  v_mess_a  jsonb[] := '{}';   -- M9 (02.12) netz-perf : les mesures, de même (hier : v_mess || …)
  v_trg     jsonb := '{}'::jsonb;   -- M9 (02.12) netz-perf : porteur ce jour-là (oui/non) par fonction, lu une fois (hier : par dossier)
begin
  -- la clé, AVANT toute autre lecture
  if not coalesce((select c.value ->> 'netz:leitstand_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Der Leitstand des Netzes ist ausgeschaltet' using errcode = '55000';
  end if;
  -- 0. la porte existante (anon, inactif, Mitarbeiter, clés du module → 42501)
  v_konto := public.tagesbericht_ablauf_konto();
  v_heute := public.tagesbericht_heute();
  v_tag := coalesce(p_stichtag, v_heute);

  select coalesce(jsonb_object_agg(f.id, fa.rolle), '{}'::jsonb) into v_abt
    from public.tagesbericht_funktionen f
    left join public.tagesbericht_funktion_abteilungen fa on fa.funktion_id = f.id;

  if v_konto = 'leitung' then
    v_profil := 'gf';                                                         -- 1.
  else
    v_rollen := coalesce(public.aktuelle_rollen(), '{}');
    v_el := 'einsatzleiter' = any (v_rollen);
    select coalesce(array_agg(fa.funktion_id order by fa.funktion_id) filter (where public.rolle_aus_drole('disposition', fa.rolle)::text = 'einsatzleiter'), '{}'),
           coalesce(array_agg(fa.funktion_id order by fa.funktion_id) filter (where public.rolle_aus_drole('disposition', fa.rolle)::text = any (v_rollen)), '{}'),
           coalesce(array_agg(distinct fa.rolle) filter (where public.rolle_aus_drole('disposition', fa.rolle)::text = any (v_rollen)), '{}')
      into v_fel, v_fabt, v_meine
      from public.tagesbericht_funktion_abteilungen fa
      join public.tagesbericht_funktionen f on f.id = fa.funktion_id;
    if v_el then
      v_profil := 'einsatzleitung';                                           -- 2.
    elsif cardinality(v_fabt) > 0 then
      v_profil := 'abteilung';                                                -- 3.
    else
      raise exception 'Keine Berechtigung — den Leitstand sieht die Geschäftsführung, die Einsatzleitung und jede Abteilung für ihre Funktionen'
        using errcode = '42501';                                              -- 4.
    end if;
  end if;

  if v_tag > v_heute or v_tag < v_heute - 7 then
    raise exception 'Stichtag: heute oder höchstens 7 Tage zurück' using errcode = '22023';
  end if;

  select coalesce(array_agg(x), '{}') into v_frei
    from unnest(coalesce(public.tagesbericht_feiertage_rp(extract(year from v_tag)::int - 2), '{}'::date[])
             || coalesce(public.tagesbericht_feiertage_rp(extract(year from v_tag)::int - 1), '{}'::date[])
             || coalesce(public.tagesbericht_feiertage_rp(extract(year from v_tag)::int), '{}'::date[])) x;

  -- les dossiers (state:ketten) et les tâches (state:koordination) : illisibles = « nicht gelesen », rien n'est inventé
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then
    v_ketten := null;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then v_ketten := '[]'::jsonb; v_ok_d := false; end if;
  select a.value into v_roh from public.app_state a where a.key = 'state:koordination';
  begin
    v_todos := case when coalesce(v_roh, '') = '' then '[]'::jsonb else (v_roh::jsonb) -> 'todos' end;
  exception when others then
    v_todos := null;
  end;
  if jsonb_typeof(v_todos) is distinct from 'array' then v_todos := '[]'::jsonb; v_ok_a := false; end if;
  select coalesce(jsonb_object_agg(t.value ->> 'id', t.value), '{}'::jsonb) into v_tmap
    from (select distinct on (e.value ->> 'id') e.value from jsonb_array_elements(v_todos) e(value)
           where jsonb_typeof(e.value) = 'object' and coalesce(e.value ->> 'id', '') like 'kette:funktion\_folge:%'
           order by e.value ->> 'id') t;

  for v_d in select e.value from jsonb_array_elements(case when v_ok_a then v_ketten else '[]'::jsonb end) e(value) loop
    continue when jsonb_typeof(v_d) is distinct from 'object' or v_d ->> 'kette' is distinct from 'funktion_folge'
      or coalesce(v_d ->> 'id', '') !~ '^funktion_folge:[a-z0-9_]{2,40}:' or jsonb_typeof(v_d #> '{kontext,folge,schritte}') is distinct from 'array';
    v_id := v_d ->> 'id';
    v_modell := coalesce(nullif(v_d #>> '{kontext,folge,modell,id}', ''), split_part(v_id, ':', 2));
    continue when v_modell !~ '^[a-z0-9_]{2,40}$';
    v_ganz := v_profil = 'gf' or (v_el and exists (select 1 from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') s(value)
                                                   where s.value ->> 'funktion_id' = any (v_fel)));
    v_abbr := (v_d -> 'abgebrochen') is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null';
    v_storn := false; v_vor := true; v_akt := null;
    for v_s in select s.value from jsonb_array_elements(v_d #> '{kontext,folge,schritte}') with ordinality s(value, i) order by s.i loop
      continue when jsonb_typeof(v_s) is distinct from 'object' or jsonb_typeof(v_s -> 'nr') is distinct from 'number'
        or (v_s ->> 'nr') !~ '^[1-8]$';
      v_nr := (v_s ->> 'nr')::int;
      v_f := coalesce(v_s ->> 'funktion_id', '');
      v_t := v_tmap -> ('kette:' || v_id || ':folge_' || v_nr);
      if v_t is not null and coalesce(v_t ->> 'status', '') in ('erledigt', 'geprueft') then
        v_st := 'erledigt';
        -- la mesure : création → fait (jours de Berlin), en jours ouvrés RP ; seulement une étape visible
        if v_ganz or v_f = any (v_fabt) then
          begin
            v_von := ((v_t ->> 'createdAt')::timestamptz at time zone 'Europe/Berlin')::date;
            v_bis := ((v_t ->> 'erledigtAm')::timestamptz at time zone 'Europe/Berlin')::date;
            v_frist := case when coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}' then left(v_t ->> 'deadline', 10)::date end;
          exception when others then
            v_von := null; v_bis := null; v_frist := null;
          end;
          if v_bis is not null and v_bis between v_tag - 90 and v_tag then
            v_wt := case when v_von is not null and v_bis >= v_von and v_bis - v_von <= 400 then
                      (select count(*)::int from generate_series(v_von + 1, v_bis, interval '1 day') g(x)
                        where extract(isodow from g.x) < 6 and not (g.x::date = any (v_frei))) end;
            v_mess_a := array_append(v_mess_a, jsonb_build_object('ablauf_id', v_modell, 'nr', v_nr, 'funktion_id', v_f,
              'werktage', v_wt, 'frist_werktage', case when jsonb_typeof(v_s -> 'frist_werktage') = 'number' then (v_s ->> 'frist_werktage')::numeric end,
              'im_soll', case when v_frist is not null then v_bis <= v_frist end));   -- M9 (02.12) netz-perf (hier : v_mess := v_mess || …)
          end if;
        end if;
      elsif v_t is not null and coalesce(v_t ->> 'status', '') in ('storniert', 'verworfen') then
        v_st := 'storniert'; v_storn := true;
      elsif v_t is not null then
        v_st := 'offen';
      elsif v_vor then
        v_st := 'wartet';
      else
        v_st := 'spaeter';
      end if;
      if v_akt is null and v_st in ('offen', 'wartet', 'spaeter') then
        v_akt := jsonb_build_object('nr', v_nr, 'funktion_id', v_f, 'stand', v_st,
          'deadline', case when v_t is not null and coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}$' then v_t ->> 'deadline'
                           when v_t is not null and coalesce(v_t ->> 'deadline', '') ~ '^\d{4}-\d{2}-\d{2}T' then left(v_t ->> 'deadline', 10) end,
          'ja', exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_d -> 'schritte') = 'array' then v_d -> 'schritte' else '[]'::jsonb end) e(value)
                         where e.value ->> 'code' = 'folge_' || v_nr and e.value ->> 'stand' = 'erledigt'));
      end if;
      v_vor := v_st = 'erledigt';
    end loop;
    continue when v_abbr or v_storn or v_akt is null or v_akt ->> 'stand' = 'spaeter';
    v_f := v_akt ->> 'funktion_id';
    continue when not (v_ganz or v_f = any (v_fabt));
    if not (v_trg ? v_f) then   -- M9 (02.12) netz-perf : même appel, une fois par fonction (hier : par dossier)
      v_trg := v_trg || jsonb_build_object(v_f, exists (select 1 from public.tagesbericht_ablauf_traeger(v_f, v_tag)));
    end if;
    v_motiv := case
      when not (v_trg -> v_f)::boolean then 'kein_traeger'   -- M9 (02.12) netz-perf (hier : not exists (… tagesbericht_ablauf_traeger(v_f, v_tag)))
      when v_akt ->> 'stand' = 'offen' and (v_akt ->> 'deadline') is not null and (v_akt ->> 'deadline')::date < v_tag then 'verspaetet'
      when v_akt ->> 'stand' = 'wartet' and (v_akt ->> 'ja')::boolean then 'wartet_fakt'
      when v_akt ->> 'stand' = 'wartet' then 'wartet_mensch'
    end;
    v_lauf_a := array_append(v_lauf_a, jsonb_build_object('dossier', v_id,   -- M9 (02.12) netz-perf (hier : v_lauf := v_lauf || …)
      'ablauf_id', v_modell, 'nr', (v_akt ->> 'nr')::int, 'funktion_id', v_f,
      'abteilung', v_abt ->> v_f, 'motiv', v_motiv,
      'farbe', case when v_motiv is null then 'gruen' when v_motiv = 'verspaetet' then 'orange' else 'rot' end,
      'frist', v_akt ->> 'deadline'));
  end loop;
  v_lauf := to_jsonb(v_lauf_a);   -- M9 (02.12) netz-perf : le même tableau, dans le même ordre (hier : construit par concaténation)
  v_mess := to_jsonb(v_mess_a);   -- M9 (02.12) netz-perf

  -- les fonctions montrées dans le réseau vivant : toutes (gf) ; sinon les siennes, plus celles des dossiers visibles
  select coalesce(jsonb_agg(z order by z ->> 'funktion_id'), '[]'::jsonb) into v_fvis
    from (select jsonb_build_object('funktion_id', f.id, 'abteilung', v_abt ->> f.id,
                   'farbe', case when count(x.*) filter (where x.farbe = 'rot') > 0 then 'rot'
                                 when count(x.*) filter (where x.farbe = 'orange') > 0 then 'orange' else 'gruen' end,
                   'laufend', count(x.*), 'verspaetet', count(x.*) filter (where x.motiv = 'verspaetet'),
                   'kein_traeger', count(x.*) filter (where x.motiv = 'kein_traeger'),
                   'wartet_mensch', count(x.*) filter (where x.motiv = 'wartet_mensch'),
                   'wartet_fakt', count(x.*) filter (where x.motiv = 'wartet_fakt')) z
            from (select f0.id from public.tagesbericht_funktionen f0
                   where f0.archiviert_am is null and (v_profil = 'gf' or f0.id = any (v_fabt) or (v_el and f0.id = any (v_fel)))
                  union
                  select l.value ->> 'funktion_id' from jsonb_array_elements(v_lauf) l(value)) f(id)
            left join jsonb_to_recordset(v_lauf) x(funktion_id text, motiv text, farbe text) on x.funktion_id = f.id
           group by f.id) q;

  -- les modèles dont les propositions sont comptées
  v_avis := case when v_profil = 'gf' then null else
    coalesce((select array_agg(a.id) from public.tagesbericht_ablaeufe a
               where exists (select 1 from jsonb_array_elements(a.schritte) s(value)
                              where s.value ->> 'funktion_id' = any (v_fabt) or (v_el and s.value ->> 'funktion_id' = any (v_fel)))), '{}') end;

  return jsonb_build_object(
    'stichtag', to_char(v_tag, 'YYYY-MM-DD'),
    'profil', v_profil,
    'abteilungen', to_jsonb(coalesce(v_meine, '{}')),
    'gelesen', jsonb_build_object('dossiers', v_ok_d, 'aufgaben', v_ok_a),
    'netz', jsonb_build_object(
      'gruen', (select count(*) from jsonb_to_recordset(v_lauf) x(farbe text) where x.farbe = 'gruen'),
      'orange', (select count(*) from jsonb_to_recordset(v_lauf) x(farbe text) where x.farbe = 'orange'),
      'rot', (select count(*) from jsonb_to_recordset(v_lauf) x(farbe text) where x.farbe = 'rot'),
      'funktionen', v_fvis,
      'laeufe', coalesce((select jsonb_agg(l.value order by case l.value ->> 'farbe' when 'rot' then 0 when 'orange' then 1 else 2 end, l.value ->> 'dossier')
                            from jsonb_array_elements(v_lauf) l(value)), '[]'::jsonb)),
    'blockaden', jsonb_build_object(
      'schritte', coalesce((select jsonb_agg(g.o order by g.a, g.n) from (
                     select x.ablauf_id a, x.nr n, jsonb_build_object('ablauf_id', x.ablauf_id, 'nr', x.nr, 'funktion_id', x.funktion_id,
                     'laufend', count(*), 'verspaetet', count(*) filter (where x.motiv = 'verspaetet'),
                     'kein_traeger', count(*) filter (where x.motiv = 'kein_traeger'), 'wartet_mensch', count(*) filter (where x.motiv = 'wartet_mensch'),
                     'wartet_fakt', count(*) filter (where x.motiv = 'wartet_fakt')) o
                     from jsonb_to_recordset(v_lauf) x(ablauf_id text, nr int, funktion_id text, motiv text)
                    group by x.ablauf_id, x.nr, x.funktion_id having count(*) filter (where x.motiv is not null) > 0) g), '[]'::jsonb),
      'ablaeufe', coalesce((select jsonb_agg(g.o order by g.a) from (
                     select x.ablauf_id a, jsonb_build_object('ablauf_id', x.ablauf_id,
                     'laufend', count(*), 'verspaetet', count(*) filter (where x.motiv = 'verspaetet'),
                     'kein_traeger', count(*) filter (where x.motiv = 'kein_traeger'), 'wartet_mensch', count(*) filter (where x.motiv = 'wartet_mensch'),
                     'wartet_fakt', count(*) filter (where x.motiv = 'wartet_fakt')) o
                     from jsonb_to_recordset(v_lauf) x(ablauf_id text, motiv text) group by x.ablauf_id) g), '[]'::jsonb),
      'funktionen', coalesce((select jsonb_agg(f.value order by f.value ->> 'funktion_id') from jsonb_array_elements(v_fvis) f(value)
                     where (f.value ->> 'laufend')::int > 0), '[]'::jsonb),
      'abteilungen', coalesce((select jsonb_agg(g.o order by g.a nulls last) from (
                     select x.abteilung a, jsonb_build_object('abteilung', x.abteilung,
                     'laufend', count(*), 'verspaetet', count(*) filter (where x.motiv = 'verspaetet'),
                     'kein_traeger', count(*) filter (where x.motiv = 'kein_traeger'), 'wartet_mensch', count(*) filter (where x.motiv = 'wartet_mensch'),
                     'wartet_fakt', count(*) filter (where x.motiv = 'wartet_fakt')) o
                     from jsonb_to_recordset(v_lauf) x(abteilung text, motiv text) group by x.abteilung) g), '[]'::jsonb),
      'betrieb', (select jsonb_build_object('laufend', count(*), 'verspaetet', count(*) filter (where x.motiv = 'verspaetet'),
                     'kein_traeger', count(*) filter (where x.motiv = 'kein_traeger'), 'wartet_mensch', count(*) filter (where x.motiv = 'wartet_mensch'),
                     'wartet_fakt', count(*) filter (where x.motiv = 'wartet_fakt'))
                    from jsonb_to_recordset(v_lauf) x(motiv text))),
    'masse', jsonb_build_object(
      'fenster_tage', 90,
      'schritte', coalesce((select jsonb_agg(g.o order by g.a, g.n) from (
                     select m.ablauf_id a, m.nr n, jsonb_build_object('ablauf_id', m.ablauf_id, 'nr', m.nr, 'funktion_id', m.funktion_id,
                     'n', count(*), 'mittel_werktage', round(avg(m.werktage), 1), 'frist_werktage', max(m.frist_werktage),
                     'mit_frist', count(m.im_soll), 'im_soll', count(*) filter (where m.im_soll)) o
                     from jsonb_to_recordset(v_mess) m(ablauf_id text, nr int, funktion_id text, werktage int, frist_werktage numeric, im_soll boolean)
                    group by m.ablauf_id, m.nr, m.funktion_id) g), '[]'::jsonb),
      'funktionen', coalesce((select jsonb_agg(g.o order by g.f) from (
                     select m.funktion_id f, jsonb_build_object('funktion_id', m.funktion_id, 'n', count(*),
                     'mittel_werktage', round(avg(m.werktage), 1), 'mit_frist', count(m.im_soll), 'im_soll', count(*) filter (where m.im_soll)) o
                     from jsonb_to_recordset(v_mess) m(funktion_id text, werktage int, im_soll boolean) group by m.funktion_id) g), '[]'::jsonb),
      'im_soll_anteil', (select case when count(m.im_soll) > 0 then round((count(*) filter (where m.im_soll))::numeric / count(m.im_soll), 3) end
                           from jsonb_to_recordset(v_mess) m(im_soll boolean)),
      'engpaesse', coalesce((select jsonb_agg(jsonb_build_object('funktion_id', e.f ->> 'funktion_id', 'blockiert', e.b, 'verspaetet', e.v, 'laufend', e.l)
                     order by e.b desc, e.v desc, e.l desc, e.f ->> 'funktion_id')
                     from (select f.value f, (f.value ->> 'kein_traeger')::int + (f.value ->> 'wartet_mensch')::int + (f.value ->> 'wartet_fakt')::int b,
                                  (f.value ->> 'verspaetet')::int v, (f.value ->> 'laufend')::int l
                             from jsonb_array_elements(v_fvis) f(value)
                            order by 2 desc, 3 desc, 4 desc, f.value ->> 'funktion_id' limit 5) e
                    where e.b + e.v > 0), '[]'::jsonb),
      'signale', (select jsonb_build_object('offen', count(*) filter (where v.stand = 'offen'),
                     'angenommen', count(*) filter (where v.stand = 'angenommen'), 'verworfen', count(*) filter (where v.stand = 'verworfen'),
                     'automatisch_geschlossen', count(*) filter (where v.stand <> 'offen' and v.entschieden_von is null))
                    from public.tagesbericht_netz_vorschlaege v
                   where (v_avis is null or v.ablauf_id = any (v_avis))
                     and (v.erstellt_am at time zone 'Europe/Berlin')::date between v_tag - 90 and v_tag)));
end;
$$;
revoke all on function public.netz_leitstand(date) from public, anon;
grant execute on function public.netz_leitstand(date) to authenticated, service_role;
comment on function public.netz_leitstand(date) is
  'Netz-Leitstand (Konzept §9, Q-V): lebendes Netz, Blockaden auf 5 Ebenen, 4 Gründe, Kennzahlen — serverseitig gefiltert (GF alles, Einsatzleitung Planungsteil, Abteilung ihre Funktionen). Nur IDs und Zahlen. Schalter netz:leitstand_1201 fehlt = 55000.';

create or replace function public.netz_leitung_entscheiden(p_ref text, p_wahl text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_leitung_wer();   -- 55000 (clé neuve AUS) avant toute lecture ; puis 42501 (Leitung, moteur)
  v_salz text := 'netz_leitung:' || v_wer::text;
  v_ids uuid[];
  r jsonb;
begin
  if p_ref is null or p_ref !~ '^pt_[0-9a-f]{12}$' then
    raise exception 'Bezug ungültig' using errcode = '22023';
  end if;
  if p_wahl is null or p_wahl not in ('ja', 'nein', 'nicht_mehr_verfolgen') then
    raise exception 'Entscheidung ungültig (ja, nein, nicht_mehr_verfolgen)' using errcode = '22023';
  end if;
  select array_agg(a.id) into v_ids from public.netz_motor_aktionen a
   where not a.simuliert and 'pt_' || left(md5(v_salz || replace(a.id::text, '-', '')), 12) = p_ref;   -- M9 (02.12) netz-perf : le jeton calculé en ligne — exactement ce que netz_zwilling_pseudo rend pour un uuid seul (minuscules, sans tirets) — au lieu d'un appel (et d'une requête regexp_matches) par geste du journal (hier : public.netz_zwilling_pseudo(a.id::text, v_salz) = p_ref)
  if coalesce(cardinality(v_ids), 0) <> 1 then
    raise exception 'Aktion unbekannt' using errcode = '22023';
  end if;
  r := public.netz_motor_entscheiden(v_ids[1], p_wahl);   -- la RPC posée (001600), telle quelle : contrôle, journal, testmodus
  return jsonb_build_object('ref', p_ref, 'zustand', r -> 'zustand')
      || case when r ? 'vorgang' then jsonb_build_object('vorgang', r -> 'vorgang', 'grund', r -> 'grund') else '{}'::jsonb end;
end;
$$;
revoke all on function public.netz_leitung_entscheiden(text, text) from public, anon;
grant execute on function public.netz_leitung_entscheiden(text, text) to authenticated, service_role;
