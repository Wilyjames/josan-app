-- =============================================================================
-- 20261201003900 · NETZ — STEUERUNG, RÉSERVES M3 (lot « netz-steuerung-6 ») : (1) les VALEURS du réglage sans uuid en
-- clair dans le verlauf, (2) la condition 2(d) de M3 tenue AU SERVEUR (testmodus=false refusé sans décision écrite).
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO. Prérequis : 20261201003300 (netz_zwilling_verlauf_roh,
-- netz_zwilling_pseudo) et 20261201003400 (netz_motor_einstellungen_setzen), posées telles quelles, plus jamais modifiées.
--
-- CLÉ NEUVE : read_from["netz:echtbetrieb_freigabe"] — AUS (clé absente). Elle ne s'allume QUE sur la décision écrite de
-- la propriétaire (condition 2(d) de M3). AUS = netz_motor_einstellungen_setzen refuse { testmodus: false } (55000), donc
-- aussi netz_steuerung_anwenden et netz_steuerung_zurueck qui l'appellent. Garde canonique :
--   coalesce((select value->>'netz:echtbetrieb_freigabe' from public.app_config where key='read_from'),'') = 'an'
-- Les autres clés ne changent pas (netz:steuerung_1201, netz:zwilling_verlauf_1201 restent AUS).
--
-- (1) DEUX VERROUS (choix : les deux, comme le demande M3) :
--   · À L'ÉCRITURE — netz_motor_einstellungen_setzen refuse (22023) toute valeur dont le texte porte une forme d'uuid
--     (8-4-4-4-12 ou 32 hex, la forme que netz_zwilling_pseudo reconnaît) : schutz_extra, schritt_ende (clés, quelle),
--     leitung_funktion, toute chaîne. Raison : un réglage n'a jamais besoin d'une personne ; un uuid de LIGNE (signal d'un
--     dossier précis) est refusé lui aussi — le sens sûr ; on règle par Ablauf / étape / type de signal.
--   · À LA LECTURE — netz_zwilling_verlauf_roh rend `einstellungen.werte` par netz_zwilling_pseudo_werte (NEUVE) : chaque
--     chaîne (et chaque CLÉ d'objet : schritt_ende."<ablauf>#<nr>") passe par netz_zwilling_pseudo(…, p_salz), le MÊME sel
--     que quelle / signal / anlass dans la même réponse — un schutz_extra « signal:<uuid> » d'avant ce lot devient le même
--     jeton que le signal des étapes : le jumeau (schutzVon, égalités de chaînes) juge à l'identique. Les nombres et
--     booléens ne bougent pas. Sel null = valeurs inchangées : `stand` = md5(roh(tage, null)) garde EXACTEMENT sa
--     définition (003400 (2) : l'empreinte de la Steuerung n'est pas touchée, le jumeau non plus).
--   Raison des deux : le refus protège ce qui sera écrit ; la pseudonymisation couvre ce qui l'a été avant (et une
--   écriture directe de la clé de service, qui reste admin).
-- (2) netz_motor_einstellungen_setzen : `{ testmodus: false }` refusé (55000) tant que netz:echtbetrieb_freigabe n'est pas
--     « an ». testmodus: true (retour au test) reste libre. Le service_role reste admin (écriture directe de la table).
--
-- CE QUE CE FICHIER POSE :
--   netz_zwilling_pseudo_werte(jsonb, text) — neuve, immutable, aucune garde : revoke public/anon/authenticated,
--     service_role seul (comme netz_zwilling_pseudo) ;
--   netz_zwilling_verlauf_roh(int, text) — redéfinie (MÊME signature, MÊMES droits) depuis 003300, UNE ligne changée ;
--   netz_motor_einstellungen_setzen(jsonb, text, int) — redéfinie (MÊME signature, MÊMES droits) depuis 003400, deux
--     gardes ajoutées avant la lecture de la version.
-- Le nombre de fonctions netz_motor_% ne change pas (28). Aucune table, aucune donnée, aucun DELETE, aucun DROP.
-- PAIE : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund, Stundenzettel n'est lue.
-- Inverse : supabase/rollback/20261201003900_netz_steuerung_6_inverse.sql (JAMAIS JOUÉ D'OFFICE ; refuse 55000 tant
-- qu'une clé netz:* est "an" ; rend les corps de 003300 / 003400 à l'octet ; la fonction neuve tombe). Les inverses de
-- 003300 et 003400 refusent tant que celle-ci est posée.
-- Fiches : docs/schalter/netz-steuerung-1201.md (« Nachbesserung 6 »), docs/schalter/netz-echtbetrieb-freigabe-1201.md
-- Banc : src/lib/zwilling/__tests__/netz-steuerung-6-1201-pglite.test.js
-- =============================================================================

create or replace function public.netz_zwilling_pseudo_werte(p_werte jsonb, p_salz text)
returns jsonb
language plpgsql
immutable
security definer
set search_path = ''
as $$
begin
  if p_werte is null or p_salz is null then return p_werte; end if;
  case jsonb_typeof(p_werte)
    when 'string' then
      return to_jsonb(public.netz_zwilling_pseudo(p_werte #>> '{}', p_salz));
    when 'array' then
      return coalesce((select jsonb_agg(public.netz_zwilling_pseudo_werte(x.v, p_salz) order by x.i)
                         from jsonb_array_elements(p_werte) with ordinality x(v, i)), '[]'::jsonb);
    when 'object' then
      return coalesce((select jsonb_object_agg(public.netz_zwilling_pseudo(x.k, p_salz), public.netz_zwilling_pseudo_werte(x.v, p_salz))
                         from jsonb_each(p_werte) x(k, v)), '{}'::jsonb);
    else
      return p_werte;
  end case;
end;
$$;
revoke all on function public.netz_zwilling_pseudo_werte(jsonb, text) from public, anon, authenticated;
grant execute on function public.netz_zwilling_pseudo_werte(jsonb, text) to service_role;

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

create or replace function public.netz_motor_einstellungen_setzen(p_werte jsonb, p_grund text, p_version int)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
  e public.netz_motor_einstellungen;
  d jsonb := public.netz_motor_standard();
  k text;
  v_alt jsonb;
begin
  if (case when public.netz_steuerung_an() then not public.netz_steuerung_freigabe_nehmen('einstellungen') else false end) then raise exception 'Nur über die Steuerung des Netzes (Simulation, Grund): netz_steuerung_anwenden / netz_steuerung_zurueck' using errcode = '55000'; end if;   -- M9 (01.12) netz-steuerung-4 (6) : un jeton à usage unique écrit par la Steuerung dans la même transaction, consommé ici (hier : current_setting('josan.netz_steuerung'), réglable par l'appelant en SQL brut)
  if jsonb_typeof(p_werte) is distinct from 'object' or length(coalesce(p_grund, '')) > 300 then
    raise exception 'Einstellungen ungültig' using errcode = '22023';
  end if;
  for k in select jsonb_object_keys(p_werte) loop
    if not (d ? k) then raise exception 'Einstellung unbekannt: %', k using errcode = '22023'; end if;
  end loop;
  if (p_werte ? 'testmodus' and jsonb_typeof(p_werte -> 'testmodus') <> 'boolean')
     or (p_werte ? 'einspruch_stunden' and not (jsonb_typeof(p_werte -> 'einspruch_stunden') = 'number' and (p_werte ->> 'einspruch_stunden')::numeric between 1 and 168))
     or (p_werte ? 'stufe_max' and not (jsonb_typeof(p_werte -> 'stufe_max') = 'number' and (p_werte ->> 'stufe_max')::numeric in (0, 1, 2, 3)))
     or (p_werte ? 'max_aktionen_pro_lauf' and not (jsonb_typeof(p_werte -> 'max_aktionen_pro_lauf') = 'number' and (p_werte ->> 'max_aktionen_pro_lauf')::numeric between 0 and 500))
     or (p_werte ? 'max_glocken_pro_lauf' and not (jsonb_typeof(p_werte -> 'max_glocken_pro_lauf') = 'number' and (p_werte ->> 'max_glocken_pro_lauf')::numeric between 0 and 200))
     or (p_werte ? 'leitung_funktion' and coalesce(p_werte ->> 'leitung_funktion', '') !~ '^[a-z0-9_]{2,40}$')
     or (p_werte ? 'stufen_standard' and (jsonb_typeof(p_werte -> 'stufen_standard') <> 'object' or exists (
           select 1 from jsonb_each(p_werte -> 'stufen_standard') x
            where x.key not in ('schliessen', 'erinnern', 'starten', 'weitergeben') or jsonb_typeof(x.value) <> 'number' or (x.value #>> '{}')::numeric not in (0, 1))))   -- M9 (01.12) R5 : le défaut global 0 ou 1 seulement ; 2/3 par élément (hier : 0…3)
     or (p_werte ? 'paliers' and (jsonb_typeof(p_werte -> 'paliers') <> 'object' or exists (
           select 1 from jsonb_each(p_werte -> 'paliers') x
            where x.key not in ('erinnerung', 'vertretung', 'leitung', 'gf') or jsonb_typeof(x.value) <> 'number' or (x.value #>> '{}')::numeric not between 1 and 60)))
     or (p_werte ? 'schritt_ende' and (jsonb_typeof(p_werte -> 'schritt_ende') <> 'object' or exists (
           select 1 from jsonb_each(p_werte -> 'schritt_ende') x
            where x.key !~ '^[a-z0-9_]{2,40}#[1-8]$' or jsonb_typeof(x.value) <> 'object'
               or coalesce(x.value ->> 'quelle', '') !~ '^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$' or coalesce(x.value ->> 'wenn', 'da') not in ('da', 'weg'))))
     or (p_werte ? 'schutz_extra' and (jsonb_typeof(p_werte -> 'schutz_extra') <> 'array' or exists (
           select 1 from jsonb_array_elements(p_werte -> 'schutz_extra') x where jsonb_typeof(x) <> 'string' or (x #>> '{}') !~ '^[A-Za-z0-9_:#./-]{2,160}$'))) then
    raise exception 'Einstellungen ungültig' using errcode = '22023';
  end if;
  if p_werte::text ~ '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}' then   -- M9 (01.12) netz-steuerung-6 (1) : aucune valeur du réglage ne porte une forme d'uuid (personne ou autre) — refus à l'écriture, le verlauf pseudonymise en plus (hier : schutz_extra, schritt_ende.quelle acceptaient un uuid)
    raise exception 'Einstellungen ungültig: keine Kennung (uuid) in den Einstellungen' using errcode = '22023';
  end if;
  if (p_werte -> 'testmodus') = 'false'::jsonb and not (coalesce((select value->>'netz:echtbetrieb_freigabe' from public.app_config where key='read_from'),'') = 'an') then   -- M9 (01.12) netz-steuerung-6 (2) : condition 2(d) de M3 tenue au serveur — testmodus=false refusé tant que la décision écrite n'est pas posée (clé AUS) (hier : accepté)
    raise exception 'Echtbetrieb nicht freigegeben: testmodus=false erst nach der schriftlichen Entscheidung (netz:echtbetrieb_freigabe)' using errcode = '55000';
  end if;
  select * into e from public.netz_motor_einstellungen where id = 1 for update;
  if p_version is distinct from e.version then
    raise exception 'Einstellungen inzwischen geändert (Version %)', e.version using errcode = 'PT409';
  end if;
  -- les garde-fous ajoutés ne se retirent pas par un réglage
  v_alt := coalesce(e.werte -> 'schutz_extra', '[]'::jsonb);
  if p_werte ? 'schutz_extra' and exists (select 1 from jsonb_array_elements(v_alt) x where not ((p_werte -> 'schutz_extra') @> jsonb_build_array(x))) then
    raise exception 'Schutz: ein Schutz-Element lässt sich nicht per Einstellung entfernen' using errcode = '22023';
  end if;
  insert into public.netz_motor_einstellungen_verlauf (version, werte, geaendert_am, geaendert_von, grund)
  values (e.version, e.werte, e.geaendert_am, e.geaendert_von, e.grund);
  update public.netz_motor_einstellungen
     set werte = e.werte || p_werte, version = e.version + 1, geaendert_am = now(), geaendert_von = v_wer,
         grund = nullif(btrim(coalesce(p_grund, '')), '')
   where id = 1;
  return jsonb_build_object('version', e.version + 1, 'werte', public.netz_motor_werte());
end;
$$;
revoke all on function public.netz_motor_einstellungen_setzen(jsonb, text, int) from public, anon;
grant execute on function public.netz_motor_einstellungen_setzen(jsonb, text, int) to authenticated, service_role;
