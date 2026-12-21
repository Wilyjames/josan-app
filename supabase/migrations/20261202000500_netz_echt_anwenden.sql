-- =============================================================================
-- 20261202000500 · NETZ — LA DÉCISION ÉCRITE DE LA PROPRIÉTAIRE (02.12) APPLIQUÉE COMME UNE VERSION DE LA STEUERUNG
-- (lot « m9/netz-echt-anwenden », M9). BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO. Prérequis :
-- 20261201001000 … 20261201004200, 20261202000310 (netz-perf) et 20261202000480 (netz-schutz-erweitert : darf_3).
--
-- LA DÉCISION (donnée dans la fenêtre de M3 le 02.12, donc valable) :
--   « le rejeu des 4 dernières semaines remplace les 4 semaines réelles. Passe le réseau en réel et en automatique
--     complet. Mets testmodus à false et le niveau 3 partout. Les garde-fous restent au niveau 1. »
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:echt_anwenden_1202. Garde canonique :
--   coalesce((select value->>'netz:echt_anwenden_1202' from public.app_config where key='read_from'),'') = 'an'
-- Elle n'autorise QU'UNE chose : appeler UNE fois public.netz_echt_anwenden() (SECURITY DEFINER, search_path '',
-- service_role seul). AUS = 55000 avant toute autre lecture. AN : la décision devient UNE version de
-- netz_steuerung_versionen ; un second appel n'en crée pas d'autre (idempotent, il rend la version déjà créée).
-- La même clé règle le TEXTE de « Vorschläge des Netzes » (netz_echt_status, ci-dessous ; écran NetzVorschlaege.jsx).
--
-- POURQUOI PAS netz_steuerung_anwenden TELLE QUELLE : elle exige (a) un compte Leitung (netz_motor_leitung : auth.uid()),
-- (b) une simulation annoncée par CETTE personne dans les 30 minutes sur l'empreinte exacte du verlauf, et
-- (c) netz_motor_einstellungen_setzen refuse un défaut global > 1 (R5). Ici : (a) l'auteur est la propriétaire par sa
-- décision écrite, M3 l'exécute — la version porte `wer` = « Eigentümerin, schriftliche Entscheidung 02.12 », AUCUN uuid
-- de personne (geaendert_von null : la convention des lignes « ausgangslage » / système) ; (b) la simulation est REMPLACÉE
-- par le rejeu des 4 dernières semaines (Simulationsbericht du jumeau) — DIT dans la version (`simulation_bericht`),
-- jamais silencieux ; (c) R5 cède UNIQUEMENT pour CETTE décision (stufen_standard = 3), voir ③. TOUT LE RESTE est
-- reproduit : netz:echtbetrieb_freigabe « an » (sinon 55000, même texte que 003900), netz:motor_1201 « an »,
-- netz:steuerung_1201 « an » (le retour en un clic par netz_steuerung_zurueck doit exister), validation des valeurs
-- (clés connues, types, bornes), aucune forme d'uuid dans les valeurs (22023), verrou de version (for update), schutz_extra
-- jamais retiré (non touché), instantané « ausgangslage » de la version d'avant (netz_steuerung_ausgangslage), ancienne
-- ligne versée dans netz_motor_einstellungen_verlauf, version + 1. Aucune ligne de netz_motor_stufen n'est écrite : les
-- lignes existantes (plus précises) gardent leur niveau et sont rendues dans `ausnahmen`.
--
-- ③ LE DÉFAUT DYNAMIQUE (« Stufe 3 » — M9 (02.12) F2 : pour les seuls éléments classés « frei », darf_3 de 000480) :
--   netz_motor_stufe résout : 0 quelque part → 0 ; sinon la ligne la plus précise (signal > étape > Ablauf ; aktion
--   précise > alle) ; SINON le défaut global stufen_standard[aktion] — la couche la MOINS précise, qui existe déjà.
--   La décision pose stufen_standard = 3 pour les quatre actions (et stufe_max = 3). M9 (02.12) F2, principe M3 : ce défaut 3
--   ne vaut QUE pour un geste classé « frei » dans netz_schutz_klassen (darf_3 de 000480). Un Ablauf, une étape ou un lien
--   créé PLUS TARD n'est pas classé : il reste à 1 (« neu — noch nicht eingestuft ») jusqu'à ce que la Leitung le classe
--   « frei » (netz_schutz_einstufen), puis 3 — aucune copie ligne par ligne. R5 (le défaut global plafonné à 1) reste la règle, SAUF quand netz_echt_standard_frei() :
--     · la décision a été appliquée (netz_echt_entscheidung.version non null), ET
--     · le stufen_standard EFFECTIF est exactement celui de l'instantané de la version EN VIGUEUR
--       (netz_steuerung_versionen.version = netz_motor_einstellungen.version) — une écriture directe (service_role) qui
--       hausse le défaut sans version reste plafonnée à 1.
--   netz_motor_einstellungen_setzen n'est PAS touchée : par la Steuerung, la Leitung ne peut toujours poser que 0 ou 1
--   (une descente) ; netz_steuerung_zurueck vers la version d'avant = testmodus vrai, défaut 1, en un clic (descente).
--   SCHUTZ §7 INCHANGÉ : après le défaut, netz_motor_stufe ramène TOUJOURS un garde-fou à 1 et la paie à 0 (lignes non
--   touchées ci-dessous). Le plafond max_glocken_pro_empfaenger_tag n'est pas touché (valeur non écrite).
--   Le jumeau (reglerSimulation.js) suit à l'identique : netz_zwilling_verlauf_roh rend schalter.standard_frei = true
--   SEULEMENT quand netz_echt_standard_frei() (AUS : réponse à l'octet, empreinte « stand » inchangée).
--
-- ⑥ PAS DE SALVE au passage en réel : rien ici ne touche netz_motor_uhr ni le journal. Le premier netz_motor_ticken réel
--   (004000) voit echt_seit nul → R3a : l'échelle repart de zéro, les rappels / démarrages en attente d'avant tombent
--   (hinfaellig), l'arriéré part par tranches (lissage C), plafonds par passage (25 gestes / 10 cloches) et par personne
--   et jour (max_glocken_pro_empfaenger_tag, 3) ; seules les propositions nées APRÈS echt_seit démarrent.
--
-- CE QUE CE FICHIER POSE :
--   table netz_echt_entscheidung (NEUVE, une ligne, RLS sans policy, rien pour public/anon/authenticated ; service_role
--     lit) ; colonnes NEUVES netz_steuerung_versionen.wer / .simulation_bericht (nullables, sans uuid) ;
--   netz_echt_anwenden_an(), netz_echt_standard_frei(), netz_echt_anwenden(), netz_echt_status() — NEUVES ;
--   netz_motor_stufe(text, text, int, text, boolean) — redéfinie depuis le corps de 20261202000480 (le dernier qui la pose :
--     cache de l'instruction, darf_3 rendu sous la clé AN), la ligne du défaut changée + DEUX lignes (F2, décision M3) : le
--     défaut 3 de la décision ne vaut QUE pour un geste darf_3 (classé « frei », aucun mot §7, clé netz:schutz_erweitert_1202
--     AN) ; tout geste non classé (« neu », aujourd'hui ou plus tard) reste à 1, un mot §7 à 1, la paie à 0 ;
--   netz_zwilling_verlauf_roh(int, text) — redéfinie depuis le corps de 20261202000310 (netz-perf : roh lu une fois, schutz
--     une fois par triple ; F1 : jamais depuis 004100, qui effacerait ce gain), UNE ligne changée ;
--   netz_steuerung_versionen() — redéfinie depuis 20261201003700, UNE ligne changée (wer / simulation_bericht rendus
--     seulement s'ils existent : AUS à l'octet).
--   Mêmes signatures, mêmes droits pour les redéfinies. Aucun droit sur un objet existant. Aucun DELETE, DROP, TRUNCATE.
-- PAIE : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund, Stundenzettel n'est lue.
-- Inverse : supabase/rollback/20261202000500_netz_echt_anwenden_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 tant que la
-- clé est « an » ou qu'un défaut > 1 est en vigueur — revenir D'ABORD par netz_steuerung_zurueck ; rien n'efface une version).
-- Fiche : docs/schalter/netz-echt-anwenden-1202.md
-- Banc : src/lib/zwilling/__tests__/netz-echt-anwenden-1202-pglite.test.js
-- =============================================================================

-- ① la décision, une ligne ---------------------------------------------------------
create table if not exists public.netz_echt_entscheidung (
  id                int primary key check (id = 1),
  version           int,
  vorher_version    int,
  angewendet_am     timestamptz,
  wer               text not null default 'Eigentümerin, schriftliche Entscheidung 02.12'
                      check (length(wer) <= 120 and wer !~ '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}'),
  check ((version is null) = (angewendet_am is null))
);
insert into public.netz_echt_entscheidung (id) values (1) on conflict (id) do nothing;
alter table public.netz_echt_entscheidung enable row level security;
revoke all on public.netz_echt_entscheidung from public, anon, authenticated, service_role;
grant select on public.netz_echt_entscheidung to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_echt_entscheidung', 'system', 'Netz (02.12) : die schriftliche Entscheidung der Eigentümerin (Echtbetrieb, Stufe 3), einmal angewendet.', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

alter table public.netz_steuerung_versionen add column if not exists wer text
  check (wer is null or (length(wer) <= 120 and wer !~ '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}'));   -- M9 (02.12) netz-echt-anwenden : l'auteur d'une version sans compte (hier : geaendert_von seul)
alter table public.netz_steuerung_versionen add column if not exists simulation_bericht text
  check (simulation_bericht is null or (length(simulation_bericht) <= 300 and simulation_bericht !~ '[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}'));   -- M9 (02.12) netz-echt-anwenden : la simulation qui tient lieu de simulation_id (hier : simulation_id seul)

-- ② la clé ---------------------------------------------------------------------------
create or replace function public.netz_echt_anwenden_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'netz:echt_anwenden_1202' from public.app_config where key='read_from'),'') = 'an';
$$;
revoke all on function public.netz_echt_anwenden_an() from public, anon, authenticated;
grant execute on function public.netz_echt_anwenden_an() to service_role;

-- ③ le défaut dynamique : R5 cède seulement pour la décision appliquée, tracée dans la version en vigueur ---------------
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
                  where e.id = 1 and (v.werte -> 'stufen_standard') = (public.netz_motor_werte() -> 'stufen_standard'));
$$;
revoke all on function public.netz_echt_standard_frei() from public, anon, authenticated;
grant execute on function public.netz_echt_standard_frei() to service_role;

-- ③ netz_motor_stufe (corps de 20261202000480 : cache, darf_3 ; + le défaut de la décision, borné à darf_3 — F2) -----------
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
                   then greatest(0, least(case when (w #>> array['stufen_standard', p_aktion])::numeric::int > 1 then case when public.netz_echt_standard_frei() then 3 else 1 end else 1 end, (w #>> array['stufen_standard', p_aktion])::numeric::int)) else 1 end;   -- M9 (02.12) netz-echt-anwenden : le défaut global monte à 3 seulement sous la décision écrite appliquée et tracée dans la version en vigueur (netz_echt_standard_frei) ; sinon R5 (hier : least(1, …) toujours)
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

-- ③ le jumeau voit le même défaut : verlauf_roh (corps de 20261202000310, une ligne ; F1) ---------------------------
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
                              'echtbetrieb_freigabe', coalesce((select value->>'netz:echtbetrieb_freigabe' from public.app_config where key='read_from'),'') = 'an') || case when public.netz_echt_standard_frei() then '{"standard_frei": true}'::jsonb else '{}'::jsonb end,   -- M9 (02.12) netz-echt-anwenden : + standard_frei SEULEMENT sous la décision appliquée (le jumeau lève R5 comme le serveur ; AUS : à l'octet, empreinte inchangée) (hier : stufen_an, testmodus, echtbetrieb_freigabe seuls)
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

-- la version dit qui et quelle simulation (corps de 20261201003700, une ligne) -----------------------------------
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
               'simuliert_stufen', v.simuliert_stufen, 'zahlen_von', case when v.ergebnis is not null then 'zwilling_browser' end) || case when v.wer is not null or v.simulation_bericht is not null then jsonb_build_object('wer', v.wer, 'simulation_bericht', v.simulation_bericht) else '{}'::jsonb end order by v.version desc)   -- M9 (02.12) netz-echt-anwenden : wer / simulation_bericht seulement s'ils existent (une version sans compte : la décision écrite) ; aucun uuid (hier : sans)
             from (select * from public.netz_steuerung_versionen x order by x.version desc limit 50) v), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_steuerung_versionen() from public, anon;
grant execute on function public.netz_steuerung_versionen() to authenticated, service_role;

-- ④ L'APPEL UNIQUE (M3, après la clé) -----------------------------------------------------------------------------
-- → { version, vorher_version, angewendet_am, schon_angewendet, werte, ausnahmen }. 55000 sous la clé AUS (rien lu).
-- Idempotent : la décision déjà appliquée → la même version, rien écrit (schon_angewendet = true).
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

-- ⑤ l'état pour le texte de « Vorschläge des Netzes » (Leitung et Büro) : deux booléens, rien d'autre -------------------
-- AUS : 55000 avant toute lecture (l'écran ne l'appelle pas). AN : le compte du module (tagesbericht_ablauf_konto, sinon
-- 42501) ; echt = moteur an et pas en test ; automatisch = la décision est EN VIGUEUR (netz_echt_standard_frei : appliquée,
-- tracée, clé netz:schutz_erweitert_1202 AN), netz:stufen_1201 AN, stufe_max et le défaut de « starten » et « schliessen »
-- ≥ 2 : les éléments classés « frei » partent seuls. M9 (02.12) F2 : plus de netz_motor_stufe(…, null, null, null) — sous
-- la clé AN un geste sans sujet n'est pas classé (« neu », niveau 1) et rendrait toujours faux.
create or replace function public.netz_echt_status()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_echt boolean;
  w jsonb;
begin
  if not public.netz_echt_anwenden_an() then
    raise exception 'Die Entscheidung vom 02.12 ist nicht freigeschaltet (netz:echt_anwenden_1202)' using errcode = '55000';
  end if;
  perform public.tagesbericht_ablauf_konto();   -- 42501 : pas un compte du module
  v_echt := public.netz_motor_an() and not public.netz_motor_testmodus();
  w := public.netz_motor_werte();
  return jsonb_build_object('echt', v_echt,
    'automatisch', v_echt and public.netz_echt_standard_frei() and public.netz_motor_schalter('netz:stufen_1201')
                         and (case when jsonb_typeof(w -> 'stufe_max') = 'number' then (w ->> 'stufe_max')::numeric else 1 end) >= 2
                         and (case when jsonb_typeof(w #> '{stufen_standard,starten}') = 'number' then (w #>> '{stufen_standard,starten}')::numeric else 1 end) >= 2
                         and (case when jsonb_typeof(w #> '{stufen_standard,schliessen}') = 'number' then (w #>> '{stufen_standard,schliessen}')::numeric else 1 end) >= 2);
end;
$$;
revoke all on function public.netz_echt_status() from public, anon;
grant execute on function public.netz_echt_status() to authenticated, service_role;
