-- =============================================================================
-- 20261202000900 · NETZ — LES PROPOSITIONS SUIVENT LE NIVEAU EFFECTIF DU MOTEUR (lot « m9/netz-vorschlaege-stufe3-1202 »,
-- M9 ; diagnostic M9 + GO M3 du 02.12, corrections (a)–(e)). BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO et une
-- revue indépendante. Prérequis : 20261128900300 (propositions), 20261201001100…20261202000400 (moteur, netz-perf),
-- 20261201001200 (netz_motor_vorschlag_zu).
--
-- POURQUOI (la propriétaire, cockpit du 02.12 au soir : « Wartet auf dich 54 », « Heute erledigt 0 ») — trois causes :
--  A. le moteur ne regarde que les propositions nées APRÈS son départ réel (echt_seit) : l'arriéré (29.11 → départ) reste
--     ouvert pour toujours ; un créneau de calendrier (Anlass unique) ne revient jamais ;
--  B. le moteur n'exécute que « starten » ; « melden » et « beenden » n'ont aucun exécuteur (au Ja, la Leitung ne fait que
--     passer la proposition à « angenommen », SANS toucher le dossier : r2 B1, VERMERKT_FOLGE) ;
--  C. l'écran ne compte pas les gestes du moteur (« Heute erledigt » lit des décisions humaines seulement).
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:vorschlaege_folgen_1202. Garde canonique (T12) :
--   coalesce((select value->>'netz:vorschlaege_folgen_1202' from public.app_config where key='read_from'),'') = 'an'
-- AUS : netz_vorschlaege_folgen() rend { lauf: 'aus' } AVANT toute autre lecture, rien n'est écrit ; netz_automatik_heute()
-- refuse (55000) ; l'écran ne l'appelle pas (clé client jumelle, la même). La table des propositions garde ses lignes ; le
-- CHECK de « stand » est ÉLARGI (une valeur de plus), jamais rétréci.
--
-- CE QUE CE FICHIER POSE (rejouable ; aucun DELETE ; aucune donnée existante réécrite à la pose) :
--  ① tagesbericht_netz_vorschlaege : stand admet « automatisch » ; colonnes automatisch_am, automatisch_grund
--     (stufe3 | motor_erledigt | periode_vorbei), automatisch_aktion (le geste moteur qui couvre, s'il y en a un).
--  ② netz_vorschlaege_folgen_uhr — une ligne : dernier passage, durée (ms), plus longue durée, derniers nombres.
--  ③ netz_vorschlaege_folgen_an() — la clé.
--  ④ netz_vorschlaege_folgen() — service_role ; pour pg_cron, DÉCALÉ du moteur (3,18,33,48 — geste de M3, jamais ici).
--     Rien si la clé est AUS, si le moteur est éteint (netz:motor_1201) ou en mode test (netz_motor_testmodus()) : le
--     réseau ne fait jamais en vrai ce qu'il simule. Sinon, les propositions OUVERTES de TOUT âge, les plus anciennes
--     d'abord, au plus 25 ÉCRITURES par passage (la règle « aucune rafale à l'allumage » est tenue par le plafond, plus par la
--     date ; une proposition qui reste ne bouche jamais la file), en sautant celles dont un geste du moteur est seulement
--     posé (en attente ou jugé caduc : le moteur décide) :
--       ⓐ COUVERTE : le moteur l'a fermée / démarrée LUI-MÊME (geste réel exécuté, vorschlag_id = elle : jusqu'ici la ligne
--          restait « offen », seulement masquée par netz_motor_vorschlag_zu — relevé M3 sur les 4 gestes du 02.12), OU un
--          geste du moteur EXÉCUTÉ (non simulé) sur la même Ablauf, la même étape, le même Anlass, porté par une autre
--          proposition ou une étape suivie → stand « automatisch », grund motor_erledigt, automatisch_aktion = ce geste ;
--       ⓑ niveau effectif = netz_motor_stufe(aktion, ablauf_id, nr, quelle, false) — LE MÊME juge que le moteur (sous la
--          décision : paie par Ablauf, étape, signal ET mots, netz_echt_alles_lohnwort ; « neu » ; garde-fous). Action :
--          starten → « starten » (étape 1) ; melden → « schliessen » (son étape) ; beenden → « schliessen » (l'Ablauf).
--          Niveau < 3 → la proposition RESTE (la paie, monatsabschluss_lohn compris, et le non classé : la Leitung décide) ;
--       ⓒ niveau 3, « starten » d'un créneau de calendrier dont la période est PASSÉE (semaine, mois, trimestre, semestre,
--          année de Berlin) → « automatisch », grund periode_vorbei : on ne lance pas un Ablauf hebdomadaire d'il y a trois
--          semaines (correction M3 (b)) ;
--       ⓓ niveau 3, « starten » (période en cours, ou pas de calendrier) → un geste moteur « starten:vorschlag:<id> » par la
--          porte EXISTANTE netz_motor_aktion_anlegen ; le moteur l'exécute à son passage (ⓖ : étape 1 suivie, porteur du jour
--          sonné), et la proposition quitte la liste par netz_motor_vorschlag_zu, comme aujourd'hui ;
--       ⓔ niveau 3, « melden » / « beenden » → « automatisch », grund stufe3 : EXACTEMENT ce que fait le Ja de la Leitung
--          (correction M3 (a)) — aucun dossier écrit, aucune cloche.
--     Le temps du passage est écrit dans ② (correction M3 (d)).
--     r2 (revue M3 de c82c111ea4) : R1 — au plus 100 LECTURES par passage, la file tourne (folgen_geprueft_am : une
--     proposition qui reste repasse en bout de file) ; index partiels pour ⓐ (netz_motor_aktionen_anlass_erledigt) et
--     pour la file (tagesbericht_netz_vorschlaege_folgen). Geste exécuté validé par la Leitung (erledigt_von = un uuid) :
--     grund leitung_erledigt, distinct de motor_erledigt. R4 — CHECK stand automatisch ⇒ automatisch_grund non nul.
--  ⑤ netz_automatik_heute() — la Leitung (tagesbericht_ablauf_konto() = 'leitung'), clé AN : des NOMBRES seulement —
--     DÉPARTS (starten) exécutés par le moteur aujourd'hui (jour de Berlin en intervalle, non simulés), propositions
--     passées « automatisch » aujourd'hui (stufe3), étapes ouvertes nées du moteur (herkunft motor ; « läuft »). r2 (D1
--     M3) : ni rappels, ni relais, ni fermetures de suivi (l'étape faite dans le dossier est déjà comptée par le Cockpit),
--     ni étapes d'un dossier (déjà dans « Läuft gerade »).
-- PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue ; une proposition de
--   paie n'est jamais touchée (niveau ≤ 1) ; le Ja d'une proposition de paie reste celui d'aujourd'hui.
-- Garde P4 : aucun jeton interdit dans le code.
-- Inverse : supabase/rollback/20261202000900_netz_vorschlaege_folgen_inverse.sql (55000 sous la clé ; JAMAIS joué d'office).
-- Fiche : docs/schalter/netz-vorschlaege-folgen-1202.md
-- Banc : src/lib/zwilling/__tests__/netz-vorschlaege-folgen-1202-pglite.test.js
-- =============================================================================

do $vf$
begin
  if to_regclass('public.tagesbericht_netz_vorschlaege') is null or to_regprocedure('public.netz_motor_stufe(text,text,integer,text,boolean)') is null
     or to_regprocedure('public.netz_motor_aktion_anlegen(text,text,uuid,uuid,text,integer,text,text,integer,text,boolean)') is null
     or to_regprocedure('public.netz_motor_vorschlag_zu(uuid)') is null or to_regprocedure('public.netz_motor_testmodus()') is null then
    raise exception '20261202000900 : les propositions (900300), le moteur (001100…000400) et 001200 doivent être posés avant'
      using errcode = 'P0001';
  end if;
end
$vf$;

-- ① ---------------------------------------------------------------------------
alter table public.tagesbericht_netz_vorschlaege add column if not exists automatisch_am timestamptz;
alter table public.tagesbericht_netz_vorschlaege add column if not exists automatisch_grund text
  check (automatisch_grund is null or automatisch_grund in ('stufe3', 'motor_erledigt', 'leitung_erledigt', 'periode_vorbei'));
alter table public.tagesbericht_netz_vorschlaege add column if not exists automatisch_aktion uuid;
alter table public.tagesbericht_netz_vorschlaege add column if not exists folgen_geprueft_am timestamptz;   -- R1 (M3) : rotation de la lecture plafonnée
alter table public.tagesbericht_netz_vorschlaege add constraint tagesbericht_netz_vorschlaege_automatisch_check
  check (stand <> 'automatisch' or automatisch_grund is not null);   -- R4 (M3)
create index if not exists tagesbericht_netz_vorschlaege_folgen on public.tagesbericht_netz_vorschlaege (folgen_geprueft_am nulls first, erstellt_am, id)
  where stand = 'offen';
-- R1 (M3) : la recherche « couverte par un geste exécuté » (ⓐ) par Ablauf, Anlass, étape — hier sans index
create index if not exists netz_motor_aktionen_anlass_erledigt on public.netz_motor_aktionen (ablauf_id, anlass, nr)
  where zustand = 'ausgefuehrt' and not simuliert;
alter table public.tagesbericht_netz_vorschlaege drop constraint if exists tagesbericht_netz_vorschlaege_stand_check;
alter table public.tagesbericht_netz_vorschlaege add constraint tagesbericht_netz_vorschlaege_stand_check
  check (stand in ('offen', 'angenommen', 'verworfen', 'automatisch'));
comment on column public.tagesbericht_netz_vorschlaege.automatisch_grund is
  'Netz 000900 : vom Netz erledigt (stufe3 = wie das Ja der Leitung ; motor_erledigt = schon vom Motor getan ; leitung_erledigt = schon von der Leitung über eine Motor-Geste getan ; periode_vorbei = Zeitraum vorbei).';

-- ② ---------------------------------------------------------------------------
create table if not exists public.netz_vorschlaege_folgen_uhr (
  id             int primary key check (id = 1),
  letzter_lauf   timestamptz,
  dauer_ms       int,
  max_dauer_ms   int,
  letzte_zaehler jsonb check (letzte_zaehler is null or jsonb_typeof(letzte_zaehler) = 'object')
);
insert into public.netz_vorschlaege_folgen_uhr (id) values (1) on conflict (id) do nothing;
comment on table public.netz_vorschlaege_folgen_uhr is
  'Netz 000900 : eine Zeile Zustand (letzter Lauf, Dauer, Zähler) des Laufs « Vorschläge folgen der Stufe ». Nur Zahlen.';
alter table public.netz_vorschlaege_folgen_uhr enable row level security;
revoke all on public.netz_vorschlaege_folgen_uhr from public, anon, authenticated, service_role;
grant select, update on public.netz_vorschlaege_folgen_uhr to service_role;
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('netz_vorschlaege_folgen_uhr', 'system', 'Netz 000900 : Zustand des Laufs « Vorschläge folgen der Stufe » (eine Zeile, nur Zahlen).', null, 0)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ③ ---------------------------------------------------------------------------
create or replace function public.netz_vorschlaege_folgen_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select value->>'netz:vorschlaege_folgen_1202' from public.app_config where key='read_from'),'') = 'an'
$$;
revoke all on function public.netz_vorschlaege_folgen_an() from public, anon, authenticated;
grant execute on function public.netz_vorschlaege_folgen_an() to service_role;

-- la période d'un créneau de calendrier est-elle encore en cours (jour de Berlin) ? null = pas un créneau lisible
create or replace function public.netz_vorschlaege_periode_laeuft(p_quelle text, p_anlass text, p_heute date)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  v_kadenz text;
  v_objekt text;
  v_jetzt text;
begin
  if p_quelle is null or p_quelle not like 'kalender:%' or p_heute is null then return null; end if;
  v_kadenz := split_part(p_quelle, ':', 2);
  -- l'objet du créneau : la dernière forme reconnue dans l'Anlass (« monatlich:2026-12 », « …_2026-W48 »)
  v_objekt := substring(coalesce(p_anlass, '') from '([0-9]{4}(-W[0-9]{2}|-[0-9]{2}|-Q[1-4]|-H[12])?)$');
  if v_objekt is null then return null; end if;
  v_jetzt := case v_kadenz
    when 'woechentlich' then to_char(p_heute, 'IYYY') || '-W' || to_char(p_heute, 'IW')
    when 'monatlich' then to_char(p_heute, 'YYYY-MM')
    when 'quartal' then to_char(p_heute, 'YYYY') || '-Q' || to_char(p_heute, 'Q')
    when 'halbjaehrlich' then to_char(p_heute, 'YYYY') || '-H' || case when extract(month from p_heute) <= 6 then '1' else '2' end
    when 'jaehrlich' then to_char(p_heute, 'YYYY')
    else null end;
  if v_jetzt is null then return null; end if;
  return v_objekt = v_jetzt;
end;
$$;
revoke all on function public.netz_vorschlaege_periode_laeuft(text, text, date) from public, anon, authenticated;
grant execute on function public.netz_vorschlaege_periode_laeuft(text, text, date) to service_role;

-- ④ ---------------------------------------------------------------------------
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
    if v_stufe is distinct from 3 then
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
                            'gestartet', n_gestartet, 'bleibt', n_bleibt);
  update public.netz_vorschlaege_folgen_uhr set letzter_lauf = now(), dauer_ms = v_ms, max_dauer_ms = greatest(coalesce(max_dauer_ms, 0), v_ms),
         letzte_zaehler = v_z where id = 1;
  return jsonb_build_object('lauf', 'gelaufen', 'dauer_ms', v_ms) || v_z;
end;
$$;
revoke all on function public.netz_vorschlaege_folgen() from public, anon, authenticated;
grant execute on function public.netz_vorschlaege_folgen() to service_role;

-- ⑤ ---------------------------------------------------------------------------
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
  if not public.netz_vorschlaege_folgen_an() then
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
    'laeuft', (select count(*) from public.netz_motor_vorgaenge v where v.stand = 'offen' and v.herkunft = 'motor'));
end;
$$;
revoke all on function public.netz_automatik_heute() from public, anon;
grant execute on function public.netz_automatik_heute() to authenticated;
