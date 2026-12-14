-- =============================================================================
-- 20261214120100 · Z1 AUTO-1214 (14.12.2026) — LE NETZ TOURNE SEUL, SAUF LA PAIE (points 1, 2 et 6, côté serveur).
-- =============================================================================
-- Lot 3 (14.12, DOK) : le Netz lit LE réglage unique Selbstständigkeit (autopilot_an/tx('netz') = clé maîtresse ET niveau du
-- domaine Abläufe ≥ 4, 20261214120200) ; un Ablauf « Projekte » (netz_autopilot_projekte) garde son niveau d'hier ; le Cockpit
-- reçoit « menschlich » (les Abläufe dont les gestes restent humains) pour ne garder que les vrais Probleme.
-- Ordre de la propriétaire (14.12, 07:04 Berlin) : « tout laufe automatiquement, von allein, sauf la paie ».
-- Sous la clé maîtresse zwilling:autopilot_1214 (20261214120000) ; AUS = l'app d'aujourd'hui, à l'octet : chaque ajout est
-- une branche « if … zwilling_autopilot_… » qui ne fait rien quand la clé est absente ou ≠ « an ».
-- CE QUE POSE CETTE MIGRATION (additive ; aucun DELETE ; aucune donnée existante réécrite à la pose) :
--  ① public.zwilling_autopilot_uhr — une ligne : depuis quand l'autopilote tourne (an_seit), dernier passage, derniers nombres.
--     RLS, aucun accès direct, tabellen_klassen. public.zwilling_autopilot_seit() la tient (service_role).
--  ② public.netz_motor_stufe — le corps EN VIGUEUR (20261213122000) + UN bloc : clé AN, hors simulation, hors « paie » et
--     hors « neu » (non classé), et jamais si la clé des niveaux netz:stufen_1201 est AUS → le niveau du réglage
--     (gewollt, plafonné par stufe_max) ; « unumkehrbar » et « kunde » (part chez un client) → niveau 2 au plus :
--     exécuté seul après einspruch_stunden, annulable pendant ce délai (Einspruch, mécanisme existant). darf_3 rendu selon
--     le niveau, plus « autopilot: true ». La paie : la règle d'hier (≤ 1 sous netz:echt_alles_1202, sinon 0), intouchée.
--  ③ public.netz_vorschlaege_folgen_an() — vraie aussi sous la clé maîtresse : les propositions suivent le niveau effectif
--     (la voie existante : stand « automatisch », grund stufe3, comptée par netz_automatik_heute « vorschlaege_heute »).
--  ④ public.netz_vorschlaege_folgen() — le corps EN VIGUEUR (20261202000900) + sous la clé : niveau 2 « starten » → le
--     geste du moteur (qui porte son Einspruch) ; niveau 2 melden / beenden → « automatisch » après einspruch_stunden,
--     compté à partir de l'allumage de l'autopilote ; la Leitung peut dire Nein pendant ce délai. Avant la file :
--     public.netz_autopilot_nachziehen() (⑤).
--  ⑤ public.netz_autopilot_nachziehen() — les gestes du moteur restés « vorgeschlagen » (niveau 1, bridés hier par leur
--     classe) sont rejugés par netz_motor_stufe : niveau 3 → « wartet », dû tout de suite ; niveau 2 → « wartet », dû après
--     einspruch_stunden ; paie / neu / niveau 1 → restent. Au plus 25 par passage, les plus anciens d'abord ; le moteur les
--     exécute à son passage, avec ses plafonds de cloches (10 / lauf, 3 / empfänger / jour, 25 actions / lauf) intacts.
--  ⑤ bis public.netz_autopilot_aufraeumen() (point 3) — une étape dont la fermeture a été refusée et où plus rien ne s'est
--     passé depuis 14 jours (cas mort) : « nicht mehr verfolgen », fait par le moteur (grund tot_autopilot) ; jamais la paie.
--     Les autres « Probleme » ont déjà leur sortie automatique dans le moteur : « wartet auf Weitergabe » → weitergeben,
--     « überfällig » → erinnern par paliers (Vertretung, Leitung, GF) — sous la clé, au niveau du réglage.
--  ⑥ public.netz_automatik_heute() — le corps EN VIGUEUR + sous la clé : public.netz_autopilot_heute() : automatisch_heute
--     (tout ce que le Netz a fait seul aujourd'hui, jour de Berlin), einspruch (gestes de niveau 2 encore annulables),
--     mensch (les propositions qui attendent VRAIMENT un humain : paie, non classé, Einspruch en cours ; id + grund).
-- PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue ; une proposition ou un
--   geste classé « paie » n'est jamais promu ; il reste une proposition, à la Leitung.
-- INVERSE : supabase/rollback/20261214120100_autopilot_netz_inverse.sql (corps d'hier à l'octet ; la table reste).
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create table if not exists public.zwilling_autopilot_uhr (
  id             int primary key check (id = 1),
  an_seit        timestamptz,
  letzter_lauf   timestamptz,
  letzte_zaehler jsonb check (letzte_zaehler is null or jsonb_typeof(letzte_zaehler) = 'object')
);
insert into public.zwilling_autopilot_uhr (id) values (1) on conflict (id) do nothing;
comment on table public.zwilling_autopilot_uhr is
  'AUTO-1214 : eine Zeile Zustand des Autopiloten (seit wann, letzter Lauf, Zähler). Nur Zahlen. Nur über RPC.';
alter table public.zwilling_autopilot_uhr enable row level security;
revoke all on public.zwilling_autopilot_uhr from public, anon, authenticated, service_role;
grant select, update on public.zwilling_autopilot_uhr to service_role;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('zwilling_autopilot_uhr', 'system', 'AUTO-1214 : Zustand des Autopiloten (eine Zeile, nur Zahlen).', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- l'heure d'allumage : posée au premier passage clé AN, effacée (null) au premier passage clé AUS — jamais une ligne supprimée
create or replace function public.zwilling_autopilot_seit()
returns timestamptz language plpgsql volatile security definer set search_path = '' as $$
declare v timestamptz;
begin
  if public.autopilot_an('netz') then
    update public.zwilling_autopilot_uhr set an_seit = coalesce(an_seit, now()), letzter_lauf = now() where id = 1 returning an_seit into v;
  else
    update public.zwilling_autopilot_uhr set an_seit = null where id = 1 and an_seit is not null;
  end if;
  return v;
end;
$$;

-- ⑤ ---------------------------------------------------------------------------
create or replace function public.netz_autopilot_nachziehen()
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  w jsonb := public.netz_motor_werte();
  v_h int := case when jsonb_typeof(w -> 'einspruch_stunden') = 'number' then greatest(1, least(168, (w ->> 'einspruch_stunden')::numeric::int)) else 24 end;
  r record;
  st jsonb;
  v_st int;
  n int := 0; n_bleibt int := 0; n_tot int := 0;
begin
  if not public.autopilot_an('netz') or not public.netz_motor_an() or public.netz_motor_testmodus() then
    return jsonb_build_object('nachgezogen', 0, 'lauf', 'aus');
  end if;
  for r in select a.id, a.aktion, a.ablauf_id, a.nr, a.signal from public.netz_motor_aktionen a
            where a.zustand = 'vorgeschlagen' and not a.simuliert and a.schutz is distinct from 'paie'
            order by a.erstellt_am, a.id limit 25 for update skip locked loop
    st := public.netz_motor_stufe(r.aktion, r.ablauf_id, r.nr, r.signal, false);
    v_st := (st ->> 'stufe')::int;
    if st ->> 'schutz' = 'paie' or v_st is null or v_st < 2 then n_bleibt := n_bleibt + 1; continue; end if;
    update public.netz_motor_aktionen x
       set stufe = v_st, zustand = 'wartet', schutz = st ->> 'schutz',
           gewollt = case when (st ->> 'gewollt')::int <> v_st then (st ->> 'gewollt')::int end,
           faellig_ab = case when v_st = 2 then now() + make_interval(hours => v_h) else now() end
     where x.id = r.id and x.zustand = 'vorgeschlagen';
    n := n + 1;
  end loop;
  n_tot := public.netz_autopilot_aufraeumen();   -- ⑤ bis (point 3)
  update public.zwilling_autopilot_uhr set letzte_zaehler = coalesce(letzte_zaehler, '{}'::jsonb)
         || jsonb_build_object('nachgezogen', n, 'nachgezogen_bleibt', n_bleibt, 'nicht_mehr_verfolgt', n_tot) where id = 1;
  return jsonb_build_object('nachgezogen', n, 'bleibt', n_bleibt, 'nicht_mehr_verfolgt', n_tot, 'lauf', 'gelaufen');
end;
$$;

-- ⑤ bis (point 3) les étapes « mortes » : fermeture refusée (abgelehnt / eingespruch), plus rien depuis 14 jours → le geste
-- « nicht_mehr_verfolgen » de la Leitung, fait par le moteur (même effet que netz_motor_entscheiden, erledigt_von « motor »,
-- grund « tot_autopilot ») ; jamais une étape classée paie ; au plus 25 par passage
create or replace function public.netz_autopilot_aufraeumen()
returns int language plpgsql volatile security definer set search_path = '' as $$
declare
  v record;
  n int := 0;
begin
  if not public.autopilot_an('netz') or not public.netz_motor_an() or public.netz_motor_testmodus() then return 0; end if;
  for v in select x.* from public.netz_motor_vorgaenge x
            where x.stand = 'offen'
              and exists (select 1 from public.netz_motor_aktionen a where a.vorgang_id = x.id and not a.simuliert and a.aktion = 'schliessen'
                           and a.zustand in ('abgelehnt', 'eingespruch'))
              and not exists (select 1 from public.netz_motor_aktionen a where a.vorgang_id = x.id and not a.simuliert
                               and greatest(a.erstellt_am, coalesce(a.erledigt_am, a.erstellt_am)) > now() - interval '14 days')
            order by x.eroeffnet_am, x.id limit 25 for update skip locked loop
    continue when public.netz_motor_schutz(v.ablauf_id, v.nr, v.signal) is not distinct from 'paie';
    update public.netz_motor_aktionen x set zustand = 'hinfaellig', faellig_ab = null, erledigt_am = now(), erledigt_von = 'motor'
     where x.vorgang_id = v.id and not x.simuliert and x.zustand in ('vorgeschlagen', 'wartet');
    update public.netz_motor_vorgaenge x set stand = 'geschlossen', geschlossen_am = now(), geschlossen_von = 'motor', grund = 'tot_autopilot'
     where x.id = v.id;
    insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, ablauf_id, nr, anlass, signal, grund, stufe, simuliert, zustand, erledigt_am, erledigt_von)
    values ('halt:vorgang:' || v.id::text || ':' || floor(extract(epoch from clock_timestamp()) * 1000)::bigint::text, 'schliessen', v.id,
            v.ablauf_id, v.nr, v.anlass, v.signal, 'tot_autopilot', 1, false, 'ausgefuehrt', now(), 'motor');
    n := n + 1;
  end loop;
  return n;
end;
$$;

-- ⑤ ter un Ablauf « Projekte » (décision de la propriétaire, 14.12) : rattaché par l'ancre modell du catalogue à une ligne
-- Projekte (zwilling_autopilot_projekte, 20261214120200 : modul projekte / projektierung / dokumentation / bautagebuch, ancres
-- nachtrag / lv / abruf / projekt / Baustellen-Register / neuer Auftrag). Le moteur ne le promeut pas : il garde son niveau d'hier.
create or replace function public.netz_autopilot_projekte(p_ablauf text)
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if p_ablauf is null or to_regprocedure('public.zwilling_autopilot_projekte(text)') is null then return false; end if;
  return exists (select 1 from public.zwilling_anker a where a.art = 'modell' and a.element = p_ablauf
                   and public.zwilling_autopilot_projekte(a.katalog_id));
end;
$$;
revoke all on function public.netz_autopilot_projekte(text) from public, anon, authenticated;
grant execute on function public.netz_autopilot_projekte(text) to service_role;

-- ⑥ ce que le Netz a fait seul aujourd'hui, et ce qui attend VRAIMENT un humain (des nombres et des id, aucun nom)
create or replace function public.netz_autopilot_heute(p_von timestamptz, p_bis timestamptz)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  w jsonb := public.netz_motor_werte();
  v_h int := case when jsonb_typeof(w -> 'einspruch_stunden') = 'number' then greatest(1, least(168, (w ->> 'einspruch_stunden')::numeric::int)) else 24 end;
  v_seit timestamptz := (select u.an_seit from public.zwilling_autopilot_uhr u where u.id = 1);
  v_mensch jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object('id', m.id, 'grund', m.grund) order by m.erstellt_am, m.id), '[]'::jsonb) into v_mensch
    from (select x.id, x.erstellt_am,
                 case when s ->> 'schutz' = 'paie' then 'lohn'
                      when public.netz_autopilot_projekte(x.ablauf_id) then 'projekte'
                      when (s ->> 'stufe')::int = 2 then 'einspruch'
                      when s ->> 'schutz' = 'neu' then 'neu' else 'frage' end grund
            from (select v.* from public.tagesbericht_netz_vorschlaege v where v.stand = 'offen' order by v.erstellt_am, v.id limit 200) x
           cross join lateral (select public.netz_motor_stufe(case x.tun when 'starten' then 'starten' else 'schliessen' end, x.ablauf_id,
                                      case x.tun when 'starten' then 1 else x.nr end, x.quelle, false) s) j
           where (s ->> 'stufe')::int < 2
              or ((s ->> 'stufe')::int = 2 and x.tun <> 'starten' and greatest(x.erstellt_am, v_seit) > now() - make_interval(hours => v_h))) m;
  return jsonb_build_object('autopilot', true, 'einspruch_stunden', v_h,
    'automatisch_heute',
      (select count(*) from public.netz_motor_aktionen a where not a.simuliert and a.zustand = 'ausgefuehrt' and a.erledigt_von = 'motor'
         and a.erledigt_am >= p_von and a.erledigt_am < p_bis)::int
      + (select count(*) from public.tagesbericht_netz_vorschlaege v where v.stand = 'automatisch'
         and v.automatisch_grund in ('stufe3', 'motor_erledigt', 'periode_vorbei') and v.automatisch_am >= p_von and v.automatisch_am < p_bis)::int,
    'einspruch', (select count(*) from public.netz_motor_aktionen a where not a.simuliert and a.zustand = 'wartet' and a.stufe = 2
                    and a.faellig_ab > now())::int,
    'mensch', v_mensch,
    -- les Abläufe dont les gestes restent à un humain (paie, Projekte, non classé, niveau d'hier ≤ 1) : le Cockpit n'y montre
    -- « wartet auf die Weitergabe » / « überfällig » que pour eux ; ailleurs le moteur relance et transmet seul
    'menschlich', (select coalesce(jsonb_agg(jsonb_build_object('ablauf', m.id, 'grund', m.grund) order by m.id), '[]'::jsonb)
                     from (select a.id, case when j.s ->> 'schutz' = 'paie' then 'lohn' when public.netz_autopilot_projekte(a.id) then 'projekte'
                                             when j.s ->> 'schutz' = 'neu' then 'neu' else 'frage' end grund
                             from public.tagesbericht_ablaeufe a
                            cross join lateral (select public.netz_motor_stufe('weitergeben', a.id, null, null, false) s) j
                            where (j.s ->> 'stufe')::int < 2) m));
end;
$$;

do $rv$
declare f text;
begin
  foreach f in array array['zwilling_autopilot_seit()', 'netz_autopilot_nachziehen()', 'netz_autopilot_aufraeumen()', 'netz_autopilot_heute(timestamptz, timestamptz)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end;
$rv$;

-- ② ③ ④ ------------------------------------------------------------------------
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
  v_standard boolean := false;   -- M9 (02.12) netz-echt-anwenden (F2) : niveau tiré du défaut global (hier : —)
  v_cache text := public.netz_schutz_cache(false);   -- M9 (02.12) netz-schutz-erweitert : read_from lu une fois par instruction (hier : —)
  v_alles boolean;   -- M9 (02.12) netz-echt-alles : la décision « tous les Abläufe » en vigueur, lue (cache de la transaction) pour un geste sous garde-fou seulement (hier : —)
  v_geld boolean;   -- lot T0 (04.12) netz:geld_stufe1_1204 : le geste touche l'argent (geld / kunde) — calculé sous la clé AN seulement (hier : —)
  v_hand jsonb := '{}'::jsonb;   -- Z1 fix 4 (zwilling:alle_sinne_1213) : la ligne du catalogue, rendue avec le niveau (hier : —)
  v_ap boolean := false;   -- AUTO-1214 (14.12) : l'autopilote a fixé le niveau (hier : —)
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
                   then greatest(0, least(case when (w #>> array['stufen_standard', p_aktion])::numeric::int > 1 then case when public.netz_echt_frei_tx() then 3 else 1 end else 1 end, (w #>> array['stufen_standard', p_aktion])::numeric::int)) else 1 end;   -- M9 (02.12) netz-echt-anwenden R3 : la condition lue UNE fois par transaction (netz_echt_frei_tx, cache set_config local) (hier : netz_echt_standard_frei() à chaque élément)
      v_standard := true;   -- M9 (02.12) netz-echt-anwenden (F2) : la valeur vient du défaut global, pas d'une ligne (hier : —)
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
  if v_schutz is not null then v_alles := public.netz_echt_alles_tx(); end if;   -- M9 (02.12) netz-echt-alles (hier : —)
  if v_schutz = 'paie' then
    v_st := case when v_alles then least(v_st, 1) else 0 end;   -- M9 (02.12) netz-echt-alles : sous la décision « tous les Abläufe », la paie au niveau 1 (le moteur propose, la Leitung décide) ; sinon 0 (M9 (01.12) R4) (hier : 0)
  elsif v_schutz is not null and (not v_alles or v_schutz = 'neu') then   -- M9 (02.12) netz-echt-alles : sous la décision, les autres garde-fous (et « extra ») ne plafonnent plus ; relecture M3 n° 6 (A) : « neu » (non classé) reste ≤ 1 (hier : « neu » sans plafond sous la décision)
    v_st := least(v_st, 1);
  end if;
  if v_schutz is distinct from 'paie' and public.netz_geld_stufe1_tx() then   -- lot T0 (04.12) : décision de la propriétaire « Argent ≤ niveau 1 », clé netz:geld_stufe1_1204 AN seulement ; la paie garde sa règle ci-dessus (hier : —)
    v_geld := coalesce(v_schutz in ('geld', 'kunde'), false) or (left(v_cache, 1) = 't' and public.netz_geld_stufe1_klasse(p_ablauf, p_nr, p_signal));   -- lot T0 : le juge rend geld / kunde, OU l'Einstufung (empreinte vivante) classe l'Ablauf, l'étape ou le signal geld / kunde
    if v_geld and public.netz_kunde_stufe3_tx() then v_geld := public.netz_kunde_stufe3_geld(p_ablauf, p_nr, p_signal, v_schutz); end if;   -- lot T14 (04.12) netz:kunde_stufe3_1204 : sous CETTE clé seulement, « kunde » seul (Rechnung, Angebot, Nachtrag, LN … sans mot ni classe d'argent) n'est plus plafonné par le lot T0 ; l'argent (juge geld, sujet classé geld, mot d'argent) reste ≤ 1 (hier : —)
    if v_geld then v_st := least(v_st, 1); end if;   -- lot T0 : ≤ 1, que netz:echt_alles_1202 soit en vigueur ou non
  end if;   -- lot T0
  if v_standard and v_st > 1 and not (left(v_cache, 1) = 't' and v_schutz is null) and not coalesce(v_alles, false) then   -- M9 (02.12) netz-echt-anwenden (F2, décision M3) : le défaut 3 de la décision ne vaut QUE pour un geste darf_3 (clé netz:schutz_erweitert_1202 AN, classé « frei », aucun mot §7) ; tout autre — non classé (« neu »), clé AUS — reste à 1, la paie à 0 (hier : —)
    v_st := least(v_st, 1);   -- M9 (02.12) netz-echt-alles : sous la décision « tous les Abläufe », le défaut 3 vaut pour tout élément (hier : darf_3 seul)
  end if;
  if not coalesce(p_simulation, false) and public.autopilot_tx('netz') and not public.netz_autopilot_projekte(p_ablauf) then   -- AUTO-1214 (14.12) zwilling:autopilot_1214 : « tout laufe seul, sauf la paie » ; niveau du domaine Abläufe ≥ 4 (le réglage unique) ; un Ablauf Projekte garde son niveau d'hier (hier : —)
    if v_schutz is distinct from 'paie' and v_schutz is distinct from 'neu'   -- AUTO-1214 : la paie reste une proposition (≤ 1, règle ci-dessus) ; « neu » (non classé, peut cacher la paie) aussi
       and (case when left(v_cache, 1) = 't' then substr(v_cache, 2, 1) = 't' else public.netz_motor_schalter('netz:stufen_1201') end) then   -- AUTO-1214 : jamais au-dessus de la clé des niveaux du Netz (garde-fou intact)
      v_st := greatest(v_st, least(v_gewollt, v_max, case when v_schutz in ('unumkehrbar', 'kunde') then 2 else 3 end));   -- AUTO-1214 : le niveau du réglage ; irréversible / client = niveau 2 (Einspruch einspruch_stunden, annulable, puis seul)
      v_ap := true;   -- AUTO-1214
      v_geld := false;   -- AUTO-1214 : l'argent hors paie suit le réglage (darf_3 rendu selon le niveau)
    end if;   -- AUTO-1214
  end if;   -- AUTO-1214
  if not coalesce(p_simulation, false) and v_st > 1 and public.zwilling_alle_sinne_tx() then   -- Z1 fix 4 : une seule main — au-dessus du niveau de la ligne, le Netz propose seulement (hier : —) ; rouge-t4 (13.12) : la clé lue UNE fois par instruction, rien par élément (hier : zwilling_alle_sinne_an() à chaque élément)
    v_hand := coalesce(public.zwilling_eine_hand_netz(p_ablauf), '{}'::jsonb);   -- Z1 fix 4 : pas de ligne rattachée → l'échelle du Netz seule, comme hier
    if v_hand <> '{}'::jsonb and not coalesce((v_hand #>> '{hand,darf}')::boolean, false) then v_st := 1; end if;   -- Z1 fix 4 : « wartet auf Ja »
  end if;   -- Z1 fix 4
  if v_geld and left(v_cache, 1) = 't' then   -- lot T0 : darf_3 faux pour l'argent (hier : —)
    return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz, 'darf_3', false) || v_hand || case when v_ap then jsonb_build_object('darf_3', v_st >= 3, 'autopilot', true) else '{}'::jsonb end;   -- lot T0 ; Z1 fix 4 : || v_hand ({} AUS)
  end if;   -- lot T0
  if left(v_cache, 1) = 't' then   -- M9 (02.12) netz-schutz-erweitert : sous AN, darf_3 = classé « frei » et aucun mot §7 (hier : —)
    return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz, 'darf_3', v_schutz is null or (v_schutz not in ('paie', 'neu') and coalesce(v_alles, false))) || v_hand || case when v_ap then jsonb_build_object('darf_3', v_st >= 3, 'autopilot', true) else '{}'::jsonb end;   -- Z1 fix 4 : || v_hand ({} AUS) ;   -- M9 (02.12) netz-echt-alles : sous la décision, tout sauf la paie peut monter à 3 (hier : v_schutz is null)
  end if;
  return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz) || v_hand || case when v_ap then jsonb_build_object('darf_3', v_st >= 3, 'autopilot', true) else '{}'::jsonb end;   -- Z1 fix 4 : || v_hand ({} AUS)
end;
$$;
revoke all on function public.netz_motor_stufe(text, text, int, text, boolean) from public, anon, authenticated;
grant execute on function public.netz_motor_stufe(text, text, int, text, boolean) to service_role;

create or replace function public.netz_vorschlaege_folgen_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'netz:vorschlaege_folgen_1202' from public.app_config where key='read_from'),'') = 'an'
      or public.autopilot_an('netz')   -- AUTO-1214 (14.12) : sous la clé maîtresse, les propositions suivent le niveau effectif (hier : —)
$$;
revoke all on function public.netz_vorschlaege_folgen_an() from public, anon, authenticated;
grant execute on function public.netz_vorschlaege_folgen_an() to service_role;

create or replace function public.netz_vorschlaege_folgen()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_t0 timestamptz := clock_timestamp();
  v_heute date;
  v_max int := 25;
  v_lesen_max int := 100;   -- R1 (M3) : plafond de LECTURE par passage ; la rotation (folgen_geprueft_am) évite la famine
  v_von text;
  r public.tagesbericht_netz_vorschlaege;
  v_aktion text;
  v_nr int;
  v_stufe int;
  v_deckt uuid;
  v_periode boolean;
  v_id uuid;
  n_gelesen int := 0; n_stufe3 int := 0; n_motor int := 0; n_periode int := 0; n_gestartet int := 0; n_bleibt int := 0;
  v_ms int;
  v_z jsonb;
  v_auto boolean := public.autopilot_an('netz');   -- AUTO-1214 (14.12) : la clé maîtresse, lue une fois par passage (hier : —)
  v_h int;   -- AUTO-1214 : le délai d'Einspruch du réglage (einspruch_stunden, 1…168) (hier : —)
  n_einspruch int := 0;   -- AUTO-1214 : propositions de niveau 2 encore dans leur délai d'Einspruch (hier : —)
  v_seit timestamptz;   -- AUTO-1214 : depuis quand l'autopilote tourne (le délai d'Einspruch ne compte qu'à partir de là) (hier : —)
  v_nach jsonb := '{}'::jsonb;   -- AUTO-1214 : les gestes « vorgeschlagen » repris au niveau du réglage (hier : —)
begin
  if not public.netz_vorschlaege_folgen_an() then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if not public.netz_motor_an() then
    return jsonb_build_object('lauf', 'motor_aus');
  end if;
  if public.netz_motor_testmodus() then
    return jsonb_build_object('lauf', 'test');
  end if;
  v_heute := public.tagesbericht_heute();
  if v_auto then   -- AUTO-1214 : l'horloge de l'autopilote et la reprise des gestes proposés (hier : —)
    v_seit := public.zwilling_autopilot_seit();
    v_nach := public.netz_autopilot_nachziehen();
  end if;
  v_h := case when jsonb_typeof(public.netz_motor_werte() -> 'einspruch_stunden') = 'number' then greatest(1, least(168, (public.netz_motor_werte() ->> 'einspruch_stunden')::numeric::int)) else 24 end;   -- AUTO-1214 (hier : —)
  for r in select * from public.tagesbericht_netz_vorschlaege x
            where x.stand = 'offen'
              and (public.netz_motor_vorschlag_zu(x.id)   -- fermée ou démarrée par un geste RÉEL exécuté du moteur : on la range (ⓐ)
                   or not exists (select 1 from public.netz_motor_aktionen a where a.vorschlag_id = x.id and not a.simuliert))   -- sinon : un geste du moteur déjà posé pour elle (en attente, ou jugé hinfaellig) : le moteur décide, on ne la reprend pas
            order by x.folgen_geprueft_am nulls first, x.erstellt_am, x.id
            for update skip locked loop
    -- le PLAFOND porte sur les ÉCRITURES (25), pas sur la lecture : une proposition qui reste (paie, neu) ne bouche jamais
    -- la file des suivantes
    exit when n_stufe3 + n_motor + n_periode + n_gestartet >= v_max or n_gelesen >= v_lesen_max;
    n_gelesen := n_gelesen + 1;
    v_aktion := case r.tun when 'starten' then 'starten' else 'schliessen' end;
    v_nr := case r.tun when 'starten' then 1 else r.nr end;
    -- ⓐ fermée / démarrée par le moteur LUI-MÊME (son geste réel exécuté porte vorschlag_id = cette ligne : la ligne restait
    --    « offen », seulement masquée par netz_motor_vorschlag_zu) ; ou couverte par un geste exécuté d'une AUTRE proposition
    --    (même aktion, même Ablauf, même étape, même Anlass)
    select a.id, a.erledigt_von into v_deckt, v_von from public.netz_motor_aktionen a
     where not a.simuliert and a.zustand = 'ausgefuehrt' and a.aktion in ('schliessen', 'starten') and a.vorschlag_id = r.id
     order by a.erledigt_am nulls last, a.id limit 1;
    if v_deckt is null then
      select a.id, a.erledigt_von into v_deckt, v_von from public.netz_motor_aktionen a
       where not a.simuliert and a.zustand = 'ausgefuehrt' and a.aktion = v_aktion and a.ablauf_id = r.ablauf_id
         and a.anlass = r.anlass and coalesce(a.nr, 0) = coalesce(v_nr, 0) and a.vorschlag_id is distinct from r.id
       order by a.erledigt_am nulls last, a.id limit 1;
    end if;
    if v_deckt is not null then
      -- geste validé par la Leitung (erledigt_von = son uuid) : leitung_erledigt ; par le moteur : motor_erledigt (réserve M3)
      update public.tagesbericht_netz_vorschlaege x set stand = 'automatisch', automatisch_am = now(),
             automatisch_grund = case when v_von ~ '^[0-9a-f]{8}-[0-9a-f]{4}-' then 'leitung_erledigt' else 'motor_erledigt' end,
             automatisch_aktion = v_deckt where x.id = r.id;
      n_motor := n_motor + 1;
      continue;
    end if;
    -- ⓑ le niveau effectif, LE MÊME juge que le moteur
    v_stufe := (public.netz_motor_stufe(v_aktion, r.ablauf_id, v_nr, r.quelle, false) ->> 'stufe')::int;
    if v_auto and v_stufe = 2 and r.tun <> 'starten' and greatest(r.erstellt_am, v_seit) > now() - make_interval(hours => v_h) then   -- AUTO-1214 : irréversible / client, Einspruch en cours : la Leitung peut encore dire Nein (hier : —)
      n_einspruch := n_einspruch + 1;   -- AUTO-1214
    end if;   -- AUTO-1214
    if v_stufe is distinct from 3 and not (v_auto and v_stufe = 2 and (r.tun = 'starten' or greatest(r.erstellt_am, v_seit) <= now() - make_interval(hours => v_h))) then   -- AUTO-1214 : niveau 2 = « starten » par le geste du moteur, qui porte lui-même son Einspruch (wartet, faellig_ab + einspruch_stunden) ; melden / beenden après le délai (hier : niveau 3 seul)
      update public.tagesbericht_netz_vorschlaege x set folgen_geprueft_am = now() where x.id = r.id;   -- reste : au bout de la file
      n_bleibt := n_bleibt + 1;
      continue;
    end if;
    if r.tun = 'starten' then
      v_periode := public.netz_vorschlaege_periode_laeuft(r.quelle, r.anlass, v_heute);
      if v_periode is false then   -- ⓒ
        update public.tagesbericht_netz_vorschlaege x set stand = 'automatisch', automatisch_am = now(), automatisch_grund = 'periode_vorbei'
         where x.id = r.id;
        n_periode := n_periode + 1;
      else                         -- ⓓ
        v_id := public.netz_motor_aktion_anlegen('starten:vorschlag:' || r.id::text, 'starten', null, r.id, r.ablauf_id, 1, r.anlass,
                                                 r.quelle, null, null, false);
        if v_id is not null then n_gestartet := n_gestartet + 1;
        else
          update public.tagesbericht_netz_vorschlaege x set folgen_geprueft_am = now() where x.id = r.id;
          n_bleibt := n_bleibt + 1;
        end if;
      end if;
    else                           -- ⓔ melden / beenden : comme le Ja de la Leitung
      update public.tagesbericht_netz_vorschlaege x set stand = 'automatisch', automatisch_am = now(), automatisch_grund = 'stufe3'
       where x.id = r.id;
      n_stufe3 := n_stufe3 + 1;
    end if;
  end loop;
  v_ms := greatest(0, round(extract(epoch from clock_timestamp() - v_t0) * 1000))::int;
  v_z := jsonb_build_object('gelesen', n_gelesen, 'stufe3', n_stufe3, 'motor_erledigt', n_motor, 'periode_vorbei', n_periode,
                            'gestartet', n_gestartet, 'bleibt', n_bleibt)
         || case when v_auto then jsonb_build_object('einspruch', n_einspruch, 'nachgezogen', coalesce((v_nach ->> 'nachgezogen')::int, 0)) else '{}'::jsonb end;   -- AUTO-1214 (AUS : les mêmes nombres qu'hier)
  update public.netz_vorschlaege_folgen_uhr set letzter_lauf = now(), dauer_ms = v_ms, max_dauer_ms = greatest(coalesce(max_dauer_ms, 0), v_ms),
         letzte_zaehler = v_z where id = 1;
  return jsonb_build_object('lauf', 'gelaufen', 'dauer_ms', v_ms) || v_z;
end;
$$;
revoke all on function public.netz_vorschlaege_folgen() from public, anon, authenticated;
grant execute on function public.netz_vorschlaege_folgen() to service_role;

-- ⑥ ---------------------------------------------------------------------------
create or replace function public.netz_automatik_heute()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date;
  v_von timestamptz;
  v_bis timestamptz;
begin
  if not public.netz_vorschlaege_folgen_an() then   -- AUTO-1214 : vrai aussi sous la clé maîtresse (③)
    raise exception 'Diese Funktion ist noch nicht freigeschaltet (netz:vorschlaege_folgen_1202)' using errcode = '55000';
  end if;
  if to_regprocedure('public.tagesbericht_ablauf_konto()') is null or public.tagesbericht_ablauf_konto() is distinct from 'leitung' then
    raise exception 'Keine Berechtigung — die Automatik liest die Geschäftsführung' using errcode = '42501';
  end if;
  v_heute := public.tagesbericht_heute();
  v_von := v_heute::timestamp at time zone 'Europe/Berlin';          -- R2 (M3) : le jour de Berlin en intervalle (index utilisable)
  v_bis := (v_heute + 1)::timestamp at time zone 'Europe/Berlin';
  return jsonb_build_object(
    -- D1 (M3) : seuls les DÉPARTS faits par le moteur (pas les rappels, relais, ni les fermetures de suivi d'une étape
    -- déjà faite dans le dossier — celle-ci est comptée par le Cockpit depuis le dossier)
    'motor_heute', (select count(*) from public.netz_motor_aktionen a where not a.simuliert and a.zustand = 'ausgefuehrt'
                      and a.aktion = 'starten' and a.erledigt_von = 'motor' and a.erledigt_am >= v_von and a.erledigt_am < v_bis),
    'vorschlaege_heute', (select count(*) from public.tagesbericht_netz_vorschlaege v where v.stand = 'automatisch'
                      and v.automatisch_grund = 'stufe3' and v.automatisch_am >= v_von and v.automatisch_am < v_bis),
    -- D1 (M3) : seules les étapes nées du moteur (herkunft motor) ; celles d'un dossier sont déjà dans « Läuft gerade »
    'laeuft', (select count(*) from public.netz_motor_vorgaenge v where v.stand = 'offen' and v.herkunft = 'motor'))
    || case when public.autopilot_an('netz') then public.netz_autopilot_heute(v_von, v_bis) else '{}'::jsonb end;   -- AUTO-1214 (14.12) : sous la clé maîtresse, ce que le Netz a fait seul et ce qui attend VRAIMENT un humain (AUS : les trois nombres d'hier)
end;
$$;
revoke all on function public.netz_automatik_heute() from public, anon;
grant execute on function public.netz_automatik_heute() to authenticated;
