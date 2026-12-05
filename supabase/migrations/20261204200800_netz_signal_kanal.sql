-- =============================================================================
-- 20261204200800 · NETZ — KANAL UND RUHEZEITEN EINES SIGNALS (M10-A14, 04.12, lot t6b ; clé netz:signal_kanal_1204).
-- BROUILLON M10 — POSÉ PAR M3 SEULEMENT (staging puis prod), après sa revue. Plage 20261204200800–20261204200890 (brief §3, A14).
-- Trou T6 du concept (§8 « Steuerung », ligne « Signal » : canal — Glocke / Digest / silencieux —, heures calmes). Les seuils
-- en jours et la priorité sont le lot t6a (A7) : rien ici.
-- Prérequis : 20261202000400 (netz_motor_ausfuehren EN VIGUEUR, netz_perf_jetzt), 20261201001100 (netz_motor_glocke,
-- netz_motor_aktionen / _vorgaenge), 20261130010000 (notification_upsert), 20261125270000 (tagesbericht_ablauf_konto).
--
-- UNE CLÉ read_from NEUVE, AUS (absente) : netz:signal_kanal_1204 (serveur ET client, le même nom).
--   AUS = les trois RPC répondent 55000 AVANT toute autre lecture ; netz_signal_kanal_ticken() rend {lauf:'aus'} sans rien lire
--   d'autre ni rien écrire ; le moteur fait EXACTEMENT ce qu'il faisait hier : la seule fonction redéfinie,
--   netz_motor_ausfuehren, garde le corps de 20261202000400 À L'OCTET, plus les lignes marquées « -- lot t6b », qui ne lisent
--   rien d'autre que la clé (banc : prosrc sans ces lignes = le corps d'hier ; passage du moteur au volume identique à la base,
--   réglages posés dans la table, clé absente).
--
-- CE QUE LE RÉGLAGE FAIT (clé AN) — seulement pour ce que le Netz fait SEUL (p_wer = 'motor') et seulement pour les trois
-- gestes qui sonnent (starten, weitergeben, erinnern). Le « Ja » de la Leitung sonne comme hier, à toute heure.
--   · KANAL d'un type de signal (ou de « * » = tous les signaux, aussi les gestes sans signal) :
--       glocke — comme hier : une Glocke par destinataire, tout de suite ;
--       digest — le geste est fait (étape ouverte, relais, rappel compté) mais AUCUNE Glocke ne part : une ligne par destinataire
--                dans netz_signal_kanal_zustellung ; netz_signal_kanal_ticken() (pg_cron, M3) pose UNE Glocke « Übersicht des
--                Netzes » par personne et par jour (à partir de 7 h, heure de Berlin, hors heures calmes de « * ») ; une ligne
--                dont l'étape est déjà fermée à ce moment-là n'est plus annoncée (« entfallen ») ;
--       still  — le geste est fait, aucune Glocke, jamais ; une ligne de trace (qui aurait sonné), jamais délivrée.
--     Un type de signal sans ligne (ou « standard ») suit « * » ; sans ligne « * » : glocke.
--     « Dans le doute, sonner » : digest ne vaut que si le passage de délivrance tourne (battement < 2 h dans
--     netz_signal_kanal_uhr) ; sinon le moteur sonne comme hier, et « Übernehmen » d'un digest est refusé (55000).
--   · RUHEZEIT (heures calmes, heures pleines de Berlin, von → bis, peut passer minuit) : pendant la fenêtre, un geste qui
--     SONNERAIT (canal glocke) n'est pas exécuté : son faellig_ab est porté à la fin de la fenêtre, il reste « wartet », RIEN
--     d'autre n'est écrit ; au premier passage après la fenêtre il repasse par TOUT le moteur d'hier (fait toujours là ?
--     niveau ? plafonds). Un type de signal peut suivre « * » (standard), avoir sa fenêtre, ou n'en avoir AUCUNE (« keine » :
--     il sonne aussi la nuit — p. ex. un accident).
--   · LES PLAFONDS NE BOUGENT PAS : netz_motor_ticken n'est PAS redéfinie ; max_glocken_pro_empfaenger_tag (3) et
--     max_glocken_pro_lauf (10) sont comptés par elle AVANT netz_motor_ausfuehren, sur empfaenger / glocken_tag — que ce
--     fichier écrit exactement comme hier QUEL QUE SOIT le canal. Un geste en digest ou silencieux consomme donc sa place
--     comme une cloche : jamais plus de signalements par personne et par jour qu'hier, souvent moins de cloches.
--   · DÉCISIONS M10 (04.12, DECISIONS-M10-1204 pts 20–23) : still / digest ne valent PAS pour les escalades vers la Leitung
--     ou la GF (erinnern, palier ≥ 3) : elles sonnent toujours (canal glocke ; les heures calmes valent pour elles comme pour
--     toute Glocke). L'heure de la Sammelmeldung : 7 h (Berlin) par défaut, réglable sur « * » (digest_stunde 0–23). Jours
--     calmes : « Wochenende » (samedi et dimanche de Berlin, tout le jour), réglable sur « * », ÉTEINT par défaut ; un type qui
--     suit les heures calmes de « * » les suit aussi, un type « keine » ou à fenêtre propre non.
--   · Ne monte AUCUN niveau, ne déplace aucune étape, ne lit aucun classement : paie et argent restent ≤ 1 — à ce niveau le
--     moteur n'exécute rien seul (corps d'hier : « v_stufe < 2 → vorgeschlagen »), le canal ne s'y applique donc jamais.
--   · Mode test : rien (corps d'hier : « testmodus » rendu avant tout).
--
-- CE QUE CE FICHIER POSE :
--  ① netz_signal_kanaele (signal pk — « * » ou un type —, kanal, ruhe, ruhe_von, ruhe_bis, version) — l'état en vigueur.
--  ② netz_signal_kanal_versionen — UNE LIGNE PAR CHANGEMENT (Übernehmen ou Zurücksetzen) : signal, avant, après, qui (uuid),
--     quand, POURQUOI (3–300), le RÉSUMÉ CHIFFRÉ du rejeu fait dans le navigateur. Jamais modifiée, jamais effacée.
--  ③ netz_signal_kanal_zustellung — une ligne par geste × destinataire NON sonné (digest : à délivrer ; still : trace) :
--     des uuid de gestes et de profils, aucun nom, aucun texte. Jamais effacée (zugestellt_am / entfallen).
--  ④ netz_signal_kanal_uhr — une ligne : le battement du passage de délivrance.
--     Les quatre : RLS activée, aucune policy, tout révoqué (service_role seul) ; classe « system ».
--  ⑤ netz_signal_kanal_an / _leitung / _zeile / _von / _ruhe_ende / _ruhe_bis / _digest_bereit / _ablegen / _zustellen / _form — internes
--     (service_role).
--  ⑥ « Übernehmen » : netz_signal_kanal_anwenden(p_entwurf, p_grund, p_stand, p_ergebnis) — Leitung seule (42501), PAS
--     D'APPLICATION SANS SIMULATION (55000, même garde que netz_reglage_anwenden / netz_signal_schwelle_anwenden : une garde
--     contre l'erreur, envoyée par le client — pas une preuve serveur), forme FERMÉE (22023), version lue (PT409).
--  ⑦ « Zurücksetzen » : netz_signal_kanal_zurueck(p_version, p_grund) — rétablit l'AVANT de cette version si elle est encore
--     celle qui vaut pour ce signal (sinon PT409) ; une version NEUVE.
--  ⑧ netz_signal_kanal_lesen() → { kanaele, liste (50 dernières versions, « von_ich », « gilt »), digest, grenzen }.
--  ⑨ netz_signal_kanal_ticken() (service_role ; pg_cron par M3, p. ex. minutes 7,22,37,52) et
--     netz_signal_kanal_nachliefern() (service_role, à la main : délivre TOUT ce qui attend, clé ou pas — le geste du retour).
--  ⑩ netz_motor_ausfuehren : le corps EN VIGUEUR (20261202000400) + les lignes « -- lot t6b ».
-- PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue ; aucun niveau touché.
-- Aucune ligne effacée, aucun objet retiré. Inverse : supabase/rollback/20261204200800_netz_signal_kanal_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Fiche : docs/schalter/netz-signal-kanal-1204.md · Banc : src/modules/tagesbericht/__tests__/netz-signal-kanal-1204-pglite.test.js
-- =============================================================================

create table if not exists public.netz_signal_kanaele (
  signal        text primary key check (signal = '*' or (signal ~ '^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$'
                  and signal !~ 'pt_[0-9a-f]{12}|[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}')),
  kanal         text not null check (kanal in ('standard', 'glocke', 'digest', 'still')),
  ruhe          text not null check (ruhe in ('standard', 'keine', 'fenster')),
  ruhe_von      int check (ruhe_von between 0 and 23),
  ruhe_bis      int check (ruhe_bis between 0 and 23),
  digest_stunde int check (digest_stunde between 0 and 23),   -- « * » seulement : l'heure de la Sammelmeldung (défaut 7)
  wochenende    boolean,                                       -- « * » seulement : samedi et dimanche calmes (défaut non)
  version       int not null check (version >= 1),
  geaendert_am  timestamptz not null default now(),
  check ((ruhe = 'fenster') = (ruhe_von is not null and ruhe_bis is not null)),
  check ((ruhe_von is null) = (ruhe_bis is null)),
  check (ruhe_von is null or ruhe_von <> ruhe_bis),
  check (signal <> '*' or (kanal <> 'standard' and ruhe <> 'standard')),
  check ((signal = '*') = (digest_stunde is not null and wochenende is not null)),
  check (signal = '*' or (digest_stunde is null and wochenende is null))
);
alter table public.netz_signal_kanaele enable row level security;
revoke all on public.netz_signal_kanaele from public, anon, authenticated, service_role;
grant select, insert, update on public.netz_signal_kanaele to service_role;

create table if not exists public.netz_signal_kanal_versionen (
  version        int primary key check (version >= 1),
  art            text not null check (art in ('anwenden', 'zurueck')),
  signal         text not null check (signal = '*' or signal ~ '^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$'),
  alt            jsonb not null check (jsonb_typeof(alt) = 'object'),
  neu            jsonb not null check (jsonb_typeof(neu) = 'object'),
  zurueck_auf    int,
  ergebnis       jsonb check (ergebnis is null or jsonb_typeof(ergebnis) = 'object'),
  grund          text not null check (length(btrim(grund)) between 3 and 300),
  geaendert_am   timestamptz not null default now(),
  geaendert_von  uuid,
  check ((art = 'zurueck') = (zurueck_auf is not null)),
  check (art = 'zurueck' or ergebnis is not null)
);
create index if not exists netz_signal_kanal_versionen_signal on public.netz_signal_kanal_versionen (signal, version desc);
alter table public.netz_signal_kanal_versionen enable row level security;
revoke all on public.netz_signal_kanal_versionen from public, anon, authenticated, service_role;
grant select, insert on public.netz_signal_kanal_versionen to service_role;

create table if not exists public.netz_signal_kanal_zustellung (
  id             bigint generated always as identity primary key,
  aktion_id      uuid not null,
  empfaenger     uuid not null,
  kanal          text not null check (kanal in ('digest', 'still')),
  erstellt_am    timestamptz not null default now(),
  zugestellt_am  timestamptz,
  zugestellt_tag date,
  entfallen      boolean not null default false,
  unique (aktion_id, empfaenger),
  check ((zugestellt_am is null) = (zugestellt_tag is null)),
  check (not entfallen or zugestellt_am is not null)
);
create index if not exists netz_signal_kanal_zustellung_offen on public.netz_signal_kanal_zustellung (empfaenger, erstellt_am)
  where kanal = 'digest' and zugestellt_am is null;
create index if not exists netz_signal_kanal_zustellung_tag on public.netz_signal_kanal_zustellung (empfaenger, zugestellt_tag)
  where kanal = 'digest' and zugestellt_am is not null and not entfallen;
alter table public.netz_signal_kanal_zustellung enable row level security;
revoke all on public.netz_signal_kanal_zustellung from public, anon, authenticated, service_role;
grant select, insert, update on public.netz_signal_kanal_zustellung to service_role;

create table if not exists public.netz_signal_kanal_uhr (
  id              int primary key check (id = 1),
  letzter_lauf    timestamptz,
  letzte_zaehler  jsonb
);
insert into public.netz_signal_kanal_uhr (id) values (1) on conflict (id) do nothing;
alter table public.netz_signal_kanal_uhr enable row level security;
revoke all on public.netz_signal_kanal_uhr from public, anon, authenticated, service_role;
grant select, update on public.netz_signal_kanal_uhr to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_signal_kanaele', 'system', 'Netz (04.12, Los t6b) : geltender Kanal und Ruhezeit je Signaltyp, nur über Übernehmen / Zurücksetzen.', null, 0),
      ('netz_signal_kanal_versionen', 'system', 'Netz (04.12, Los t6b) : Versionen von Kanal und Ruhezeit (wer, wann, warum, Simulation), nie geändert.', null, 0),
      ('netz_signal_kanal_zustellung', 'system', 'Netz (04.12, Los t6b) : nicht geläutete Hinweise des Motors (Digest: zuzustellen; still: Spur) — nur Ids.', null, 0),
      ('netz_signal_kanal_uhr', 'system', 'Netz (04.12, Los t6b) : Taktzeichen des Digest-Laufs (eine Zeile).', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

-- ⑤ la clé, la garde --------------------------------------------------------------------
create or replace function public.netz_signal_kanal_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select c.value ->> 'netz:signal_kanal_1204' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.netz_signal_kanal_an() from public, anon, authenticated;
grant execute on function public.netz_signal_kanal_an() to service_role;

create or replace function public.netz_signal_kanal_leitung()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.netz_signal_kanal_an() then
    raise exception 'Kanal und Ruhezeiten sind ausgeschaltet (netz:signal_kanal_1204)' using errcode = '55000';
  end if;
  if public.tagesbericht_ablauf_konto() is distinct from 'leitung' then   -- 42501 aussi si les Abläufe sont éteints
    raise exception 'Keine Berechtigung — Kanal und Ruhezeiten ändert die Geschäftsführung' using errcode = '42501';
  end if;
  return auth.uid();
end;
$$;
revoke all on function public.netz_signal_kanal_leitung() from public, anon, authenticated;
grant execute on function public.netz_signal_kanal_leitung() to service_role;

-- la ligne d'un signal telle qu'écrite, ou son défaut (« * » : glocke, keine, 7 h, semaine ; un type : standard, standard) ; version 0 = jamais réglé
create or replace function public.netz_signal_kanal_zeile(p_signal text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select jsonb_build_object('kanal', k.kanal, 'ruhe', k.ruhe, 'ruhe_von', k.ruhe_von, 'ruhe_bis', k.ruhe_bis, 'digest_stunde', k.digest_stunde,
                               'wochenende', k.wochenende, 'version', k.version)
       from public.netz_signal_kanaele k where k.signal = p_signal),
    case when p_signal = '*' then jsonb_build_object('kanal', 'glocke', 'ruhe', 'keine', 'ruhe_von', null, 'ruhe_bis', null, 'digest_stunde', 7, 'wochenende', false, 'version', 0)
         else jsonb_build_object('kanal', 'standard', 'ruhe', 'standard', 'ruhe_von', null, 'ruhe_bis', null, 'digest_stunde', null, 'wochenende', null, 'version', 0) end);
$$;
revoke all on function public.netz_signal_kanal_zeile(text) from public, anon, authenticated;
grant execute on function public.netz_signal_kanal_zeile(text) to service_role;

-- le passage de délivrance tourne-t-il ? (battement de moins de 2 heures)
create or replace function public.netz_signal_kanal_digest_bereit()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select u.letzter_lauf > now() - interval '2 hours' from public.netz_signal_kanal_uhr u where u.id = 1), false);
$$;
revoke all on function public.netz_signal_kanal_digest_bereit() from public, anon, authenticated;
grant execute on function public.netz_signal_kanal_digest_bereit() to service_role;

-- la fin de la fenêtre d'heures calmes si p_jetzt est dedans, sinon null (heures pleines de Berlin ; von > bis : passe minuit)
create or replace function public.netz_signal_kanal_ruhe_ende(p_von int, p_bis int, p_jetzt timestamptz)
returns timestamptz
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_lokal timestamp := p_jetzt at time zone 'Europe/Berlin';
  v_h int := extract(hour from v_lokal)::int;
  v_tag timestamp := date_trunc('day', v_lokal);
  v_ende timestamptz;
begin
  if p_von is null or p_bis is null or p_von = p_bis or p_von not between 0 and 23 or p_bis not between 0 and 23 then return null; end if;
  if p_von < p_bis then
    if v_h >= p_von and v_h < p_bis then v_ende := (v_tag + make_interval(hours => p_bis)) at time zone 'Europe/Berlin'; end if;
  elsif v_h >= p_von then
    v_ende := (v_tag + interval '1 day' + make_interval(hours => p_bis)) at time zone 'Europe/Berlin';
  elsif v_h < p_bis then
    v_ende := (v_tag + make_interval(hours => p_bis)) at time zone 'Europe/Berlin';
  end if;
  if v_ende is null or v_ende <= p_jetzt then return null; end if;   -- jamais une fin dans le passé (changement d'heure) : alors, sonner
  return v_ende;
end;
$$;
revoke all on function public.netz_signal_kanal_ruhe_ende(int, int, timestamptz) from public, anon, authenticated;
grant execute on function public.netz_signal_kanal_ruhe_ende(int, int, timestamptz) to service_role;

-- la fin du calme qui vaut pour un geste (ce que rend netz_signal_kanal_von) : samedi / dimanche de Berlin si « wochenende »
-- (→ lundi 0 h), sinon la fenêtre ; null hors du calme
create or replace function public.netz_signal_kanal_ruhe_bis(p_sk jsonb, p_jetzt timestamptz)
returns timestamptz
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_lokal timestamp := p_jetzt at time zone 'Europe/Berlin';
  v_dow int := extract(isodow from (p_jetzt at time zone 'Europe/Berlin'))::int;
begin
  if coalesce((p_sk ->> 'wochenende')::boolean, false) and v_dow >= 6 then
    return (date_trunc('day', v_lokal) + make_interval(days => 8 - v_dow)) at time zone 'Europe/Berlin';
  end if;
  return public.netz_signal_kanal_ruhe_ende((p_sk ->> 'ruhe_von')::int, (p_sk ->> 'ruhe_bis')::int, p_jetzt);
end;
$$;
revoke all on function public.netz_signal_kanal_ruhe_bis(jsonb, timestamptz) from public, anon, authenticated;
grant execute on function public.netz_signal_kanal_ruhe_bis(jsonb, timestamptz) to service_role;

-- ce qui VAUT pour un geste de ce signal : le canal (jamais « standard ») et la fenêtre (ou null, null). Lu par le moteur, clé AN seulement.
create or replace function public.netz_signal_kanal_von(p_signal text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  s jsonb := public.netz_signal_kanal_zeile('*');
  z jsonb := case when p_signal is null or p_signal = '*' then null else public.netz_signal_kanal_zeile(p_signal) end;
  v_kanal text;
  v_von int;
  v_bis int;
  v_we boolean := false;
begin
  v_kanal := coalesce(nullif(z ->> 'kanal', 'standard'), s ->> 'kanal', 'glocke');
  if z ->> 'ruhe' = 'fenster' then
    v_von := (z ->> 'ruhe_von')::int; v_bis := (z ->> 'ruhe_bis')::int;
  elsif z ->> 'ruhe' = 'keine' then
    null;
  else   -- suit les heures calmes de « * » : sa fenêtre et ses jours calmes
    if s ->> 'ruhe' = 'fenster' then v_von := (s ->> 'ruhe_von')::int; v_bis := (s ->> 'ruhe_bis')::int; end if;
    v_we := coalesce((s ->> 'wochenende')::boolean, false);
  end if;
  if v_kanal = 'digest' and not public.netz_signal_kanal_digest_bereit() then v_kanal := 'glocke'; end if;   -- dans le doute, sonner
  return jsonb_build_object('kanal', v_kanal, 'ruhe_von', v_von, 'ruhe_bis', v_bis, 'wochenende', v_we);
end;
$$;
revoke all on function public.netz_signal_kanal_von(text) from public, anon, authenticated;
grant execute on function public.netz_signal_kanal_von(text) to service_role;

-- un geste NON sonné (digest / still) : une ligne par destinataire ; rend le nombre de destinataires (comme netz_motor_glocke)
create or replace function public.netz_signal_kanal_ablegen(p_empf uuid[], p_aktion uuid, p_kanal text)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  e uuid;
  n int := 0;
begin
  if p_kanal not in ('digest', 'still') then return 0; end if;
  for e in select distinct x from unnest(coalesce(p_empf, '{}'::uuid[])) x where x is not null loop
    insert into public.netz_signal_kanal_zustellung (aktion_id, empfaenger, kanal) values (p_aktion, e, p_kanal)
    on conflict (aktion_id, empfaenger) do nothing;
    n := n + 1;
  end loop;
  return n;
end;
$$;
revoke all on function public.netz_signal_kanal_ablegen(uuid[], uuid, text) from public, anon, authenticated;
grant execute on function public.netz_signal_kanal_ablegen(uuid[], uuid, text) to service_role;

-- la délivrance : UNE Glocke « Übersicht des Netzes » par personne (p_alles : tout ce qui attend, sans la règle « une par jour »)
create or replace function public.netz_signal_kanal_zustellen(p_alles boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_jetzt timestamptz := now();
  v_heute date := (now() at time zone 'Europe/Berlin')::date;
  e uuid;
  v_n int;
  v_liste text;
  n_dig int := 0;
  n_hin int := 0;
  n_entf int := 0;
  v_i int;
begin
  if to_regprocedure('public.notification_upsert(uuid,text,public.notification_prioritaet,text,text,jsonb,text,uuid,boolean)') is null then
    return jsonb_build_object('lauf', 'ohne_tuer');   -- pas de porte : rien n'est marqué délivré
  end if;
  for e in select z.empfaenger from public.netz_signal_kanal_zustellung z
            where z.kanal = 'digest' and z.zugestellt_am is null
            group by z.empfaenger order by min(z.erstellt_am), z.empfaenger limit 200 loop
    -- une Übersicht par personne et par jour de Berlin (le reste : demain)
    if not p_alles and exists (select 1 from public.netz_signal_kanal_zustellung d
                                where d.empfaenger = e and d.kanal = 'digest' and d.zugestellt_tag = v_heute and not d.entfallen) then
      continue;
    end if;
    -- l'étape n'est plus ouverte : plus rien à annoncer (jamais effacé : « entfallen »)
    update public.netz_signal_kanal_zustellung z
       set zugestellt_am = v_jetzt, zugestellt_tag = v_heute, entfallen = true
     where z.empfaenger = e and z.kanal = 'digest' and z.zugestellt_am is null
       and not exists (select 1 from public.netz_motor_aktionen a
                         join public.netz_motor_vorgaenge v on v.ablauf_id = a.ablauf_id and v.anlass = a.anlass and v.nr = coalesce(a.nr, 1)
                        where a.id = z.aktion_id and v.stand = 'offen');
    get diagnostics v_i = row_count;
    n_entf := n_entf + v_i;
    select count(*)::int, string_agg(t.zeile, ' · ' order by t.o) filter (where t.o <= 5) into v_n, v_liste
      from (select 'Ablauf „' || coalesce(m.name, a.ablauf_id) || '“ · Schritt ' || coalesce(a.nr, 1)::text
                   || case when a.aktion = 'erinnern' then ' (überfällig)' else ' (neu bei dir)' end zeile,
                   row_number() over (order by z.erstellt_am, z.id) o
              from public.netz_signal_kanal_zustellung z
              join public.netz_motor_aktionen a on a.id = z.aktion_id
              left join public.tagesbericht_ablaeufe m on m.id = a.ablauf_id
             where z.empfaenger = e and z.kanal = 'digest' and z.zugestellt_am is null) t;
    if coalesce(v_n, 0) = 0 then continue; end if;
    perform public.notification_upsert(e, 'netz_motor', 'wichtig'::public.notification_prioritaet,
      case when v_n = 1 then 'Übersicht des Netzes · 1 Hinweis' else 'Übersicht des Netzes · ' || v_n::text || ' Hinweise' end,
      left(v_liste || case when v_n > 5 then ' · und ' || (v_n - 5)::text || ' weitere' else '' end, 400),
      '{"view": "tagesbericht"}'::jsonb,
      'netz:digest:' || e::text || ':' || v_heute::text || case when p_alles then ':nach' else '' end, null, false);
    update public.netz_signal_kanal_zustellung z
       set zugestellt_am = v_jetzt, zugestellt_tag = v_heute
     where z.empfaenger = e and z.kanal = 'digest' and z.zugestellt_am is null;
    n_dig := n_dig + 1;
    n_hin := n_hin + v_n;
  end loop;
  return jsonb_build_object('lauf', 'echt', 'digests', n_dig, 'hinweise', n_hin, 'entfallen', n_entf);
end;
$$;
revoke all on function public.netz_signal_kanal_zustellen(boolean) from public, anon, authenticated;
grant execute on function public.netz_signal_kanal_zustellen(boolean) to service_role;

-- ⑨ le passage de délivrance (pg_cron, M3). AUS : {lauf:'aus'}, rien d'autre lu, rien écrit.
create or replace function public.netz_signal_kanal_ticken()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_jetzt timestamptz := now();
  v_h int := extract(hour from (now() at time zone 'Europe/Berlin'))::int;
  s jsonb;
  v_res jsonb;
begin
  if not public.netz_signal_kanal_an() then
    return jsonb_build_object('lauf', 'aus');
  end if;
  update public.netz_signal_kanal_uhr set letzter_lauf = v_jetzt where id = 1;   -- le battement : digest ne vaut que s'il est frais
  s := public.netz_signal_kanal_zeile('*');
  if public.netz_signal_kanal_ruhe_bis(s, v_jetzt) is not null then
    return jsonb_build_object('lauf', 'ruhe');   -- heures (ou jours) calmes de « * » : personne n'est sonné
  end if;
  -- à partir de l'heure de la Sammelmeldung (« * », 7 h par défaut, Berlin) ; ou plus tôt si une ligne attend depuis plus de 24 h
  if v_h < coalesce((s ->> 'digest_stunde')::int, 7) and not exists (select 1 from public.netz_signal_kanal_zustellung z
                              where z.kanal = 'digest' and z.zugestellt_am is null and z.erstellt_am < v_jetzt - interval '24 hours') then
    return jsonb_build_object('lauf', 'zu_frueh');
  end if;
  v_res := public.netz_signal_kanal_zustellen(false);
  update public.netz_signal_kanal_uhr set letzte_zaehler = v_res where id = 1;
  return v_res;
end;
$$;
revoke all on function public.netz_signal_kanal_ticken() from public, anon, authenticated;
grant execute on function public.netz_signal_kanal_ticken() to service_role;

-- le geste du retour (M3, à la main) : délivre TOUT ce qui attend, clé AN ou AUS, à toute heure
create or replace function public.netz_signal_kanal_nachliefern()
returns jsonb
language sql
volatile
security definer
set search_path = ''
as $$
  select public.netz_signal_kanal_zustellen(true);
$$;
revoke all on function public.netz_signal_kanal_nachliefern() from public, anon, authenticated;
grant execute on function public.netz_signal_kanal_nachliefern() to service_role;

-- la forme FERMÉE d'un réglage : rend { kanal, ruhe, ruhe_von, ruhe_bis } normalisé, ou lève 22023
create or replace function public.netz_signal_kanal_form(p_signal text, p_e jsonb)
returns jsonb
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  v_kanal text := p_e ->> 'kanal';
  v_ruhe text := p_e ->> 'ruhe';
  v_von int;
  v_bis int;
  v_ds int;
  v_we boolean;
begin
  if jsonb_typeof(p_e -> 'kanal') is distinct from 'string' or v_kanal not in ('standard', 'glocke', 'digest', 'still')
     or (p_signal = '*' and v_kanal = 'standard') then
    raise exception 'Entwurf ungültig: Kanal (Glocke, Sammelmeldung oder still)' using errcode = '22023';
  end if;
  if jsonb_typeof(p_e -> 'ruhe') is distinct from 'string' or v_ruhe not in ('standard', 'keine', 'fenster')
     or (p_signal = '*' and v_ruhe = 'standard') then
    raise exception 'Entwurf ungültig: Ruhezeit (keine oder von–bis)' using errcode = '22023';
  end if;
  if v_ruhe = 'fenster' then
    if jsonb_typeof(p_e -> 'ruhe_von') is distinct from 'number' or jsonb_typeof(p_e -> 'ruhe_bis') is distinct from 'number'
       or (p_e ->> 'ruhe_von')::numeric <> trunc((p_e ->> 'ruhe_von')::numeric) or (p_e ->> 'ruhe_bis')::numeric <> trunc((p_e ->> 'ruhe_bis')::numeric)
       or (p_e ->> 'ruhe_von')::numeric not between 0 and 23 or (p_e ->> 'ruhe_bis')::numeric not between 0 and 23
       or (p_e ->> 'ruhe_von')::numeric = (p_e ->> 'ruhe_bis')::numeric then
      raise exception 'Entwurf ungültig: Ruhezeit von–bis in vollen Stunden (0–23, verschieden)' using errcode = '22023';
    end if;
    v_von := (p_e ->> 'ruhe_von')::numeric::int; v_bis := (p_e ->> 'ruhe_bis')::numeric::int;
  elsif coalesce(jsonb_typeof(p_e -> 'ruhe_von'), 'null') <> 'null' or coalesce(jsonb_typeof(p_e -> 'ruhe_bis'), 'null') <> 'null' then
    raise exception 'Entwurf ungültig: von–bis nur mit einer Ruhezeit' using errcode = '22023';
  end if;
  -- « * » seulement : l'heure de la Sammelmeldung (absente = 7) et les jours calmes (absents = non) ; un type : ni l'un ni l'autre
  if p_signal = '*' then
    if coalesce(jsonb_typeof(p_e -> 'digest_stunde'), 'null') = 'null' then v_ds := 7;
    elsif jsonb_typeof(p_e -> 'digest_stunde') <> 'number' or (p_e ->> 'digest_stunde')::numeric <> trunc((p_e ->> 'digest_stunde')::numeric)
          or (p_e ->> 'digest_stunde')::numeric not between 0 and 23 then
      raise exception 'Entwurf ungültig: Uhrzeit der Sammelmeldung in vollen Stunden (0–23)' using errcode = '22023';
    else v_ds := (p_e ->> 'digest_stunde')::numeric::int; end if;
    if coalesce(jsonb_typeof(p_e -> 'wochenende'), 'null') = 'null' then v_we := false;
    elsif jsonb_typeof(p_e -> 'wochenende') <> 'boolean' then
      raise exception 'Entwurf ungültig: Wochenende ja oder nein' using errcode = '22023';
    else v_we := (p_e ->> 'wochenende')::boolean; end if;
  elsif coalesce(jsonb_typeof(p_e -> 'digest_stunde'), 'null') <> 'null' or coalesce(jsonb_typeof(p_e -> 'wochenende'), 'null') <> 'null' then
    raise exception 'Entwurf ungültig: Uhrzeit der Sammelmeldung und Wochenende nur für „alle Signale“' using errcode = '22023';
  end if;
  return jsonb_build_object('kanal', v_kanal, 'ruhe', v_ruhe, 'ruhe_von', v_von, 'ruhe_bis', v_bis, 'digest_stunde', v_ds, 'wochenende', v_we);
end;
$$;
revoke all on function public.netz_signal_kanal_form(text, jsonb) from public, anon, authenticated;
grant execute on function public.netz_signal_kanal_form(text, jsonb) to service_role;

-- ⑥ Übernehmen ------------------------------------------------------------------------------
create or replace function public.netz_signal_kanal_anwenden(p_entwurf jsonb, p_grund text, p_stand int, p_ergebnis jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_signal_kanal_leitung();   -- 55000 (clé AUS) puis 42501
  v_grund text;
  v_signal text;
  v_neu jsonb;
  v_alt jsonb;
  v_version int;
  k text;
begin
  if p_grund is null or length(btrim(p_grund)) not between 3 and 300 then
    raise exception 'Grund fehlt (3–300 Zeichen)' using errcode = '22023';
  end if;
  v_grund := btrim(p_grund);
  if p_entwurf is null or jsonb_typeof(p_entwurf) <> 'object' then
    raise exception 'Entwurf ungültig' using errcode = '22023';
  end if;
  for k in select jsonb_object_keys(p_entwurf) loop
    if k not in ('art', 'signal', 'kanal', 'ruhe', 'ruhe_von', 'ruhe_bis', 'digest_stunde', 'wochenende') then
      raise exception 'Entwurf ungültig: unbekanntes Feld „%“', k using errcode = '22023';
    end if;
  end loop;
  if p_entwurf ->> 'art' is distinct from 'signal_kanal' then
    raise exception 'Entwurf ungültig: nur Kanal und Ruhezeit eines Signals' using errcode = '22023';
  end if;
  -- PAS D'APPLICATION SANS SIMULATION : le résumé du rejeu, du même changement (même garde que netz_reglage_anwenden)
  if p_ergebnis is null or jsonb_typeof(p_ergebnis) <> 'object' or length(p_ergebnis::text) > 4000
     or p_ergebnis ->> 'art' is distinct from 'signal_kanal'
     or coalesce(p_ergebnis ->> 'stichtag', '') !~ '^\d{4}-\d{2}-\d{2}$' or coalesce(p_ergebnis ->> 'von', '') !~ '^\d{4}-\d{2}-\d{2}$' then
    raise exception 'Ohne aktuelle Simulation keine Übernahme' using errcode = '55000';
  end if;
  v_signal := p_entwurf ->> 'signal';
  if jsonb_typeof(p_entwurf -> 'signal') is distinct from 'string'
     or not (v_signal = '*' or (v_signal ~ '^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$'
             and v_signal !~ 'pt_[0-9a-f]{12}|[0-9A-Fa-f]{8}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{4}-?[0-9A-Fa-f]{12}')) then
    raise exception 'Entwurf ungültig: ein Signaltyp (ohne Kennung) oder „alle Signale“' using errcode = '22023';
  end if;
  v_neu := public.netz_signal_kanal_form(v_signal, p_entwurf);   -- 22023
  perform pg_advisory_xact_lock(hashtext('netz_signal_kanal_versionen'));
  perform 1 from public.netz_signal_kanaele s where s.signal = v_signal for update;
  v_alt := public.netz_signal_kanal_zeile(v_signal);
  if p_stand is distinct from (v_alt ->> 'version')::int then
    raise exception 'Kanal oder Ruhezeit wurden inzwischen geändert — bitte erneut simulieren' using errcode = 'PT409';
  end if;
  v_alt := v_alt - 'version';
  if v_neu = v_alt then
    raise exception 'Keine Änderung: das gilt schon' using errcode = '22023';
  end if;
  if coalesce(nullif(v_neu ->> 'kanal', 'standard'), public.netz_signal_kanal_zeile('*') ->> 'kanal') = 'digest'
     and not public.netz_signal_kanal_digest_bereit() then
    raise exception 'Sammelmeldung nicht bereit: der Zustell-Lauf (netz-signal-digest) läuft nicht' using errcode = '55000';
  end if;
  select coalesce(max(version), 0) + 1 into v_version from public.netz_signal_kanal_versionen;
  insert into public.netz_signal_kanal_versionen (version, art, signal, alt, neu, ergebnis, grund, geaendert_von)
  values (v_version, 'anwenden', v_signal, v_alt, v_neu, p_ergebnis, v_grund, v_wer);
  insert into public.netz_signal_kanaele (signal, kanal, ruhe, ruhe_von, ruhe_bis, digest_stunde, wochenende, version, geaendert_am)
  values (v_signal, v_neu ->> 'kanal', v_neu ->> 'ruhe', (v_neu ->> 'ruhe_von')::int, (v_neu ->> 'ruhe_bis')::int, (v_neu ->> 'digest_stunde')::int,
          (v_neu ->> 'wochenende')::boolean, v_version, now())
  on conflict (signal) do update set kanal = excluded.kanal, ruhe = excluded.ruhe, ruhe_von = excluded.ruhe_von, ruhe_bis = excluded.ruhe_bis,
    digest_stunde = excluded.digest_stunde, wochenende = excluded.wochenende, version = excluded.version, geaendert_am = excluded.geaendert_am;
  return jsonb_build_object('version', v_version, 'signal', v_signal) || v_neu;
end;
$$;
revoke all on function public.netz_signal_kanal_anwenden(jsonb, text, int, jsonb) from public, anon;
grant execute on function public.netz_signal_kanal_anwenden(jsonb, text, int, jsonb) to authenticated, service_role;

-- ⑦ Zurücksetzen ----------------------------------------------------------------------------
create or replace function public.netz_signal_kanal_zurueck(p_version int, p_grund text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_signal_kanal_leitung();
  v_grund text;
  v public.netz_signal_kanal_versionen;
  v_jetzt jsonb;
  v_ziel jsonb;
  v_version int;
begin
  if p_grund is null or length(btrim(p_grund)) not between 3 and 300 then
    raise exception 'Grund fehlt (3–300 Zeichen)' using errcode = '22023';
  end if;
  v_grund := btrim(p_grund);
  select * into v from public.netz_signal_kanal_versionen x where x.version = p_version;
  if not found then
    raise exception 'Version unbekannt' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('netz_signal_kanal_versionen'));
  perform 1 from public.netz_signal_kanaele s where s.signal = v.signal for update;
  v_jetzt := public.netz_signal_kanal_zeile(v.signal);
  if (v_jetzt ->> 'version')::int <> v.version or (v_jetzt - 'version') <> v.neu then
    raise exception 'Kanal oder Ruhezeit wurden inzwischen geändert — bitte neu laden' using errcode = 'PT409';
  end if;
  v_ziel := public.netz_signal_kanal_form(v.signal, v.alt);   -- l'avant, tel qu'il a valu (forme rejugée)
  if coalesce(nullif(v_ziel ->> 'kanal', 'standard'), case when v.signal = '*' then null else public.netz_signal_kanal_zeile('*') ->> 'kanal' end) = 'digest'
     and not public.netz_signal_kanal_digest_bereit() then
    raise exception 'Sammelmeldung nicht bereit: der Zustell-Lauf (netz-signal-digest) läuft nicht' using errcode = '55000';
  end if;
  select coalesce(max(version), 0) + 1 into v_version from public.netz_signal_kanal_versionen;
  insert into public.netz_signal_kanal_versionen (version, art, signal, alt, neu, zurueck_auf, ergebnis, grund, geaendert_von)
  values (v_version, 'zurueck', v.signal, v_jetzt - 'version', v_ziel, v.version, null, v_grund, v_wer);
  update public.netz_signal_kanaele s
     set kanal = v_ziel ->> 'kanal', ruhe = v_ziel ->> 'ruhe', ruhe_von = (v_ziel ->> 'ruhe_von')::int, ruhe_bis = (v_ziel ->> 'ruhe_bis')::int,
         digest_stunde = (v_ziel ->> 'digest_stunde')::int, wochenende = (v_ziel ->> 'wochenende')::boolean, version = v_version, geaendert_am = now()
   where s.signal = v.signal;
  return jsonb_build_object('version', v_version, 'signal', v.signal) || v_ziel;
end;
$$;
revoke all on function public.netz_signal_kanal_zurueck(int, text) from public, anon;
grant execute on function public.netz_signal_kanal_zurueck(int, text) to authenticated, service_role;

-- ⑧ lire : l'état en vigueur, l'historique, l'état du digest, les plafonds (lus, jamais changés ici) -----------------------
create or replace function public.netz_signal_kanal_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_wer uuid := public.netz_signal_kanal_leitung();
  w jsonb := public.netz_motor_werte();
begin
  return jsonb_build_object(
    'kanaele', coalesce((select jsonb_agg(jsonb_build_object('signal', k.signal, 'kanal', k.kanal, 'ruhe', k.ruhe, 'ruhe_von', k.ruhe_von,
                          'ruhe_bis', k.ruhe_bis, 'digest_stunde', k.digest_stunde, 'wochenende', k.wochenende, 'version', k.version) order by k.signal)
                 from public.netz_signal_kanaele k), '[]'::jsonb),
    'liste', coalesce((select jsonb_agg(jsonb_build_object('version', x.version, 'art', x.art, 'signal', x.signal, 'alt', x.alt, 'neu', x.neu,
                         'zurueck_auf', x.zurueck_auf, 'ergebnis', x.ergebnis, 'grund', x.grund,
                         'geaendert_am', x.geaendert_am, 'von_ich', x.geaendert_von is not distinct from v_wer,
                         'gilt', k.version is not distinct from x.version)
                         order by x.version desc)
                 from (select * from public.netz_signal_kanal_versionen order by version desc limit 50) x
                 left join public.netz_signal_kanaele k on k.signal = x.signal), '[]'::jsonb),
    'digest', jsonb_build_object('stunde', coalesce((public.netz_signal_kanal_zeile('*') ->> 'digest_stunde')::int, 7), 'bereit', public.netz_signal_kanal_digest_bereit(),
                'offen', (select count(*)::int from public.netz_signal_kanal_zustellung z where z.kanal = 'digest' and z.zugestellt_am is null)),
    'grenzen', jsonb_build_object(
      'max_glocken_pro_empfaenger_tag', case when jsonb_typeof(w -> 'max_glocken_pro_empfaenger_tag') = 'number' then greatest(1, least(50, (w ->> 'max_glocken_pro_empfaenger_tag')::numeric::int)) else 3 end,
      'max_glocken_pro_lauf', case when jsonb_typeof(w -> 'max_glocken_pro_lauf') = 'number' then greatest(0, least(200, (w ->> 'max_glocken_pro_lauf')::numeric::int)) else 10 end));
end;
$$;
revoke all on function public.netz_signal_kanal_lesen() from public, anon;
grant execute on function public.netz_signal_kanal_lesen() to authenticated, service_role;

-- ⑩ le moteur exécute : corps de 20261202000400 À L'OCTET + les lignes « -- lot t6b » (clé AN seulement) ----------------------
create or replace function public.netz_motor_ausfuehren(p_id uuid, p_wer text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  a public.netz_motor_aktionen;
  v public.netz_motor_vorgaenge;
  p public.tagesbericht_netz_vorschlaege;
  u public.netz_motor_uhr;
  v_heute date := public.netz_perf_heute();   -- M9 (02.12) netz-perf : le jour du PASSAGE (hier : tagesbericht_heute())
  v_name text;
  v_neu uuid;
  v_empf uuid[] := '{}'::uuid[];
  v_ergebnis text := 'ausgefuehrt';
  v_lage jsonb;
  v_stufe int;
  v_n int;   -- M9 (01.12) mineure : le nombre de cloches réellement posées (hier : ignoré)
  v_sk jsonb;   -- lot t6b : ce qui vaut pour ce signal (canal, heures calmes) — lu seulement clé AN, moteur seul
  v_kanal text := 'glocke';   -- lot t6b : glocke = hier
  v_ruhe timestamptz;   -- lot t6b : la fin de la fenêtre d'heures calmes, si l'on est dedans
begin
  select * into a from public.netz_motor_aktionen x where x.id = p_id for update;
  if a.id is null then return 'unbekannt'; end if;
  if a.zustand not in ('wartet', 'vorgeschlagen') then return a.zustand; end if;
  if public.netz_motor_testmodus() then return 'testmodus'; end if;   -- mode test : RIEN n'est exécuté
  -- le moteur seul : le niveau est rejugé au moment d'agir (clé stufen éteinte, niveau baissé, garde-fou ajouté)
  if p_wer = 'motor' then
    v_stufe := (public.netz_motor_stufe(a.aktion, a.ablauf_id, a.nr, a.signal) ->> 'stufe')::int;
    if v_stufe < 2 then
      update public.netz_motor_aktionen x
         set zustand = case when v_stufe = 0 then 'hinfaellig' else 'vorgeschlagen' end, stufe = v_stufe, faellig_ab = null,
             erledigt_am = case when v_stufe = 0 then public.netz_perf_jetzt() end,   -- M9 (02.12) netz-perf (hier : now())
             erledigt_von = case when v_stufe = 0 then 'motor' end
       where x.id = a.id;
      return case when v_stufe = 0 then 'hinfaellig' else 'vorgeschlagen' end;
    end if;
  end if;
  if p_wer = 'motor' and a.aktion in ('starten', 'weitergeben', 'erinnern') and public.netz_signal_kanal_an() then   -- lot t6b : le Netz SEUL, un geste qui sonne, clé AN (AUS : rien de plus n'est lu)
    v_sk := public.netz_signal_kanal_von(a.signal);   -- lot t6b
    v_kanal := case when a.aktion = 'erinnern' and coalesce(a.palier, 1) >= 3 then 'glocke' else coalesce(v_sk ->> 'kanal', 'glocke') end;   -- lot t6b : une escalade vers la Leitung / la GF sonne toujours (décision M10 pt 20)
    if v_kanal = 'glocke' then   -- lot t6b : heures calmes — un geste qui SONNERAIT attend la fin de la fenêtre ; rien d'autre n'est écrit
      v_ruhe := public.netz_signal_kanal_ruhe_bis(v_sk, public.netz_perf_jetzt());   -- lot t6b : heures calmes, ou samedi / dimanche si « wochenende »
      if v_ruhe is not null then   -- lot t6b
        update public.netz_motor_aktionen x set faellig_ab = v_ruhe where x.id = a.id;   -- lot t6b
        return 'wartet';   -- lot t6b : il repasse par tout le moteur au premier passage après la fenêtre (plafonds compris)
      end if;   -- lot t6b
    end if;   -- lot t6b
  end if;   -- lot t6b
  select coalesce(x.name, a.ablauf_id) into v_name from public.tagesbericht_ablaeufe x where x.id = a.ablauf_id;
  v_name := coalesce(v_name, a.ablauf_id);
  if a.vorgang_id is not null then
    select * into v from public.netz_motor_vorgaenge x where x.id = a.vorgang_id for update;
  end if;
  if a.vorschlag_id is not null then
    select * into p from public.tagesbericht_netz_vorschlaege x where x.id = a.vorschlag_id;
  end if;

  if a.aktion = 'schliessen' and a.vorgang_id is not null then
    if v.id is null or v.stand <> 'offen' then
      v_ergebnis := 'hinfaellig';
    else
      update public.netz_motor_vorgaenge x set stand = 'geschlossen', geschlossen_am = public.netz_perf_jetzt(), geschlossen_von = p_wer, grund = a.grund   -- M9 (02.12) netz-perf (hier : now())
      
       where x.id = v.id;
      -- RELAIS : seulement après un fait observé (pas quand la raison a disparu), et seulement pour une étape née après
      -- le départ réel (aucun arriéré rattrapé)
      select * into u from public.netz_motor_uhr where id = 1;
      if a.grund in ('erledigt', 'fakt_da') and u.echt_seit is not null and (v.eroeffnet_am >= u.echt_seit or v.herkunft = 'motor') and v.nr < 8 then   -- M9 (01.12) netz-motor-3 B : une étape née d'un départ ou d'un relais (herkunft motor : toujours en réel, jamais un arriéré) relaie même née avant un départ réel repris — sinon une chaîne sans dossier ne s'ouvre plus (hier : née après echt_seit seulement)
        perform public.netz_motor_aktion_anlegen('weitergeben:' || v.id::text || case when v.grund = 'wieder_offen' then ':' || floor(extract(epoch from v.eroeffnet_am))::bigint::text else '' end,   -- M9 (01.12) netz-motor-3 A : une étape rouverte relaie de nouveau (hier : 'weitergeben:<id>', une fois pour toujours)
                                                 'weitergeben', v.id, null, v.ablauf_id, v.nr + 1,
                                                 v.anlass, v.signal, null, null, false);
      end if;
    end if;
  elsif a.aktion = 'schliessen' then
    if p.id is null or p.stand <> 'offen' then v_ergebnis := 'hinfaellig'; end if;
    -- la proposition reste telle quelle (stand) ; tagesbericht_netz_vorschlaege_lesen ne la rend plus (20261201001200)
  elsif a.aktion = 'starten' then
    v_lage := jsonb_build_object('heute', v_heute, 'dossiers', public.netz_motor_dossiers(), 'ereignisse', public.netz_motor_ereignisse());
    if p.id is null or p.stand <> 'offen' or public.netz_motor_fakt_da(p.quelle, p.anlass, v_lage) is false then
      v_ergebnis := 'hinfaellig';
    else
      v_neu := public.netz_motor_vorgang_oeffnen(a.ablauf_id, 1, a.anlass, p.quelle, 'motor', p.id);
      if v_neu is null then
        v_ergebnis := 'hinfaellig';
      else
        v_empf := public.netz_motor_empfaenger(1, (select x.funktion_id from public.netz_motor_vorgaenge x where x.id = v_neu), v_heute);
        update public.netz_motor_aktionen x set vorgang_id = v_neu where x.id = a.id;
      end if;
    end if;
  elsif a.aktion = 'weitergeben' then
    v_neu := public.netz_motor_vorgang_oeffnen(a.ablauf_id, a.nr, a.anlass, a.signal, coalesce(v.herkunft, 'motor'), v.vorschlag_id);
    if v_neu is null then
      v_ergebnis := 'hinfaellig';   -- pas d'étape suivante au modèle, ou déjà suivie (observée au dossier)
    else
      v_empf := public.netz_motor_empfaenger(1, (select x.funktion_id from public.netz_motor_vorgaenge x where x.id = v_neu), v_heute);
    end if;
  elsif a.aktion = 'erinnern' then
    if v.id is null or v.stand <> 'offen' then
      v_ergebnis := 'hinfaellig';
    else
      v_empf := public.netz_motor_empfaenger(a.palier, v.funktion_id, v_heute);
    end if;
  end if;

  if v_ergebnis = 'ausgefuehrt' and a.aktion in ('starten', 'weitergeben', 'erinnern') then
    if cardinality(v_empf) = 0 then
      v_ergebnis := 'kein_empfaenger';
    else
      if v_kanal = 'glocke' then   -- lot t6b : la cloche d'hier (clé AUS, Ja de la Leitung, canal glocke)
      v_n := public.netz_motor_glocke(v_empf, a.id,   -- M9 (01.12) mineure : le nombre est lu (hier : perform)
        'Ablauf „' || v_name || '“ · Schritt ' || coalesce(a.nr, 1)::text,
        case a.aktion
          when 'starten' then 'Das Netz hat diesen Ablauf gestartet — der erste Schritt liegt heute bei dir.'
          when 'weitergeben' then 'Der vorige Schritt ist erledigt — dieser Schritt liegt heute bei dir.'
          else case a.palier
            when 1 then 'Dieser Schritt ist überfällig — bitte erledigen.'
            when 2 then 'Dieser Schritt ist überfällig — du bist als Vertretung gefragt.'
            when 3 then 'Dieser Schritt ist überfällig — zur Kenntnis der Leitung.'
            else 'Dieser Schritt ist überfällig — zur Kenntnis der Geschäftsführung.' end
        end);
      else   -- lot t6b : digest / still — le geste est fait, la cloche immédiate ne part pas ; destinataires et jour écrits comme hier (plafonds inchangés)
        v_n := public.netz_signal_kanal_ablegen(v_empf, a.id, v_kanal);   -- lot t6b
      end if;   -- lot t6b
      if v_n = 0 then v_ergebnis := 'kein_empfaenger'; end if;   -- M9 (01.12) mineure : aucune cloche posée (porte absente) = pas faite, tracée grund ohne_glocke (hier : ausgefuehrt)
    end if;
  end if;
  update public.netz_motor_aktionen x
     set zustand = v_ergebnis, erledigt_am = public.netz_perf_jetzt(), erledigt_von = p_wer,   -- M9 (02.12) netz-perf (hier : now())
         grund = case when v_n = 0 then 'ohne_glocke' else x.grund end,   -- M9 (01.12) mineure (hier : grund inchangé)
         glocken_tag = case when v_n > 0 then v_heute else x.glocken_tag end,   -- M9 (01.12) netz-motor-3 C : le jour de Berlin des cloches posées (plafond par destinataire et par jour) (hier : non tenu)
         empfaenger = case when cardinality(v_empf) > 0 then v_empf end
   where x.id = a.id;
  return v_ergebnis;
end;
$$;
revoke all on function public.netz_motor_ausfuehren(uuid, text) from public, anon, authenticated;
grant execute on function public.netz_motor_ausfuehren(uuid, text) to service_role;
