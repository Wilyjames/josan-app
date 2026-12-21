-- =============================================================================
-- 20261201001000 · NETZ — LE MOTEUR CÔTÉ SERVEUR (concept Josan-Netz §6–§8, étape 5 ; décision Q-A de la
-- propriétaire du 30.11). PARTIE 1/3 : LE SOCLE (tables, réglages, niveaux, garde-fous, faits observés).
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO.
--
-- RIEN NE S'EXÉCUTE À LA POSE. Trois clés read_from NEUVES, toutes AUS (absentes) :
--   netz:motor_1201     le moteur tourne (netz_motor_ticken) ; AUS = il ne lit que la clé et rend {lauf:'aus'}.
--   netz:stufen_1201    les niveaux 2 (automatisch mit Einspruch) et 3 (automatisch) sont honorés ; AUS = tout
--                       niveau est ramené à 1 (le moteur PROPOSE seulement, un humain confirme).
--   netz:testmodus_1201 mode test FORCÉ : tout est calculé et journalisé « simuliert », rien n'est exécuté.
--   En plus, le réglage global `testmodus` vaut TRUE par défaut : il faut l'éteindre EXPRÈS (RPC de réglage,
--   Leitung) pour qu'une action réelle parte. Ordre d'allumage voulu : motor (simulé, 4 semaines) → testmodus false
--   (niveau 1 réel) → stufen (niveaux 2/3, décision écrite + GO M3).
--
-- CE QUE CE FICHIER POSE (rejouable ; aucune donnée existante touchée ; aucun DELETE ; aucun droit sur un objet
-- existant ; tables NEUVES : RLS activée, aucune policy, tout révoqué pour public/anon/authenticated) :
--  ① netz_motor_einstellungen  une ligne (id = 1) : les réglages globaux en jsonb, versionnés (version, qui, quand,
--     pourquoi) ; netz_motor_einstellungen_verlauf garde chaque version précédente (jamais effacée).
--     VALEURS PAR DÉFAUT (netz_motor_standard()) :
--       testmodus            true   (rien d'exécuté tant qu'on ne l'éteint pas)
--       einspruch_stunden    24     délai d'Einspruch du niveau 2 (1…168 heures)
--       stufe_max            3      niveau maximal autorisé (0…3)
--       stufen_standard      { schliessen: 3, erinnern: 3, starten: 2, weitergeben: 2 }  = la répartition Q-A,
--                            PROPOSÉE ; inerte tant que netz:stufen_1201 est AUS (tout ramené à 1)
--       paliers              { erinnerung: 1, vertretung: 2, leitung: 3, gf: 5 }  jours ouvrés RP de retard après
--                            l'échéance de l'étape (rappel au porteur → remplaçant → Leitung → GF)
--       leitung_funktion     "einsatzleitung"  la fonction dont le porteur du jour reçoit le palier « Leitung »
--       max_aktionen_pro_lauf 25 ; max_glocken_pro_lauf 10  (plafonds par passage : jamais de rafale)
--       schritt_ende         {}  conditions de fin configurées : { "<ablauf>#<nr>": { quelle, wenn: da|weg } }
--       schutz_extra         []  éléments ajoutés à la liste des garde-fous (on peut AJOUTER, jamais retirer)
--  ② netz_motor_stufen  le niveau par élément : (art ablauf | schritt | signal, element, aktion alle | starten |
--     schliessen | weitergeben | erinnern) → stufe 0…3. Un déclencheur ramène à 1 tout élément GARDE-FOU (③) et
--     garde la trace (gewollt = le niveau demandé, schutz = la catégorie).
--  ③ netz_motor_schutz(ablauf, nr, signal) — LES GARDE-FOUS §7, CÔTÉ SERVEUR : paie (Lohn, Urlaub, Abwesenheit,
--     Zeitbefund, Stundenzettel, Monatsabschluss), décision sur une personne, signature, client, argent sortant,
--     irréversible ; + schutz_extra. Jugé sur les IDENTIFIANTS (Ablauf, signal, fonction de l'étape) et les titres du
--     modèle — jamais une table de paie. Un faux positif plafonne à 1 : c'est le sens sûr.
--  ④ netz_motor_stufe(aktion, ablauf, nr, signal) — le niveau EFFECTIF : un 0 quelque part = 0 ; sinon le plus
--     précis (signal > étape > Ablauf ; aktion précise > alle) ; sinon stufen_standard ; plafonné par stufe_max ; ramené
--     à 1 si netz:stufen_1201 AUS (sauf en SIMULATION : le mode test montre les niveaux proposés) ; ramené à 1 si
--     garde-fou (toujours, simulation comprise).
--  ⑤ netz_motor_vorgaenge  les étapes que le moteur suit (une par Ablauf, Anlass, étape) : herkunft dossier (un
--     dossier funktion_folge observé dans state:ketten) ou motor (un départ par le moteur) ; porteur désigné par
--     tagesbericht_traeger_am ; échéance en jours ouvrés RP ; fermeture tracée (geschlossen_am, geschlossen_von =
--     'motor' ou l'uuid de la personne, grund). JAMAIS effacée.
--  ⑥ netz_motor_aktionen  le journal ET la file : chaque geste calculé (starten, schliessen, weitergeben, erinnern),
--     une seule fois (schluessel unique : idempotent, une cloche par palier), avec son niveau, son état (vorgeschlagen,
--     wartet, ausgefuehrt, eingespruch, abgelehnt, simuliert, hinfaellig, kein_empfaenger), qui, quand, pourquoi.
--  ⑦ netz_motor_uhr  une ligne : an_seit / echt_seit (LE POINT DE DÉPART : rien de né avant n'est rattrapé),
--     dernier passage, dernier mode, derniers nombres.
--  ⑧ les faits observés : netz_motor_dossiers(), netz_motor_ereignisse(), netz_motor_fakt_da(quelle, anlass, lage)
--     → true (le fait est là), false (il n'est plus là), null (on ne peut pas juger : on ne ferme JAMAIS sur null).
--  ⑨ jours ouvrés RP : netz_motor_werktag, netz_motor_werktage_plus, netz_motor_werktage_seit.
-- PAIE : aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel n'est lue ; ces mots
-- n'apparaissent que comme MOTIFS de garde-fou appliqués aux identifiants.
-- Inverse : supabase/rollback/20261201001000_netz_motor_grund_inverse.sql (JAMAIS JOUÉ D'OFFICE ; refuse 55000 tant
-- qu'une clé est à "an" ou qu'il reste une ligne).
-- Fiches : docs/schalter/netz-motor-1201.md, netz-stufen-1201.md, netz-testmodus-1201.md
-- Banc : src/lib/zwilling/__tests__/netz-motor-1201-pglite.test.js
-- =============================================================================

-- ⓪ pas de garde qui lève : certains bancs rejouent le module en plusieurs temps. Tout est plpgsql/sql résolu à
--    l'appel ; les dépendances (tagesbericht_netz_vorschlaege, tagesbericht_ablaeufe, tagesbericht_traeger_am,
--    notification_upsert) sont vérifiées par to_regclass / to_regprocedure au moment de l'appel.

-- ① ---------------------------------------------------------------------------
create table if not exists public.netz_motor_einstellungen (
  id            int primary key check (id = 1),
  werte         jsonb not null default '{}'::jsonb check (jsonb_typeof(werte) = 'object'),
  version       int not null default 1 check (version >= 1),
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid,
  grund         text check (grund is null or length(grund) <= 300)
);
insert into public.netz_motor_einstellungen (id) values (1) on conflict (id) do nothing;
alter table public.netz_motor_einstellungen enable row level security;
revoke all on public.netz_motor_einstellungen from public, anon, authenticated, service_role;
grant select, update on public.netz_motor_einstellungen to service_role;

create table if not exists public.netz_motor_einstellungen_verlauf (
  id            uuid primary key default gen_random_uuid(),
  version       int not null,
  werte         jsonb not null,
  geaendert_am  timestamptz not null,
  geaendert_von uuid,
  grund         text,
  ersetzt_am    timestamptz not null default now()
);
alter table public.netz_motor_einstellungen_verlauf enable row level security;
revoke all on public.netz_motor_einstellungen_verlauf from public, anon, authenticated, service_role;
grant select, insert on public.netz_motor_einstellungen_verlauf to service_role;

-- ② ---------------------------------------------------------------------------
create table if not exists public.netz_motor_stufen (
  art           text not null check (art in ('ablauf', 'schritt', 'signal')),
  element       text not null check (element ~ '^[A-Za-z0-9_:#./-]{2,160}$'),
  aktion        text not null default 'alle' check (aktion in ('alle', 'starten', 'schliessen', 'weitergeben', 'erinnern')),
  stufe         int  not null check (stufe between 0 and 3),
  gewollt       int  check (gewollt is null or gewollt between 0 and 3),
  schutz        text check (schutz is null or schutz ~ '^[a-z_]{1,30}$'),
  geaendert_am  timestamptz not null default now(),
  geaendert_von uuid,
  grund         text check (grund is null or length(grund) <= 300),
  primary key (art, element, aktion)
);
alter table public.netz_motor_stufen enable row level security;
revoke all on public.netz_motor_stufen from public, anon, authenticated, service_role;
grant select, insert, update on public.netz_motor_stufen to service_role;

-- ⑤ ---------------------------------------------------------------------------
create table if not exists public.netz_motor_vorgaenge (
  id              uuid primary key default gen_random_uuid(),
  ablauf_id       text not null check (ablauf_id ~ '^[a-z0-9_]{2,40}$'),
  nr              int  not null check (nr between 1 and 8),
  anlass          text not null check (anlass ~ '^[A-Za-z0-9_:#./-]{1,200}$'),
  signal          text check (signal is null or signal ~ '^[a-z]+:[A-Za-z0-9_:#./-]{1,120}$'),
  herkunft        text not null check (herkunft in ('dossier', 'motor')),
  funktion_id     text,
  traeger         uuid,
  traeger_art     text check (traeger_art is null or traeger_art in ('haupt', 'vertretung', 'ungedeckt')),
  frist           date,
  vorschlag_id    uuid,
  eroeffnet_am    timestamptz not null default now(),
  stand           text not null default 'offen' check (stand in ('offen', 'geschlossen')),
  geschlossen_am  timestamptz,
  geschlossen_von text check (geschlossen_von is null or geschlossen_von = 'motor'
                    or geschlossen_von ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
  grund           text check (grund is null or grund ~ '^[a-z_]{1,40}$'),
  check ((stand = 'offen') = (geschlossen_am is null))
);
create unique index if not exists netz_motor_vorgaenge_einmal on public.netz_motor_vorgaenge (ablauf_id, anlass, nr);
create index if not exists netz_motor_vorgaenge_offen on public.netz_motor_vorgaenge (eroeffnet_am) where stand = 'offen';
alter table public.netz_motor_vorgaenge enable row level security;
revoke all on public.netz_motor_vorgaenge from public, anon, authenticated, service_role;
grant select, insert, update on public.netz_motor_vorgaenge to service_role;

-- ⑥ ---------------------------------------------------------------------------
create table if not exists public.netz_motor_aktionen (
  id            uuid primary key default gen_random_uuid(),
  schluessel    text not null unique check (length(schluessel) between 3 and 300 and schluessel ~ '^[A-Za-z0-9_:#./-]+$'),
  aktion        text not null check (aktion in ('starten', 'schliessen', 'weitergeben', 'erinnern')),
  vorgang_id    uuid,
  vorschlag_id  uuid,
  ablauf_id     text not null check (ablauf_id ~ '^[a-z0-9_]{2,40}$'),
  nr            int check (nr is null or nr between 1 and 8),
  anlass        text not null,
  signal        text,
  palier        int check (palier is null or palier between 1 and 4),
  grund         text check (grund is null or grund ~ '^[a-z_]{1,40}$'),
  stufe         int not null check (stufe between 0 and 3),
  gewollt       int check (gewollt is null or gewollt between 0 and 3),
  schutz        text check (schutz is null or schutz ~ '^[a-z_]{1,30}$'),
  simuliert     boolean not null default false,
  zustand       text not null check (zustand in ('vorgeschlagen', 'wartet', 'ausgefuehrt', 'eingespruch', 'abgelehnt',
                                                 'simuliert', 'hinfaellig', 'kein_empfaenger')),
  faellig_ab    timestamptz,
  empfaenger    uuid[],
  erstellt_am   timestamptz not null default now(),
  erledigt_am   timestamptz,
  erledigt_von  text check (erledigt_von is null or erledigt_von = 'motor'
                  or erledigt_von ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'),
  check (simuliert = (zustand = 'simuliert'))
);
create index if not exists netz_motor_aktionen_wartet on public.netz_motor_aktionen (faellig_ab) where zustand = 'wartet';
create index if not exists netz_motor_aktionen_vorgang on public.netz_motor_aktionen (vorgang_id, aktion);
create index if not exists netz_motor_aktionen_vorschlag on public.netz_motor_aktionen (vorschlag_id) where vorschlag_id is not null;
alter table public.netz_motor_aktionen enable row level security;
revoke all on public.netz_motor_aktionen from public, anon, authenticated, service_role;
grant select, insert, update on public.netz_motor_aktionen to service_role;

-- ⑦ ---------------------------------------------------------------------------
create table if not exists public.netz_motor_uhr (
  id             int primary key check (id = 1),
  an_seit        timestamptz,
  echt_seit      timestamptz,
  letzter_lauf   timestamptz,
  letzter_modus  text check (letzter_modus is null or letzter_modus in ('test', 'echt')),
  letzte_zaehler jsonb check (letzte_zaehler is null or jsonb_typeof(letzte_zaehler) = 'object')
);
insert into public.netz_motor_uhr (id) values (1) on conflict (id) do nothing;
alter table public.netz_motor_uhr enable row level security;
revoke all on public.netz_motor_uhr from public, anon, authenticated, service_role;
grant select, update on public.netz_motor_uhr to service_role;

do $kl$
begin
  if to_regclass('public.tabellen_klassen') is not null then
    insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
      ('netz_motor_einstellungen', 'system', 'Netz-Motor (01.12) : globale Einstellungen, versioniert.', null, 0),
      ('netz_motor_einstellungen_verlauf', 'system', 'Netz-Motor (01.12) : frühere Versionen der Einstellungen.', null, 0),
      ('netz_motor_stufen', 'system', 'Netz-Motor (01.12) : Automatisierungsstufe je Ablauf, Schritt, Signal.', null, 0),
      ('netz_motor_vorgaenge', 'betrieb', 'Netz-Motor (01.12) : vom Motor verfolgte Schritte (nie gelöscht).', null, 0),
      ('netz_motor_aktionen', 'betrieb', 'Netz-Motor (01.12) : Journal und Warteschlange der Motor-Aktionen.', null, 0),
      ('netz_motor_uhr', 'system', 'Netz-Motor (01.12) : Zustand des Motors (eine Zeile, Startpunkt).', null, 0)
    on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();
  end if;
end
$kl$;

-- les clés ----------------------------------------------------------------------
create or replace function public.netz_motor_schalter(p_cle text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case p_cle
    when 'netz:motor_1201' then coalesce((select c.value ->> 'netz:motor_1201' = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'netz:stufen_1201' then coalesce((select c.value ->> 'netz:stufen_1201' = 'an' from public.app_config c where c.key = 'read_from'), false)
    when 'netz:testmodus_1201' then coalesce((select c.value ->> 'netz:testmodus_1201' = 'an' from public.app_config c where c.key = 'read_from'), false)
    else false end;
$$;
revoke all on function public.netz_motor_schalter(text) from public, anon, authenticated;
grant execute on function public.netz_motor_schalter(text) to service_role;

create or replace function public.netz_motor_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.netz_motor_schalter('netz:motor_1201');
$$;
revoke all on function public.netz_motor_an() from public, anon, authenticated;
grant execute on function public.netz_motor_an() to service_role;

-- ① les réglages ------------------------------------------------------------------
create or replace function public.netz_motor_standard()
returns jsonb
language sql
immutable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'testmodus', true,
    'einspruch_stunden', 24,
    'stufe_max', 3,
    'stufen_standard', jsonb_build_object('schliessen', 3, 'erinnern', 3, 'starten', 2, 'weitergeben', 2),
    'paliers', jsonb_build_object('erinnerung', 1, 'vertretung', 2, 'leitung', 3, 'gf', 5),
    'leitung_funktion', 'einsatzleitung',
    'max_aktionen_pro_lauf', 25,
    'max_glocken_pro_lauf', 10,
    'schritt_ende', '{}'::jsonb,
    'schutz_extra', '[]'::jsonb);
$$;
revoke all on function public.netz_motor_standard() from public, anon, authenticated;
grant execute on function public.netz_motor_standard() to service_role;

-- Les réglages en vigueur : défaut, recouvert par la ligne (les objets imbriqués fusionnés un niveau).
create or replace function public.netz_motor_werte()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  d jsonb := public.netz_motor_standard();
  w jsonb := coalesce((select e.werte from public.netz_motor_einstellungen e where e.id = 1), '{}'::jsonb);
begin
  return d || w
    || jsonb_build_object('stufen_standard', (d -> 'stufen_standard') || coalesce(case when jsonb_typeof(w -> 'stufen_standard') = 'object' then w -> 'stufen_standard' end, '{}'::jsonb),
                          'paliers', (d -> 'paliers') || coalesce(case when jsonb_typeof(w -> 'paliers') = 'object' then w -> 'paliers' end, '{}'::jsonb));
end;
$$;
revoke all on function public.netz_motor_werte() from public, anon, authenticated;
grant execute on function public.netz_motor_werte() to service_role;

-- Mode test : la clé netz:testmodus_1201 = "an", OU le réglage testmodus (vrai par défaut ; tout autre chose que
-- le booléen false = test).
create or replace function public.netz_motor_testmodus()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.netz_motor_schalter('netz:testmodus_1201')
      or (public.netz_motor_werte() -> 'testmodus') is distinct from 'false'::jsonb;
$$;
revoke all on function public.netz_motor_testmodus() from public, anon, authenticated;
grant execute on function public.netz_motor_testmodus() to service_role;

-- ③ les garde-fous --------------------------------------------------------------
-- Rend la catégorie (paie, person, signatur, kunde, geld, irreversibel, extra) ou null.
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
  if jsonb_typeof(v_extra) = 'array' and exists (
       select 1 from jsonb_array_elements_text(v_extra) x
        where x in (p_ablauf, p_ablauf || '#' || p_nr::text, p_signal)) then
    return 'extra';
  end if;
  if v_text ~ '(lohn|urlaub|abwesen|zeitbefund|stundenzettel|monatsabschluss|gehalts?|entgelt)' then return 'paie'; end if;
  if v_text ~ '(abmahn|sanktion|kuendig|entlass|verwarn|einbehalt|retenue|neueinstellung|einstellung|bewerb|austritt|personalakte|disziplin)' then return 'person'; end if;
  if v_text ~ '(unterschrift|unterschreib|signatur|signier)' then return 'signatur'; end if;
  if v_text ~ '(kunde|auftraggeber|angebot|rechnung|nachtrag|ausschreibung|mahnung)' then return 'kunde'; end if;
  if v_text ~ '(zahlung|ueberweis|rueckzahl|auszahl|erstatt|bezahl|kaution|tank|strafzettel|bussgeld|koste[n]|bestellung|einkauf)' then return 'geld'; end if;
  if v_text ~ '(loesch|storno|endgueltig|vernicht|abmeld|stilleg|verschrott|verkauf)' then return 'irreversibel'; end if;
  return null;
end;
$$;
revoke all on function public.netz_motor_schutz(text, int, text) from public, anon, authenticated;
grant execute on function public.netz_motor_schutz(text, int, text) to service_role;

-- Le garde-fou d'un élément de la table des niveaux (art, element).
create or replace function public.netz_motor_schutz_element(p_art text, p_element text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case p_art
    when 'ablauf' then public.netz_motor_schutz(p_element, null, null)
    when 'schritt' then public.netz_motor_schutz(split_part(p_element, '#', 1),
                          case when split_part(p_element, '#', 2) ~ '^[1-8]$' then split_part(p_element, '#', 2)::int end, null)
    when 'signal' then public.netz_motor_schutz(null, null, p_element)
  end;
$$;
revoke all on function public.netz_motor_schutz_element(text, text) from public, anon, authenticated;
grant execute on function public.netz_motor_schutz_element(text, text) to service_role;

-- ② le déclencheur : quoi qu'on écrive, un garde-fou est plafonné à 1 ; la trace reste (gewollt, schutz).
create or replace function public.netz_motor_stufen_schutz()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.schutz := public.netz_motor_schutz_element(new.art, new.element);
  if new.schutz is not null and new.stufe > 1 then
    new.gewollt := new.stufe;
    new.stufe := 1;
  elsif tg_op = 'INSERT' or new.stufe is distinct from old.stufe then
    new.gewollt := null;
  end if;
  return new;
end;
$$;
revoke all on function public.netz_motor_stufen_schutz() from public, anon, authenticated;
create or replace trigger trg_netz_motor_stufen_schutz before insert or update on public.netz_motor_stufen
  for each row execute function public.netz_motor_stufen_schutz();

-- ④ le niveau effectif ------------------------------------------------------------
-- Rend { stufe, gewollt, schutz } : gewollt = le niveau avant les plafonds (pour la trace).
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
                   then greatest(0, least(3, (w #>> array['stufen_standard', p_aktion])::numeric::int)) else 1 end;
    end if;
  end if;
  v_gewollt := v_st;
  v_max := case when jsonb_typeof(w -> 'stufe_max') = 'number' then greatest(0, least(3, (w ->> 'stufe_max')::numeric::int)) else 1 end;
  v_st := least(v_st, v_max);
  -- la simulation (mode test) montre ce que les niveaux PROPOSÉS feraient : elle ne lit pas la clé ; le réel, si
  if not coalesce(p_simulation, false) and not public.netz_motor_schalter('netz:stufen_1201') then
    v_st := least(v_st, 1);
  end if;
  v_schutz := public.netz_motor_schutz(p_ablauf, p_nr, p_signal);
  if v_schutz is not null then
    v_st := least(v_st, 1);
  end if;
  return jsonb_build_object('stufe', v_st, 'gewollt', v_gewollt, 'schutz', v_schutz);
end;
$$;
revoke all on function public.netz_motor_stufe(text, text, int, text, boolean) from public, anon, authenticated;
grant execute on function public.netz_motor_stufe(text, text, int, text, boolean) to service_role;

-- ⑨ jours ouvrés RP -----------------------------------------------------------------
create or replace function public.netz_motor_werktag(p_tag date)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if p_tag is null or extract(isodow from p_tag) >= 6 then return false; end if;
  if to_regprocedure('public.tagesbericht_feiertage_rp(integer)') is null then return true; end if;
  return not (p_tag = any (coalesce(public.tagesbericht_feiertage_rp(extract(year from p_tag)::int), '{}'::date[])));
end;
$$;
revoke all on function public.netz_motor_werktag(date) from public, anon, authenticated;
grant execute on function public.netz_motor_werktag(date) to service_role;

-- Le n-ième jour ouvré APRÈS p_tag (n = 0 : p_tag lui-même s'il est ouvré, sinon le prochain jour ouvré).
create or replace function public.netz_motor_werktage_plus(p_tag date, p_n int)
returns date
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  d date := p_tag;
  n int := greatest(coalesce(p_n, 0), 0);
  i int := 0;
begin
  if d is null then return null; end if;
  while not public.netz_motor_werktag(d) and i < 30 loop d := d + 1; i := i + 1; end loop;
  while n > 0 and i < 400 loop
    d := d + 1; i := i + 1;
    if public.netz_motor_werktag(d) then n := n - 1; end if;
  end loop;
  return d;
end;
$$;
revoke all on function public.netz_motor_werktage_plus(date, int) from public, anon, authenticated;
grant execute on function public.netz_motor_werktage_plus(date, int) to service_role;

-- Le nombre de jours ouvrés dans ]p_von ; p_bis] (0 si p_bis <= p_von ; borné à 400 jours).
create or replace function public.netz_motor_werktage_seit(p_von date, p_bis date)
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select case when p_von is null or p_bis is null or p_bis <= p_von then 0
    else (select count(*)::int from generate_series(p_von + 1, least(p_bis, p_von + 400), interval '1 day') g(t)
           where public.netz_motor_werktag(g.t::date)) end;
$$;
revoke all on function public.netz_motor_werktage_seit(date, date) from public, anon, authenticated;
grant execute on function public.netz_motor_werktage_seit(date, date) to service_role;

-- ⑧ les faits observés --------------------------------------------------------------
-- Les dossiers funktion_folge de state:ketten, sous la forme de tagesbericht_netz_lage (id, modèle, clé d'Anlass,
-- abgebrochen, étapes) — jamais le texte d'Anlass.
create or replace function public.netz_motor_dossiers()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_ketten jsonb;
begin
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then
    v_ketten := '[]'::jsonb;
  end;
  if jsonb_typeof(v_ketten) is distinct from 'array' then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
             'modell', d.v #>> '{kontext,folge,modell,id}',
             'anlass', split_part(d.v ->> 'id', ':', 3),
             'abgebrochen', (d.v -> 'abgebrochen') is not null and jsonb_typeof(d.v -> 'abgebrochen') <> 'null',
             'schritte', coalesce((select jsonb_agg(jsonb_build_object('nr', regexp_replace(s.s ->> 'code', '^folge_', '')::int,
                                                                         'stand', s.s ->> 'stand') order by s.s ->> 'code')
                                     from jsonb_array_elements(case when jsonb_typeof(d.v -> 'schritte') = 'array' then d.v -> 'schritte' else '[]'::jsonb end) s(s)
                                    where (s.s ->> 'code') ~ '^folge_[1-8]$'), '[]'::jsonb)))
           from jsonb_array_elements(v_ketten) d(v)
          where d.v ->> 'kette' = 'funktion_folge'
            and (d.v ->> 'id') ~ '^funktion_folge:[a-z0-9_]{2,40}:[a-z0-9_]{2,40}$'
            and (d.v #>> '{kontext,folge,modell,id}') ~ '^[a-z0-9_]{2,40}$'), '[]'::jsonb);
end;
$$;
revoke all on function public.netz_motor_dossiers() from public, anon, authenticated;
grant execute on function public.netz_motor_dossiers() to service_role;

-- Les faits des groupes D2 (les fonctions tagesbericht_netz_ereignisse_<groupe>, derrière leurs propres clés) :
-- { gelesen: [groupes lisibles], liste: [{typ, objekt}] }. Un groupe absent, éteint ou en erreur n'est PAS lisible :
-- ses faits ne sont jamais jugés absents.
create or replace function public.netz_motor_ereignisse()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  g text;
  r jsonb;
  v_gelesen jsonb := '[]'::jsonb;
  v_liste jsonb := '[]'::jsonb;
begin
  foreach g in array array['fuhrpark', 'rechnung', 'verwaltung', 'projektierung', 'plan'] loop
    if to_regprocedure('public.tagesbericht_netz_ereignisse_' || g || '()') is null then continue; end if;
    begin
      execute format('select public.%I()', 'tagesbericht_netz_ereignisse_' || g) into r;
    exception when others then
      r := null;
    end;
    if jsonb_typeof(r) = 'array' then
      v_gelesen := v_gelesen || to_jsonb(g);
      v_liste := v_liste || coalesce((select jsonb_agg(jsonb_build_object('typ', e ->> 'typ', 'objekt', e ->> 'objekt'))
                                        from jsonb_array_elements(r) e
                                       where jsonb_typeof(e) = 'object' and starts_with(coalesce(e ->> 'typ', ''), g || ':')), '[]'::jsonb);
    end if;
  end loop;
  return jsonb_build_object('gelesen', v_gelesen, 'liste', v_liste);
end;
$$;
revoke all on function public.netz_motor_ereignisse() from public, anon, authenticated;
grant execute on function public.netz_motor_ereignisse() to service_role;

-- Le fait (quelle = « <art>:<typ> », anlass = « <typ>:<objekt> », la forme des propositions de netzLauf) est-il là ?
-- p_lage = { heute, dossiers, ereignisse } (calculée une fois par passage). true / false / null (pas jugeable).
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
    if d is null then return false; end if;
    if (d ->> 'abgebrochen')::boolean then return false; end if;
    if v_art = 'ende' then
      return not exists (select 1 from jsonb_array_elements(d -> 'schritte') s where s ->> 'stand' <> 'erledigt');
    end if;
    return v_nr is not null and v_nr = (select min((s ->> 'nr')::int) from jsonb_array_elements(d -> 'schritte') s where s ->> 'stand' <> 'erledigt');
  end if;
  return null;
end;
$$;
revoke all on function public.netz_motor_fakt_da(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.netz_motor_fakt_da(text, text, jsonb) to service_role;

comment on table public.netz_motor_aktionen is
  'Netz-Motor (01.12) : jede berechnete Aktion einmal (Schlüssel eindeutig), mit Stufe, Zustand, wer, wann, warum. Nie löschen.';
comment on table public.netz_motor_vorgaenge is
  'Netz-Motor (01.12) : vom Motor verfolgte Schritte ; Schließen nur als Spur (geschlossen_am, geschlossen_von, grund). Nie löschen.';
