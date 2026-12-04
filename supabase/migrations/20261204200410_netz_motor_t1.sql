-- =============================================================================
-- 20261204200410 · NETZ — LOT T1 « LE FIL EST COUPÉ » ② : LE MOTEUR FERME LES ÉTAPES DU NETZ SUR LEUR FAIT DE FIN (M10, 04.12 ;
-- sous la clé netz:schritt_ende_1204 de 20261204200400). BROUILLON M10 — POSÉ PAR M3 SEULEMENT, après son GO.
-- Prérequis : 20261204200400 (les fonctions du lot), 20261204100050 (netz_motor_ticken en vigueur, lot G2),
-- 20261204200230 (netz_motor_fakt_da en vigueur, lot T2).
--
-- CE FICHIER REDÉFINIT DEUX FONCTIONS (MÊMES signatures, MÊMES droits, service_role seul) ; chaque corps est le corps EN VIGUEUR,
-- recopié À L'OCTET, plus des lignes marquées « -- lot T1 » SEULEMENT (le banc prouve : corps sans ces lignes = hier, md5) :
--   netz_motor_ticken()  (corps de 20261204100050, lot G2) — clé lue au début du passage (gardée pour ses tranches) ; sous la clé :
--     · ⓒ une étape DÉMARRÉE PAR LE NETZ (herkunft motor) sans condition réglée (w.schritt_ende) prend la condition du
--       CATALOGUE (netz_schritt_ende_katalog : 12 Glocken, 9 conditions de chaîne) — jugée comme une condition réglée
--       (netz_motor_fakt_da), fermeture « fakt_da » au niveau du moteur (netz_motor_aktion_anlegen / netz_motor_stufe, non
--       touchée : argent ≤ 1 = proposé à la Leitung, jamais exécuté ; paie : étape jamais suivie) ;
--     · ⓒ un « melden » reçu (proposition melden offen / angenommen / automatisch, née après le départ, de l'épisode en cours)
--       pour CETTE étape (ablauf, nr) et CET objet est un fait observé : même fermeture « fakt_da », même niveau. C'est ce qui
--       manquait au niveau 3 : la proposition passait « automatisch » sans que l'étape suivie bouge ;
--     · la fermeture exécutée relaie par la porte EXISTANTE (netz_motor_ausfuehren) ; la dernière étape fermée sur un fait fait
--       l'Ablauf « fini » (netz_schritt_ende_fertig, lu par la lage : 20261204200420) ;
--     · les Glocken des conditions du catalogue (étapes ouvertes du Netz seulement) entrent dans la lecture unique des Glocken ;
--       les Ketten réduites (③a) et les « melden » sont lus une fois par tranche — aucun parcours par étape.
--   netz_motor_fakt_da(text, text, jsonb) (corps de 20261204200230, lot T2) — sous la clé : `ende:<ablauf>` sans dossier =
--     l'Ablauf du Netz fini (④/⑤ de 200400) ; `bedingung:<kette>.<code>` = ③b de 200400. Clé AUS : null / false comme hier.
-- Le jumeau (reglerSimulation.js, reglerSimulationSchnell.js) rejoue ces fermetures depuis l'historique (comme toute fermeture
--   observée) ; le geste « Erledigt » (netz_schritt_erledigt) y est rejoué comme un geste humain (clé zwilling:schritt_ende_1204).
-- NON TOUCHÉES : netz_motor_stufe, netz_motor_schutz (lot T14), netz_motor_ausfuehren, netz_vorschlaege_folgen, netz_motor_dossiers.
-- PAIE : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue. Aucun DELETE, aucune table, aucun
--   droit neuf. Rejouable.
-- Inverse : supabase/rollback/20261204200410_netz_motor_t1_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé ; rend les
--   deux corps en vigueur avant ce fichier, à l'octet).
-- Fiche : docs/schalter/netz-schritt-ende-1204.md · Banc : src/lib/zwilling/__tests__/netz-schritt-ende-1204-pglite.test.js
-- =============================================================================

do $t1m$
begin
  if to_regprocedure('public.netz_schritt_ende_an()') is null or to_regprocedure('public.netz_schritt_ende_fertig_da(text, text)') is null
     or to_regprocedure('public.netz_schritt_ende_bedingung(text, text, jsonb)') is null or to_regprocedure('public.netz_eskalation_an()') is null then
    raise exception '20261204200410 : 20261204200400 et 20261204100050 doivent être posés avant' using errcode = 'P0001';
  end if;
end
$t1m$;

create or replace function public.netz_motor_ticken()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  u public.netz_motor_uhr;
  w jsonb;
  v_test boolean;
  v_jetzt timestamptz := now();
  v_heute date;
  v_start timestamptz;
  v_start_tag date;
  v_lage jsonb;
  v_max_a int;
  v_max_g int;
  n_neu int := 0;
  n_exec int := 0;
  n_glocken int := 0;
  n_beob int := 0;
  n_gekappt int := 0;
  v_res text;
  d jsonb;
  r record;
  v_grund text;
  v_ende jsonb;
  v_obj text;
  v_fd boolean;
  v_id uuid;
  v_palier int;
  v_letzt timestamptz;
  v_schwelle int;
  v_nr int;
  v_pass int;
  v_stufen boolean;   -- M9 (01.12) R3c
  v_neu_echt boolean := false;   -- M9 (01.12) R3a
  v_neu_stufen boolean := false;   -- M9 (01.12) R3c
  v_epoche timestamptz;   -- M9 (01.12) R3a/R3c : le début de l'échelle en cours
  v_folge jsonb;   -- M9 (01.12) R2 : l'étape suivante au modèle
  v_vorab uuid[];   -- M9 (01.12) R3e : les destinataires, comptés AVANT de sonner
  v_max_e int;   -- M9 (01.12) netz-motor-3 C : cloches par destinataire et par jour de Berlin
  n_einheiten int := 0;   -- M9 (01.12) netz-motor-3 C : le plafond par passage, palier 4 (la GF) = UNE unité
  v_einheit int;   -- M9 (01.12) netz-motor-3 C
  v_epoche_tag date;   -- M9 (01.12) netz-motor-3 C : jour de Berlin du début de l'échelle
  v_rang int := 0;   -- M9 (01.12) netz-motor-3 C : rang d'une étape dans l'arriéré (lissage)
  v_ursprung date;   -- M9 (01.12) netz-motor-3 C : origine de l'échelle d'une étape (lissée)
  v_episode timestamptz;   -- M9 (01.12) netz-motor-3 A : début de l'épisode d'une étape rouverte (null = depuis toujours)
  v_d_erl boolean;   -- M9 (01.12) netz-motor-3 A : observations (true = vu là, false = vu absent, null = pas jugeable)
  v_d_abg boolean;   -- M9 (01.12) netz-motor-3 A
  v_f_ende boolean;   -- M9 (01.12) netz-motor-3 A
  v_f_sig boolean;   -- M9 (01.12) netz-motor-3 A
  v_n int;   -- M9 (01.12) netz-motor-3 A/G : rang d'une clé répétée
  v_st int;   -- M9 (01.12) netz-motor-3 H : niveau d'un geste créé
  v_tuer boolean;   -- M9 (01.12) netz-motor-3 G : la porte notification_upsert est là
  n_vorg int := 0;   -- M9 (01.12) netz-motor-3 H : gestes de niveau 1 (proposés / « würde vorgeschlagen »)
  n_wuerde int := 0;   -- M9 (01.12) netz-motor-3 H : simulation, destinataires qui SERAIENT sonnés (niveau ≥ 2)
  v_gekappt uuid[] := '{}'::uuid[];   -- M9 (01.12) netz-steuerung-4 (8b) : les gestes déjà comptés « gekappt » dans ce passage (ⓖ, deux tours)
  v_perf boolean := false;   -- M9 (02.12) netz-perf : la clé netz:perf_1202 (AUS = un passage d'un bloc, comme hier)
  v_t0 timestamptz := clock_timestamp();   -- M9 (02.12) netz-perf : le début de CETTE tranche
  v_budget interval;   -- M9 (02.12) netz-perf : le budget d'une tranche (2 s ; un banc peut le baisser, jamais le monter)
  v_phase text := 'b';   -- M9 (02.12) netz-perf : où en est le passage (b, c, d, f, g1, g2)
  v_pos int := 0;   -- M9 (02.12) netz-perf : le dernier élément traité de la liste de la phase
  v_liste jsonb;   -- M9 (02.12) netz-perf : la liste de la phase, figée à son début (la sémantique du curseur d'hier)
  v_i int;   -- M9 (02.12) netz-perf
  x_j jsonb;   -- M9 (02.12) netz-perf
  v_n_scheibe int := 0;   -- M9 (02.12) netz-perf : éléments traités dans CETTE tranche (au moins un avant de céder)
  v_teil boolean := false;   -- M9 (02.12) netz-perf : le budget est épuisé, le passage continue à la tranche suivante
  v_sl public.netz_perf_lauf;   -- M9 (02.12) netz-perf
  v_dmap jsonb;   -- M9 (02.12) netz-perf : les dossiers par « modèle:anlass » (le premier gagne, comme limit 1)
  v_glocken jsonb;   -- M9 (02.12) netz-perf : les Glocken actives des types jugés, lues une fois
  v_esk boolean := false;   -- lot G2 : la clé zwilling:eskalation_1204 (AUS = l'échelle d'hier : w.paliers pour toutes les étapes)
  v_ketten jsonb;   -- lot G2 : les chaînes en vigueur, { "ablauf#nr": [{ palier, nach_werktagen }, …] } (netz_eskalation_ketten, une fois par tranche)
  v_kette jsonb;   -- lot G2 : la chaîne de l'étape (null : l'échelle d'hier)
  v_k_p int;   -- lot G2 : le palier suivant de la chaîne (1 erinnerung, 2 vertretung, 3 leitung, 4 gf)
  v_k_wt int;   -- lot G2 : ses jours ouvrés après l'échéance
  v_t1 boolean := false;   -- lot T1 : la clé netz:schritt_ende_1204 (AUS = les conditions de fin d'hier : w.schritt_ende seul)
  v_katalog jsonb;   -- lot T1 : les conditions de fin du catalogue (étapes démarrées par le Netz sans réglage)
  v_melden jsonb;   -- lot T1 : les « melden » reçus par étape, { "ablauf#nr": [{ a: anlass, o: objet, t: reçu }] }
  v_m_obj text;   -- lot T1 : l'objet de l'étape suivie (après le type de son signal)
begin
  if not public.netz_motor_an() then
    return jsonb_build_object('lauf', 'aus');
  end if;
  -- M9 (02.12) netz-perf : AN = la tranche ne fait jamais la queue derrière une autre (skip locked) ; un passage commencé reprend où il
  -- s'est arrêté, avec SON heure et SON jour (netz_perf_lauf), ses listes figées et ses compteurs (hier : for update, un bloc)
  v_perf := coalesce((select value->>'netz:perf_1202' from public.app_config where key='read_from'),'') = 'an';
  if v_perf then
    select * into u from public.netz_motor_uhr where id = 1 for update skip locked;
    if not found then return jsonb_build_object('lauf', 'laeuft'); end if;
    select * into v_sl from public.netz_perf_lauf where id = 1 for update;
    -- un passage en tranches abandonné (plus d'une heure, ou commencé un autre jour de Berlin) n'est pas repris : on en commence un
    -- neuf (ses gestes restent ; tout est idempotent par clé)
    if v_sl.phase is not null and (v_sl.begonnen < now() - interval '1 hour' or v_sl.lauf_heute is distinct from public.tagesbericht_heute()) then
      v_sl.phase := null;
    end if;
    v_budget := make_interval(secs => least(2000, greatest(1, coalesce(nullif(current_setting('netz.perf_budget_ms', true), '')::int, 2000))) / 1000.0);
  else
    select * into u from public.netz_motor_uhr where id = 1 for update;
  end if;
  if v_perf and v_sl.phase is not null then
    v_jetzt := v_sl.lauf_jetzt; v_heute := v_sl.lauf_heute; v_phase := v_sl.phase; v_pos := v_sl.pos; v_liste := v_sl.liste;
    w := v_sl.zust -> 'w'; v_test := (v_sl.zust ->> 'test')::boolean;
    v_max_a := (v_sl.zust ->> 'max_a')::int; v_max_g := (v_sl.zust ->> 'max_g')::int; v_max_e := (v_sl.zust ->> 'max_e')::int;
    v_tuer := (v_sl.zust ->> 'tuer')::boolean; v_stufen := (v_sl.zust ->> 'stufen')::boolean;
    v_start := (v_sl.zust ->> 'start')::timestamptz; v_start_tag := (v_sl.zust ->> 'start_tag')::date;
    v_epoche := (v_sl.zust ->> 'epoche')::timestamptz; v_epoche_tag := (v_sl.zust ->> 'epoche_tag')::date;
    n_neu := (v_sl.zust ->> 'neu')::int; n_exec := (v_sl.zust ->> 'exec')::int; n_glocken := (v_sl.zust ->> 'glocken')::int;
    n_beob := (v_sl.zust ->> 'beob')::int; n_gekappt := (v_sl.zust ->> 'gekappt')::int; n_vorg := (v_sl.zust ->> 'vorg')::int;
    n_wuerde := (v_sl.zust ->> 'wuerde')::int; n_einheiten := (v_sl.zust ->> 'einheiten')::int; v_rang := (v_sl.zust ->> 'rang')::int;
    v_gekappt := coalesce((select array_agg(g::uuid) from jsonb_array_elements_text(v_sl.zust -> 'gekappt_ids') g), '{}'::uuid[]);
    v_esk := coalesce((v_sl.zust ->> 'esk')::boolean, false);   -- lot G2 : la clé lue au DÉBUT du passage vaut pour toutes ses tranches
    v_t1 := coalesce((v_sl.zust ->> 't1')::boolean, false);   -- lot T1 : la clé lue au DÉBUT du passage vaut pour toutes ses tranches
    update public.netz_perf_lauf set xid = txid_current()::text where id = 1;   -- l'heure et le jour du passage valent dans cette transaction
  else
  if v_perf then
    update public.netz_perf_lauf set xid = txid_current()::text, lauf_jetzt = v_jetzt, lauf_heute = public.tagesbericht_heute(),
           begonnen = v_jetzt, scheiben = 0 where id = 1;
  end if;
  w := public.netz_motor_werte();
  v_test := public.netz_motor_testmodus();
  v_heute := public.tagesbericht_heute();
  v_max_a := case when jsonb_typeof(w -> 'max_aktionen_pro_lauf') = 'number' then greatest(0, least(500, (w ->> 'max_aktionen_pro_lauf')::numeric::int)) else 25 end;
  v_max_g := case when jsonb_typeof(w -> 'max_glocken_pro_lauf') = 'number' then greatest(0, least(200, (w ->> 'max_glocken_pro_lauf')::numeric::int)) else 10 end;
  v_max_e := case when jsonb_typeof(w -> 'max_glocken_pro_empfaenger_tag') = 'number' then greatest(1, least(50, (w ->> 'max_glocken_pro_empfaenger_tag')::numeric::int)) else 3 end;   -- M9 (01.12) netz-motor-3 C (hier : sans)
  v_tuer := to_regprocedure('public.notification_upsert(uuid,text,public.notification_prioritaet,text,text,jsonb,text,uuid,boolean)') is not null;   -- M9 (01.12) netz-motor-3 G (hier : sans)
  v_stufen := public.netz_motor_schalter('netz:stufen_1201');   -- M9 (01.12) R3c
  v_esk := public.netz_eskalation_an();   -- lot G2 : la clé, lue une fois au début du passage (hier : —)
  v_t1 := public.netz_schritt_ende_an();   -- lot T1 : la clé, lue une fois au début du passage (hier : —)

  -- ⓐ le point de départ
  -- M9 (01.12) netz-motor-3 B : une COUPURE (passage manqué, clé éteinte puis rallumée, plus de 2 h sans passage) ne remet RIEN
  -- à zéro : ni an_seit, ni echt_seit, ni l'échelle, ni les Einsprüche, ni les relais, ni les clés (quelle_id stables). Seuls le
  -- tout premier passage (an_seit), le passage RÉEL (testmodus éteint : echt_seit, R3a) et le passage AN de stufen
  -- (stufen_seit, R3c) fixent un départ (hier : plus de 2 h sans passage = an_seit et echt_seit remis à maintenant)
  if u.letzter_lauf is null or u.an_seit is null then   -- M9 (01.12) netz-motor-3 B (hier : « or u.letzter_lauf < v_jetzt - interval '2 hours' »)
    u.an_seit := v_jetzt; u.echt_seit := null;
  end if;
  if v_test then
    u.echt_seit := null;
  elsif u.echt_seit is null then
    u.echt_seit := v_jetzt;
    v_neu_echt := true;   -- M9 (01.12) R3a (hier : rien de plus)
  end if;
  v_neu_stufen := v_stufen and u.stufen_seit is null;   -- M9 (01.12) R3c : la clé stufen vient de passer AN
  u.stufen_seit := case when v_stufen then coalesce(u.stufen_seit, v_jetzt) end;   -- M9 (01.12) R3c (hier : non suivi)
  update public.netz_motor_uhr set an_seit = u.an_seit, echt_seit = u.echt_seit, stufen_seit = u.stufen_seit where id = 1;   -- M9 (01.12) R3c (hier : sans stufen_seit)
  -- M9 (01.12) R3a : départ réel (neuf ou repris) = l'échelle repart de zéro ; un geste qui SONNE né avant (wartet / vorgeschlagen)
  -- ne part plus (hinfaellig, tracé motor) ; R3c : la clé stufen passe AN = les rappels en attente d'avant tombent de même
  -- (hier : exécutés au premier passage réel, l'échelle reprenait au palier atteint)
  if not v_test and (v_neu_echt or v_neu_stufen) then
    update public.netz_motor_aktionen x
       set zustand = 'hinfaellig', faellig_ab = null, erledigt_am = v_jetzt, erledigt_von = 'motor'
     where not x.simuliert and x.zustand in ('wartet', 'vorgeschlagen') and x.erstellt_am < v_jetzt
       and (x.aktion = 'erinnern' or (v_neu_echt and x.aktion = 'starten'));   -- M9 (01.12) netz-motor-3 B : les RELAIS en attente restent (une chaîne sans dossier ne s'ouvrirait plus) (hier : « in ('starten', 'weitergeben') »)
  end if;
  v_start := case when v_test then u.an_seit else u.echt_seit end;
  v_start_tag := (v_start at time zone 'Europe/Berlin')::date;
  v_epoche := case when v_test then u.an_seit else greatest(u.echt_seit, u.stufen_seit) end;   -- M9 (01.12) R3a/R3c
  v_epoche_tag := (v_epoche at time zone 'Europe/Berlin')::date;   -- M9 (01.12) netz-motor-3 C
  end if;   -- M9 (02.12) netz-perf : fin du début de passage (une tranche qui reprend ne le rejoue pas)
  v_lage := jsonb_build_object('heute', v_heute, 'dossiers', public.netz_motor_dossiers(), 'ereignisse', public.netz_motor_ereignisse());
  -- M9 (02.12) netz-perf : (1) les dossiers par clé, une fois (hier : un parcours du tableau par étape suivie, ⓒ) ;
  -- (2) les Glocken actives des types que ce passage juge (signaux des étapes ouvertes, sources des propositions ouvertes,
  -- conditions schritt_ende) : UNE lecture de notifications par type, rangée dans la lage — netz_motor_fakt_da y lit la
  -- réponse (hier : une lecture de notifications par jugement)
  v_dmap := coalesce((select jsonb_object_agg(k.k, k.x) from (
              select distinct on ((e.x ->> 'modell') || ':' || (e.x ->> 'anlass')) (e.x ->> 'modell') || ':' || (e.x ->> 'anlass') k, e.x
                from jsonb_array_elements(v_lage -> 'dossiers') with ordinality e(x, o)
               where (e.x ->> 'modell') is not null and (e.x ->> 'anlass') is not null
               order by (e.x ->> 'modell') || ':' || (e.x ->> 'anlass'), e.o) k), '{}'::jsonb);
  if to_regclass('public.notifications') is not null then
    v_glocken := coalesce((select jsonb_object_agg(t.typ, coalesce((select jsonb_object_agg(o.objekt, true)
                   from (select distinct left(regexp_replace(coalesce(n.quelle_id, n.ref_id::text, ''), '[^A-Za-z0-9_:./-]', '_', 'g'), 120) objekt
                           from public.notifications n where n.typ = t.typ and n.zurueckgezogen_am is null) o), '{}'::jsonb))
                 from (select distinct substr(z.q, 8) typ from (
                         select x.signal q from public.netz_motor_vorgaenge x where x.stand = 'offen' and x.signal like 'glocke:%'
                         union all select p.quelle from public.tagesbericht_netz_vorschlaege p where p.stand = 'offen' and p.erstellt_am >= v_start and p.quelle like 'glocke:%'
                         union all select k.value ->> 'quelle' from jsonb_each(case when v_t1 then public.netz_schritt_ende_katalog() else '{}'::jsonb end) k where (k.value ->> 'quelle') like 'glocke:%' and k.key in (select x.ablauf_id || '#' || x.nr::text from public.netz_motor_vorgaenge x where x.stand = 'offen' and x.herkunft = 'motor')   -- lot T1 : les Glocken des conditions du catalogue des étapes ouvertes du Netz
                         union all select e.value ->> 'quelle' from jsonb_each(case when jsonb_typeof(w -> 'schritt_ende') = 'object' then w -> 'schritt_ende' else '{}'::jsonb end) e
                          where jsonb_typeof(e.value) = 'object' and (e.value ->> 'quelle') like 'glocke:%') z) t), '{}'::jsonb);
    v_lage := v_lage || jsonb_build_object('glocken', v_glocken);
  end if;
  if v_t1 then   -- lot T1 : par tranche, une fois : les conditions du catalogue, les Ketten réduites (bedingung:), les « melden » reçus (hier : —)
    v_katalog := public.netz_schritt_ende_katalog();   -- lot T1
    if exists (select 1 from public.netz_motor_vorgaenge x where x.stand = 'offen' and x.herkunft = 'motor' and v_katalog #>> array[x.ablauf_id || '#' || x.nr::text, 'quelle'] like 'bedingung:%') then   -- lot T1
      v_lage := v_lage || jsonb_build_object('schritt_ende_ketten', public.netz_schritt_ende_ketten());   -- lot T1
    end if;   -- lot T1
    v_melden := coalesce((select jsonb_object_agg(m.k, m.l) from (select p.ablauf_id || '#' || p.nr::text k,   -- lot T1
                   jsonb_agg(jsonb_build_object('a', p.anlass, 't', p.erstellt_am, 'o', case when starts_with(p.anlass, substr(p.quelle, length(split_part(p.quelle, ':', 1)) + 2) || ':') then substr(p.anlass, length(substr(p.quelle, length(split_part(p.quelle, ':', 1)) + 2)) + 2) end)) l   -- lot T1
                   from public.tagesbericht_netz_vorschlaege p where p.tun = 'melden' and p.nr is not null and p.stand in ('offen', 'angenommen', 'automatisch') and p.erstellt_am >= v_start   -- lot T1
                  group by p.ablauf_id, p.nr) m), '{}'::jsonb);   -- lot T1
  end if;   -- lot T1

  <<lauf>> loop   -- M9 (02.12) netz-perf : les phases ⓑ…ⓖ ; « exit lauf » quand le budget de la tranche est épuisé (AN seulement)

  -- ⓑ observer les dossiers en cours (suivi seulement : aucune cloche, aucun geste)
  if v_phase = 'b' then   -- M9 (02.12) netz-perf : la liste figée au début de la phase (hier : le curseur)
    if v_liste is null then
      v_liste := coalesce((select jsonb_agg(e.x order by e.o) from jsonb_array_elements(v_lage -> 'dossiers') with ordinality e(x, o)
                            where not (e.x ->> 'abgebrochen')::boolean), '[]'::jsonb);
      v_pos := 0;
    end if;
    for d, v_i in select e.x, e.o from jsonb_array_elements(v_liste) with ordinality e(x, o) where e.o > v_pos order by e.o loop   -- M9 (02.12) netz-perf (hier : for d in select x from jsonb_array_elements(v_lage -> 'dossiers') x where not abgebrochen)
      if v_perf and v_n_scheibe > 0 and clock_timestamp() - v_t0 > v_budget then v_teil := true; v_pos := v_i - 1; exit; end if;   -- M9 (02.12) netz-perf : budget
      v_n_scheibe := v_n_scheibe + 1;
    v_nr := (select min((s ->> 'nr')::int) from jsonb_array_elements(d -> 'schritte') s where s ->> 'stand' <> 'erledigt');
    -- une étape précédente encore suivie ouverte, ou un relais en attente : c'est au relais d'ouvrir (et de sonner)
    if v_nr is not null and (d ->> 'anlass') ~ '^[a-z0-9_]{2,40}$'
       and not exists (select 1 from public.netz_motor_vorgaenge x where x.ablauf_id = d ->> 'modell' and x.anlass = d ->> 'anlass'
                          and x.nr < v_nr and x.stand = 'offen'
                          and not (v_test and exists (select 1 from public.netz_motor_aktionen s where s.vorgang_id = x.id and s.aktion = 'schliessen' and s.simuliert
                                                         and (x.grund is distinct from 'wieder_offen' or s.erstellt_am >= x.eroeffnet_am))))   -- M9 (01.12) netz-motor-3 A : fermée à blanc dans l'épisode en cours (hier : la clé sim:schliessen:vorgang:<id> seule)
       and not exists (select 1 from public.netz_motor_aktionen a where a.aktion = 'weitergeben' and a.ablauf_id = d ->> 'modell'
                          and a.anlass = d ->> 'anlass' and a.nr = v_nr and a.zustand in ('wartet', 'vorgeschlagen'))
       and not exists (select 1 from public.netz_motor_vorgaenge x where x.ablauf_id = d ->> 'modell' and x.anlass = d ->> 'anlass'
                          and x.nr = v_nr and x.stand = 'geschlossen')   -- M9 (01.12) netz-motor-3 A : l'observation ne rouvre jamais une étape arrêtée par la Leitung (hier : la ligne existante suffisait, do nothing)
       and not exists (select 1 from public.netz_motor_vorgaenge x where x.ablauf_id = d ->> 'modell' and x.anlass = d ->> 'anlass'
                          and x.nr = v_nr and x.stand = 'offen')   -- M9 (02.12) netz-perf : déjà suivie ouverte = netz_motor_vorgang_oeffnen rendrait null sans rien écrire ; on ne l'appelle plus (hier : appelée, verrou de la ligne par on conflict)
       and public.netz_motor_vorgang_oeffnen(d ->> 'modell', v_nr, d ->> 'anlass', null, 'dossier', null) is not null then
      n_beob := n_beob + 1;
    end if;
  end loop;
    exit lauf when v_teil;   -- M9 (02.12) netz-perf
    v_phase := 'c'; v_liste := null; v_pos := 0;
  end if;

  -- ⓒ fermeture observée des étapes suivies
  -- M9 (01.12) netz-motor-3 A : une fermeture REFUSÉE (nein : abgelehnt / eingespruch) laisse l'étape ouverte. Elle n'est
  -- reproposée que sur un FAIT NOUVEAU, c.-à-d. (1) une raison de fermeture DIFFÉRENTE de celles déjà refusées, ou (2) la même
  -- raison observée de nouveau APRÈS avoir été observée ABSENTE au moins une fois depuis le refus (le dossier a rouvert
  -- l'étape puis l'a refaite ; la Glocke est revenue puis repartie ; le fait D2 / la condition schritt_ende est retombé puis
  -- revenu). « Observée absente » = jugée (jamais sur un fait non jugeable : groupe D2 éteint, dossier disparu) ; tracé par
  -- netz_motor_aktionen.fakt_weg_am sur la fermeture refusée. Clé : schliessen:vorgang:<id>, puis :<n> (hier : une seule
  -- fermeture par étape, jamais reproposée)
  if v_phase = 'c' then   -- M9 (02.12) netz-perf : la liste figée (lignes entières) au début de la phase (hier : le curseur, même requête, même ordre)
    if v_liste is null then
      v_liste := coalesce((select jsonb_agg(to_jsonb(x) order by x.eroeffnet_am, x.ablauf_id collate "C", x.nr, regexp_replace(x.anlass, '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}|pt_[0-9a-f]{12}', '', 'g') collate "C", x.id) from public.netz_motor_vorgaenge x where x.stand = 'offen'
              and not (v_test and exists (select 1 from public.netz_motor_aktionen s where s.vorgang_id = x.id and s.aktion = 'schliessen' and s.simuliert
                                             and (x.grund is distinct from 'wieder_offen' or s.erstellt_am >= x.eroeffnet_am)))), '[]'::jsonb);   -- M9 (01.12) netz-motor-3 A : épisode en cours (hier : la clé sim:schliessen:vorgang:<id> seule)
      v_pos := 0;
    end if;
    for x_j, v_i in select e.x, e.o from jsonb_array_elements(v_liste) with ordinality e(x, o) where e.o > v_pos order by e.o loop   -- M9 (02.12) netz-perf (hier : for r in select * … order by x.eroeffnet_am, x.ablauf_id collate "C", x.nr, regexp_replace(x.anlass, '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}|pt_[0-9a-f]{12}', '', 'g') collate "C", x.id loop ; netz-steuerung-6 (3) : l'ordre)
      if v_perf and v_n_scheibe > 0 and clock_timestamp() - v_t0 > v_budget then v_teil := true; v_pos := v_i - 1; exit; end if;   -- M9 (02.12) netz-perf : budget
      v_n_scheibe := v_n_scheibe + 1;
      r := jsonb_populate_record(null::public.netz_motor_vorgaenge, x_j);   -- M9 (02.12) netz-perf
    v_grund := null;
    v_d_erl := null; v_d_abg := null; v_f_ende := null; v_f_sig := null;   -- M9 (01.12) netz-motor-3 A (hier : v_grund seul)
    v_episode := case when r.grund = 'wieder_offen' then r.eroeffnet_am end;   -- M9 (01.12) netz-motor-3 A
    if r.herkunft = 'dossier' then
      d := v_dmap -> (r.ablauf_id || ':' || r.anlass);   -- M9 (02.12) netz-perf : le premier dossier de ce modèle et de cet anlass (hier : select x into d from jsonb_array_elements(v_lage -> 'dossiers') x where modell, anlass limit 1)
      if d is not null then
        v_d_abg := (d ->> 'abgebrochen')::boolean;   -- M9 (01.12) netz-motor-3 A : chaque observation gardée (hier : la première raison seule)
        v_d_erl := exists (select 1 from jsonb_array_elements(d -> 'schritte') s where (s ->> 'nr')::int = r.nr and s ->> 'stand' = 'erledigt');   -- M9 (01.12) netz-motor-3 A
      end if;
    end if;
    v_ende := w #> array['schritt_ende', r.ablauf_id || '#' || r.nr::text];
    if v_t1 and r.herkunft = 'motor' and jsonb_typeof(v_ende) is distinct from 'object' then v_ende := v_katalog -> (r.ablauf_id || '#' || r.nr::text); end if;   -- lot T1 : étape démarrée par le Netz sans réglage = la condition du catalogue (hier : aucune)
    if jsonb_typeof(v_ende) = 'object' and coalesce(v_ende ->> 'quelle', '') ~ '^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$' then   -- M9 (01.12) netz-motor-3 A : toujours jugée (hier : seulement sans raison avant)
      v_obj := case when r.signal is not null and starts_with(r.anlass, substr(r.signal, length(split_part(r.signal, ':', 1)) + 2) || ':')
                    then substr(r.anlass, length(substr(r.signal, length(split_part(r.signal, ':', 1)) + 2)) + 2) else r.anlass end;
      v_fd := public.netz_motor_fakt_da(v_ende ->> 'quelle',
                substr(v_ende ->> 'quelle', length(split_part(v_ende ->> 'quelle', ':', 1)) + 2) || ':' || v_obj, v_lage);
      v_f_ende := case when v_fd is null then null
                       else (coalesce(v_ende ->> 'wenn', 'da') = 'da' and v_fd) or (v_ende ->> 'wenn' = 'weg' and not v_fd) end;   -- M9 (01.12) netz-motor-3 A (hier : v_grund := 'fakt_da' si rempli)
    end if;
    if v_t1 and r.herkunft = 'motor' and v_f_ende is distinct from true then   -- lot T1 : un « melden » reçu pour CETTE étape et CET objet est un fait observé : il la ferme, au niveau du moteur (hier : la proposition seule était marquée)
      v_m_obj := case when r.signal is not null and starts_with(r.anlass, substr(r.signal, length(split_part(r.signal, ':', 1)) + 2) || ':')   -- lot T1
                      then substr(r.anlass, length(substr(r.signal, length(split_part(r.signal, ':', 1)) + 2)) + 2) else r.anlass end;   -- lot T1
      if exists (select 1 from jsonb_array_elements(coalesce(v_melden -> (r.ablauf_id || '#' || r.nr::text), '[]'::jsonb)) m   -- lot T1
                  where (m ->> 'a' = r.anlass or m ->> 'o' = v_m_obj) and (v_episode is null or (m ->> 't')::timestamptz >= v_episode)) then   -- lot T1
        v_f_ende := true;   -- lot T1
      end if;   -- lot T1
    end if;   -- lot T1
    if r.signal is not null then
      v_f_sig := public.netz_motor_fakt_da(r.signal, r.anlass, v_lage);   -- M9 (01.12) netz-motor-3 A : toujours jugé (hier : seulement sans raison avant)
    end if;
    v_grund := case when v_d_abg then 'abgebrochen' when v_d_erl then 'erledigt' when v_f_ende then 'fakt_da'
                    when v_f_sig is false then 'signal_weg' end;   -- M9 (01.12) netz-motor-3 A : même ordre de priorité qu'hier (hier : quatre si successifs)
    -- M9 (01.12) netz-motor-3 A : la raison d'une fermeture refusée est vue ABSENTE → fakt_weg_am (hier : sans)
    update public.netz_motor_aktionen x set fakt_weg_am = v_jetzt
     where x.vorgang_id = r.id and x.aktion = 'schliessen' and not x.simuliert and x.zustand in ('eingespruch', 'abgelehnt')
       and x.fakt_weg_am is null and (v_episode is null or x.erstellt_am >= v_episode)
       and ((x.grund = 'abgebrochen' and v_d_abg is false) or (x.grund = 'erledigt' and v_d_erl is false)
         or (x.grund = 'fakt_da' and v_f_ende is false) or (x.grund = 'signal_weg' and v_f_sig is true));
    if v_grund is not null then
      -- M9 (01.12) netz-motor-3 A : déjà calculée (en attente, faite, simulée, tombée) dans l'épisode, ou couverte par un refus
      -- sans fait nouveau : rien (hier : la clé unique suffisait — et le plafond comptait ces passages « gekappt »)
      if exists (select 1 from public.netz_motor_aktionen x where x.vorgang_id = r.id and x.aktion = 'schliessen' and x.simuliert = v_test
                    and (v_episode is null or x.erstellt_am >= v_episode) and x.zustand not in ('eingespruch', 'abgelehnt'))
         or exists (select 1 from public.netz_motor_aktionen x where x.vorgang_id = r.id and x.aktion = 'schliessen' and not x.simuliert
                       and (v_episode is null or x.erstellt_am >= v_episode) and x.zustand in ('eingespruch', 'abgelehnt')
                       and x.grund = v_grund and x.fakt_weg_am is null) then
        continue;
      end if;
      if n_neu >= v_max_a then n_gekappt := n_gekappt + 1; continue; end if;
      v_n := (select count(*)::int from public.netz_motor_aktionen x where x.vorgang_id = r.id and x.aktion = 'schliessen' and x.simuliert = v_test);   -- M9 (01.12) netz-motor-3 A
      v_id := public.netz_motor_aktion_anlegen('schliessen:vorgang:' || r.id::text || case when v_n > 0 then ':' || v_n::text else '' end,   -- M9 (01.12) netz-motor-3 A : :<n> pour une fermeture reproposée (hier : une clé par étape)
                                               'schliessen', r.id, null, r.ablauf_id, r.nr, r.anlass, r.signal, null, v_grund, v_test);
      if v_id is not null then
        n_neu := n_neu + 1;
        if (select x.stufe from public.netz_motor_aktionen x where x.id = v_id) = 1 then n_vorg := n_vorg + 1; end if;   -- M9 (01.12) netz-motor-3 H
        -- M9 (01.12) R2 : mode test = fermeture À BLANC (le geste « simuliert » EST l'état simulé ; l'étape réelle reste « offen ») ;
        -- le relais est simulé comme ausfuehren le ferait (fait observé, étape née après le départ, étape suivante au modèle) :
        -- un « weitergeben » simuliert avec ses destinataires calculés, aucune cloche ; l'étape suivante d'un dossier est
        -- ensuite observée (ⓑ) et son escalade simulée (ⓕ) (hier : l'étape suivie n'était jamais fermée en mode test)
        if v_test and v_grund in ('erledigt', 'fakt_da') and (r.eroeffnet_am >= u.an_seit or r.herkunft = 'motor') and r.nr < 8 then   -- M9 (01.12) netz-motor-3 B : comme ausfuehren (hier : née après an_seit seulement)
          v_folge := null;
          select s into v_folge from public.tagesbericht_ablaeufe a,
                 jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
           where a.id = r.ablauf_id and a.archiviert_am is null and (s ->> 'nr') = (r.nr + 1)::text
           limit 1;
          if v_folge is not null then
            v_id := public.netz_motor_aktion_anlegen('weitergeben:' || r.id::text || case when v_episode is not null then ':' || floor(extract(epoch from v_episode))::bigint::text else '' end,   -- M9 (01.12) netz-motor-3 A : comme ausfuehren (hier : 'weitergeben:<id>')
                                                     'weitergeben', r.id, null, r.ablauf_id, r.nr + 1,
                                                     r.anlass, r.signal, null, null, true);
            if v_id is not null then
              -- M9 (01.12) netz-motor-3 F : le relais simulé ne compte PAS dans n_neu — en réel il naît dans l'exécution de la
              -- fermeture (ausfuehren), hors du plafond des créations ; la simulation plafonnait deux fois plus tôt (hier : n_neu + 1)
              v_vorab := public.netz_motor_empfaenger(1, v_folge ->> 'funktion_id', v_heute);
              v_st := (select x.stufe from public.netz_motor_aktionen x where x.id = v_id);   -- M9 (01.12) netz-motor-3 H
              update public.netz_motor_aktionen x set empfaenger = case when cardinality(v_vorab) > 0 then v_vorab end,
                     glocken_tag = case when v_st >= 2 and cardinality(v_vorab) > 0 then v_heute end   -- M9 (01.12) netz-motor-3 C/H (hier : empfaenger seul)
               where x.id = v_id;
              if v_st = 1 then n_vorg := n_vorg + 1; else n_wuerde := n_wuerde + coalesce(cardinality(v_vorab), 0); end if;   -- M9 (01.12) netz-motor-3 H
            end if;
          end if;
        end if;
      end if;
    end if;
  end loop;
    exit lauf when v_teil;   -- M9 (02.12) netz-perf
    v_phase := 'd'; v_liste := null; v_pos := 0;
  end if;

  -- ⓓ fermeture observée des propositions ouvertes (nées après le départ) ; ⓔ démarrages (niveau ≥ 2)
  if v_phase = 'd' and to_regclass('public.tagesbericht_netz_vorschlaege') is not null then   -- M9 (02.12) netz-perf (hier : if to_regclass(…) is not null)
    if v_liste is null then   -- M9 (02.12) netz-perf : la liste figée (hier : le curseur, même requête, même ordre)
      v_liste := coalesce((select jsonb_agg(to_jsonb(x) order by x.erstellt_am, x.ablauf_id collate "C", x.nr, regexp_replace(x.anlass, '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}|pt_[0-9a-f]{12}', '', 'g') collate "C", regexp_replace(x.quelle, '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}|pt_[0-9a-f]{12}', '', 'g') collate "C", x.id) from public.tagesbericht_netz_vorschlaege x
              where x.stand = 'offen' and x.erstellt_am >= v_start), '[]'::jsonb);
      v_pos := 0;
    end if;
    for x_j, v_i in select e.x, e.o from jsonb_array_elements(v_liste) with ordinality e(x, o) where e.o > v_pos order by e.o loop   -- M9 (02.12) netz-perf (hier : for r in select * from tagesbericht_netz_vorschlaege … loop ; netz-steuerung-6 (3) : l'ordre)
      if v_perf and v_n_scheibe > 0 and clock_timestamp() - v_t0 > v_budget then v_teil := true; v_pos := v_i - 1; exit; end if;   -- M9 (02.12) netz-perf : budget
      v_n_scheibe := v_n_scheibe + 1;
      r := jsonb_populate_record(null::public.tagesbericht_netz_vorschlaege, x_j);   -- M9 (02.12) netz-perf
      v_fd := public.netz_motor_fakt_da(r.quelle, r.anlass, v_lage);
      if v_fd is false then
        if exists (select 1 from public.netz_motor_aktionen a
                    where a.schluessel = case when v_test then 'sim:' else '' end || 'schliessen:vorschlag:' || r.id::text) then continue; end if;
        if n_neu >= v_max_a then n_gekappt := n_gekappt + 1; continue; end if;
        v_id := public.netz_motor_aktion_anlegen('schliessen:vorschlag:' || r.id::text, 'schliessen', null, r.id, r.ablauf_id, r.nr, r.anlass,
                                                 r.quelle, null, 'signal_weg', v_test);   -- M9 (01.12) netz-motor-3 H : l'id gardé (hier : « if … is not null »)
        if v_id is not null then
          n_neu := n_neu + 1;
          if (select x.stufe from public.netz_motor_aktionen x where x.id = v_id) = 1 then n_vorg := n_vorg + 1; end if;   -- M9 (01.12) netz-motor-3 H
        end if;
      elsif r.tun = 'starten'
            and (public.netz_motor_stufe('starten', r.ablauf_id, 1, r.quelle, v_test) ->> 'stufe')::int >= 2
            and not exists (select 1 from public.netz_motor_vorgaenge x where x.ablauf_id = r.ablauf_id and x.anlass = r.anlass and x.nr = 1
                               and not (x.stand = 'geschlossen' and x.grund in ('nicht_verfolgt', 'abgelehnt', 'eingespruch')))   -- M9 (01.12) netz-motor-3 A : une étape 1 arrêtée peut repartir (001500 la rouvre) (hier : toute ligne bloquait)
            and not exists (select 1 from public.netz_motor_aktionen a
                             where a.schluessel = case when v_test then 'sim:' else '' end || 'starten:vorschlag:' || r.id::text) then
        if n_neu >= v_max_a then n_gekappt := n_gekappt + 1; continue; end if;
        if public.netz_motor_aktion_anlegen('starten:vorschlag:' || r.id::text, 'starten', null, r.id, r.ablauf_id, 1, r.anlass,
                                            r.quelle, null, null, v_test) is not null then
          n_neu := n_neu + 1;
        end if;
      end if;
    end loop;
    exit lauf when v_teil;   -- M9 (02.12) netz-perf
  end if;
  if v_phase = 'd' then v_phase := 'f'; v_liste := null; v_pos := 0; end if;   -- M9 (02.12) netz-perf

  -- ⓕ escalade : un palier par étape et par jour, compté à partir de max(échéance, début de l'échelle)
  -- M9 (01.12) R3 : (a) l'échelle commence à v_epoche (départ réel, ou passage AN de stufen : (c)) — rien d'avant ne compte ;
  -- (b) le palier suivant se compte sur les rappels RÉELLEMENT faits (ausgefuehrt ; kein_empfaenger = personne à ce palier,
  -- on monte) — un rappel proposé ou en attente bloque la montée ; (d) un Einspruch / refus d'un rappel arrête l'échelle ;
  -- M9 (01.12) netz-motor-3 H : simulation — un rappel simulé de NIVEAU 1 « würde vorgeschlagen » (il attendrait un humain) BLOQUE
  -- la montée comme en réel ; seul un rappel simulé de niveau ≥ 2 (« würde läuten ») compte comme fait (hier : tout rappel
  -- simulé comptait comme fait) ;
  -- M9 (01.12) netz-motor-3 B : l'Einspruch / le refus d'un rappel vaut pour TOUTE l'étape (épisode), quel que soit le départ
  -- (hier : oublié à chaque nouvelle échelle) ;
  -- M9 (01.12) netz-motor-3 G : un rappel dont la cloche n'a pas été posée (kein_empfaenger, grund ohne_glocke : porte absente)
  -- n'est PAS fait : le même palier repart au passage suivant (clé :<n>), dès que la porte est là ; tant qu'elle manque, aucun
  -- rappel n'est créé (hier : compté fait, l'échelle s'épuisait sans que personne ne soit sonné, et ne repartait jamais) ;
  -- M9 (01.12) netz-motor-3 C : LISSAGE de l'arriéré — une étape dont l'échéance précède le début de l'échelle prend son
  -- origine à v_epoche + floor(rang / max_glocken_pro_empfaenger_tag) jours ouvrés (rang = place dans l'arriéré ouvert, par
  -- échéance puis id) : l'arriéré démarre par tranches de N étapes par jour ouvré au lieu de partir d'un bloc (hier : toutes
  -- les étapes à v_epoche, paliers synchrones)
  if v_phase = 'f' then   -- M9 (02.12) netz-perf : la liste figée (hier : le curseur, même requête, même ordre ; le rang du lissage C suit, gardé)
    if v_esk then v_ketten := public.netz_eskalation_ketten(); end if;   -- lot G2 : les chaînes, lues une fois par tranche à l'entrée de ⓕ (seule phase qui les lit), clé AN seulement (hier : —)
    if v_liste is null then
      v_liste := coalesce((select jsonb_agg(to_jsonb(x) order by x.frist, x.ablauf_id collate "C", x.nr, regexp_replace(x.anlass, '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}|pt_[0-9a-f]{12}', '', 'g') collate "C", x.id) from public.netz_motor_vorgaenge x
                            where x.stand = 'offen' and x.frist is not null), '[]'::jsonb);
      v_pos := 0;
    end if;
    for x_j, v_i in select e.x, e.o from jsonb_array_elements(v_liste) with ordinality e(x, o) where e.o > v_pos order by e.o loop   -- M9 (02.12) netz-perf (hier : for r in select * … order by x.frist … loop)
      if v_perf and v_n_scheibe > 0 and clock_timestamp() - v_t0 > v_budget then v_teil := true; v_pos := v_i - 1; exit; end if;   -- M9 (02.12) netz-perf : budget
      v_n_scheibe := v_n_scheibe + 1;
      r := jsonb_populate_record(null::public.netz_motor_vorgaenge, x_j);   -- M9 (02.12) netz-perf
    v_episode := case when r.grund = 'wieder_offen' then r.eroeffnet_am end;   -- M9 (01.12) netz-motor-3 A
    v_ursprung := greatest(r.frist, v_epoche_tag);   -- M9 (01.12) netz-motor-3 C
    if r.frist < v_epoche_tag then   -- M9 (01.12) netz-motor-3 C : l'arriéré, lissé
      if v_rang / v_max_e > 0 then v_ursprung := public.netz_motor_werktage_plus(v_epoche_tag, v_rang / v_max_e); end if;
      v_rang := v_rang + 1;
    end if;
    -- une fermeture déjà calculée pour cette étape : on ne relance pas
    if exists (select 1 from public.netz_motor_aktionen a where a.vorgang_id = r.id and a.aktion = 'schliessen'
                and (a.zustand in ('vorgeschlagen', 'wartet') or (v_test and a.zustand = 'simuliert'
                     and (v_episode is null or a.erstellt_am >= v_episode)))) then continue; end if;   -- M9 (01.12) R3a : en réel, une fermeture SIMULÉE ne bloque pas (hier : simuliert bloquait aussi le réel) ; netz-motor-3 A : épisode en cours
    if exists (select 1 from public.netz_motor_aktionen a where a.vorgang_id = r.id and a.aktion = 'erinnern'
                and (v_episode is null or a.erstellt_am >= v_episode)
                and (a.zustand in ('eingespruch', 'abgelehnt')
                  or (a.simuliert = v_test and a.erstellt_am >= v_epoche
                      and (a.zustand in ('vorgeschlagen', 'wartet') or (a.zustand = 'simuliert' and a.stufe < 2)))))   -- M9 (01.12) netz-motor-3 B/H (hier : même départ seulement ; simuliert jamais bloquant)
      then continue; end if;   -- M9 (01.12) R3b/R3d (hier : sans)
    select max(a.palier), max(coalesce(a.erledigt_am, a.erstellt_am)) into v_palier, v_letzt from public.netz_motor_aktionen a
     where a.vorgang_id = r.id and a.aktion = 'erinnern' and a.simuliert = v_test
       and a.erstellt_am >= v_epoche and (v_episode is null or a.erstellt_am >= v_episode)
       and (a.zustand = 'ausgefuehrt' or (a.zustand = 'kein_empfaenger' and a.grund is distinct from 'ohne_glocke')
         or (a.zustand = 'simuliert' and a.stufe >= 2));   -- M9 (01.12) netz-motor-3 G/H : ni une cloche non posée, ni un « würde vorgeschlagen » (hier : « in ('ausgefuehrt', 'kein_empfaenger', 'simuliert') »)
    v_palier := coalesce(v_palier, 0) + 1;
    v_kette := case when v_esk then v_ketten -> (r.ablauf_id || '#' || r.nr::text) end;   -- lot G2 : la chaîne en vigueur de l'étape (celle de l'étape, sinon de l'Ablauf ; garde-fous appliqués) (hier : —)
    if v_kette is not null then   -- lot G2 : le palier suivant DE LA CHAÎNE (un palier absent de la chaîne est sauté) et ses jours ouvrés
      select k.p, (k.e ->> 'nach_werktagen')::int into v_k_p, v_k_wt   -- lot G2
        from (select x.e, x.o, array_position(array['erinnerung', 'vertretung', 'leitung', 'gf'], x.e ->> 'palier') p   -- lot G2
                from jsonb_array_elements(v_kette) with ordinality x(e, o)) k   -- lot G2
       where k.p >= v_palier order by k.o limit 1;   -- lot G2
      if v_k_p is null then continue; end if;   -- lot G2 : la chaîne est épuisée — aucun palier de plus
      v_palier := v_k_p;   -- lot G2
    end if;   -- lot G2
    if v_palier > 4 then continue; end if;
    if v_letzt is not null and (v_letzt at time zone 'Europe/Berlin')::date >= v_heute then continue; end if;
    v_schwelle := case when jsonb_typeof(w #> array['paliers', (array['erinnerung', 'vertretung', 'leitung', 'gf'])[v_palier]]) = 'number'
                       then (w #>> array['paliers', (array['erinnerung', 'vertretung', 'leitung', 'gf'])[v_palier]])::numeric::int end;
    if v_kette is not null then v_schwelle := v_k_wt; end if;   -- lot G2 : les jours ouvrés de la chaîne de l'étape (hier : w.paliers, les mêmes pour toutes)
    if v_schwelle is null or v_schwelle < 1 then continue; end if;
    if public.netz_motor_werktage_seit(v_ursprung, v_heute) < v_schwelle then continue; end if;   -- M9 (01.12) netz-motor-3 C : origine lissée (hier : greatest(r.frist, jour de v_epoche))
    if not v_test and not v_tuer then n_gekappt := n_gekappt + 1; continue; end if;   -- M9 (01.12) netz-motor-3 G : pas de porte, pas de rappel (hier : créé, puis « ohne_glocke »)
    v_vorab := null;
    if v_test then   -- M9 (01.12) netz-motor-3 C : simulation — le plafond par destinataire et par jour, comme le réel (ⓖ) (hier : sans)
      v_st := (public.netz_motor_stufe('erinnern', r.ablauf_id, r.nr, r.signal, true) ->> 'stufe')::int;
      v_vorab := public.netz_motor_empfaenger(v_palier, r.funktion_id, v_heute);
      if v_st >= 2 and exists (select 1 from unnest(v_vorab) e
                                where (select count(*) from public.netz_motor_aktionen g
                                        where g.glocken_tag = v_heute and g.simuliert and e = any (g.empfaenger)) >= v_max_e) then
        n_gekappt := n_gekappt + 1; continue;
      end if;
    end if;
    if n_neu >= v_max_a then n_gekappt := n_gekappt + 1; continue; end if;
    v_n := (select count(*)::int from public.netz_motor_aktionen a where a.vorgang_id = r.id and a.aktion = 'erinnern' and a.simuliert = v_test
             and a.palier = v_palier and a.zustand = 'kein_empfaenger' and a.grund = 'ohne_glocke' and a.erstellt_am >= v_epoche);   -- M9 (01.12) netz-motor-3 G
    v_id := public.netz_motor_aktion_anlegen('erinnern:' || r.id::text || ':' || v_palier::text || ':' || floor(extract(epoch from greatest(v_epoche, v_episode)))::bigint::text
                                               || case when v_n > 0 then ':' || v_n::text else '' end,   -- M9 (01.12) netz-motor-3 G/A : :<n> = nouvel essai après une cloche non posée ; épisode d'une étape rouverte (hier : une clé par échelle)
                                             'erinnern', r.id, null, r.ablauf_id, r.nr, r.anlass, r.signal, v_palier, null, v_test);   -- M9 (01.12) R3a/R3c : une clé par échelle (hier : 'erinnern:<id>:<palier>', une fois pour toujours)
    if v_id is not null then
      n_neu := n_neu + 1;
      v_st := (select x.stufe from public.netz_motor_aktionen x where x.id = v_id);   -- M9 (01.12) netz-motor-3 H
      if v_st = 1 then n_vorg := n_vorg + 1; end if;   -- M9 (01.12) netz-motor-3 H
      if v_test then   -- M9 (01.12) R2 : escalade simulée = destinataires calculés, aucune cloche (hier : sans destinataires)
        update public.netz_motor_aktionen x set empfaenger = case when cardinality(v_vorab) > 0 then v_vorab end,
               glocken_tag = case when v_st >= 2 and cardinality(v_vorab) > 0 then v_heute end   -- M9 (01.12) netz-motor-3 C/H (hier : empfaenger seul)
         where x.id = v_id;
        if v_st >= 2 then n_wuerde := n_wuerde + coalesce(cardinality(v_vorab), 0); end if;   -- M9 (01.12) netz-motor-3 H
      end if;
    end if;
  end loop;
    exit lauf when v_teil;   -- M9 (02.12) netz-perf
    v_phase := 'g1'; v_liste := null; v_pos := 0;
  end if;

  -- ⓖ exécuter ce qui est dû (jamais en mode test) ; deux tours pour les relais nés au premier
  if not v_test then
    for v_pass in 1 .. 2 loop
      continue when v_phase = 'g2' and v_pass = 1;   -- M9 (02.12) netz-perf : une tranche qui reprend au second tour
      v_phase := 'g' || v_pass;
      if v_liste is null then   -- M9 (02.12) netz-perf : la liste figée au début du tour (hier : le curseur — les relais nés au tour 1 attendent le tour 2)
        v_liste := coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'aktion', a.aktion, 'palier', a.palier, 'vorgang_id', a.vorgang_id,
                                                    'ablauf_id', a.ablauf_id, 'nr', a.nr) order by a.faellig_ab, a.erstellt_am, (select x.frist from public.netz_motor_vorgaenge x where x.id = a.vorgang_id) nulls last, a.ablauf_id collate "C", a.nr nulls last, regexp_replace(a.anlass, '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}|pt_[0-9a-f]{12}', '', 'g') collate "C", a.aktion collate "C", a.palier nulls last, a.vorgang_id nulls last, a.id)
                               from public.netz_motor_aktionen a where a.zustand = 'wartet' and a.faellig_ab <= v_jetzt), '[]'::jsonb);   -- M9 (01.12) R3e (hier : id, aktion)
        v_pos := 0;
      end if;
      for x_j, v_i in select e.x, e.o from jsonb_array_elements(v_liste) with ordinality e(x, o) where e.o > v_pos order by e.o loop   -- M9 (02.12) netz-perf (hier : for r in select a.id, … order by a.faellig_ab, … loop ; netz-steuerung-6 (3) : l'ordre)
        if v_perf and v_n_scheibe > 0 and clock_timestamp() - v_t0 > v_budget then v_teil := true; v_pos := v_i - 1; exit; end if;   -- M9 (02.12) netz-perf : budget
        v_n_scheibe := v_n_scheibe + 1;
        select * into r from jsonb_to_record(x_j) as t(id uuid, aktion text, palier int, vorgang_id uuid, ablauf_id text, nr int);   -- M9 (02.12) netz-perf
        -- M9 (02.12) netz-perf : AN — un geste qu'une décision humaine tient en ce moment n'est pas attendu : il reste « wartet » pour le passage
        -- suivant (for update skip locked) ; sans concurrence, rien ne change (hier : netz_motor_ausfuehren attendait le verrou)
        if v_perf then
          perform 1 from public.netz_motor_aktionen k where k.id = r.id for update skip locked;
          if not found then continue; end if;
        end if;
        if n_exec >= v_max_a then if not (r.id = any (v_gekappt)) then n_gekappt := n_gekappt + 1; v_gekappt := v_gekappt || r.id; end if; exit; end if;   -- M9 (01.12) netz-steuerung-4 (8b) : un geste retenu est compté UNE fois par passage, pas une fois par tour (hier : n_gekappt + 1 à chaque tour)
        -- M9 (01.12) R3e : le plafond compte les DESTINATAIRES (le palier 4 sonne toute la GF), comptés avant de sonner ;
        -- un geste qui dépasserait attend le passage suivant (hier : un geste = une cloche)
        -- M9 (01.12) netz-motor-3 C : (1) le palier 4 compte pour UNE unité « GF » (une GF plus grande que max_glocken_pro_lauf
        -- n'attend plus indéfiniment) ; (2) aucun destinataire ne reçoit plus de max_glocken_pro_empfaenger_tag cloches du moteur
        -- par jour de Berlin (glocken_tag) : un geste dont UN destinataire est au plafond attend (passage suivant, jour suivant ;
        -- il garde sa place : ordre faellig_ab) (hier : plafond en destinataires seulement, aucun plafond par personne)
        if r.aktion in ('starten', 'weitergeben', 'erinnern') then
          v_vorab := public.netz_motor_empfaenger(coalesce(r.palier, 1),
            case when r.aktion = 'erinnern' then (select x.funktion_id from public.netz_motor_vorgaenge x where x.id = r.vorgang_id)
                 else (select s ->> 'funktion_id' from public.tagesbericht_ablaeufe a,
                              jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
                        where a.id = r.ablauf_id and (s ->> 'nr') = coalesce(r.nr, 1)::text limit 1) end, v_heute);
          v_einheit := case when r.aktion = 'erinnern' and r.palier = 4 then least(1, cardinality(v_vorab)) else cardinality(v_vorab) end;   -- M9 (01.12) netz-motor-3 C (hier : cardinality)
          if n_einheiten + v_einheit > v_max_g then if not (r.id = any (v_gekappt)) then n_gekappt := n_gekappt + 1; v_gekappt := v_gekappt || r.id; end if; continue; end if;   -- M9 (01.12) netz-steuerung-4 (8b) : compté une fois par passage (hier : « n_gekappt := n_gekappt + 1 » à chaque tour ; netz-motor-3 C : n_einheiten, hier n_glocken + cardinality(v_vorab))
          if exists (select 1 from unnest(v_vorab) e
                      where (select count(*) from public.netz_motor_aktionen g
                              where g.glocken_tag = v_heute and not g.simuliert and e = any (g.empfaenger)) >= v_max_e) then
            if not (r.id = any (v_gekappt)) then n_gekappt := n_gekappt + 1; v_gekappt := v_gekappt || r.id; end if; continue;   -- M9 (01.12) netz-steuerung-4 (8b) : compté une fois par passage (hier : « n_gekappt := n_gekappt + 1 » à chaque tour ; netz-motor-3 C, plafond par destinataire)
          end if;
        end if;
        v_res := public.netz_motor_ausfuehren(r.id, 'motor');
        n_exec := n_exec + 1;
        if r.aktion = 'schliessen' and r.vorgang_id is not null and v_res = 'ausgefuehrt' then n_vorg := n_vorg + (select count(*)::int from public.netz_motor_aktionen x where x.vorgang_id = r.vorgang_id and x.aktion = 'weitergeben' and not x.simuliert and x.stufe = 1 and x.erstellt_am = v_jetzt); end if;   -- M9 (01.12) netz-steuerung-4 (8a) : le relais de niveau 1 que netz_motor_ausfuehren crée en fermant est un geste de niveau 1 créé par ce passage (hier : non compté dans vorgeschlagen)
        if v_res = 'ausgefuehrt' and r.aktion in ('starten', 'weitergeben', 'erinnern') then
          n_glocken := n_glocken + coalesce(cardinality((select x.empfaenger from public.netz_motor_aktionen x where x.id = r.id)), 0);   -- M9 (01.12) R3e (hier : + 1)
          n_einheiten := n_einheiten + v_einheit;   -- M9 (01.12) netz-motor-3 C (hier : sans)
        end if;
      end loop;
      exit lauf when v_teil;   -- M9 (02.12) netz-perf
      v_liste := null; v_pos := 0;
    end loop;
  end if;
  exit lauf;   -- M9 (02.12) netz-perf : le passage est complet
  end loop lauf;

  -- M9 (02.12) netz-perf : budget épuisé — le passage s'arrête AVANT l'élément v_pos + 1 de la phase v_phase ; tout est gardé pour la tranche
  -- suivante (même heure, même jour, mêmes listes, mêmes compteurs) ; l'horloge du moteur (netz_motor_uhr) n'avance qu'à la fin
  if v_teil then
    update public.netz_perf_lauf
       set phase = v_phase, pos = v_pos, liste = v_liste, lauf_jetzt = v_jetzt, lauf_heute = v_heute, xid = null,
           scheiben = coalesce(scheiben, 0) + 1, begonnen = coalesce(begonnen, v_jetzt),
           zust = jsonb_build_object('w', w, 'test', v_test, 'max_a', v_max_a, 'max_g', v_max_g, 'max_e', v_max_e, 'tuer', v_tuer,
                    'stufen', v_stufen, 'start', v_start, 'start_tag', v_start_tag, 'epoche', v_epoche, 'epoche_tag', v_epoche_tag,
                    'neu', n_neu, 'exec', n_exec, 'glocken', n_glocken, 'beob', n_beob, 'gekappt', n_gekappt, 'vorg', n_vorg,
                    'wuerde', n_wuerde, 'einheiten', n_einheiten, 'rang', v_rang, 'gekappt_ids', to_jsonb(v_gekappt))
     where id = 1;
    if v_esk then update public.netz_perf_lauf set zust = zust || '{"esk": true}'::jsonb where id = 1; end if;   -- lot G2 : la clé du passage, gardée pour la tranche suivante
    if v_t1 then update public.netz_perf_lauf set zust = zust || '{"t1": true}'::jsonb where id = 1; end if;   -- lot T1 : la clé du passage, gardée pour la tranche suivante
    return jsonb_build_object('lauf', 'teil', 'phase', v_phase, 'pos', v_pos);
  end if;
  if v_perf then
    update public.netz_perf_lauf set phase = null, pos = null, liste = null, zust = null, xid = null, lauf_jetzt = null, lauf_heute = null,
           letzte_scheiben = coalesce(scheiben, 0) + 1, scheiben = 0, begonnen = null, letzte_dauer = clock_timestamp() - coalesce(begonnen, v_jetzt)
     where id = 1;
  end if;

  update public.netz_motor_uhr
     set letzter_lauf = v_jetzt, letzter_modus = case when v_test then 'test' else 'echt' end,
         letzte_zaehler = jsonb_build_object('beobachtet', n_beob, 'neu', n_neu, 'ausgefuehrt', n_exec, 'glocken', n_glocken, 'gekappt', n_gekappt,
                                             'vorgeschlagen', n_vorg, 'wuerde_laeuten', n_wuerde)   -- M9 (01.12) netz-motor-3 H (hier : sans vorgeschlagen / wuerde_laeuten)
   where id = 1;
  return jsonb_build_object('lauf', case when v_test then 'test' else 'echt' end, 'beobachtet', n_beob, 'neu', n_neu,
                            'ausgefuehrt', n_exec, 'glocken', n_glocken, 'gekappt', n_gekappt,
                            'vorgeschlagen', n_vorg, 'wuerde_laeuten', n_wuerde);   -- M9 (01.12) netz-motor-3 H (hier : sans vorgeschlagen / wuerde_laeuten)
end;
$$;
revoke all on function public.netz_motor_ticken() from public, anon, authenticated;
grant execute on function public.netz_motor_ticken() to service_role;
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
    if d is null and v_art = 'ende' and public.netz_schritt_ende_an() then return public.netz_schritt_ende_fertig_da(v_modell, v_objekt); end if;   -- lot T1 : un Ablauf démarré par le Netz, fini sur un fait (sans dossier) (hier : false)
    if d is null then return false; end if;
    if (d ->> 'abgebrochen')::boolean then return false; end if;
    if v_art = 'ende' then
      return not exists (select 1 from jsonb_array_elements(d -> 'schritte') s where s ->> 'stand' <> 'erledigt');
    end if;
    return v_nr is not null and v_nr = (select min((s ->> 'nr')::int) from jsonb_array_elements(d -> 'schritte') s where s ->> 'stand' <> 'erledigt');
  -- un départ de Kette / une règle du serveur : jugé sur les faits de son groupe, si le groupe a été LU (sa clé AN) ; sinon null   -- lot T2
  -- SEULEMENT les sortes que le groupe rend (une autre règle, p. ex. ln_fehlt, reste null : jamais fermée à tort)   -- lot T2
  elsif v_art || ':' || coalesce(v_typ, '') in ('kette:aufnahme', 'kette:erneuerung_nachweis', 'regel:tausch_offen')   -- lot T2
        and coalesce((p_lage #> '{ereignisse,gelesen}') ? v_art, false) then   -- lot T2
    if v_objekt is null then return null; end if;   -- lot T2
    return exists (select 1 from jsonb_array_elements(coalesce(p_lage #> '{ereignisse,liste}', '[]'::jsonb)) e   -- lot T2
                    where e ->> 'typ' = v_art || ':' || v_typ and e ->> 'objekt' = v_objekt);   -- lot T2
  elsif v_art = 'bedingung' and public.netz_schritt_ende_an() then   -- lot T1 : une condition de chaîne du catalogue, jugée sur la Kette démarrée par le Netz (hier : null)
    return public.netz_schritt_ende_bedingung(v_typ, v_objekt, p_lage);   -- lot T1
  end if;
  return null;
end;
$$;
revoke all on function public.netz_motor_fakt_da(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.netz_motor_fakt_da(text, text, jsonb) to service_role;
