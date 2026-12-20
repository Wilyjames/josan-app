-- =============================================================================
-- INVERSE de 20261202000500_netz_echt_anwenden.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) :
--   · tant que netz:echt_anwenden_1202 est « an » (éteindre D'ABORD) ;
--   · tant qu'un défaut global > 1 est en vigueur (la décision du 02.12 non encore défaite) : revenir D'ABORD par
--     netz_steuerung_zurueck(<vorher_version>, '<Grund>') — une NOUVELLE version, en un clic (descente) — sinon ce fichier
--     ramènerait le défaut à 1 sans version ni trace.
-- Rend netz_motor_stufe (20261202000480 — le dernier corps avant celui-ci), netz_zwilling_verlauf_roh (20261202000310,
-- netz-perf) et netz_steuerung_versionen() (20261201003700) À L'OCTET, mêmes droits ; retire les quatre fonctions neuves. N'EFFACE RIEN : la table
-- netz_echt_entscheidung, les colonnes netz_steuerung_versionen.wer / .simulation_bericht et TOUTES les versions restent
-- (l'historique ne se réécrit pas). À jouer AVANT les inverses de 20261202000480, 000400, 000310 et des migrations précédentes.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'netz:echt_anwenden_1202' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261202000500 refusé : netz:echt_anwenden_1202 est an' using errcode = '55000';
  end if;
  if exists (select 1 from jsonb_each(case when jsonb_typeof(public.netz_motor_werte() -> 'stufen_standard') = 'object'
                                          then public.netz_motor_werte() -> 'stufen_standard' else '{}'::jsonb end) y
              where jsonb_typeof(y.value) = 'number' and (y.value #>> '{}')::numeric > 1) then
    raise exception 'Inverse 20261202000500 refusé : Standardstufe > 1 in Kraft — zuerst netz_steuerung_zurueck (neue Version)' using errcode = '55000';
  end if;
end
$inv$;

create or replace function public.netz_motor_stufe(p_aktion text, p_ablauf text, p_nr int, p_signal text, p_simulation boolean default false)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  w jsonb := public.netz_motor_werte();
  v_null boolean;
  v_st int;
  v_gewollt int;
  v_schutz text;
  v_max int;
  v_cache text := public.netz_schutz_cache(false);   -- M9 (02.12) netz-schutz-erweitert : read_from lu une fois par instruction (hier : —)
begin
  select bool_or(s.stufe = 0) into v_null from public.netz_motor_stufen s
   where s.aktion in (p_aktion, 'alle')
     and ((s.art = 'ablauf' and s.element = p_ablauf)
       or (s.art = 'schritt' and p_nr is not null and s.element = p_ablauf || '#' || p_nr::text)
       or (s.art = 'signal' and s.element = p_signal));
  if coalesce(v_null, false) then
    v_st := 0;
  else
    select s.stufe into v_st from public.netz_motor_stufen s
     where s.aktion in (p_aktion, 'alle')
       and ((s.art = 'ablauf' and s.element = p_ablauf)
         or (s.art = 'schritt' and p_nr is not null and s.element = p_ablauf || '#' || p_nr::text)
         or (s.art = 'signal' and s.element = p_signal))
     order by case s.art when 'signal' then 0 when 'schritt' then 1 else 2 end, (s.aktion = 'alle')
     limit 1;
    if v_st is null then
      v_st := case when jsonb_typeof(w #> array['stufen_standard', p_aktion]) = 'number'
                   then greatest(0, least(1, (w #>> array['stufen_standard', p_aktion])::numeric::int)) else 1 end;   -- M9 (01.12) R5 : le défaut global ne dépasse jamais 1, même réglé plus haut (hier : least(3, …))
    end if;
  end if;
  v_gewollt := v_st;
  v_max := case when jsonb_typeof(w -> 'stufe_max') = 'number' then greatest(0, least(3, (w ->> 'stufe_max')::numeric::int)) else 1 end;
  v_st := least(v_st, v_max);
  -- la simulation (mode test) montre ce que les niveaux PROPOSÉS feraient : elle ne lit pas la clé ; le réel, si
  if not coalesce(p_simulation, false) and not (case when left(v_cache, 1) = 't' then substr(v_cache, 2, 1) = 't' else public.netz_motor_schalter('netz:stufen_1201') end) then   -- M9 (02.12) netz-schutz-erweitert : sous AN, la clé netz:stufen_1201 vient du cache de l'instruction (hier : netz_motor_schalter à chaque appel)
    v_st := least(v_st, 1);
  end if;
  v_schutz := public.netz_motor_schutz(p_ablauf, p_nr, p_signal);
  if v_schutz = 'paie' then
    v_st := 0;   -- M9 (01.12) R4 : la paie = niveau 0, rien, pas même proposé (verdrahtungKern.js SCHUTZ.paie) (hier : ramenée à 1)
  elsif v_schutz is not null then
    v_st := least(v_st, 1);
  end if;
  if left(v_cache, 1) = 't' then   -- M9 (02.12) netz-schutz-erweitert : sous AN, darf_3 = classé « frei » et aucun mot §7 (hier : —)
    return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz, 'darf_3', v_schutz is null);
  end if;
  return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz);
end;
$$;
revoke all on function public.netz_motor_stufe(text, text, int, text, boolean) from public, anon, authenticated;
grant execute on function public.netz_motor_stufe(text, text, int, text, boolean) to service_role;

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

create or replace function public.netz_steuerung_versionen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_steuerung_leitung();
  e public.netz_motor_einstellungen;
begin
  select * into e from public.netz_motor_einstellungen where id = 1;
  return jsonb_build_object(
    'version', e.version,
    'mit_momentaufnahme', exists (select 1 from public.netz_steuerung_versionen v where v.version = e.version),
    'liste', coalesce((select jsonb_agg(jsonb_build_object('version', v.version, 'art', v.art, 'zurueck_auf', v.zurueck_auf, 'grund', v.grund,
               'geaendert_am', v.geaendert_am, 'von_ich', v.geaendert_von is not distinct from v_wer,
               'von_rolle', (select p.drole from public.profiles p where p.id = v.geaendert_von),
               'werte', v.werte, 'stufen', v.stufen, 'ergebnis', v.ergebnis,
               'verlauf_stand', v.verlauf_stand, 'verlauf_tage', v.verlauf_tage, 'simuliert_werte', v.simuliert_werte,   -- M9 (01.12) netz-steuerung-5 (a) : rendus avec les nombres ; aucun uuid de plus (hier : sans)
               'simuliert_stufen', v.simuliert_stufen, 'zahlen_von', case when v.ergebnis is not null then 'zwilling_browser' end) order by v.version desc)
             from (select * from public.netz_steuerung_versionen x order by x.version desc limit 50) v), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_steuerung_versionen() from public, anon;
grant execute on function public.netz_steuerung_versionen() to authenticated, service_role;

drop function if exists public.netz_echt_status();
drop function if exists public.netz_echt_anwenden();
drop function if exists public.netz_echt_standard_frei();
drop function if exists public.netz_echt_anwenden_an();
