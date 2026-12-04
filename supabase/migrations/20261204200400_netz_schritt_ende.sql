-- =============================================================================
-- 20261204200400 · NETZ — LOT T1 « LE FIL EST COUPÉ » ① : LA FIN OBSERVÉE DES ABLÄUFE DÉMARRÉS PAR LE NETZ (M10, 04.12 ; clé AUS).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT, après son GO. Réserve 20261204200400–200490. Prérequis : 20261201001000…20261202000400
-- (le moteur), 20261204200230 (netz_motor_fakt_da en vigueur), 20261204100050 (netz_motor_ticken en vigueur).
--
-- POURQUOI (audit M10 du 04.12). Un Ablauf démarré par le Netz (netz_motor_vorgaenge.herkunft = 'motor') n'a pas de dossier :
-- il ne se fermait que si une condition `schritt_ende` du réglage était remplie — or ce réglage vaut {} et aucun écran ne le
-- règle — ou si son signal disparaissait (fermeture SANS relais). Il restait ouvert, avec ses rappels, pour toujours. Les
-- 21 conditions de fin du catalogue (katalog.js : 12 Glocken ENDE_FAKT, 9 conditions `bedingung:` des chaînes) n'étaient pas
-- au serveur ; un « melden » au niveau 3 ne faisait que marquer la proposition.
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:schritt_ende_1204. Seule la valeur exacte « an » allume. Garde :
--   coalesce((select value ->> 'netz:schritt_ende_1204' = 'an' from public.app_config where key = 'read_from'), false)
-- AUS : les deux RPC ci-dessous répondent 55000 AVANT toute autre lecture ; les fonctions internes ne sont appelées que sous la
-- clé (lignes « -- lot T1 » de 200410 / 200420) : le moteur, ses jugements et la lage d'hier, à l'octet.
--
-- CE FICHIER POSE (des fonctions NEUVES seulement ; aucune table, aucune colonne, aucun DELETE) :
--  ① netz_schritt_ende_an() — la clé.
--  ② netz_schritt_ende_katalog() — IMMUABLE : les 21 conditions de fin du catalogue, { "ablauf#nr": { quelle, wenn: 'da'
--     [, kette, schritt] } }. Copie du code (src/lib/zwilling/katalog.js, KATALOG[].schritte[].ende) : le banc
--     netz-schritt-ende-1204-pglite prouve l'égalité clé par clé (aucune dérive possible sans banc rouge).
--  ③a netz_schritt_ende_ketten() — state:ketten réduit aux chaînes du catalogue (kette, objet haché, abgebrochen, codes faits),
--     lu UNE fois par passage du moteur (rangé dans sa lage).
--  ③b netz_schritt_ende_bedingung(typ, objekt, lage) — juge une condition `bedingung:<kette>.<code>` : la Kette du code dont
--     l'objet est « k » + 19 signes de md5(id) (la convention du lot T2, 20261204200210 : une Kette démarrée par le Netz) ; vrai
--     si SON étape (le `schritt` du catalogue) est « erledigt » dans state:ketten ; faux si la Kette est interrompue ou l'étape
--     pas faite ; NULL (« nicht gelesen ») si aucune Kette ne porte cet objet — on ne ferme JAMAIS sur null. Ne lit de la
--     Kette que kette, id (haché), abgebrochen, schritte[].code / .stand : jamais kontext, basis, eroeffnetVon, details.
--  ④ netz_schritt_ende_fertig(p_modell) — les Abläufe DÉMARRÉS PAR LE NETZ (herkunft motor) dont la DERNIÈRE étape du modèle
--     s'est fermée sur un fait (grund erledigt | fakt_da) dans les 30 derniers jours de Berlin, en forme de dossier
--     funktion_folge (id « funktion_folge:<modell>:<clé> », toutes les étapes « erledigt ») : la clé est celle de
--     netzLauf.anlassKennung (minuscules, [a-z0-9_], 40 signes). C'est la suite `ende:<ablauf>` : la lage (200420) les ajoute à
--     ses dossiers, la fonction edge en tire le fait ENDE et les propositions selon le câblage ; le moteur juge `ende:` vrai
--     par ⑤ (200410, netz_motor_fakt_da) et démarre l'Ablauf suivant selon le niveau. Un signal disparu, un arrêt de la
--     Leitung (nicht_verfolgt) : PAS de suite.
--  ⑤ netz_schritt_ende_fertig_da(modell, clé) — ④ pour un objet.
--  ⑥ netz_schritt_ende_lesen() — la Leitung (55000 clé AUS, puis 42501) : la condition de fin EFFECTIVE par étape (catalogue,
--     recouvert par le réglage `schritt_ende`), sa source, et si le serveur sait la lire. Pour l'écran (carte R) et le jumeau.
--  ⑦ netz_schritt_erledigt(p_vorgang) — LE GESTE « Erledigt » DU PORTEUR (ou de la Leitung) sur une étape suivie : 55000 clé AUS,
--     moteur éteint ou mode test ; 42501 si l'appelant n'est ni le porteur de l'étape ni la Leitung ; une ligne de journal
--     (aktion schliessen, grund erledigt, clé « erledigt:vorgang:<id>:<ms> ») puis la PORTE EXISTANTE netz_motor_ausfuehren :
--     l'étape se ferme (grund erledigt) et le relais vers l'étape suivante naît au niveau du moteur (netz_motor_aktion_anlegen).
--     Aucun dossier n'est écrit, aucune autre table que celles du moteur.
-- PAIE ET ARGENT : aucune table de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue. Le niveau des gestes reste
--   celui de netz_motor_stufe (paie : étape non suivie ; argent et garde-fous : ≤ 1) — non touchée ici.
-- Inverse : supabase/rollback/20261204200400_netz_schritt_ende_inverse.sql (JAMAIS JOUÉ D'OFFICE ; 55000 sous la clé).
-- Fiche : docs/schalter/netz-schritt-ende-1204.md · Bancs : src/lib/zwilling/__tests__/netz-schritt-ende-1204-pglite.test.js,
-- src/lib/zwilling/__tests__/zwilling-schritt-ende-1204-gleich-pglite.test.js
-- =============================================================================

do $t1a$
begin
  if to_regprocedure('public.netz_motor_ausfuehren(uuid, text)') is null or to_regprocedure('public.netz_motor_testmodus()') is null
     or to_regprocedure('public.netz_motor_werte()') is null then
    raise exception '20261204200400 : le moteur (20261201001000…20261202000400) doit être posé avant' using errcode = 'P0001';
  end if;
end
$t1a$;

-- ① la clé ---------------------------------------------------------------------
create or replace function public.netz_schritt_ende_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'netz:schritt_ende_1204' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.netz_schritt_ende_an() from public, anon, authenticated;
grant execute on function public.netz_schritt_ende_an() to service_role;

-- ② les 21 conditions de fin du catalogue (katalog.js ENDE_FAKT + bedingung des chaînes) ------------------------------
create or replace function public.netz_schritt_ende_katalog()
returns jsonb
language sql
immutable
security definer
set search_path = ''
as $$
  select '{
    "abwesenheit_ersatz#1": {"quelle": "glocke:au_eingegangen", "wenn": "da"},
    "abwesenheit_ersatz#3": {"quelle": "bedingung:abwesenheit.kunde_entschieden", "wenn": "da", "kette": "abwesenheit", "schritt": "kundeninformation"},
    "einsatz_zur_rechnung#7": {"quelle": "glocke:rechnung_zugeordnet", "wenn": "da"},
    "fahrzeug#1": {"quelle": "bedingung:erneuerung_tuev.erneuert", "wenn": "da", "kette": "erneuerung_tuev", "schritt": "tuev_erneuern"},
    "fahrzeug#3": {"quelle": "bedingung:erneuerung_tuev.einsaetze_gesichert", "wenn": "da", "kette": "erneuerung_tuev", "schritt": "tuev_einsaetze_sichern"},
    "fahrzeug_nehmen#2": {"quelle": "glocke:fz_protokoll", "wenn": "da"},
    "fahrzeug_rueckgabe#1": {"quelle": "glocke:fz_protokoll", "wenn": "da"},
    "fuehrerschein_kontrolle#1": {"quelle": "bedingung:erneuerung_fuehrerschein.erneuert", "wenn": "da", "kette": "erneuerung_fuehrerschein", "schritt": "fuehrerschein_erneuern"},
    "fuehrerschein_kontrolle#3": {"quelle": "bedingung:erneuerung_fuehrerschein.einsaetze_gesichert", "wenn": "da", "kette": "erneuerung_fuehrerschein", "schritt": "fuehrerschein_einsaetze_sichern"},
    "ln_anforderung#1": {"quelle": "glocke:ln_angefordert", "wenn": "da"},
    "nachtrag#4": {"quelle": "glocke:nachtrag_eingereicht", "wenn": "da"},
    "nachtrag#5": {"quelle": "glocke:nachtrag_entschieden", "wenn": "da"},
    "nachweis_ablauf#1": {"quelle": "glocke:dokument_angefordert", "wenn": "da"},
    "nachweis_ablauf#2": {"quelle": "bedingung:erneuerung_nachweis.einsaetze_gesichert", "wenn": "da", "kette": "erneuerung_nachweis", "schritt": "nachweis_einsaetze_sichern"},
    "nachweis_ablauf#3": {"quelle": "glocke:dokument_freigegeben", "wenn": "da"},
    "neue_baustelle#1": {"quelle": "bedingung:neuer_auftrag.machbarkeit_entschieden", "wenn": "da", "kette": "neuer_auftrag", "schritt": "machbarkeit_entscheiden"},
    "neue_baustelle#4": {"quelle": "bedingung:neuer_auftrag.unterkunft_geprueft", "wenn": "da", "kette": "neuer_auftrag", "schritt": "unterkunft_pruefen"},
    "neueinstellung#2": {"quelle": "bedingung:aufnahme.stammdaten_angelegt", "wenn": "da", "kette": "aufnahme", "schritt": "stammdaten_anlegen"},
    "tank_beleg_fehlt#3": {"quelle": "glocke:kraftstoff_rueckzahlung", "wenn": "da"},
    "unterkunft#5": {"quelle": "glocke:unterkunft_zugewiesen", "wenn": "da"},
    "unterweisung_schulung#2": {"quelle": "glocke:schulung_angekuendigt", "wenn": "da"}
  }'::jsonb;
$$;
revoke all on function public.netz_schritt_ende_katalog() from public, anon, authenticated;
grant execute on function public.netz_schritt_ende_katalog() to service_role;

-- ③a les Ketten des conditions du catalogue, en forme réduite (une lecture de state:ketten) ------------------------------
-- [{ kette, objekt: « k » + 19 signes de md5(id), abgebrochen, erledigt: [codes] }] — rien d'autre de la Kette.
create or replace function public.netz_schritt_ende_ketten()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_quelle jsonb;
begin
  begin
    v_quelle := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), 'null')::jsonb;
  exception when others then
    return null;
  end;
  if jsonb_typeof(v_quelle) is distinct from 'array' then return null; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
             'kette', e.v ->> 'kette',
             'objekt', 'k' || left(md5(e.v ->> 'id'), 19),
             'abgebrochen', (e.v -> 'abgebrochen') is not null and jsonb_typeof(e.v -> 'abgebrochen') <> 'null',
             'erledigt', coalesce((select jsonb_agg(s ->> 'code') from jsonb_array_elements(case when jsonb_typeof(e.v -> 'schritte') = 'array' then e.v -> 'schritte' else '[]'::jsonb end) s
                                    where s ->> 'stand' = 'erledigt' and (s ->> 'code') is not null), '[]'::jsonb)))
             from jsonb_array_elements(v_quelle) e(v)
            where jsonb_typeof(e.v) = 'object' and (e.v ->> 'id') is not null
              and e.v ->> 'kette' in (select distinct k.value ->> 'kette' from jsonb_each(public.netz_schritt_ende_katalog()) k where k.value ? 'kette')), '[]'::jsonb);
end;
$$;
revoke all on function public.netz_schritt_ende_ketten() from public, anon, authenticated;
grant execute on function public.netz_schritt_ende_ketten() to service_role;

-- ③b une condition `bedingung:<kette>.<code>`, jugée sur la Kette démarrée par le Netz (objet « k » + md5) ---------------
-- p_lage.schritt_ende_ketten (③a, lu une fois par le passage du moteur) si elle est là ; sinon ③a.
create or replace function public.netz_schritt_ende_bedingung(p_typ text, p_objekt text, p_lage jsonb)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_kette text := split_part(coalesce(p_typ, ''), '.', 1);
  v_schritt text;
  v_liste jsonb;
  v_k jsonb;
begin
  select e.value ->> 'schritt' into v_schritt from jsonb_each(public.netz_schritt_ende_katalog()) e
   where e.value ->> 'quelle' = 'bedingung:' || coalesce(p_typ, '') and e.value ->> 'kette' = v_kette
   limit 1;
  if v_schritt is null or coalesce(p_objekt, '') !~ '^k[0-9a-f]{19}$' then return null; end if;
  v_liste := case when jsonb_typeof(p_lage -> 'schritt_ende_ketten') = 'array' then p_lage -> 'schritt_ende_ketten'
                  else public.netz_schritt_ende_ketten() end;
  if jsonb_typeof(v_liste) is distinct from 'array' then return null; end if;
  select e.v into v_k from jsonb_array_elements(v_liste) e(v) where e.v ->> 'kette' = v_kette and e.v ->> 'objekt' = p_objekt limit 1;
  if v_k is null then return null; end if;   -- « nicht gelesen » : jamais fermé sur un fait qu'on ne voit pas
  if (v_k ->> 'abgebrochen')::boolean then return false; end if;
  return coalesce(v_k -> 'erledigt', '[]'::jsonb) ? v_schritt;
end;
$$;
revoke all on function public.netz_schritt_ende_bedingung(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.netz_schritt_ende_bedingung(text, text, jsonb) to service_role;

-- ④ les Abläufe du Netz finis sur un fait, en forme de dossier (la suite ende:<ablauf>) --------------------------------
create or replace function public.netz_schritt_ende_fertig(p_modell text default null)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', 'funktion_folge:' || f.modell || ':' || f.kennung,
           'kette', 'funktion_folge',
           'kontext', jsonb_build_object('folge', jsonb_build_object('modell', jsonb_build_object('id', f.modell))),
           'schritte', f.schritte) order by f.modell collate "C", f.kennung collate "C"), '[]'::jsonb)
    from (select distinct on (v.ablauf_id, k.kennung) v.ablauf_id modell, k.kennung,
                 (select jsonb_agg(jsonb_build_object('code', 'folge_' || (s ->> 'nr'), 'stand', 'erledigt') order by (s ->> 'nr')::int)
                    from jsonb_array_elements(a.schritte) s where (s ->> 'nr') ~ '^[1-8]$') schritte
            from public.netz_motor_vorgaenge v
            join public.tagesbericht_ablaeufe a on a.id = v.ablauf_id and a.archiviert_am is null and jsonb_typeof(a.schritte) = 'array'
            cross join lateral (select rtrim(left(btrim(regexp_replace(lower(v.anlass), '[^a-z0-9]+', '_', 'g'), '_'), 40), '_') kennung) k
           where v.herkunft = 'motor' and v.stand = 'geschlossen' and v.grund in ('erledigt', 'fakt_da')
             and (v.geschlossen_am at time zone 'Europe/Berlin')::date >= public.netz_perf_heute() - 30
             and (p_modell is null or v.ablauf_id = p_modell)
             and length(k.kennung) >= 2 and k.kennung ~ '^[a-z0-9_]{2,40}$' and v.ablauf_id ~ '^[a-z0-9_]{2,40}$'
             and v.nr = (select max((s ->> 'nr')::int) from jsonb_array_elements(a.schritte) s where (s ->> 'nr') ~ '^[1-8]$')
           order by v.ablauf_id, k.kennung, v.geschlossen_am desc) f;
$$;
revoke all on function public.netz_schritt_ende_fertig(text) from public, anon, authenticated;
grant execute on function public.netz_schritt_ende_fertig(text) to service_role;

-- ⑤ ---------------------------------------------------------------------------
create or replace function public.netz_schritt_ende_fertig_da(p_modell text, p_kennung text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from jsonb_array_elements(public.netz_schritt_ende_fertig(p_modell)) e
                  where e ->> 'id' = 'funktion_folge:' || coalesce(p_modell, '') || ':' || coalesce(p_kennung, ''));
$$;
revoke all on function public.netz_schritt_ende_fertig_da(text, text) from public, anon, authenticated;
grant execute on function public.netz_schritt_ende_fertig_da(text, text) to service_role;

-- ⑥ la condition de fin effective, pour l'écran et le jumeau (Leitung) -------------------------------------------------
create or replace function public.netz_schritt_ende_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  w jsonb;
  v_eigen jsonb;
begin
  if not public.netz_schritt_ende_an() then
    raise exception 'Die Endbedingungen sind ausgeschaltet' using errcode = '55000';
  end if;
  perform public.netz_motor_leitung();   -- 42501 : ni la Leitung, ni le moteur allumé
  w := public.netz_motor_werte();
  v_eigen := case when jsonb_typeof(w -> 'schritt_ende') = 'object' then w -> 'schritt_ende' else '{}'::jsonb end;
  return jsonb_build_object(
    'schritt_ende', coalesce((select jsonb_object_agg(x.k, x.v) from (
        select k.key k, k.value || jsonb_build_object('herkunft', 'katalog', 'gilt_fuer', 'motor',
                 'lesbar', case when k.value ->> 'quelle' like 'glocke:%' then 'ja' else 'kette' end) v
          from jsonb_each(public.netz_schritt_ende_katalog()) k where not (v_eigen ? k.key)
        union all
        select e.key, case when jsonb_typeof(e.value) = 'object' then e.value else '{}'::jsonb end
                 || jsonb_build_object('herkunft', 'einstellung', 'gilt_fuer', 'alle', 'lesbar', 'ja')
          from jsonb_each(v_eigen) e) x), '{}'::jsonb));
end;
$$;
revoke all on function public.netz_schritt_ende_lesen() from public, anon;
grant execute on function public.netz_schritt_ende_lesen() to authenticated, service_role;

-- ⑦ « Erledigt » : le porteur (ou la Leitung) ferme l'étape suivie, par la porte existante netz_motor_ausfuehren ----------
create or replace function public.netz_schritt_erledigt(p_vorgang uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v public.netz_motor_vorgaenge;
  v_wer uuid := auth.uid();
  v_leitung boolean;
  v_id uuid;
  v_res text;
begin
  if not public.netz_schritt_ende_an() then
    raise exception 'Erledigt ist ausgeschaltet' using errcode = '55000';
  end if;
  if not public.netz_motor_an() then
    raise exception 'Der Netz-Motor ist ausgeschaltet' using errcode = '55000';
  end if;
  if v_wer is null then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  select * into v from public.netz_motor_vorgaenge x where x.id = p_vorgang for update;
  if v.id is null then
    raise exception 'Schritt unbekannt' using errcode = '22023';
  end if;
  v_leitung := to_regprocedure('public.tagesbericht_ablauf_konto()') is not null and public.tagesbericht_ablauf_konto() = 'leitung';
  if not v_leitung and v.traeger is distinct from v_wer then
    raise exception 'Keine Berechtigung — nur der Träger des Schritts oder die Geschäftsführung' using errcode = '42501';
  end if;
  if public.netz_motor_testmodus() then
    raise exception 'Testmodus: der Netz-Motor führt nichts aus' using errcode = '55000';
  end if;
  if v.stand <> 'offen' then
    return jsonb_build_object('vorgang', v.id, 'stand', v.stand, 'grund', v.grund);
  end if;
  insert into public.netz_motor_aktionen (schluessel, aktion, vorgang_id, vorschlag_id, ablauf_id, nr, anlass, signal, grund, stufe,
                                          simuliert, zustand, erstellt_am)
  values ('erledigt:vorgang:' || v.id::text || ':' || floor(extract(epoch from clock_timestamp()) * 1000)::bigint::text, 'schliessen', v.id, null,
          v.ablauf_id, v.nr, v.anlass, v.signal, 'erledigt', 1, false, 'vorgeschlagen', now())
  returning id into v_id;
  v_res := public.netz_motor_ausfuehren(v_id, v_wer::text);
  return jsonb_build_object('vorgang', v.id, 'aktion', v_id, 'zustand', v_res,
                            'stand', (select x.stand from public.netz_motor_vorgaenge x where x.id = v.id));
end;
$$;
revoke all on function public.netz_schritt_erledigt(uuid) from public, anon;
grant execute on function public.netz_schritt_erledigt(uuid) to authenticated, service_role;
