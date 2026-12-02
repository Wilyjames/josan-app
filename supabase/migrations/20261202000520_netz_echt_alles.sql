-- =============================================================================
-- 20261202000520 · NETZ — NOUVELLE DÉCISION ÉCRITE DE LA PROPRIÉTAIRE (02.12) : NIVEAU 3 POUR TOUS LES ABLÄUFE, LA PAIE À 1
-- (lot « m9/netz-echt-alles », M9). BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO. Prérequis : 20261202000480
-- (netz-schutz-erweitert), 20261202000500 / 000510 (la décision « echt_anwenden »), 20261202000400 (netz-perf).
--
-- LA DÉCISION (transmise par M3, écrite, donc valable) :
--   « active donc le niveau 3 de tous les Ablauf, c'est ça que je te demande... tu laisses juste la paie au niveau 1 »
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:echt_alles_1202. Garde canonique :
--   coalesce((select value->>'netz:echt_alles_1202' from public.app_config where key='read_from'),'') = 'an'
-- Serveur (la porte netz_echt_alles_anwenden() et l'état « alles ») ET client (texte de « Vorschläge des Netzes »).
--
-- CE QUE LA DÉCISION CHANGE, ET SEULEMENT QUAND ELLE EST EN VIGUEUR (netz_echt_alles_frei()) :
--   la décision a été appliquée par netz_echt_alles_anwenden() (UNE version de la Steuerung, tracée), AUCUN
--   netz_steuerung_zurueck n'est revenu depuis sur une version d'AVANT elle, la clé netz:echt_alles_1202 est « an » ET
--   la clé netz:schutz_erweitert_1202 est « an » (la paie est alors reconnue par la table netz_schutz_klassen — Ablauf
--   parent, étape, signal, F1 — OU par la liste de mots : la plus stricte, 000480). Sinon : tout comme hier, à l'octet.
--   · défaut : 3 pour TOUT élément — Ablauf, étape, signal ; présent ou futur ; classé ou non ; empreinte valide ou non
--     (le défaut 3 de la décision du 02.12 n'est plus borné aux éléments darf_3) ;
--   · §7 : person, signatur, kunde, geld, plan, unumkehrbar (irreversibel), « neu » et « extra » NE PLAFONNENT PLUS ;
--     SEULE la paie reste plafonnée — à 1 (le moteur suit et PROPOSE, la Leitung décide ; plus 0) ;
--   · les lignes par élément de netz_motor_stufen gardent leur ordre (signal > étape > Ablauf > défaut ; un 0 quelque part
--     = 0) ; la paie y est toujours plafonnée à 1 (netz_motor_stufe, déclencheur, netz_motor_stufe_setzen) ;
--   · stufe_max, la clé netz:stufen_1201, testmodus : inchangés ; plafonds 3 cloches / personne / jour et 10 / passage,
--     R3a (pas de rattrapage, pas de salve) : NON touchés (aucune valeur écrite, netz_motor_ticken non redéfini).
--
-- LA PAIE AU NIVEAU 1 : netz_motor_aktion_anlegen (000400, NON touchée) crée un geste de niveau 1 « vorgeschlagen »
--   (faellig_ab nul) ; ⓖ de netz_motor_ticken n'exécute que des gestes « wartet » ; netz_motor_ausfuehren(…, 'motor')
--   rejuge le niveau et rend « vorgeschlagen » sous 2 ; un « starten » automatique exige ≥ 2. Le moteur n'exécute donc
--   RIEN sur la paie : il la suit (netz_motor_vorgang_oeffnen l'ouvre sous la décision) et propose ; seule la Leitung
--   (netz_motor_entscheiden « ja ») décide. Aucun calcul de paie, aucune table de Lohn / Urlaub / Abwesenheit /
--   Zeitbefund / Stundenzettel lue ou écrite ici.
--
-- POSE :
--   table netz_echt_alles (NEUVE, une ligne : version, vorher_version, angewendet_am ; RLS sans policy ; service_role lit) ;
--   netz_echt_alles_an(), netz_echt_alles_frei(), netz_echt_alles_tx(), netz_echt_alles_anwenden() — NEUVES ;
--   netz_echt_alles_lohnwort(text), netz_echt_alles_lohn_gespeichert(text, int, text), netz_echt_alles_norm(text),
--   netz_echt_alles_lohn_modell(text, jsonb) — NEUVES (relecture M3 : la paie
--   gagne toujours sous la décision — F1 « extra », F2 classe paie gardée malgré l'empreinte, mots de paie ajoutés) ;
--   netz_motor_schutz (000480) redéfinie : un bloc SOUS la décision seulement, avant « extra » ; AUS : l'octet de 000480 ;
--   redéfinies depuis le DERNIER corps (F1), même signature, mêmes droits (réémis à l'identique) :
--     netz_motor_stufe (000510), netz_motor_stufen_schutz (001300, le déclencheur), netz_motor_stufe_setzen (003400),
--     netz_motor_vorgang_oeffnen (000400), netz_steuerung_zurueck (003700, une branche AVANT la ligne R5 : le retour en un
--     clic sur la version d'AVANT cette décision garde le défaut en vigueur s'il est celui de cette version — la décision du
--     02.12 telle quelle, une descente ; sinon R5 comme hier), netz_zwilling_verlauf_roh (000500, schalter.alles),
--     netz_echt_status (000500, « alles »).
--   netz_steuerung_stufen_pruefen (003100) N'EST PAS touchée : elle ne juge que la forme (art, element, aktion, 0–3), aucun
--   §7 — le plafond §7 de la Steuerung passe par netz_motor_stufe_setzen et le déclencheur, qui suivent la décision.
-- R3 : netz_echt_alles_tx() évalue la condition UNE fois par transaction (set_config local + tampon des écritures de la
--   transaction sur app_config, les versions et la table de la décision, comme netz_echt_frei_tx de 000510) ; sans la
--   décision appliquée, la table seule est lue (pas app_config). Compteur du banc : josan.netz_echt_alles_lesungen.
-- Aucun droit neuf sur un objet existant. Aucun DELETE, DROP, TRUNCATE de données.
-- Inverse : supabase/rollback/20261202000520_netz_echt_alles_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé ;
--   corps d'avant à l'octet, netz_motor_schutz compris ; retire les huit fonctions neuves ; la table et les versions restent).
-- Fiche : docs/schalter/netz-echt-alles-1202.md
-- Banc : src/lib/zwilling/__tests__/netz-echt-alles-1202-pglite.test.js
-- =============================================================================

-- ① la décision, une ligne ---------------------------------------------------------
create table if not exists public.netz_echt_alles (
  id                int primary key check (id = 1),
  version           int,
  vorher_version    int,
  angewendet_am     timestamptz,
  check ((version is null) = (angewendet_am is null))
);
insert into public.netz_echt_alles (id) values (1) on conflict (id) do nothing;
alter table public.netz_echt_alles enable row level security;
revoke all on public.netz_echt_alles from public, anon, authenticated, service_role;
grant select on public.netz_echt_alles to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_echt_alles', 'system', 'Netz (02.12) : die schriftliche Entscheidung der Eigentümerin (Stufe 3 für alle Abläufe, Lohn Stufe 1), einmal angewendet.', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

-- ② la clé ---------------------------------------------------------------------------
create or replace function public.netz_echt_alles_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'netz:echt_alles_1202' from public.app_config where key='read_from'),'') = 'an';
$$;
revoke all on function public.netz_echt_alles_an() from public, anon, authenticated;
grant execute on function public.netz_echt_alles_an() to service_role;

-- ③ la décision est-elle en vigueur ? (la table d'abord : sans décision appliquée, app_config n'est pas lue) ----------
create or replace function public.netz_echt_alles_frei()
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  x public.netz_echt_alles;
begin
  select * into x from public.netz_echt_alles a where a.id = 1;
  if x.version is null then
    return false;
  end if;
  -- un retour (netz_steuerung_zurueck) sur une version d'AVANT la décision l'éteint pour de bon (un clic)
  if exists (select 1 from public.netz_steuerung_versionen v where v.art = 'zurueck' and v.version > x.version and v.zurueck_auf < x.version) then
    return false;
  end if;
  return public.netz_echt_alles_an()
     and coalesce((select value->>'netz:schutz_erweitert_1202' from public.app_config where key='read_from'),'') = 'an';
end;
$$;
revoke all on function public.netz_echt_alles_frei() from public, anon, authenticated;
grant execute on function public.netz_echt_alles_frei() to service_role;

-- ③ la même condition, UNE fois par transaction (R3) ------------------------------------------------------------------
create or replace function public.netz_echt_alles_tx()
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v text := coalesce(current_setting('netz.echt_alles', true), '');
  v_al regclass;
  v_al_n text;
  v_ac regclass;
  v_ve regclass;
  v_stempel text;
  r boolean;
begin
  -- sans la décision appliquée (« n ») : seule netz_echt_alles_anwenden écrit la table (aucun droit d'écriture à personne :
  -- service_role ne fait que la lire), et elle vide ce cache ; la réponse « non » tient donc la transaction, sans rien relire
  -- (le coût par élément reste celui d'un current_setting, clé AUS ou non)
  if v = 'n' then
    return false;
  end if;
  v_al := to_regclass('public.netz_echt_alles');
  v_ac := to_regclass('public.app_config');
  v_ve := to_regclass('public.netz_steuerung_versionen');
  v_al_n := coalesce(pg_stat_get_xact_tuples_inserted(v_al) + pg_stat_get_xact_tuples_updated(v_al) + pg_stat_get_xact_tuples_deleted(v_al), 0)::text;
  -- le tampon des écritures de CETTE transaction sur ce que la condition lit (même règle que netz_echt_frei_tx, 000510)
  v_stempel := coalesce(pg_stat_get_xact_tuples_inserted(v_ac) + pg_stat_get_xact_tuples_updated(v_ac) + pg_stat_get_xact_tuples_deleted(v_ac), 0)::text || '.'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ve) + pg_stat_get_xact_tuples_updated(v_ve) + pg_stat_get_xact_tuples_deleted(v_ve), 0)::text || '.'
    || v_al_n;
  if split_part(v, '#', 1) = v_stempel and split_part(v, '#', 2) in ('t', 'f') then
    return split_part(v, '#', 2) = 't';
  end if;
  r := coalesce(public.netz_echt_alles_frei(), false);
  perform set_config('josan.netz_echt_alles_lesungen', (coalesce(nullif(current_setting('josan.netz_echt_alles_lesungen', true), ''), '0')::int + 1)::text, true);   -- compteur du banc (R3)
  if not r and not exists (select 1 from public.netz_echt_alles a where a.id = 1 and a.version is not null) then
    perform set_config('netz.echt_alles', 'n', true);   -- pas de décision appliquée : le chemin court
  else
    perform set_config('netz.echt_alles', v_stempel || '#' || case when r then 't' else 'f' end, true);
  end if;
  return r;
end;
$$;
revoke all on function public.netz_echt_alles_tx() from public, anon, authenticated;
grant execute on function public.netz_echt_alles_tx() to service_role;

-- ④ la porte : la décision devient UNE version de la Steuerung --------------------------------------------------------
-- Exige la décision du 02.12 (netz_echt_anwenden) appliquée ET encore en vigueur (aucun retour sur une version d'avant
-- elle) : la nouvelle décision s'y ajoute, et le retour en un clic sur la version d'avant revient exactement à elle.
-- Reprend TOUTES les gardes de 000510 (moteur, netz:stufen_1201, netz:testmodus_1201, netz:schutz_erweitert_1202,
-- Steuerung, netz:echtbetrieb_freigabe), mêmes codes, mêmes textes.
create or replace function public.netz_echt_alles_anwenden()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  c_wer constant text := 'Eigentümerin, schriftliche Entscheidung 02.12';
  c_grund constant text := '« active donc le niveau 3 de tous les Ablauf, c''est ça que je te demande... tu laisses juste la paie au niveau 1 »';
  c_bericht constant text := 'Ohne eigene Simulation: schriftliche Entscheidung der Eigentümerin (02.12), Stufe 3 für alle Abläufe, Lohn Stufe 1 (nur Vorschlag); Grundlage bleibt der Rejeu der letzten 4 Wochen der Entscheidung 02.12.';
  c_werte constant jsonb := '{"testmodus": false, "stufe_max": 3, "stufen_standard": {"schliessen": 3, "erinnern": 3, "starten": 3, "weitergeben": 3}}'::jsonb;
  x public.netz_echt_alles;
  v_d0 int;   -- la version de la décision du 02.12 (netz_echt_entscheidung, 000500)
  e public.netz_motor_einstellungen;
  d jsonb := public.netz_motor_standard();
  k text;
  v_neu int;
begin
  if not public.netz_echt_alles_an() then
    raise exception 'Die Entscheidung „Stufe 3 für alle Abläufe“ ist nicht freigeschaltet (netz:echt_alles_1202)' using errcode = '55000';
  end if;
  select * into x from public.netz_echt_alles where id = 1 for update;
  if x.id is null then
    raise exception 'Entscheidung fehlt (netz_echt_alles)' using errcode = '55000';
  end if;
  -- idempotent : une seule version, jamais deux (aussi après un retour)
  if x.version is not null then
    return jsonb_build_object('version', x.version, 'vorher_version', x.vorher_version, 'angewendet_am', x.angewendet_am,
                              'schon_angewendet', true, 'in_kraft', public.netz_echt_alles_frei(), 'werte', public.netz_motor_werte());
  end if;
  -- les gardes de 000510, à l'identique
  if not public.netz_motor_an() then
    raise exception 'Der Netz-Motor ist ausgeschaltet (netz:motor_1201)' using errcode = '55000';
  end if;
  if not public.netz_motor_schalter('netz:stufen_1201') then
    raise exception 'Stufen 2/3 nicht freigegeben (netz:stufen_1201): die Entscheidung wird nicht angewendet' using errcode = '55000';
  end if;
  if public.netz_motor_schalter('netz:testmodus_1201') then
    raise exception 'Testmodus erzwungen (netz:testmodus_1201): die Entscheidung wird nicht angewendet' using errcode = '55000';
  end if;
  if not (coalesce((select value->>'netz:schutz_erweitert_1202' from public.app_config where key='read_from'),'') = 'an') then   -- M9 (02.12) netz-echt-alles : sans la table des classes, la paie ne serait reconnue que par les mots (hier : —)
    raise exception 'Erst netz:schutz_erweitert_1202 einschalten — sonst fielen geschützte Elemente auf Stufe 3' using errcode = '55000';
  end if;
  if not public.netz_steuerung_an() then
    raise exception 'Die Steuerung des Netzes ist ausgeschaltet (netz:steuerung_1201): ohne sie kein Zurück in einem Klick' using errcode = '55000';
  end if;
  if not (coalesce((select value->>'netz:echtbetrieb_freigabe' from public.app_config where key='read_from'),'') = 'an') then
    raise exception 'Echtbetrieb nicht freigegeben: testmodus=false erst nach der schriftlichen Entscheidung (netz:echtbetrieb_freigabe)' using errcode = '55000';
  end if;
  -- M9 (02.12) netz-echt-alles : la décision du 02.12 (netz_echt_anwenden) d'abord, et toujours en vigueur (hier : —)
  select y.version into v_d0 from public.netz_echt_entscheidung y where y.id = 1;
  if v_d0 is null or exists (select 1 from public.netz_steuerung_versionen v where v.art = 'zurueck' and v.version > v_d0 and v.zurueck_auf < v_d0) then
    raise exception 'Erst die Entscheidung vom 02.12 anwenden (netz_echt_anwenden) — sie gilt nicht oder nicht mehr' using errcode = '55000';
  end if;
  -- la validation de netz_motor_einstellungen_setzen (003900), pour les clés écrites (comme netz_echt_anwenden)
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
  values (v_neu, 'anwenden', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), left(c_grund, 300), null, c_wer, c_bericht);
  update public.netz_echt_alles set version = v_neu, vorher_version = e.version, angewendet_am = now() where id = 1;
  perform set_config('netz.echt_frei', '', true);   -- le réglage change : le cache de 000510 tombe aussi
  perform set_config('netz.echt_alles', '', true);
  return jsonb_build_object('version', v_neu, 'vorher_version', e.version, 'angewendet_am', now(), 'schon_angewendet', false,
    'in_kraft', public.netz_echt_alles_frei(), 'werte', public.netz_motor_werte(), 'testmodus', public.netz_motor_testmodus(),
    -- les lignes plus précises gardent leur niveau (rien écrit dans netz_motor_stufen) : nommées, jamais tues
    'ausnahmen', coalesce((select jsonb_agg(jsonb_build_object('art', s.art, 'element', s.element, 'aktion', s.aktion, 'stufe', s.stufe, 'schutz', s.schutz)
                                            order by s.art, s.element, s.aktion)
                             from public.netz_motor_stufen s where s.stufe < 3), '[]'::jsonb));
end;
$$;
revoke all on function public.netz_echt_alles_anwenden() from public, anon, authenticated;
grant execute on function public.netz_echt_alles_anwenden() to service_role;

-- ⑤.0 · la paie gagne TOUJOURS sous la décision (relecture M3, F1 / F2 / liste de mots) --------------------
-- F1 — netz_motor_schutz (000480) rend « extra » (schutz_extra du réglage, ou celui du lot) AVANT de juger la paie ; sous la
--   décision « extra » ne plafonne plus : urlaub_antrag (ou schritt:vorschuss#1, ou une étape de paie ajoutée à
--   jahresabschluss) mis dans schutz_extra montait à 3. Sous la décision, la paie est jugée AVANT tout : table (Ablauf parent,
--   étape, signal), classe GARDÉE, mots ; quoi que le reste rende (extra, neu, toute catégorie).
-- F2 — une classe d'Ablauf / d'étape ne vaut que pour son empreinte (000480 F2) : un Ablauf classé paie par la table SEULE
--   (arbeitsunfall, auslagen, austritt, …), renommé (« (2027) »), perdait sa classe, devenait « neu », donc 3. Sous la
--   décision, une classe « paie » GARDÉE dans netz_schutz_klassen reste paie même d'empreinte périmée — pour l'Ablauf, pour
--   chacune de ses étapes (l'Ablauf parent compte avec nr) et pour le signal : la paie ne descend jamais par une empreinte.
-- MOTS — la liste de 000480 ne connaît pas « Freie Tage », « Zeitausgleich », « Arbeitszeitnachweis », « Stempelzeiten »,
--   « Payroll », « Tagegeld », « Congés », « Fiche de paie » (→ 3) ; « Abrechnung Mitarbeiter » sortait kunde,
--   « Sonderzahlung » geld. Sous la décision seulement (AUS : la liste de 000480, à l'octet), ces mots = paie, et la paie
--   gagne sur toute autre catégorie.
-- R3 : la classe gardée est chargée UNE fois par instruction (un passage de netz_motor_ticken = une instruction), dans des
--   réglages locaux (josan.nea_<md5>) ; une écriture de la table dans la transaction force la relecture. Compteur du banc :
--   josan.netz_echt_alles_lohn_lesungen. Aucune lecture par élément.

-- RELECTURE M3 (2) — la normalisation de la décision : NFC d'abord (« Löhne » en Unicode décomposé, NFD, ne passait pas
--   par le remplacement ä/ö/ü), puis minuscules, ä/ö/ü/ß → ae/oe/ue/ss, espaces resserrés. normalize() existe en PGlite
--   (sondé) et en Postgres ≥ 13 (base UTF8) : aucun repli par translate.
create or replace function public.netz_echt_alles_norm(p_text text)
returns text
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  v text := lower(normalize(coalesce(p_text, ''), NFKC));   -- relecture M3 n° 3 : NFKC (lettres pleine chasse « Ｌｏｈｎ », NBSP → espace) (hier : NFC)
begin
  -- relecture M3 n° 3 : invisibles retirés (U+00AD trait d'union conditionnel, U+200B–U+200D, U+2060, U+FEFF) ; tirets U+2010–U+2015
  -- et U+2212 → « - » ; tout blanc (NBSP, U+202F compris) → une espace
  v := translate(v, chr(173) || chr(8203) || chr(8204) || chr(8205) || chr(8288) || chr(65279), '');
  v := translate(v, chr(8208) || chr(8209) || chr(8210) || chr(8211) || chr(8212) || chr(8213) || chr(8722), '-------');
  v := translate(v, chr(8232) || chr(8233) || chr(12288), '   ');
  -- relecture M3 n° 6 (F1) : micro (µ/μ → « u ») et ohm (Ω/Ω → « ohm ») avant la liste blanche des lettres latines (« 10 µF », « 10 kΩ »)
  v := replace(replace(replace(v, chr(956), 'u'), chr(181), 'u'), chr(969), 'ohm');
  v := replace(replace(replace(replace(v, 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss');
  v := replace(replace(replace(v, 'Ä', 'ae'), 'Ö', 'oe'), 'Ü', 'ue');
  v := normalize(v, NFKD);
  -- relecture M3 n° 5 (D5) : APRÈS ä/ö/ü → ae/oe/ue, NFKD (« ó » composé redevient o + accent), puis les catégories Mn et Cf retirées par plages explicites (PGlite n'a pas \p{…}) — marques combinantes
  -- (U+0300–U+036F dont U+034F, U+1AB0–U+1AFF, U+1DC0–U+1DFF, U+20D0–U+20FF, U+FE20–U+FE2F), sélecteurs de variante (U+FE00–U+FE0F,
  -- U+E0100–U+E01EF), contrôles de format (U+0600–U+0605, U+061C, U+06DD, U+070F, U+180E, U+200B–U+200F, U+202A–U+202E,
  -- U+2060–U+2064, U+2066–U+206F, U+FEFF, U+FFF9–U+FFFB), caractères d'étiquette (U+E0000–U+E007F) ; U+2028, U+2029, U+3000 → espace
  v := regexp_replace(v, '[' || chr(768) || '-' || chr(879) || chr(6832) || '-' || chr(6911) || chr(7616) || '-' || chr(7679)
         || chr(8400) || '-' || chr(8447) || chr(65056) || '-' || chr(65071) || chr(65024) || '-' || chr(65039) || chr(917760) || '-' || chr(917999)
         || chr(1536) || '-' || chr(1541) || chr(1564) || chr(1757) || chr(1807) || chr(6158) || chr(8203) || '-' || chr(8207)
         || chr(8234) || '-' || chr(8238) || chr(8288) || '-' || chr(8292) || chr(8294) || '-' || chr(8303) || chr(65279)
         || chr(65529) || '-' || chr(65531) || chr(917504) || '-' || chr(917631) || ']', '', 'g');
  return btrim(regexp_replace(v, '[[:space:]' || chr(160) || chr(8199) || chr(8239) || ']+', ' ', 'g'));
end;
$$;
revoke all on function public.netz_echt_alles_norm(text) from public, anon, authenticated;
grant execute on function public.netz_echt_alles_norm(text) to service_role;

-- les mots de paie de la décision (pure ; la normalisation ci-dessus). RELECTURE M3 (3) : le vocabulaire complété —
--   allemand, français, anglais, polonais ; FAUX POSITIFS ACCEPTÉS (fiche : « Arbeitszeit », « Feiertag », « absence »,
--   « prime », « Akkord », « Zulage », « urlop » … prennent aussi des éléments sans paie : ils restent au niveau 1).
create or replace function public.netz_echt_alles_lohnwort(p_text text)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  -- relecture M3 n° 6 (M2) : « payé(e)(s) », « primé(e)(s) » (participes) neutralisés AVANT la normalisation, qui retire les accents
  v text := public.netz_echt_alles_norm(regexp_replace(lower(normalize(coalesce(p_text, ''), NFKC)), '(pay|prim)é', '\1x', 'g'));   -- relecture M3 (2) : NFC d'abord (hier : lower + remplacements, sans NFC)
begin
  return v ~ '(freien?[-_ ]?tage|zeitausgleich|arbeitszeit|stempel|payroll|tagegeld|sonderzahlung)'
      or v ~ '(^|[^a-z])cong(é|e)s?([^a-zé]|$)'                  -- Congés, conge_antrag (pas « congestion »)
      or v ~ '(^|[^a-z])pa(i|y)es?([^a-z]|$)'                    -- Fiche de paie, paye, les paies, fiches de payes (pas « paiement », « payé »)
      or v ~ '((mitarbeiter|monteur)[-_ ]?abrechnung|abrechnung[-_: ]*((der|des|fuer|von|pro|je|aller)[-_ ]+)?((die|den|alle)[-_ ]+)?(mitarbeiter|monteur))'   -- Abrechnung Mitarbeiter / der Monteure (l'un près de l'autre)
      -- relecture M3 (3), allemand : Bezüge, Zulage (Erschwerniszulage …), Auslöse (pas « auslösen »), Abschlag près de
      -- Mitarbeiter / Monteur, Abschlagszahlung, Fahrgeld, Verdienstbescheinigung, Sachbezug, Akkord, Arbeitszeit (ci-dessus),
      -- Feiertag(e), Betriebsrente, A1-Bescheinigung, Kindergeld, Elterngeld
      or v ~ '(bezuege|zulage|abschl(a|ae)gszahlung|fahrgeld|verdienstbescheinigung|sachbezug|akkord|feiertag|betriebsrente|kindergeld|elterngeld)'   -- relecture M3 n° 4 : Auslöse jugée à part, ci-dessous (hier : ausloese ici, sans exclusion)
      or v ~ '(abschl(a|ae)g.{0,30}(mitarbeiter|monteur)|(mitarbeiter|monteur).{0,30}abschl(a|ae)g)'
      -- relecture M3 n° 3 : les mots à tréma tapés SANS tréma (Uberstunden, Bezuge, Auslose, Arbeitsunfahig, Vergutung, Pramie,
      -- Pfandung, Auslosung, Vermogenswirksam, Bruckentag, Tariferhohung, Abschlage) ; Lohne / Gehalter : déjà pris par la liste de 000480
      or v ~ '(uberstund|uberstd|bezuge|arbeitsunfahig|vergutung|(?<!versicherungs)pramie|pfandung|vermogenswirksam|bruckentag|tariferhoh)'
      -- relecture M3 n° 5 (D1) : Auslöse / Auslose = paie (le NOM : « Auslöse-Meldung », « Meldung Auslöse », « Auslöse-Bestellung ») ;
      -- SEULE exclusion : objet PUIS verbe, « n » obligatoire (« Materialbestellung auslösen », « Nachbestellung auslösen »), et
      -- jamais si monteur, mitarbeiter, ma (mot entier), lohn ou stunden figurent dans le texte (hier, n° 4 : « n » facultatif et
      -- verbe puis objet aussi exclus)
      -- relecture M3 n° 6 (G1) : le NOM d'abord (« auslöse » non suivi de « n », aussi en tête d'un composé : « Auslösemeldung auslösen »)
      or (v ~ 'auslo(e)?se' and (v ~ 'auslo(e)?se([^n]|$)' or v ~ '((^|[^a-z])ma([^a-z]|$)|monteur|mitarbeiter|lohn|stunden)'
          or regexp_replace(v, '[a-z]*(bestellung|auftrag|vorgang|prozess|alarm|meldung|aktion|ablauf)[-_: ]+auslo(e)?sen([^a-z]|$)', ' ', 'g') ~ 'auslo(e)?se'))
      -- relecture M3 n° 5 (D2) : pluriels des majorations — (nacht|sonntags|feiertags|erschwernis|schmutz|monteur|ueberstunden)zuschlaege,
      -- et zuschlaege près de monteur / mitarbeiter ; le mot seul (attribution d'un marché) reste dehors. Écrit zuschl(a|ae)ge : la
      -- garde P4 (aucun jeton commençant par le mot interdit dans le code) l'accepte
      or v ~ '(nacht|sonntags?|feiertags?|erschwernis|schmutz|monteur|ueberstunden|schicht|wochenend|samstags?|spaet|hoehen)zuschl(a|ae)g'   -- relecture M3 n° 6 (G2) : + schicht, wochenend, samstag(s), spaet, hoehen ; singulier et pluriel
      or v ~ '(zuschl(a|ae)ge.{0,30}(monteur|mitarbeiter|nachtarbeit|auszahlen|(^|[^a-z])ma([^a-z]|$))|(monteur|mitarbeiter|nachtarbeit|auszahlen|(^|[^a-z])ma[^a-z]).{0,30}zuschl(a|ae)ge)'   -- G2 : + ma, nachtarbeit, auszahlen
      -- relecture M3 n° 5 (D3) : faux positifs acceptés — einsatzstunden ; stunden, zeiten, auszahlung près de monteur / mitarbeiter ;
      -- (mitarbeiter|monteur(e)|ma) bezahlen ; MA-/Mitarbeiter-Abrechnung, Abrechnung MA ; Abschlag près de « mitarb. » ; Salär ;
      -- Sozialabgaben
      or v ~ '(einsatzstunden|sozialabgaben|sal(ae|a)re?([^a-z]|$))'
      or v ~ '((stunden|zeiten|auszahlung).{0,30}(monteur|mitarbeiter)|(monteur|mitarbeiter).{0,30}(stunden|zeiten|auszahlung))'
      or v ~ '(mitarbeiter[a-z]*|monteure?|(^|[^a-z])ma)[-_ ]+bezahlen'
      or v ~ '(((^|[^a-z])ma|mitarbeiter)[-_ ]?abrechnung|abrechnung[-_: ]+(ma([^a-z]|$)|mitarbeiter))'
      or v ~ '(abschl(a|ae)g.{0,30}mitarb|mitarb.{0,30}abschl(a|ae)g)'
      -- relecture M3 n° 7 (D2, G3) : std(.) près de monteur / mitarbeiter / mitarb. (les deux ordres), monteur-std, arbeits-std,
      -- stunden près de « mitarb. », « mas stunden »
      or v ~ '((^|[^a-z])std([^a-z]|$).{0,30}(monteur|mitarb)|(monteur|mitarb).{0,30}(^|[^a-z])std([^a-z]|$)|(monteur|arbeits)[-_ ]?std|(^|[^a-z])mas[-_ ]+stunden|stunden.{0,30}mitarb|mitarb.{0,30}stunden)'
      -- relecture M3 n° 7 (D2, G2) : majoration (sing. / plur.) avec trait d'union ou espace, devant ou derrière wochenend, schicht,
      -- nacht, sonntag, feiertag, sa, so, personal, arbeiter, ma, auszahlen, nachtarbeit ; « … erteilt », « … Angebot » restent dehors
      or v ~ '(zuschl(a|ae)ge?[-_ ]+((wochenend|schicht|nacht|sonntag|feiertag|personal|arbeiter|auszahlen)|(sa|so|ma)([^a-z]|$))|(^|[^a-z])((wochenend|schicht|nacht|sonntag|feiertag|personal|arbeiter|auszahlen)[a-z]*|sa|so|ma)[-_ ]+zuschl(a|ae)g)'
      -- relecture M3 n° 6 (G3) : stunden, std(.), zeiten, Abschlag près de « ma » (mot entier) ; arbeitsstd
      or v ~ '((stunden|(^|[^a-z])std|zeiten|abschl(a|ae)g).{0,30}(^|[^a-z])ma([^a-z]|$)|(^|[^a-z])ma[^a-z]((.{0,30}[^a-z])?std([^a-z]|$)|.{0,30}(stunden|zeiten|abschl(a|ae)g))|arbeitsstd)'
      -- relecture M3 n° 5 (D4) : anglais overtime, timesheet, sick leave, vacation, payout, compensation ; français rémunération,
      -- arrêt maladie, indemnité(s), RTT, frais de déplacement ; polonais wynagrodzenie, zaliczka, chorobowe, L4, zwolnienie
      -- lekarskie, premia
      or v ~ '(overtime|time ?sheet|sick ?leave|vacation|pay ?-?out|compensation)'
      or v ~ '(r(é|e)mun(é|e)ration|arr(ê|e)ts? (de )?maladie|indemnit(é|e)s?|frais de d(é|e)placement|(^|[^a-z])rtt([^a-z]|$))'
      or v ~ '(wynagrodzen|zaliczk|chorobow|zwolnieni[a-z]* lekarsk|(^|[^a-z0-9])l4([^a-z0-9]|$)|(^|[^a-z])premi(a|i|e|ę)([^a-z]|$))'
      or v ~ '(^|[^a-z0-9])a1[-_ ]?bescheinigung'
      -- français : salaire (bulletin de salaire), heures supplémentaires, acompte, prime, absence
      or v ~ '(salaire|heures? sup|acompte|absence)' or v ~ '(^|[^a-z])primes?([^a-z]|$)'   -- relecture M3 n° 3 : « heures sup », « heures supp. » (hier : heures supplémentaires seules)
      -- anglais : salary, wage(s), payslip / pay slip
      or v ~ '(salar(y|ies)|(^|[^a-z])wages?([^a-z]|$)|pay ?slip)'
      -- relecture M3 n° 5 (D5) : toute lettre NON LATINE (cyrillique, grec, petites capitales U+1D00–U+1D7F, IPA, hébreu, arabe,
      -- CJK …) rend le texte paie sous la décision — par liste blanche : ASCII, Latin-1, Latin étendu A/B (U+0000–U+024F), Latin
      -- étendu additionnel (U+1E00–U+1EFF), C (U+2C60–U+2C7F), D (U+A720–U+A7FF), E (U+AB30–U+AB6F) ; et les plages SANS lettre :
      -- ponctuation, symboles, flèches, maths, dessins, dingbats (U+2000–U+2BFF), ponctuation CJK (U+3000–U+303F), usage privé
      -- (U+E000–U+F8FF), formes de ponctuation (U+FE10–U+FE6F), spéciaux (U+FFF0–U+FFFF), pictogrammes (U+1F000–U+1FBFF)
      -- (hier, n° 3 : le cyrillique seul)
      or v ~ ('[^' || chr(1) || '-' || chr(591) || chr(7680) || '-' || chr(7935) || chr(8192) || '-' || chr(11263) || chr(11360) || '-' || chr(11391)
              || chr(12288) || '-' || chr(12351) || chr(42784) || '-' || chr(43007) || chr(43824) || '-' || chr(43887) || chr(57344) || '-' || chr(63743)
              || chr(65040) || '-' || chr(65135) || chr(65520) || '-' || chr(65535) || chr(126976) || '-' || chr(129023) || ']')
      -- polonais : wypłata, pensja, urlop, nadgodziny
      or v ~ '(wyp(ł|l)at|pensj|urlop|nadgodzin)';
end;
$$;
revoke all on function public.netz_echt_alles_lohnwort(text) from public, anon, authenticated;
grant execute on function public.netz_echt_alles_lohnwort(text) to service_role;

-- une classe « paie » GARDÉE (empreinte valide ou non) sur l'Ablauf (aussi avec nr : le parent), l'étape ou le signal
create or replace function public.netz_echt_alles_lohn_gespeichert(p_ablauf text, p_nr int, p_signal text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_kl regclass := to_regclass('public.netz_schutz_klassen');
  v_ab regclass := to_regclass('public.tagesbericht_ablaeufe');   -- relecture M3 (1) : les modèles des Abläufe classés paie
  v_stempel text;
begin
  v_stempel := statement_timestamp()::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_kl) + pg_stat_get_xact_tuples_updated(v_kl) + pg_stat_get_xact_tuples_deleted(v_kl), 0)::text || '|'
    || coalesce(pg_stat_get_xact_tuples_inserted(v_ab) + pg_stat_get_xact_tuples_updated(v_ab) + pg_stat_get_xact_tuples_deleted(v_ab), 0)::text;
  if coalesce(current_setting('josan.netz_echt_alles_lohn', true), '') <> v_stempel then
    -- UNE lecture par instruction : chaque ligne réécrite (une ligne passée de paie à autre chose perd sa marque) ;
    -- relecture M3 (1) : et les marques INDÉPENDANTES DE L'ID — « fp » + empreinte gardée (md5(name) d'un Ablauf, md5(funktion_id
    -- || '|' || titel) d'une étape) d'une ligne paie ; « fp » + nom vivant et « nm » + md5 du nom normalisé d'un Ablauf classé
    -- paie (son modèle, archivé ou non) ; « fp » + empreinte vivante d'une étape classée paie, à sa place. Les étapes d'un Ablauf
    -- paie qui ne sont pas classées paie elles-mêmes ne marquent RIEN : « buchhaltung|Zahlung erfassen » (geld) revient dans
    -- auslagen, strafzettel, fahrzeug, materialbestellung, unterkunft — elle ne rend pas ceux-là paie. Une marque « fp » / « nm »
    -- n'est jamais retirée dans la transaction (le sens prudent).
    perform set_config('josan.nea_' || x.k, x.v, true)
       from (select md5(k.art || ':' || k.element) k, case when k.kategorie = 'paie' then 't' else '' end v from public.netz_schutz_klassen k
             union all
             select 'fp' || k.fingerabdruck, 't' from public.netz_schutz_klassen k
              where k.kategorie = 'paie' and k.art in ('ablauf', 'schritt') and k.fingerabdruck is not null
             union all
             select y.k, 't' from public.netz_schutz_klassen k
               join public.tagesbericht_ablaeufe a on a.id = k.element
              cross join lateral (select 'nm' || md5(public.netz_echt_alles_norm(a.name)) union all select 'fp' || md5(a.name)) y(k)
              where k.art = 'ablauf' and k.kategorie = 'paie'
             union all
             select 'fp' || md5((s ->> 'funktion_id') || '|' || (s ->> 'titel')), 't' from public.netz_schutz_klassen k
               join public.tagesbericht_ablaeufe a on a.id = split_part(k.element, '#', 1)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
              where k.art = 'schritt' and k.kategorie = 'paie' and (s ->> 'nr') = split_part(k.element, '#', 2)) x
      where x.k is not null;
    perform set_config('josan.netz_echt_alles_lohn', v_stempel, true);
    perform set_config('josan.netz_echt_alles_lohn_lesungen', (coalesce(nullif(current_setting('josan.netz_echt_alles_lohn_lesungen', true), ''), '0')::int + 1)::text, true);   -- compteur du banc (R3)
  end if;
  if p_ablauf is null and p_signal is null then
    return false;   -- (sans sujet : le chargement seul, pour netz_echt_alles_lohn_modell)
  end if;
  return (p_ablauf is not null and coalesce(current_setting('josan.nea_' || md5('ablauf:' || p_ablauf), true), '') = 't')
      or (p_ablauf is not null and p_nr is not null and coalesce(current_setting('josan.nea_' || md5('schritt:' || p_ablauf || '#' || p_nr::text), true), '') = 't')
      or (p_signal is not null and coalesce(current_setting('josan.nea_' || md5('signal:' || p_signal), true), '') = 't');
end;
$$;
revoke all on function public.netz_echt_alles_lohn_gespeichert(text, int, text) from public, anon, authenticated;
grant execute on function public.netz_echt_alles_lohn_gespeichert(text, int, text) to service_role;

-- relecture M3 (1) : un modèle (nom, étapes) porte-t-il un nom ou une empreinte d'étape déjà classés paie, QUEL QUE SOIT son id ?
-- (un Ablauf archivé puis recréé sous un id neuf, même nom, mêmes étapes : reste paie, avec toutes ses étapes)
create or replace function public.netz_echt_alles_lohn_modell(p_name text, p_schritte jsonb)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform public.netz_echt_alles_lohn_gespeichert(null, null, null);   -- le chargement (une lecture par instruction)
  return (p_name is not null and (coalesce(current_setting('josan.nea_nm' || md5(public.netz_echt_alles_norm(p_name)), true), '') = 't'
                                  or coalesce(current_setting('josan.nea_fp' || md5(p_name), true), '') = 't'))
      or exists (select 1 from jsonb_array_elements(case when jsonb_typeof(p_schritte) = 'array' then p_schritte else '[]'::jsonb end) s
                  where coalesce(current_setting('josan.nea_fp' || md5((s ->> 'funktion_id') || '|' || (s ->> 'titel')), true), '') = 't');
end;
$$;
revoke all on function public.netz_echt_alles_lohn_modell(text, jsonb) from public, anon, authenticated;
grant execute on function public.netz_echt_alles_lohn_modell(text, jsonb) to service_role;

-- le garde-fou d'un geste (corps de 20261202000480) : sous la décision, la paie d'abord ; AUS, l'octet d'hier
create or replace function public.netz_motor_schutz(p_ablauf text, p_nr int, p_signal text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_a public.tagesbericht_ablaeufe;
  v_text text;
  v_extra jsonb := public.netz_motor_werte() -> 'schutz_extra';
  v_cache text := public.netz_schutz_cache(false);   -- M9 (02.12) netz-schutz-erweitert : clé et table lues une fois par instruction (hier : —)
  v_wort text;   -- M9 (02.12) netz-schutz-erweitert : la liste de mots (hier : —)
  v_klasse text;   -- M9 (02.12) netz-schutz-erweitert : le classement explicite (hier : —)
  v_n text;   -- M9 (02.12) netz-echt-alles (relecture M3) : le texte normalisé (NFC) de TOUT l'Ablauf, sous la décision (hier : —)
begin
  v_text := coalesce(p_ablauf, '') || ' ' || coalesce(p_signal, '');
  if p_ablauf is not null and to_regclass('public.tagesbericht_ablaeufe') is not null then
    select * into v_a from public.tagesbericht_ablaeufe a where a.id = p_ablauf;
    if v_a.id is not null then
      v_text := v_text || ' ' || coalesce(v_a.name, '') || ' '
        || coalesce((select string_agg(coalesce(s ->> 'funktion_id', '') || ' ' || coalesce(s ->> 'titel', ''), ' ')
                       from jsonb_array_elements(case when jsonb_typeof(v_a.schritte) = 'array' then v_a.schritte else '[]'::jsonb end) s
                      where p_nr is null or (s ->> 'nr') = p_nr::text), '');
    end if;
  end if;
  v_text := lower(v_text);
  v_text := replace(replace(replace(replace(v_text, 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss');
  if left(v_cache, 1) = 't' and public.netz_echt_alles_tx() then   -- M9 (02.12) netz-echt-alles (relecture M3 F1/F2) : sous la décision, la paie GAGNE TOUJOURS, jugée AVANT « extra » (réglage ou lot) et toute autre catégorie — mots de la décision, liste de 000480, table (Ablauf parent, étape, signal), classe paie GARDÉE même d'empreinte périmée (hier : « extra » rendu avant la paie ; un Ablauf paie renommé devenait « neu »)
    -- relecture M3 : NFC (2) ; un mot de paie N'IMPORTE OÙ dans l'Ablauf (nom, toute étape, signal) vaut pour l'Ablauf et CHACUNE de
    -- ses étapes ; nom ou empreinte d'étape déjà classés paie, quel que soit l'id (1)
    v_n := v_text || case when p_nr is not null and v_a.id is not null then ' '
             || coalesce((select string_agg(coalesce(s ->> 'funktion_id', '') || ' ' || coalesce(s ->> 'titel', ''), ' ')
                            from jsonb_array_elements(case when jsonb_typeof(v_a.schritte) = 'array' then v_a.schritte else '[]'::jsonb end) s), '') else '' end;
    v_klasse := public.netz_schutz_klasse_von(p_ablauf, p_nr, p_signal);
    -- relecture M3 n° 6 (M2) : les mots de la décision jugent le texte AVEC ses accents (« payé », « primé » ne sont pas paie) ; la liste
    -- de 000480, le texte normalisé (hier : les deux sur le texte normalisé)
    if public.netz_echt_alles_lohnwort(v_n) or public.netz_schutz_wortliste(public.netz_echt_alles_norm(v_n)) = 'paie'
       or v_klasse = 'paie' or public.netz_echt_alles_lohn_gespeichert(p_ablauf, p_nr, p_signal)
       or (v_a.id is not null and public.netz_echt_alles_lohn_modell(v_a.name, v_a.schritte)) then
      return 'paie';
    end if;
    -- relecture M3 n° 6 (A, décision M3) : un élément NON CLASSÉ (pas de ligne valide, empreinte périmée ; Ablauf, étape ou signal)
    -- reste « neu », plafonné à 1, jusqu'à ce que la Leitung le classe dans l'Einstufung — avant « extra » et avant les mots
    -- §7 (hier : les mots ou « extra » le nommaient autrement, et il montait à 3)
    -- relecture M3 n° 7 (D1) : « neu » jugé SUJET PAR SUJET, avant la règle du plus strict (netz_schutz_klasse_von range « neu » sous
    -- toute catégorie : sous un Ablauf kunde / plan / geld …, une étape ajoutée, retitrée, permutée, numérotée « 01 », un Ablauf
    -- renommé, un signal neuf montaient à 3). Une seule clé vide ou périmée (le cache de 000480 vide la clé d'une empreinte
    -- périmée) ⇒ « neu ». Le geste au niveau de l'Ablauf (nr nul) est « neu » aussi dès qu'UNE étape de son modèle l'est.
    -- (le cache est chargé : netz_schutz_klasse_von ci-dessus) (hier, n° 6 : v_klasse = 'neu' seul)
    if v_klasse = 'neu'
       or (p_ablauf is not null and coalesce(current_setting('josan.nsk_' || md5('ablauf:' || p_ablauf), true), '') = '')
       or (p_ablauf is not null and p_nr is not null and coalesce(current_setting('josan.nsk_' || md5('schritt:' || p_ablauf || '#' || p_nr::text), true), '') = '')
       or (p_signal is not null and coalesce(current_setting('josan.nsk_' || md5('signal:' || p_signal), true), '') = '')
       or (p_ablauf is not null and p_nr is null and v_a.id is not null and exists (
             select 1 from jsonb_array_elements(case when jsonb_typeof(v_a.schritte) = 'array' then v_a.schritte else '[]'::jsonb end) s
              where coalesce(current_setting('josan.nsk_' || md5('schritt:' || p_ablauf || '#' || coalesce(s ->> 'nr', '')), true), '') = '')) then
      return 'neu';
    end if;
  end if;
  if jsonb_typeof(v_extra) = 'array' and exists (
       select 1 from jsonb_array_elements_text(v_extra) x
        where x in (p_ablauf, p_ablauf || '#' || p_nr::text, p_signal)) then
    return 'extra';
  end if;
  if left(v_cache, 1) = 't' then   -- M9 (02.12) netz-schutz-erweitert : clé AN = la plus stricte de (table, liste de mots) ; AUS = les lignes d'hier ci-dessous, inchangées (hier : sans ce bloc)
    if exists (select 1 from unnest(array['jahresabschluss', 'steuer_finanzamt', 'ust_bwa', 'rechnung_verfolgung', 'ausschreibung_angebot']) x
                where x in (p_ablauf, p_ablauf || '#' || p_nr::text, p_signal)) then
      return 'extra';   -- M9 (02.12) netz-schutz-erweitert : schutz_extra du lot, ajouté à celui du réglage (aucune écriture) (hier : —)
    end if;
    v_wort := public.netz_schutz_wortliste(v_text);
    v_klasse := public.netz_schutz_klasse_von(p_ablauf, p_nr, p_signal);
    return case when v_wort = 'paie' or v_klasse = 'paie' then 'paie'   -- la paie gagne toujours (niveau 0)
                when v_wort is not null then v_wort                   -- mots §7 : garde-fou même si la table dit frei
                when v_klasse = 'frei' then null                      -- SEUL chemin vers « sans garde-fou »
                when v_klasse = 'unumkehrbar' then 'irreversibel'
                else v_klasse end;                                    -- catégorie de la table, ou 'neu' (non classé)
  end if;
  if v_text ~ '(lohn|urlaub|abwesen|zeitbefund|stundenzettel|monatsabschluss|gehalts?|entgelt)' then return 'paie'; end if;
  if v_text ~ '(krank|arbeitsunfaehig|ueberstund|mehrarbeit|vorschuss|spesen)'
     or regexp_replace(v_text, 'hu\s*[-/+]\s*au([^a-z]|$)', 'hu_tuev\1', 'g') ~ '(^|[^a-z])au([^a-z]|$)' then return 'paie'; end if;   -- M9 (01.12) netz-steuerung-4 (7) : « HU-AU », « HU+AU » (et « HU - AU », « HU + AU ») échappent aussi à la paie, comme « HU/AU » ; « AU » seul, AU-Bescheinigung, Arbeitsunfähig… restent paie (hier : 'hu\s*/\s*au' — le seul « / »)
  if v_text ~ '(wochenplan|plansperre|planversand)' or v_text ~ '(^|[^a-z])kw([^a-z]|$)' then return 'plan'; end if;   -- M9 (01.12) R4 : Wochenplan / Plansperre / KW = garde-fou « plan », niveau 1 au plus (hier : non couvert)
  if v_text ~ '(abmahn|sanktion|kuendig|entlass|verwarn|einbehalt|retenue|neueinstellung|einstellung|bewerb|austritt|personalakte|disziplin)' then return 'person'; end if;
  if v_text ~ '(unterschrift|unterschreib|signatur|signier)' then return 'signatur'; end if;
  if v_text ~ '(kunde|auftraggeber|angebot|rechnung|nachtrag|ausschreibung|mahnung|lieferschein)' then return 'kunde'; end if;   -- M9 (01.12) R4 : + Lieferschein (hier : sans)
  if v_text ~ '(zahlung|ueberweis|rueckzahl|auszahl|erstatt|bezahl|kaution|tank|strafzettel|bussgeld|koste[n]|bestellung|einkauf)' then return 'geld'; end if;
  if v_text ~ '(loesch|storno|endgueltig|vernicht|abmeld|stilleg|verschrott|verkauf)' then return 'irreversibel'; end if;
  return null;
end;
$$;
revoke all on function public.netz_motor_schutz(text, int, text) from public, anon, authenticated;
grant execute on function public.netz_motor_schutz(text, int, text) to service_role;

-- ⑤.1 · le niveau : défaut 3 pour tout, la paie à 1 (corps de 20261202000510) --------------------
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
  if v_standard and v_st > 1 and not (left(v_cache, 1) = 't' and v_schutz is null) and not coalesce(v_alles, false) then   -- M9 (02.12) netz-echt-anwenden (F2, décision M3) : le défaut 3 de la décision ne vaut QUE pour un geste darf_3 (clé netz:schutz_erweitert_1202 AN, classé « frei », aucun mot §7) ; tout autre — non classé (« neu »), clé AUS — reste à 1, la paie à 0 (hier : —)
    v_st := least(v_st, 1);   -- M9 (02.12) netz-echt-alles : sous la décision « tous les Abläufe », le défaut 3 vaut pour tout élément (hier : darf_3 seul)
  end if;
  if left(v_cache, 1) = 't' then   -- M9 (02.12) netz-schutz-erweitert : sous AN, darf_3 = classé « frei » et aucun mot §7 (hier : —)
    return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz, 'darf_3', v_schutz is null or (v_schutz not in ('paie', 'neu') and coalesce(v_alles, false)));   -- M9 (02.12) netz-echt-alles : sous la décision, tout sauf la paie peut monter à 3 (hier : v_schutz is null)
  end if;
  return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz);
end;
$$;
revoke all on function public.netz_motor_stufe(text, text, int, text, boolean) from public, anon, authenticated;
grant execute on function public.netz_motor_stufe(text, text, int, text, boolean) to service_role;

-- ⑤.2 · le déclencheur de netz_motor_stufen (corps de 20261201001300) --------------------
create or replace function public.netz_motor_stufen_schutz()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.schutz := public.netz_motor_schutz_element(new.art, new.element);
  if new.schutz is not null and new.stufe > (case when new.schutz = 'paie' then (case when public.netz_echt_alles_tx() then 1 else 0 end) when new.schutz = 'neu' then 1 when public.netz_echt_alles_tx() then 3 else 1 end) then   -- relecture M3 n° 6 (A) : « neu » ≤ 1 (AUS : déjà 1)   -- M9 (02.12) netz-echt-alles : sous la décision, la paie plafonnée à 1, les autres garde-fous plus du tout (hier : paie 0, garde-fou 1)   -- M9 (01.12) R4 : paie plafonnée à 0 (hier : tout garde-fou à 1)
    new.gewollt := new.stufe;
    new.stufe := case when new.schutz = 'paie' then (case when public.netz_echt_alles_tx() then 1 else 0 end) else 1 end;   -- M9 (02.12) netz-echt-alles (hier : paie 0)   -- M9 (01.12) R4 (hier : 1)
  elsif tg_op = 'INSERT' or new.stufe is distinct from old.stufe then
    new.gewollt := null;
  end if;
  return new;
end;
$$;
revoke all on function public.netz_motor_stufen_schutz() from public, anon, authenticated;

-- ⑤.3 · l'écriture d'une ligne de niveau (corps de 20261201003400) --------------------
create or replace function public.netz_motor_stufe_setzen(p_art text, p_element text, p_aktion text, p_stufe int, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_motor_leitung();
  v_schutz text;
  s public.netz_motor_stufen;
begin
  if (case when public.netz_steuerung_an() then not public.netz_steuerung_freigabe_nehmen('stufe') else false end) then raise exception 'Nur über die Steuerung des Netzes (Simulation, Grund): netz_steuerung_anwenden / netz_steuerung_zurueck' using errcode = '55000'; end if;   -- M9 (01.12) netz-steuerung-4 (6) : un jeton à usage unique écrit par la Steuerung dans la même transaction, consommé ici (hier : current_setting('josan.netz_steuerung'), réglable par l'appelant en SQL brut)
  if p_art is null or p_art not in ('ablauf', 'schritt', 'signal')
     or coalesce(p_element, '') !~ '^[A-Za-z0-9_:#./-]{2,160}$'
     or coalesce(p_aktion, 'alle') not in ('alle', 'starten', 'schliessen', 'weitergeben', 'erinnern')
     or p_stufe is null or p_stufe not between 0 and 3
     or length(coalesce(p_grund, '')) > 300 then
    raise exception 'Stufe ungültig (art, element, aktion, stufe 0–3)' using errcode = '22023';
  end if;
  v_schutz := public.netz_motor_schutz_element(p_art, p_element);
  if v_schutz is not null and p_stufe > (case when v_schutz = 'paie' then (case when public.netz_echt_alles_tx() then 1 else 0 end) when v_schutz = 'neu' then 1 when public.netz_echt_alles_tx() then 3 else 1 end) then   -- relecture M3 n° 6 (A) : « neu » ≤ 1 (AUS : déjà 1)   -- M9 (02.12) netz-echt-alles : sous la décision, paie au-dessus de 1 refusée, les autres garde-fous libres (hier : paie > 0, garde-fou > 1)   -- M9 (01.12) R4 : paie au-dessus de 0 refusée (hier : > 1)
    raise exception 'Schutz (%): dieses Element bleibt höchstens auf Stufe %', v_schutz, case when v_schutz = 'paie' and not public.netz_echt_alles_tx() then '0 (Aus)' else '1 (Vorschlagen)' end using errcode = '22023';   -- M9 (01.12) R4 (hier : toujours « Stufe 1 »)
  end if;
  insert into public.netz_motor_stufen (art, element, aktion, stufe, geaendert_am, geaendert_von, grund)
  values (p_art, p_element, coalesce(p_aktion, 'alle'), p_stufe, now(), v_wer, nullif(btrim(coalesce(p_grund, '')), ''))
  on conflict (art, element, aktion) do update
    set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von, grund = excluded.grund
  returning * into s;
  return jsonb_build_object('art', s.art, 'element', s.element, 'aktion', s.aktion, 'stufe', s.stufe, 'schutz', s.schutz);
end;
$$;
revoke all on function public.netz_motor_stufe_setzen(text, text, text, int, text) from public, anon;
grant execute on function public.netz_motor_stufe_setzen(text, text, text, int, text) to authenticated, service_role;

-- ⑤.4 · la paie suivie (corps de 20261202000400) --------------------
create or replace function public.netz_motor_vorgang_oeffnen(p_ablauf text, p_nr int, p_anlass text, p_signal text,
                                                             p_herkunft text, p_vorschlag uuid)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_heute date := public.netz_perf_heute();   -- M9 (02.12) netz-perf : le jour du PASSAGE (= tagesbericht_heute() hors tranches) (hier : tagesbericht_heute())
  v_s jsonb;
  v_t jsonb;
  v_id uuid;
begin
  select s into v_s from public.tagesbericht_ablaeufe a,
         jsonb_array_elements(case when jsonb_typeof(a.schritte) = 'array' then a.schritte else '[]'::jsonb end) s
   where a.id = p_ablauf and a.archiviert_am is null and (s ->> 'nr') = p_nr::text
   limit 1;
  if v_s is null then return null; end if;
  if public.netz_motor_schutz(p_ablauf, p_nr, p_signal) = 'paie' and not public.netz_echt_alles_tx() then return null; end if;   -- M9 (02.12) netz-echt-alles : sous la décision, l'étape de paie est SUIVIE (niveau 1 : proposée, jamais exécutée) (hier : jamais suivie)   -- M9 (01.12) R4 : une étape de paie n'est pas même suivie (hier : suivie, gestes proposés)
  v_t := public.netz_motor_traeger(v_s ->> 'funktion_id', v_heute);
  insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, signal, herkunft, funktion_id, traeger, traeger_art, frist, vorschlag_id, eroeffnet_am)   -- M9 (02.12) netz-perf (hier : eroeffnet_am par défaut)
  values (p_ablauf, p_nr, p_anlass, p_signal, p_herkunft, v_s ->> 'funktion_id', nullif(v_t ->> 'traeger', '')::uuid, v_t ->> 'art',
          public.netz_motor_werktage_plus(v_heute, case when jsonb_typeof(v_s -> 'frist_werktage') = 'number' then (v_s ->> 'frist_werktage')::numeric::int else 0 end),
          p_vorschlag, public.netz_perf_jetzt())   -- M9 (02.12) netz-perf (hier : now() par défaut)
  on conflict (ablauf_id, anlass, nr) do update   -- M9 (01.12) netz-motor-3 A : une étape ARRÊTÉE (nicht_verfolgt ; ou abgelehnt / eingespruch, fermées par motor-2) se rouvre sur la même ligne — la trace de l'arrêt reste au journal (hier : do nothing, plus jamais suivie)
    set stand = 'offen', geschlossen_am = null, geschlossen_von = null, grund = 'wieder_offen', eroeffnet_am = public.netz_perf_jetzt(),   -- M9 (02.12) netz-perf (hier : now())
        signal = excluded.signal, herkunft = excluded.herkunft, funktion_id = excluded.funktion_id, traeger = excluded.traeger,
        traeger_art = excluded.traeger_art, frist = excluded.frist, vorschlag_id = excluded.vorschlag_id
    where public.netz_motor_vorgaenge.stand = 'geschlossen' and public.netz_motor_vorgaenge.grund in ('nicht_verfolgt', 'abgelehnt', 'eingespruch')
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid) from public, anon, authenticated;
grant execute on function public.netz_motor_vorgang_oeffnen(text, int, text, text, text, uuid) to service_role;

-- ⑤.5 · le retour en un clic (corps de 20261201003700, la ligne R5) --------------------
create or replace function public.netz_steuerung_zurueck(p_version int, p_grund text, p_simulation uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_steuerung_leitung();
  v_grund text := public.netz_steuerung_grund(p_grund);
  e public.netz_motor_einstellungen;
  t public.netz_steuerung_versionen;
  s public.netz_steuerung_simulationen;
  v_ziel jsonb;
  v_extra jsonb;
  x jsonb;
  v_schutz text;
  v_st int;
  v_ist int;
  v_plan jsonb := '[]'::jsonb;
  v_nicht jsonb := '[]'::jsonb;
  v_hoch boolean;
  v_neu int;
begin
  select * into e from public.netz_motor_einstellungen where id = 1 for update;
  select * into t from public.netz_steuerung_versionen v where v.version = p_version;
  if t.version is null then
    raise exception 'Version % hat keine Momentaufnahme der Steuerung', p_version using errcode = '22023';
  end if;
  if p_version = e.version then
    raise exception 'Version % gilt schon', p_version using errcode = '22023';
  end if;
  v_extra := coalesce((select jsonb_agg(distinct y) from (
               select jsonb_array_elements(case when jsonb_typeof(t.werte -> 'schutz_extra') = 'array' then t.werte -> 'schutz_extra' else '[]'::jsonb end) y
               union select jsonb_array_elements(case when jsonb_typeof(public.netz_motor_werte() -> 'schutz_extra') = 'array'
                                                     then public.netz_motor_werte() -> 'schutz_extra' else '[]'::jsonb end)) z), '[]'::jsonb);
  select coalesce(jsonb_object_agg(k.key, k.value), '{}'::jsonb) into v_ziel
    from jsonb_each(t.werte) k where public.netz_motor_standard() ? k.key;
  v_ziel := v_ziel || jsonb_build_object('schutz_extra', v_extra);
  if jsonb_typeof(v_ziel -> 'stufen_standard') = 'object' and public.netz_echt_alles_tx() and p_version is not distinct from (select a.vorher_version from public.netz_echt_alles a where a.id = 1)
     and (v_ziel -> 'stufen_standard') = (public.netz_motor_werte() -> 'stufen_standard') then   -- M9 (02.12) netz-echt-alles : le retour sur la version d'AVANT la décision « tous les Abläufe » garde le défaut en vigueur s'il est celui de cette version (la décision du 02.12 telle quelle : une descente) ; sinon R5 ci-dessous (hier : —)
    v_ziel := v_ziel - 'stufen_standard';
  elsif jsonb_typeof(v_ziel -> 'stufen_standard') = 'object' then   -- R5 (netz-motor-2) : le défaut global ne dépasse pas 1
    v_ziel := v_ziel || jsonb_build_object('stufen_standard', (select coalesce(jsonb_object_agg(k.key, case when jsonb_typeof(k.value) = 'number'
                then to_jsonb(least((k.value #>> '{}')::numeric, 1)) else k.value end), '{}'::jsonb) from jsonb_each(v_ziel -> 'stufen_standard') k));
  end if;
  -- le PLAN : chaque ligne à écrire, et si quelque chose remonte
  v_hoch := public.netz_steuerung_hoeher(e.werte, e.werte || v_ziel);
  for x in select y from jsonb_array_elements(t.stufen) y loop
    v_schutz := public.netz_motor_schutz_element(x ->> 'art', x ->> 'element');
    v_st := least((x ->> 'stufe')::int, case when v_schutz = 'paie' then 0 when v_schutz is not null then 1 else 3 end);
    v_ist := (select ms.stufe from public.netz_motor_stufen ms where ms.art = x ->> 'art' and ms.element = x ->> 'element' and ms.aktion = x ->> 'aktion');
    if v_ist is distinct from v_st then
      v_plan := v_plan || jsonb_build_object('art', x ->> 'art', 'element', x ->> 'element', 'aktion', x ->> 'aktion', 'stufe', v_st);
      if v_ist is null or v_st > v_ist then v_hoch := true; end if;
    end if;
  end loop;
  for x in select jsonb_build_object('art', ms.art, 'element', ms.element, 'aktion', ms.aktion, 'stufe', ms.stufe) from public.netz_motor_stufen ms
            where not (t.stufen @> jsonb_build_array(jsonb_build_object('art', ms.art, 'element', ms.element, 'aktion', ms.aktion))) loop
    v_schutz := public.netz_motor_schutz_element(x ->> 'art', x ->> 'element');
    v_st := least((x ->> 'stufe')::int, case when v_schutz = 'paie' then 0 else 1 end);   -- jamais remontée (hier : posée à 1 même depuis 0)
    if (x ->> 'stufe')::int is distinct from v_st then
      v_plan := v_plan || jsonb_build_object('art', x ->> 'art', 'element', x ->> 'element', 'aktion', x ->> 'aktion', 'stufe', v_st);
    end if;
    v_nicht := v_nicht || jsonb_build_object('art', x ->> 'art', 'element', x ->> 'element', 'aktion', x ->> 'aktion', 'stufe', v_st);
  end loop;
  if v_hoch or p_simulation is not null then
    if p_simulation is null then
      raise exception 'Zurücksetzen hebt Stufen oder Einstellungen an: nur mit Simulation (zuerst „Zurücksetzen simulieren“)' using errcode = '55000';
    end if;
    s := public.netz_steuerung_simulation_pruefen(p_simulation, v_wer, e.version, public.netz_steuerung_hash(t.werte, t.stufen));
  end if;
  perform public.netz_steuerung_ausgangslage();
  for x in select y from jsonb_array_elements(v_plan) y loop
    perform public.netz_steuerung_freigabe_geben('stufe');
    perform public.netz_motor_stufe_setzen(x ->> 'art', x ->> 'element', x ->> 'aktion', (x ->> 'stufe')::int, v_grund);
  end loop;
  perform public.netz_steuerung_freigabe_geben('einstellungen');
  v_neu := (public.netz_motor_einstellungen_setzen(v_ziel, v_grund, e.version) ->> 'version')::int;
  insert into public.netz_steuerung_versionen (version, art, werte, stufen, zurueck_auf, simulation_id, ergebnis, grund, geaendert_von,
                                               verlauf_stand, verlauf_tage, simuliert_werte, simuliert_stufen)   -- M9 (01.12) netz-steuerung-5 (a) : idem pour un retour simulé ; une descente sans simulation : rien (hier : ergebnis seul)
  values (v_neu, 'zurueck', public.netz_motor_werte(), public.netz_steuerung_stufen_jetzt(), p_version, s.id, s.ergebnis, v_grund, v_wer,
          s.verlauf_stand, s.verlauf_tage, case when s.id is not null then coalesce(s.simuliert_werte, t.werte) end,
          case when s.id is not null then coalesce(s.simuliert_stufen, t.stufen) end);   -- (une simulation annoncée avant 003700 : l'instantané visé, de même md5)
  if s.id is not null then
    update public.netz_steuerung_simulationen set verwendet_am = now(), verwendet_version = v_neu where id = s.id;
  end if;
  return jsonb_build_object('version', v_neu, 'zurueck_auf', p_version, 'nicht_exakt', v_nicht, 'mit_simulation', s.id is not null);
end;
$$;
revoke all on function public.netz_steuerung_zurueck(int, text, uuid) from public, anon;
grant execute on function public.netz_steuerung_zurueck(int, text, uuid) to authenticated, service_role;

-- ⑤.6 · le jumeau voit la décision (corps de 20261202000500) --------------------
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
                              'echtbetrieb_freigabe', coalesce((select value->>'netz:echtbetrieb_freigabe' from public.app_config where key='read_from'),'') = 'an') || case when public.netz_echt_standard_frei() then '{"standard_frei": true}'::jsonb else '{}'::jsonb end || case when public.netz_echt_alles_frei() then '{"alles": true}'::jsonb else '{}'::jsonb end,   -- M9 (02.12) netz-echt-alles : + alles SEULEMENT sous la décision en vigueur (AUS : à l'octet, empreinte inchangée) (hier : sans)   -- M9 (02.12) netz-echt-anwenden : + standard_frei SEULEMENT sous la décision appliquée (le jumeau lève R5 comme le serveur ; AUS : à l'octet, empreinte inchangée) (hier : stufen_an, testmodus, echtbetrieb_freigabe seuls)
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

-- ⑤.7 · l'état pour l'écran (corps de 20261202000500) --------------------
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
                         and (case when jsonb_typeof(w #> '{stufen_standard,schliessen}') = 'number' then (w #>> '{stufen_standard,schliessen}')::numeric else 1 end) >= 2) || case when public.netz_echt_alles_frei() then '{"alles": true}'::jsonb else '{}'::jsonb end;   -- M9 (02.12) netz-echt-alles : « alles » SEULEMENT sous la décision en vigueur (AUS : la réponse d'hier) (hier : sans)
end;
$$;
revoke all on function public.netz_echt_status() from public, anon;
grant execute on function public.netz_echt_status() to authenticated, service_role;
