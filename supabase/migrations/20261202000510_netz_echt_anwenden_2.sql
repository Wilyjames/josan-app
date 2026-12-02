-- =============================================================================
-- 20261202000510 · NETZ — DÉCISION DU 02.12 : RÉSERVES M3 SUR 20261202000500 (lot « m9/netz-echt-anwenden », M9).
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO. Prérequis : 20261202000500 (posée telle quelle, jamais modifiée).
-- AUCUNE CLÉ NEUVE (netz:echt_anwenden_1202, 000500). Chaque ligne changée porte « M9 (02.12) netz-echt-anwenden R… ».
--
--  R2 · netz_motor_einstellungen_setzen (corps de 20261201003900, UNE ligne de fusion + la remise du cache R3) : sous la
--       décision appliquée (netz_echt_entscheidung.version non null), un `stufen_standard` envoyé est FUSIONNÉ clé par clé
--       dans le réglage stocké — l'écran (globalSetzen) n'envoie plus que la clé changée ; la validation R5 (0 ou 1) est
--       INCHANGÉE : la Leitung ne peut que BAISSER une action, les autres gardent 3. Sans la décision : remplacement en bloc,
--       comme hier (à l'octet pour tout appelant). Le jumeau fusionne déjà clé par clé (netzSteuerung.entwurfAuswerten).
--  R3 · netz_motor_stufe (corps de 000500, UNE ligne ; 000500 part du corps de 000480 : cache de l'instruction, darf_3, et
--       le défaut 3 borné aux gestes darf_3 — F2) lit netz_echt_frei_tx() (NEUVE) au lieu de netz_echt_standard_frei() :
--       la condition est calculée au PREMIER usage dans la transaction (donc une fois par netz_motor_ticken) et gardée par
--       set_config('netz.echt_frei', 't'|'f', true) (local à la transaction) ; aucune requête de plus par élément. Les deux
--       écrivains du réglage (netz_motor_einstellungen_setzen — donc aussi netz_steuerung_anwenden / zurueck — et
--       netz_echt_anwenden) remettent le cache à vide dans LEUR transaction. Une écriture DIRECTE (service_role) au milieu
--       d'une transaction qui a déjà lu le cache n'est vue qu'à la transaction suivante (le passage suivant).
--       M9 (02.12) F3 : le cache porte le tampon des écritures de la transaction sur app_config, le réglage, les versions et
--       la décision (pg_stat_get_xact_tuples_*, la règle de netz_schutz_cache de 000480) : une écriture — même directe — dans
--       la transaction le fait relire ; les deux caches voient donc un changement de clé au même instant. Un passage du
--       moteur : UNE lecture d'app_config et UNE de la table des classes (000480), UNE évaluation de la condition (ici).
--  R4 · netz_echt_anwenden (corps de 000500) refuse aussi 55000 si netz:stufen_1201 n'est pas « an » ou si
--       netz:testmodus_1201 est « an » ; + la remise du cache R3. M9 (02.12) restack r68 : refuse aussi 55000 si
--       netz:schutz_erweitert_1202 (20261202000480) n'est pas « an » — ordre de pose : la clé des garde-fous élargis D'ABORD,
--       puis l'appel (sinon des éléments protégés sous AN tomberaient à Stufe 3).
--  R6 · netz_echt_standard_frei (corps de 000500, UNE condition de plus) : faux si netz:schutz_erweitert_1202 n'est pas
--       « an ». Si la clé des garde-fous est rééteinte APRÈS la décision, le défaut retombe à 1 (R5) au lieu de laisser à 3
--       ce que seul le classifieur élargi protège. La clé est lue DANS le calcul mis en cache par netz_echt_frei_tx (une
--       fois par transaction, comme le reste de la condition) ; M9 (02.12) F3 : un changement de clé écrit dans la
--       transaction est vu tout de suite (tampon des écritures), comme par netz_schutz_cache. Le jumeau suit (schalter.standard_frei de netz_zwilling_verlauf_roh).
-- Prérequis aussi : 20261202000480 (la clé netz:schutz_erweitert_1202 lue par R4 et R6).
-- Mêmes signatures, mêmes droits. Une fonction neuve (netz_echt_frei_tx, service_role seul ; le nombre de fonctions
-- netz_motor_% ne change pas). Aucune table, aucune donnée, aucun DELETE, DROP, TRUNCATE.
-- PAIE : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund, Stundenzettel n'est lue.
-- Inverse : supabase/rollback/20261202000510_netz_echt_anwenden_2_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé ;
-- corps de 000500 / 003900 à l'octet ; à jouer AVANT l'inverse de 000500).
-- Fiche : docs/schalter/netz-echt-anwenden-1202.md (« Nachbesserung R2–R4 »)
-- Bancs : src/lib/zwilling/__tests__/netz-echt-anwenden-1202-pglite.test.js (R3, R4, R2 serveur),
--         src/modules/tagesbericht/__tests__/netz-steuerung-echt-1202.test.jsx (R2 écran)
-- =============================================================================

-- R3 · la condition, une fois par transaction ---------------------------------------------------------------------
create or replace function public.netz_echt_frei_tx()
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v text := coalesce(current_setting('netz.echt_frei', true), '');
  v_ac regclass := to_regclass('public.app_config');   -- M9 (02.12) netz-echt-anwenden F3 : ce que la condition lit (hier : —)
  v_ei regclass := to_regclass('public.netz_motor_einstellungen');
  v_ve regclass := to_regclass('public.netz_steuerung_versionen');
  v_en regclass := to_regclass('public.netz_echt_entscheidung');
  v_stempel text;   -- M9 (02.12) netz-echt-anwenden F3 : le tampon des écritures de la transaction (hier : —)
  r boolean;
begin
  -- M9 (02.12) netz-echt-anwenden F3 : le cache tient la TRANSACTION (set_config local) tant qu'aucune écriture de CETTE
  -- transaction ne touche ce que la condition lit (app_config — la clé netz:schutz_erweitert_1202 —, le réglage, les
  -- versions, la décision) : même règle d'invalidation que netz_schutz_cache (000480, compteurs pg_stat_get_xact_tuples_*),
  -- donc les deux caches voient un changement de clé au même moment ; aucune requête par élément (hier : 't'/'f' jusqu'à la
  -- fin de la transaction, remis à vide par les seuls écrivains du réglage)
  v_stempel := coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text || '.'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ei) + pg_stat_get_xact_tuples_updated(v_ei) + pg_stat_get_xact_tuples_deleted(v_ei), 0)::text || '.'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ve) + pg_stat_get_xact_tuples_updated(v_ve) + pg_stat_get_xact_tuples_deleted(v_ve), 0)::text || '.'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_en) + pg_stat_get_xact_tuples_updated(v_en) + pg_stat_get_xact_tuples_deleted(v_en), 0)::text;
  if split_part(v, '#', 1) = v_stempel and split_part(v, '#', 2) in ('t', 'f') then
    return split_part(v, '#', 2) = 't';
  end if;
  r := coalesce(public.netz_echt_standard_frei(), false);
  perform set_config('josan.netz_echt_lesungen', (coalesce(nullif(current_setting('josan.netz_echt_lesungen', true), ''), '0')::int + 1)::text, true);   -- compteur du banc (F3)
  perform set_config('netz.echt_frei', v_stempel || '#' || case when r then 't' else 'f' end, true);
  return r;
end;
$$;
revoke all on function public.netz_echt_frei_tx() from public, anon, authenticated;
grant execute on function public.netz_echt_frei_tx() to service_role;

-- R6 · netz_echt_standard_frei (corps de 20261202000500, une condition) --------------------------------------------------
create or replace function public.netz_echt_standard_frei()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.netz_echt_entscheidung x where x.id = 1 and x.version is not null)
     and exists (select 1 from public.netz_motor_einstellungen e
                   join public.netz_steuerung_versionen v on v.version = e.version
                  where e.id = 1 and (v.werte -> 'stufen_standard') = (public.netz_motor_werte() -> 'stufen_standard'))
     and coalesce((select value->>'netz:schutz_erweitert_1202' from public.app_config where key='read_from'),'') = 'an';   -- M9 (02.12) restack r68 R6 : sans les garde-fous élargis (000480), le défaut ne monte pas à 3 (hier : sans)
$$;
revoke all on function public.netz_echt_standard_frei() from public, anon, authenticated;
grant execute on function public.netz_echt_standard_frei() to service_role;

-- R3 · netz_motor_stufe (corps de 20261202000500 — donc de 000480 + F2 —, une ligne) ----------------------------------------------------------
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
  if v_schutz = 'paie' then
    v_st := 0;   -- M9 (01.12) R4 : la paie = niveau 0, rien, pas même proposé (verdrahtungKern.js SCHUTZ.paie) (hier : ramenée à 1)
  elsif v_schutz is not null then
    v_st := least(v_st, 1);
  end if;
  if v_standard and v_st > 1 and not (left(v_cache, 1) = 't' and v_schutz is null) then   -- M9 (02.12) netz-echt-anwenden (F2, décision M3) : le défaut 3 de la décision ne vaut QUE pour un geste darf_3 (clé netz:schutz_erweitert_1202 AN, classé « frei », aucun mot §7) ; tout autre — non classé (« neu »), clé AUS — reste à 1, la paie à 0 (hier : —)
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

-- R2 / R3 · netz_motor_einstellungen_setzen (corps de 20261201003900, la fusion + la remise du cache) -------------------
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
     set werte = e.werte || p_werte || case when jsonb_typeof(p_werte -> 'stufen_standard') = 'object' and exists (select 1 from public.netz_echt_entscheidung x where x.id = 1 and x.version is not null) then jsonb_build_object('stufen_standard', coalesce(case when jsonb_typeof(e.werte -> 'stufen_standard') = 'object' then e.werte -> 'stufen_standard' end, '{}'::jsonb) || (p_werte -> 'stufen_standard')) else '{}'::jsonb end, version = e.version + 1, geaendert_am = now(), geaendert_von = v_wer,   -- M9 (02.12) netz-echt-anwenden R2 : sous la décision appliquée, stufen_standard fusionné CLÉ PAR CLÉ (l'écran n'envoie que la clé changée ; les autres gardent 3) ; sinon à l'octet (hier : remplacé en bloc)
         grund = nullif(btrim(coalesce(p_grund, '')), '')
   where id = 1;
  perform set_config('netz.echt_frei', '', true);   -- M9 (02.12) netz-echt-anwenden R3 : le réglage change, le cache de la transaction tombe (hier : sans cache)
  return jsonb_build_object('version', e.version + 1, 'werte', public.netz_motor_werte());
end;
$$;
revoke all on function public.netz_motor_einstellungen_setzen(jsonb, text, int) from public, anon;
grant execute on function public.netz_motor_einstellungen_setzen(jsonb, text, int) to authenticated, service_role;

-- R4 / R3 · netz_echt_anwenden (corps de 20261202000500) ---------------------------------------------------------------
create or replace function public.netz_echt_anwenden()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  c_wer constant text := 'Eigentümerin, schriftliche Entscheidung 02.12';
  c_grund constant text := '« le rejeu des 4 dernières semaines remplace les 4 semaines réelles. Passe le réseau en réel et en automatique complet. Mets testmodus à false et le niveau 3 partout. Les garde-fous restent au niveau 1. »';
  c_simulation constant text := 'Simulationsbericht des Zwillings: Rejeu der letzten 4 Wochen (netz_zwilling_verlauf, 28 Tage; reglerSimulation.js) ersetzt die 4 echten Wochen (Entscheidung 02.12).';
  c_werte constant jsonb := '{"testmodus": false, "stufe_max": 3, "stufen_standard": {"schliessen": 3, "erinnern": 3, "starten": 3, "weitergeben": 3}}'::jsonb;
  x public.netz_echt_entscheidung;
  e public.netz_motor_einstellungen;
  d jsonb := public.netz_motor_standard();
  k text;
  v_neu int;
begin
  if not public.netz_echt_anwenden_an() then
    raise exception 'Die Entscheidung vom 02.12 ist nicht freigeschaltet (netz:echt_anwenden_1202)' using errcode = '55000';
  end if;
  select * into x from public.netz_echt_entscheidung where id = 1 for update;
  if x.id is null then
    raise exception 'Entscheidung fehlt (netz_echt_entscheidung)' using errcode = '55000';
  end if;
  -- idempotent : une seule version, jamais deux
  if x.version is not null then
    return jsonb_build_object('version', x.version, 'vorher_version', x.vorher_version, 'angewendet_am', x.angewendet_am,
                              'schon_angewendet', true, 'werte', public.netz_motor_werte());
  end if;
  -- les gardes de la Steuerung et du moteur, reproduites (jamais contournées en silence)
  if not public.netz_motor_an() then
    raise exception 'Der Netz-Motor ist ausgeschaltet (netz:motor_1201)' using errcode = '55000';
  end if;
  if not public.netz_motor_schalter('netz:stufen_1201') then   -- M9 (02.12) netz-echt-anwenden R4 : sans la clé des niveaux, la décision ne s'applique pas (hier : non vérifié)
    raise exception 'Stufen 2/3 nicht freigegeben (netz:stufen_1201): die Entscheidung wird nicht angewendet' using errcode = '55000';
  end if;
  if public.netz_motor_schalter('netz:testmodus_1201') then   -- M9 (02.12) netz-echt-anwenden R4 : sous le testmodus FORCÉ, pas de passage en réel (hier : non vérifié)
    raise exception 'Testmodus erzwungen (netz:testmodus_1201): die Entscheidung wird nicht angewendet' using errcode = '55000';
  end if;
  if not (coalesce((select value->>'netz:schutz_erweitert_1202' from public.app_config where key='read_from'),'') = 'an') then   -- M9 (02.12) restack r68 R4 : les garde-fous élargis (000480) d'abord, sinon pas de Stufe 3 par défaut (hier : non vérifié)
    raise exception 'Erst netz:schutz_erweitert_1202 einschalten — sonst fielen geschützte Elemente auf Stufe 3' using errcode = '55000';
  end if;
  if not public.netz_steuerung_an() then
    raise exception 'Die Steuerung des Netzes ist ausgeschaltet (netz:steuerung_1201): ohne sie kein Zurück in einem Klick' using errcode = '55000';
  end if;
  if not (coalesce((select value->>'netz:echtbetrieb_freigabe' from public.app_config where key='read_from'),'') = 'an') then   -- la garde de 003900, à l'identique
    raise exception 'Echtbetrieb nicht freigegeben: testmodus=false erst nach der schriftlichen Entscheidung (netz:echtbetrieb_freigabe)' using errcode = '55000';
  end if;
  -- la validation de netz_motor_einstellungen_setzen (003900), pour les clés écrites ; R5 cède pour CETTE décision seule
  for k in select jsonb_object_keys(c_werte) loop
    if not (d ? k) then raise exception 'Einstellung unbekannt: %', k using errcode = '22023'; end if;
  end loop;
  if jsonb_typeof(c_werte -> 'testmodus') <> 'boolean'
     or not (jsonb_typeof(c_werte -> 'stufe_max') = 'number' and (c_werte ->> 'stufe_max')::numeric in (0, 1, 2, 3))
     or jsonb_typeof(c_werte -> 'stufen_standard') <> 'object' or exists (
           select 1 from jsonb_each(c_werte -> 'stufen_standard') y
            where y.key not in ('schliessen', 'erinnern', 'starten', 'weitergeben') or jsonb_typeof(y.value) <> 'number' or (y.value #>> '{}')::numeric not in (0, 1, 2, 3)) then
    raise exception 'Einstellungen ungültig' using errcode = '22023';
  end if;
  if c_werte::text ~ '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}' then
    raise exception 'Einstellungen ungültig: keine Kennung (uuid) in den Einstellungen' using errcode = '22023';
  end if;
  select * into e from public.netz_motor_einstellungen where id = 1 for update;
  if e.id is null then
    raise exception 'Einstellungen fehlen' using errcode = '55000';
  end if;
  -- l'instantané de la version d'avant (le point de retour de netz_steuerung_zurueck)
  perform public.netz_steuerung_ausgangslage();
  insert into public.netz_motor_einstellungen_verlauf (version, werte, geaendert_am, geaendert_von, grund)
  values (e.version, e.werte, e.geaendert_am, e.geaendert_von, e.grund);
  update public.netz_motor_einstellungen
     set werte = e.werte || c_werte, version = e.version + 1, geaendert_am = now(), geaendert_von = null,
         grund = left(c_grund, 300)
   where id = 1;
  v_neu := e.version + 1;
  insert into public.netz_steuerung_versionen (version, art, werte, stufen, grund, geaendert_von, wer, simulation_bericht)
  values (v_neu, 'anwenden', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), left(c_grund, 300), null, c_wer, c_simulation);
  update public.netz_echt_entscheidung set version = v_neu, vorher_version = e.version, angewendet_am = now() where id = 1;
  perform set_config('netz.echt_frei', '', true);   -- M9 (02.12) netz-echt-anwenden R3 : la décision change la condition, le cache de la transaction tombe (hier : sans cache)
  return jsonb_build_object('version', v_neu, 'vorher_version', e.version, 'angewendet_am', now(), 'schon_angewendet', false,
    'werte', public.netz_motor_werte(), 'testmodus', public.netz_motor_testmodus(),
    -- les lignes plus précises gardent leur niveau (rien écrit dans netz_motor_stufen) : nommées, jamais tues
    'ausnahmen', coalesce((select jsonb_agg(jsonb_build_object('art', s.art, 'element', s.element, 'aktion', s.aktion, 'stufe', s.stufe, 'schutz', s.schutz)
                                            order by s.art, s.element, s.aktion)
                             from public.netz_motor_stufen s where s.stufe < 3), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_echt_anwenden() from public, anon, authenticated;
grant execute on function public.netz_echt_anwenden() to service_role;
