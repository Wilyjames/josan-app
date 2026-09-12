-- =============================================================================
-- 20260912120000_unterkunft_fahrgemeinschaft_tabellen.sql
-- « il faut que chaque prossessus a sa propre table » — Unterkunft + Fahrgemeinschaft
-- =============================================================================
-- ONZE COULOIRS, AUCUNE TABLE. Les deux modules écrivent aujourd'hui dans onze
-- clefs du magasin app_state :
--   state:unterkunft                    { unterkuenfte:[ {…, betten:[], belegungen:[], zahlungen:[] } ] }
--   state:unterkunft_regeln             { bedarfAbStufe, warnAuslastung, vertragWarnTage }
--   state:unterkunft_vertraege          { vertraege:[…] }
--   state:unterkunft_zahlungen          { zahlungen:[…] }
--   state:unterkunft_zuordnungen        { zuordnungen:[…] }
--   state:fahrgemeinschaft              { fahrten:[ {…, mitfahrer:[] } ] }
--   state:fahrgemeinschaft_papierkorb   [ …fahrten supprimées… ]
--   state:fahrgemeinschaften            { fahrgemeinschaften:[ {…, empfangen:{}, absagen:{} } ] }
--   state:fahrgemeinschaft_vorschlaege  { vorschlaege:[…], stand }
--   state:fahrgemeinschaft_regeln       { … }
--   state:fahrgemeinschaft_probleme     { probleme:[…] }
--
-- CE QUE « SA PROPRE TABLE » NE SUFFIT PAS À RÉGLER. Onze clefs → onze tables
-- d'une ligne chacune, et la collision n'aurait fait que déménager : deux
-- gestes sans rapport (loger Max lundi, encaisser le loyer de mars)
-- continueraient d'écrire la MÊME ligne. Ici UNE LIGNE EST UNE UNITÉ DU
-- MÉTIER : un logement, un lit, une occupation, une affectation, un contrat,
-- une échéance, un encaissement, un seuil, un trajet, un passager, un
-- covoiturage, un participant, une proposition, un problème. Quinze tables
-- pour onze couloirs — parce que quatre couloirs portaient plusieurs métiers
-- dans le même tableau (les lits, les occupations et les encaissements dans
-- le logement ; les passagers dans le trajet ; les participants et leurs
-- réponses dans le covoiturage ; la corbeille dans une seconde clef).
--
-- CE QUE CE FICHIER NE FAIT PAS. Il ne coupe RIEN. app_config.read_from gagne
-- deux domaines, posés à « kv » : l'app continue de lire le magasin, mot pour
-- mot comme aujourd'hui. Le déversement COPIE, il ne déplace pas : les onze
-- clefs restent intactes, donc le retour arrière ne perd rien (§ REPRISE en
-- fin de fichier).
--
-- POURQUOI SI PEU DE CONTRAINTES MÉTIER. Une contrainte que le contenu
-- d'aujourd'hui viole fait échouer le déversement À MI-CHEMIN — et une
-- migration à moitié appliquée ne laisse pas la production intacte. Les
-- règles que l'app applique À SA PORTE (bis ≥ von d'une Zuordnung, motif
-- obligatoire, mois clos) restent à sa porte ; ici on ne contraint que ce que
-- la donnée existante ne peut pas contredire : les types, les clefs, l'unicité.
-- Les occupations, en particulier, n'ont JAMAIS été bornées par l'app
-- (« alerte, jamais blocage », règle 15) : leur table ne les borne pas non plus.
--
-- LA COLONNE `zusatz`. Chaque table en porte une. Le déversement y range tout
-- champ que les colonnes nommées n'ont pas pris. C'est ce qui rend le retour
-- arrière honnête : reconstruire la clef KV depuis la table rend le MÊME objet.
--
-- Idempotente de bout en bout : create table if not exists, create or replace,
-- on conflict, et un déversement qui n'insère que ce qui manque (source_key).
-- =============================================================================


-- ---------------------------------------------------------------------------
-- 0) Deux résolveurs d'identité — la clef KV vers la ligne v2.
--    `maId` et `baustelle` vivent dans le magasin comme un id d'app et comme
--    un NOM. Les tables du socle portent déjà la correspondance : mitarbeiter
--    .source_key (idempotence des scripts KV→tables, §6) et baustellen.name.
--    Le doute ne fabrique jamais un faux lien : on rend null, et le nom reste
--    écrit en clair dans la ligne.
-- ---------------------------------------------------------------------------
create or replace function public.kv_mitarbeiter_id(p_quelle text)
returns uuid
language sql stable
security definer set search_path = public, pg_temp
as $$
  -- Le CASE garde le cast : un maId qui n'est pas un uuid ne doit pas faire
  -- LEVER la fonction, il doit rendre « je ne sais pas ».
  select coalesce(
    (select m.id from public.mitarbeiter m
      where m.source_key = p_quelle limit 1),
    case when p_quelle ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
         then (select m.id from public.mitarbeiter m where m.id = p_quelle::uuid limit 1)
    end
  )
$$;

-- Un nom de chantier qui désigne DEUX Baustellen ne désigne rien : on rend
-- null, et le nom reste écrit en clair dans la colonne `baustelle`.
create or replace function public.kv_baustelle_id(p_name text)
returns uuid
language sql stable
security definer set search_path = public, pg_temp
as $$
  select case when count(*) = 1 then (array_agg(b.id))[1] end
    from public.baustellen b
   where btrim(coalesce(p_name, '')) <> ''
     and lower(btrim(b.name)) = lower(btrim(coalesce(p_name, '')))
$$;

grant execute on function public.kv_mitarbeiter_id(text) to authenticated, service_role;
grant execute on function public.kv_baustelle_id(text)  to authenticated, service_role;


-- ═══════════════════════════════════════════════════════════════════════════
--  A — UNTERKUNFT (cahier §9, Konzept 07.08 §5A à §5D, §17)
-- ═══════════════════════════════════════════════════════════════════════════

-- ---------------------------------------------------------------------------
-- A1) unterkuenfte — UNE LIGNE = UN LOGEMENT.
--     Collision supprimée : `state:unterkunft` portait TOUT le parc dans une
--     valeur. Renommer une maison et loger quelqu'un dans une autre écrivaient
--     la même ligne ; le dernier arrivé gagnait tout le tableau.
-- ---------------------------------------------------------------------------
create table if not exists public.unterkuenfte (
  id               uuid primary key default gen_random_uuid(),
  source_key       text unique,                    -- l'id KV (idempotence du déversement)
  name             text not null,
  adresse          text,
  baustelle        text,                           -- le nom, tel que le magasin l'écrit
  baustelle_id     uuid references public.baustellen (id) on delete set null,
  typ              text,
  entfernung_km    numeric,
  plaetze          int not null default 0,
  kosten_monat     numeric(12,2) not null default 0,
  vertrags_beginn  date,
  vertrags_ende    date,
  kontakt          text,
  eigentuemer      text,
  telefon          text,
  email            text,
  verfuegbar_von   date,
  verfuegbar_bis   date,
  status           text not null default 'Aktiv',  -- Aktiv | Nicht verfügbar | Beendet (§5A)
  notiz            text,
  dateien          jsonb not null default '[]'::jsonb,
  zusatz           jsonb not null default '{}'::jsonb,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  created_by       uuid references public.profiles (id),
  deleted_at       timestamptz
);
create index if not exists unterkuenfte_status_idx    on public.unterkuenfte (status);
create index if not exists unterkuenfte_baustelle_idx on public.unterkuenfte (baustelle_id);
comment on table public.unterkuenfte is
  'Un logement. Remplace state:unterkunft (enveloppe {unterkuenfte:[…]}). Les lits, les occupations et les encaissements qui y étaient imbriqués ont leur propre table.';

-- ---------------------------------------------------------------------------
-- A2) unterkunft_betten — UNE LIGNE = UN LIT NOMMÉ (décision C1 du 04.09).
--     Collision supprimée : `betten:[ "B1","B2" ]` vivait dans la valeur du
--     parc entier. Nommer un lit réécrivait tout le magasin — et le conflit
--     « B3 belegt » se calcule lit par lit, pas parc par parc.
--     Sans saisie, la maison garde ses B1…B{plaetze} dérivés à la lecture :
--     cette table n'a donc pas à être remplie pour que l'écran soit juste.
-- ---------------------------------------------------------------------------
create table if not exists public.unterkunft_betten (
  id            uuid primary key default gen_random_uuid(),
  source_key    text unique,                       -- 'ukb:<unterkunftId KV>:<nom>'
  unterkunft_id uuid not null references public.unterkuenfte (id) on delete cascade,
  name          text not null,
  position      int,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  created_by    uuid references public.profiles (id),
  constraint unterkunft_bett_je_haus unique (unterkunft_id, name)
);
create index if not exists unterkunft_betten_haus_idx on public.unterkunft_betten (unterkunft_id, position);

-- ---------------------------------------------------------------------------
-- A3) unterkunft_belegungen — UNE LIGNE = UNE OCCUPATION (un homme, une
--     maison, un lit, une période).
--     Collision supprimée : loger Max lundi et faire sortir Ali mardi
--     écrivaient la même valeur (`state:unterkunft`) ; deux écrans ouverts,
--     et l'un des deux séjours disparaissait sans un mot.
--     mitarbeiter_id est NULLABLE À DESSEIN : le module sait loger quelqu'un
--     qui n'a pas de compte (avis « Belegung ohne Mitarbeiter-Konto », n°359).
--     Aucune borne bis ≥ von ici : `belegen` n'en pose pas non plus (règle 15).
-- ---------------------------------------------------------------------------
create table if not exists public.unterkunft_belegungen (
  id             uuid primary key default gen_random_uuid(),
  source_key     text unique,                      -- l'id KV de la Belegung
  unterkunft_id  uuid not null references public.unterkuenfte (id) on delete cascade,
  bett_id        uuid references public.unterkunft_betten (id) on delete set null,
  bett           text,                             -- le lit tel qu'il a été saisi (libre)
  mitarbeiter_id uuid references public.mitarbeiter (id) on delete set null,
  ma_quelle_id   text,                             -- le maId du magasin, gardé tel quel
  name           text,
  von            date not null,
  bis            date,                             -- null = séjour ouvert
  zusatz         jsonb not null default '{}'::jsonb,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  created_by     uuid references public.profiles (id)
);
create index if not exists unterkunft_belegungen_haus_idx on public.unterkunft_belegungen (unterkunft_id, von desc);
create index if not exists unterkunft_belegungen_ma_idx   on public.unterkunft_belegungen (mitarbeiter_id, von desc);
create index if not exists unterkunft_belegungen_bett_idx on public.unterkunft_belegungen (bett_id, von desc);
comment on column public.unterkunft_belegungen.mitarbeiter_id is
  'Nullable : le module loge aussi quelqu''un sans compte — c''est ce cas-là que l''avis « Belegung ohne Mitarbeiter-Konto » signale (n°359). Un lien absent n''est pas une erreur.';

-- ---------------------------------------------------------------------------
-- A4) unterkunft_zuordnungen — UNE LIGNE = UNE AFFECTATION Baustelle ↔
--     Unterkunft sur une période (Konzept 07.08 §5B).
--     Collision supprimée : `state:unterkunft_zuordnungen` portait toutes les
--     affectations de tous les chantiers ; clore l'une écrasait la création
--     d'une autre. La part manuelle du loyer (`anteil_prozent`) se décide
--     affectation par affectation — elle ne peut pas vivre dans un tableau
--     que deux écrans réécrivent en entier.
-- ---------------------------------------------------------------------------
create table if not exists public.unterkunft_zuordnungen (
  id                  uuid primary key default gen_random_uuid(),
  source_key          text unique,
  unterkunft_id       uuid not null references public.unterkuenfte (id) on delete cascade,
  baustelle           text not null,
  baustelle_id        uuid references public.baustellen (id) on delete set null,
  von                 date not null,
  bis                 date,
  geplant             int not null default 0,
  tatsaechlich        int not null default 0,
  anteil_prozent      numeric(6,2),                -- Q24 : part ABSOLUE du loyer, null = calcul par nuitées
  quelle              text not null default 'manuell',
  beendet             boolean not null default false,
  beendet_vorher_bis  date,                        -- le terme d'AVANT la clôture (wiederOeffnen)
  notiz               text,
  zusatz              jsonb not null default '{}'::jsonb,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  created_by          uuid references public.profiles (id),
  constraint unterkunft_zuordnung_quelle check (quelle in ('manuell', 'einsatzplanung'))
);
create index if not exists unterkunft_zuordnungen_haus_idx      on public.unterkunft_zuordnungen (unterkunft_id, von desc);
create index if not exists unterkunft_zuordnungen_baustelle_idx on public.unterkunft_zuordnungen (baustelle_id);
create index if not exists unterkunft_zuordnungen_offen_idx     on public.unterkunft_zuordnungen (beendet, von desc);

-- ---------------------------------------------------------------------------
-- A5) unterkunft_vertraege — UNE LIGNE = UN CONTRAT DE LOCATION (§5C).
--     Collision supprimée : tous les contrats dans une valeur. Règle 13 : un
--     contrat ne se supprime pas — il se termine. La table n'a donc AUCUN
--     chemin de suppression pour le client (pas de policy delete, §RLS).
-- ---------------------------------------------------------------------------
create table if not exists public.unterkunft_vertraege (
  id                     uuid primary key default gen_random_uuid(),
  source_key             text unique,
  unterkunft_id          uuid not null references public.unterkuenfte (id),  -- NO ACTION : un contrat (de l'argent) ne part pas en silence
  partner                text,
  von                    date not null,
  bis                    date,
  betrag                 numeric(12,2) not null default 0,
  nebenkosten            numeric(12,2) not null default 0,
  kaution                numeric(12,2) not null default 0,
  zyklus                 text not null default 'monatlich',
  kuendigungsfrist_tage  int not null default 0,
  status                 text not null default 'Aktiv',
  beendet_vorher_bis     date,
  notiz                  text,
  dateien                jsonb not null default '[]'::jsonb,
  zusatz                 jsonb not null default '{}'::jsonb,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  created_by             uuid references public.profiles (id),
  constraint unterkunft_vertrag_status check (status in ('Aktiv', 'Beendet'))
);
create index if not exists unterkunft_vertraege_haus_idx   on public.unterkunft_vertraege (unterkunft_id, von desc);
create index if not exists unterkunft_vertraege_status_idx on public.unterkunft_vertraege (status, bis);
comment on table public.unterkunft_vertraege is
  'Un contrat de location. Règle 13 : il ne se supprime pas, il se termine (status=Beendet) et reste lisible — aucune policy DELETE pour le client.';

-- ---------------------------------------------------------------------------
-- A6) unterkunft_zahlungen — UNE LIGNE = UNE ÉCHÉANCE (un contrat, un mois) :
--     le Soll dû et le Ist encaissé (§5D).
--     Collision supprimée : toutes les échéances de tous les contrats dans une
--     valeur — encaisser mars écrasait la mise en clarification d'avril.
--     L'id déterministe du magasin (uz:<vertragId>:<monat>) devient une vraie
--     unicité : regénérer un plan ne fabrique plus de doublon (règle 19).
-- ---------------------------------------------------------------------------
create table if not exists public.unterkunft_zahlungen (
  id                uuid primary key default gen_random_uuid(),
  source_key        text unique,                   -- 'uz:<vertragId>:<monat>' ou l'id libre
  unterkunft_id     uuid references public.unterkuenfte (id),
  vertrag_id        uuid references public.unterkunft_vertraege (id),
  monat             text,                          -- 'YYYY-MM'
  faellig_am        date,
  betrag_soll       numeric(12,2) not null default 0,
  betrag_ist        numeric(12,2) not null default 0,
  bezahlt_am        date,
  status            text,                          -- null | 'In Klärung' (une DÉCISION, posée et levée)
  notiz             text,
  korrigiert_von    text,
  korrigiert_grund  text,
  korrigiert_am     timestamptz,
  zusatz            jsonb not null default '{}'::jsonb,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  created_by        uuid references public.profiles (id),
  constraint unterkunft_zahlung_status check (status is null or status = 'In Klärung'),
  constraint unterkunft_zahlung_vertrag_monat unique (vertrag_id, monat)
);
create index if not exists unterkunft_zahlungen_monat_idx   on public.unterkunft_zahlungen (monat);
create index if not exists unterkunft_zahlungen_faellig_idx on public.unterkunft_zahlungen (faellig_am);
create index if not exists unterkunft_zahlungen_haus_idx    on public.unterkunft_zahlungen (unterkunft_id, monat);

-- ---------------------------------------------------------------------------
-- A7) unterkunft_zahlungseingaenge — UNE LIGNE = UN ENCAISSEMENT.
--     Le magasin en connaît deux formes : les versements saisis SUR LA MAISON
--     (`state:unterkunft` → unterkuenfte[].zahlungen, `zahlungErfassen`) et
--     l'addition muette dans `betragIst` d'une échéance (`erfassen`).
--     Collision supprimée : un encaissement saisi sur la maison écrivait la
--     valeur du PARC — un loyer reçu et une occupation notée au même instant
--     se mangeaient l'un l'autre. Ici un euro reçu est une ligne, datée,
--     signée, rattachée à sa maison et, quand elle existe, à son échéance.
--     L'échéance garde `betrag_ist` : c'est l'invariant que l'app lit déjà.
-- ---------------------------------------------------------------------------
create table if not exists public.unterkunft_zahlungseingaenge (
  id             uuid primary key default gen_random_uuid(),
  source_key     text unique,
  unterkunft_id  uuid references public.unterkuenfte (id) on delete cascade,
  zahlung_id     uuid references public.unterkunft_zahlungen (id) on delete set null,
  monat          text,
  betrag         numeric(12,2) not null,
  bezahlt_am     date,
  notiz          text,
  akteur         text,
  zusatz         jsonb not null default '{}'::jsonb,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  created_by     uuid references public.profiles (id)
);
create index if not exists unterkunft_zahlungseingaenge_haus_idx  on public.unterkunft_zahlungseingaenge (unterkunft_id, bezahlt_am desc);
create index if not exists unterkunft_zahlungseingaenge_monat_idx on public.unterkunft_zahlungseingaenge (monat);

-- ---------------------------------------------------------------------------
-- A8) unterkunft_regeln — UNE LIGNE = UN SEUIL (§17 : rien codé en dur).
--     Collision supprimée : les trois seuils vivaient dans UNE valeur ;
--     régler le taux d'alerte et le préavis de contrat depuis deux écrans
--     n'en gardait qu'un. Une valeur absente = le standard du module
--     (`REGELN_STANDARD`) : la table n'a pas besoin d'être remplie.
-- ---------------------------------------------------------------------------
create table if not exists public.unterkunft_regeln (
  schluessel     text primary key,
  wert           jsonb not null,
  geaendert_von  uuid references public.profiles (id),
  geaendert_am   timestamptz not null default now()
);
comment on table public.unterkunft_regeln is
  'Un seuil par ligne (bedarfAbStufe, warnAuslastung, vertragWarnTage). Une clef absente = le standard du module.';


-- ═══════════════════════════════════════════════════════════════════════════
--  B — FAHRGEMEINSCHAFT (cahier §11 à §23)
-- ═══════════════════════════════════════════════════════════════════════════

-- ---------------------------------------------------------------------------
-- B1) fahrgemeinschaft_fahrten — UNE LIGNE = UN TRAJET (un jour, un chantier,
--     un conducteur, un véhicule).
--     Collision supprimée : `state:fahrgemeinschaft` portait TOUS les trajets ;
--     et la corbeille (`state:fahrgemeinschaft_papierkorb`) était une SECONDE
--     clef qu'il fallait tenir d'accord avec la première — une pièce pouvait
--     manquer des deux, ou figurer dans les deux. Ici la suppression est un
--     état de la ligne (geloescht_am) : la corbeille est une lecture, pas un
--     second magasin, et une restauration ne peut plus fabriquer un doublon.
-- ---------------------------------------------------------------------------
create table if not exists public.fahrgemeinschaft_fahrten (
  id                   uuid primary key default gen_random_uuid(),
  source_key           text unique,
  datum                date not null,
  baustelle            text not null,
  baustelle_id         uuid references public.baustellen (id) on delete set null,
  abfahrt_ort          text,
  abfahrt_zeit         text,
  ziel_ort             text,
  fahrzeug_id          uuid references public.fahrzeuge (id) on delete set null,
  fahrzeug_quelle      text,                       -- 'privat' ou l'id KV non résolu
  fahrer_id            uuid references public.mitarbeiter (id) on delete set null,
  fahrer_quelle_id     text,
  fahrer_name          text,
  plaetze              int not null default 0,
  mehrfahrzeug_grund   text,                       -- Bloc 25 : Pflicht dès le 2e véhicule du jour
  zusatz               jsonb not null default '{}'::jsonb,
  geloescht_am         timestamptz,                -- la corbeille du 04.09, dans la pièce elle-même
  geloescht_von        text,
  geloescht_grund      text,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  created_by           uuid references public.profiles (id)
);
create index if not exists fg_fahrten_tag_idx  on public.fahrgemeinschaft_fahrten (datum desc, baustelle);
create index if not exists fg_fahrten_korb_idx on public.fahrgemeinschaft_fahrten (geloescht_am desc) where geloescht_am is not null;
create index if not exists fg_fahrten_aktiv_idx on public.fahrgemeinschaft_fahrten (datum desc) where geloescht_am is null;
comment on column public.fahrgemeinschaft_fahrten.geloescht_am is
  'La corbeille (state:fahrgemeinschaft_papierkorb) devient un état de la pièce : une Fahrt est une preuve (qui était dans quelle voiture), elle ne part pas dans un filter sec — et elle ne vit plus dans deux magasins à la fois.';

-- ---------------------------------------------------------------------------
-- B2) fahrgemeinschaft_fahrt_mitfahrer — UNE LIGNE = UN PASSAGER DANS UN
--     TRAJET.
--     Collision supprimée : monter et descendre réécrivaient le tableau
--     `mitfahrer` du trajet, donc la valeur de TOUS les trajets. Deux hommes
--     qui montent au même instant dans deux voitures différentes : l'un des
--     deux n'était jamais monté. L'unicité (fahrt, personne) remplace le
--     test « déjà assis ? » fait à la main dans le magasin.
-- ---------------------------------------------------------------------------
create table if not exists public.fahrgemeinschaft_fahrt_mitfahrer (
  id             uuid primary key default gen_random_uuid(),
  fahrt_id       uuid not null references public.fahrgemeinschaft_fahrten (id) on delete cascade,
  mitarbeiter_id uuid references public.mitarbeiter (id) on delete set null,
  ma_quelle_id   text,
  name           text,
  name_norm      text generated always as (lower(btrim(coalesce(name, '')))) stored,
  zusatz         jsonb not null default '{}'::jsonb,
  created_at     timestamptz not null default now(),
  created_by     uuid references public.profiles (id)
);
create unique index if not exists fg_fahrt_mitfahrer_konto_idx on public.fahrgemeinschaft_fahrt_mitfahrer (fahrt_id, mitarbeiter_id) where mitarbeiter_id is not null;
create unique index if not exists fg_fahrt_mitfahrer_name_idx  on public.fahrgemeinschaft_fahrt_mitfahrer (fahrt_id, name_norm)      where mitarbeiter_id is null and name_norm <> '';
create index if not exists fg_fahrt_mitfahrer_ma_idx on public.fahrgemeinschaft_fahrt_mitfahrer (mitarbeiter_id);

-- ---------------------------------------------------------------------------
-- B3) fahrgemeinschaften — UNE LIGNE = UN COVOITURAGE TRAITÉ (§11) : le
--     Vorschlag devenu décision, avec son cycle Bestätigt / Abgelehnt /
--     Änderung erforderlich / Problem / Beendet.
--     Collision supprimée : `state:fahrgemeinschaften` portait TOUS les
--     covoiturages de tous les jours. Confirmer celui de lundi et marquer
--     « durchgeführt » celui de mardi écrivaient la même valeur ; et l'
--     `empfangen:{}` de chaque homme y était réécrit à chaque fois (voir B4).
-- ---------------------------------------------------------------------------
create table if not exists public.fahrgemeinschaften (
  id                     uuid primary key default gen_random_uuid(),
  source_key             text unique,
  datum                  date not null,
  baustelle              text not null,
  baustelle_id           uuid references public.baustellen (id) on delete set null,
  uhrzeit                text,
  abfahrt_zeit           text,
  abfahrt_empfohlen      text,
  fahrzeug_id            uuid references public.fahrzeuge (id) on delete set null,
  fahrzeug_quelle        text,
  fahrzeug_art           text,                     -- 'dienst' | 'privat'
  kennzeichen            text,
  plaetze                int not null default 0,
  treffpunkt             text,                     -- §12 : remplace les adresses privées
  unterkunft_id          uuid references public.unterkuenfte (id) on delete set null,
  unterkunft_name        text,
  status                 text not null default 'Vorschlag',
  ablehn_grund           text,
  durchgefuehrt          boolean not null default false,
  quelle_vorschlag_id    text,
  bestaetigt_von         text,
  abgelehnt_von          text,
  km_referenz            numeric,
  km_fahrgemeinschaft    numeric,
  km_ersparnis           numeric,
  umweg_gesamt           numeric,
  liter                  numeric,
  betrag                 numeric(12,2),
  zusatz                 jsonb not null default '{}'::jsonb,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  created_by             uuid references public.profiles (id),
  constraint fahrgemeinschaft_status check (
    status in ('Vorschlag', 'Bestätigt', 'Abgelehnt', 'Änderung erforderlich', 'Problem', 'Beendet')
  )
);
create index if not exists fahrgemeinschaften_tag_idx    on public.fahrgemeinschaften (datum desc, baustelle);
create index if not exists fahrgemeinschaften_status_idx on public.fahrgemeinschaften (status, datum desc);

-- ---------------------------------------------------------------------------
-- B4) fahrgemeinschaft_teilnehmer — UNE LIGNE = UNE PERSONNE DANS UN
--     COVOITURAGE, conducteur compris, AVEC SA RÉPONSE.
--     Collision supprimée, et c'est la pire des onze : `empfangen`,
--     `absagen` et `empfangZurueckgezogen` étaient TROIS dictionnaires dans
--     le MÊME objet, lui-même dans le MÊME tableau que tous les autres
--     covoiturages. Deux hommes qui répondent « ich komme » à la même seconde
--     depuis leur téléphone : le second effaçait le premier, et le conducteur
--     attendait au Treffpunkt quelqu'un qui avait pourtant répondu.
--     Ici chaque homme a SA ligne : sa réponse n'écrit que la sienne.
-- ---------------------------------------------------------------------------
create table if not exists public.fahrgemeinschaft_teilnehmer (
  id                           uuid primary key default gen_random_uuid(),
  fahrgemeinschaft_id          uuid not null references public.fahrgemeinschaften (id) on delete cascade,
  rolle                        text not null,      -- 'fahrer' | 'mitfahrer'
  mitarbeiter_id               uuid references public.mitarbeiter (id) on delete set null,
  ma_quelle_id                 text,
  name                         text,
  name_norm                    text generated always as (lower(btrim(coalesce(name, '')))) stored,
  start_quelle                 text,                -- 'unterkunft' | 'wohnort' | 'manuell' (JAMAIS l'adresse, §12)
  unterkunft_name              text,
  umweg_km                     numeric,
  von                          text,                -- l'heure de prise de service, telle que le plan la donne
  empfang_am                   timestamptz,         -- §22 : « ich komme »
  empfang_zurueckgezogen_am    timestamptz,
  empfang_zurueckgezogen_grund text,
  empfang_zurueckgezogen_von   text,
  absage_am                    timestamptz,         -- « kann nicht mitfahren » (VT2609)
  absage_grund                 text,
  absage_von                   text,
  zusatz                       jsonb not null default '{}'::jsonb,
  created_at                   timestamptz not null default now(),
  updated_at                   timestamptz not null default now(),
  created_by                   uuid references public.profiles (id),
  constraint fg_teilnehmer_rolle check (rolle in ('fahrer', 'mitfahrer'))
);
create unique index if not exists fg_teilnehmer_konto_idx on public.fahrgemeinschaft_teilnehmer (fahrgemeinschaft_id, mitarbeiter_id) where mitarbeiter_id is not null;
create unique index if not exists fg_teilnehmer_name_idx  on public.fahrgemeinschaft_teilnehmer (fahrgemeinschaft_id, name_norm)      where mitarbeiter_id is null and name_norm <> '';
create index if not exists fg_teilnehmer_ma_idx on public.fahrgemeinschaft_teilnehmer (mitarbeiter_id);
comment on column public.fahrgemeinschaft_teilnehmer.start_quelle is
  '§12 : le dossier validé ne transporte AUCUNE adresse privée. On garde d''où part la personne (Unterkunft / domicile / point manuel), jamais où elle habite.';

-- ---------------------------------------------------------------------------
-- B5) fahrgemeinschaft_vorschlaege — UNE LIGNE = UNE PROPOSITION CALCULÉE
--     (un jour × un chantier × un conducteur), id déterministe du magasin.
--     Collision supprimée : l'analyse d'UN chantier réécrivait la valeur qui
--     portait les propositions de TOUS les chantiers et de tous les jours —
--     deux analyses lancées de deux écrans, et l'une des deux n'existait plus.
--     Le tableau des passagers reste en jsonb, et c'est délibéré : une
--     proposition est un CALCUL remplacé en entier, jamais un objet qu'on
--     modifie personne par personne. Le geste par personne, lui, n'existe
--     qu'après la confirmation — et il a sa table (B4).
-- ---------------------------------------------------------------------------
create table if not exists public.fahrgemeinschaft_vorschlaege (
  id              uuid primary key default gen_random_uuid(),
  source_key      text unique,                     -- 'fgv:<datum>:<baustelle>:<fahrer>'
  datum           date not null,
  baustelle       text not null,
  baustelle_slug  text not null,                   -- la graphie qui sert au remplacement
  baustelle_id    uuid references public.baustellen (id) on delete set null,
  fahrer_id       uuid references public.mitarbeiter (id) on delete set null,
  fahrer_quelle_id text,
  fahrer_name     text,
  fahrzeug_id     uuid references public.fahrzeuge (id) on delete set null,
  fahrzeug_quelle text,
  fahrzeug_art    text,
  kennzeichen     text,
  plaetze         int not null default 0,
  mitfahrer       jsonb not null default '[]'::jsonb,
  treffpunkt      text,
  unterkunft_name text,
  km_ersparnis    numeric,
  umweg_gesamt    numeric,
  betrag          numeric(12,2),
  simulation      boolean not null default false,  -- §4 : contient des Schichten non confirmées
  status          text not null default 'Vorschlag',
  berechnet_am    timestamptz not null default now(),
  zusatz          jsonb not null default '{}'::jsonb,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  created_by      uuid references public.profiles (id)
);
create index if not exists fg_vorschlaege_tag_idx on public.fahrgemeinschaft_vorschlaege (datum desc, baustelle_slug);

-- ---------------------------------------------------------------------------
-- B6) fahrgemeinschaft_regeln — UNE LIGNE = UN RÉGLAGE (§23c).
--     Collision supprimée : neuf seuils dans une valeur ; changer le prix du
--     carburant et la tolérance horaire depuis deux écrans n'en gardait qu'un.
-- ---------------------------------------------------------------------------
create table if not exists public.fahrgemeinschaft_regeln (
  schluessel     text primary key,
  wert           jsonb not null,
  geaendert_von  uuid references public.profiles (id),
  geaendert_am   timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- B7) fahrgemeinschaft_probleme — UNE LIGNE = UN CAS QUI ATTEND UNE DÉCISION
--     HUMAINE (§19.3 : ouvert → clarifié → rouvert, jamais perdu).
--     Collision supprimée : tous les cas dans une valeur — clarifier l'un
--     pendant qu'un autre s'ouvre, et le nouveau disparaissait avant d'avoir
--     été lu. L'unicité partielle remplace le « le même problème ouvert ne
--     s'empile pas » que le magasin faisait à la main.
-- ---------------------------------------------------------------------------
create table if not exists public.fahrgemeinschaft_probleme (
  id                       uuid primary key default gen_random_uuid(),
  source_key               text unique,
  fahrgemeinschaft_id      uuid references public.fahrgemeinschaften (id) on delete set null,
  fg_quelle_id             text,
  typ                      text not null default 'sonstiges',
  beschreibung             text not null,   -- le libellé du cas (KV : `text`) ; renommé ici, « text » est aussi un type
  status                   text not null default 'offen',
  von                      text,
  geklaert_am              timestamptz,
  wieder_geoeffnet_am      timestamptz,
  wieder_geoeffnet_von     text,
  wieder_geoeffnet_grund   text,
  zusatz                   jsonb not null default '{}'::jsonb,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now(),
  created_by               uuid references public.profiles (id),
  constraint fg_problem_status check (status in ('offen', 'geklaert'))
);
create index if not exists fg_probleme_offen_idx on public.fahrgemeinschaft_probleme (status, created_at desc);
create unique index if not exists fg_probleme_kein_stapel_idx
  on public.fahrgemeinschaft_probleme (coalesce(fahrgemeinschaft_id::text, coalesce(fg_quelle_id, '-')), typ, md5(beschreibung))
  where status = 'offen';


-- ---------------------------------------------------------------------------
-- C) Triggers techniques — updated_at, created_by, audit.
--    L'audit (audit_zeile → event_log) est posé sur ce qui porte de l'ARGENT
--    ou une PREUVE : contrats, échéances, encaissements, occupations, trajets
--    et covoiturages. Pas sur les seuils (déjà journalisés par l'app) ni sur
--    les propositions (un calcul rejoué à chaque changement de planning
--    noierait le journal).
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'unterkuenfte', 'unterkunft_betten', 'unterkunft_belegungen',
    'unterkunft_zuordnungen', 'unterkunft_vertraege', 'unterkunft_zahlungen',
    'unterkunft_zahlungseingaenge',
    'fahrgemeinschaft_fahrten', 'fahrgemeinschaften',
    'fahrgemeinschaft_teilnehmer', 'fahrgemeinschaft_vorschlaege',
    'fahrgemeinschaft_probleme'
  ] loop
    execute format('drop trigger if exists trg_90_updated_at on public.%I', t);
    execute format('create trigger trg_90_updated_at before update on public.%I
                      for each row execute function public.setze_updated_at()', t);
  end loop;

  foreach t in array array[
    'unterkuenfte', 'unterkunft_betten', 'unterkunft_belegungen',
    'unterkunft_zuordnungen', 'unterkunft_vertraege', 'unterkunft_zahlungen',
    'unterkunft_zahlungseingaenge',
    'fahrgemeinschaft_fahrten', 'fahrgemeinschaft_fahrt_mitfahrer',
    'fahrgemeinschaften', 'fahrgemeinschaft_teilnehmer',
    'fahrgemeinschaft_vorschlaege', 'fahrgemeinschaft_probleme'
  ] loop
    execute format('drop trigger if exists trg_04_created_by on public.%I', t);
    execute format('create trigger trg_04_created_by before insert on public.%I
                      for each row execute function public.erzwinge_created_by()', t);
  end loop;

  foreach t in array array[
    'unterkunft_belegungen', 'unterkunft_zuordnungen', 'unterkunft_vertraege',
    'unterkunft_zahlungen', 'unterkunft_zahlungseingaenge',
    'fahrgemeinschaft_fahrten', 'fahrgemeinschaften',
    'fahrgemeinschaft_teilnehmer'
  ] loop
    execute format('drop trigger if exists trg_99_audit on public.%I', t);
    execute format('create trigger trg_99_audit after insert or update or delete on public.%I
                      for each row execute function public.audit_zeile()', t);
  end loop;
end $$;


-- ---------------------------------------------------------------------------
-- D) Le garde du participant — la réponse d'un homme n'est QUE sa réponse.
--    §22 : le Mitarbeiter confirme, se rétracte, ou dit qu'il ne peut pas.
--    Sans ce garde, une policy « il peut écrire sa ligne » le laisserait se
--    nommer conducteur. Qui a le domaine en écriture passe ; les autres ne
--    touchent QUE les colonnes de la réponse, et uniquement sur leur ligne.
-- ---------------------------------------------------------------------------
create or replace function public.fg_teilnehmer_schutz()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if public.authorize('fahrgemeinschaft.write') then
    return new;
  end if;
  if new.fahrgemeinschaft_id is distinct from old.fahrgemeinschaft_id
     or new.rolle            is distinct from old.rolle
     or new.mitarbeiter_id   is distinct from old.mitarbeiter_id
     or new.ma_quelle_id     is distinct from old.ma_quelle_id
     or new.name             is distinct from old.name
     or new.start_quelle     is distinct from old.start_quelle
     or new.unterkunft_name  is distinct from old.unterkunft_name
     or new.umweg_km         is distinct from old.umweg_km
     or new.von              is distinct from old.von
     or new.zusatz           is distinct from old.zusatz then
    raise exception 'Ohne Schreibrecht „Fahrgemeinschaft" ist nur die eigene Zu- oder Absage änderbar'
      using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists trg_10_teilnehmer_schutz on public.fahrgemeinschaft_teilnehmer;
create trigger trg_10_teilnehmer_schutz before update on public.fahrgemeinschaft_teilnehmer
  for each row execute function public.fg_teilnehmer_schutz();


-- ---------------------------------------------------------------------------
-- E) Les droits, en données (role_permissions) — la matrice de l'app,
--    recopiée telle quelle :
--      SCHREIB_BEREICHE.unterkunft       = master, chefin, einsatzleiter, verwaltung, unterkunft
--      SCHREIB_BEREICHE.fahrgemeinschaft = master, chefin, einsatzleiter, fuhrpark, fahrgemeinschaft
--    La LECTURE suit les écrans (DISPO_ALLOW) ; le statisticien est ajouté
--    parce que la Statistik lit les loyers, les Zuordnungen et les contrats
--    (statistik/hooks.js) sans jamais ouvrir l'écran Unterkunft.
--    Les SEUILS ont leur propre permission : un seuil réécrit tous les
--    calculs du module, il ne se règle pas d'une main qui note une occupation.
-- ---------------------------------------------------------------------------
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'unterkunft.select'),
  ('geschaeftsfuehrung', 'unterkunft.select'),
  ('teamleiter',         'unterkunft.select'),
  ('einsatzleiter',      'unterkunft.select'),
  ('verwaltung',         'unterkunft.select'),
  ('unterkunft',         'unterkunft.select'),
  ('fahrgemeinschaft',   'unterkunft.select'),
  ('statistiker',        'unterkunft.select'),
  ('administrator',      'unterkunft.write'),
  ('geschaeftsfuehrung', 'unterkunft.write'),
  ('einsatzleiter',      'unterkunft.write'),
  ('verwaltung',         'unterkunft.write'),
  ('unterkunft',         'unterkunft.write'),
  ('administrator',      'unterkunft.regeln.write'),
  ('geschaeftsfuehrung', 'unterkunft.regeln.write'),
  ('unterkunft',         'unterkunft.regeln.write'),
  ('administrator',      'fahrgemeinschaft.select'),
  ('geschaeftsfuehrung', 'fahrgemeinschaft.select'),
  ('teamleiter',         'fahrgemeinschaft.select'),
  ('einsatzleiter',      'fahrgemeinschaft.select'),
  ('fuhrpark',           'fahrgemeinschaft.select'),
  ('unterkunft',         'fahrgemeinschaft.select'),
  ('fahrgemeinschaft',   'fahrgemeinschaft.select'),
  ('statistiker',        'fahrgemeinschaft.select'),
  ('administrator',      'fahrgemeinschaft.write'),
  ('geschaeftsfuehrung', 'fahrgemeinschaft.write'),
  ('einsatzleiter',      'fahrgemeinschaft.write'),
  ('fuhrpark',           'fahrgemeinschaft.write'),
  ('fahrgemeinschaft',   'fahrgemeinschaft.write'),
  ('administrator',      'fahrgemeinschaft.regeln.write'),
  ('geschaeftsfuehrung', 'fahrgemeinschaft.regeln.write'),
  ('fahrgemeinschaft',   'fahrgemeinschaft.regeln.write')
on conflict do nothing;


-- ---------------------------------------------------------------------------
-- F) Deux lignes « propres » — le Mitarbeiter voit SON covoiturage et SON
--    trajet, comme il voit SA demande de carburant (modèle
--    ist_eigene_kraftstoff_anfrage).
-- ---------------------------------------------------------------------------
create or replace function public.ist_eigene_fahrgemeinschaft(p_fg uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.fahrgemeinschaft_teilnehmer t
     where t.fahrgemeinschaft_id = p_fg
       and t.mitarbeiter_id = public.eigene_mitarbeiter_id()
  )
$$;

create or replace function public.ist_eigene_fahrt(p_fahrt uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.fahrgemeinschaft_fahrten f
     where f.id = p_fahrt
       and f.fahrer_id = public.eigene_mitarbeiter_id()
    union all
    select 1 from public.fahrgemeinschaft_fahrt_mitfahrer m
     where m.fahrt_id = p_fahrt
       and m.mitarbeiter_id = public.eigene_mitarbeiter_id()
  )
$$;

grant execute on function public.ist_eigene_fahrgemeinschaft(uuid) to authenticated, service_role;
grant execute on function public.ist_eigene_fahrt(uuid)            to authenticated, service_role;


-- ---------------------------------------------------------------------------
-- G) RLS — deny by default, policies ciblées.
--    Un logement n'est pas une donnée publique : où dort un homme est une
--    donnée personnelle. Le Mitarbeiter voit SA chambre, et rien du parc.
-- ---------------------------------------------------------------------------
alter table public.unterkuenfte                     enable row level security;
alter table public.unterkunft_betten                enable row level security;
alter table public.unterkunft_belegungen            enable row level security;
alter table public.unterkunft_zuordnungen           enable row level security;
alter table public.unterkunft_vertraege             enable row level security;
alter table public.unterkunft_zahlungen             enable row level security;
alter table public.unterkunft_zahlungseingaenge     enable row level security;
alter table public.unterkunft_regeln                enable row level security;
alter table public.fahrgemeinschaft_fahrten         enable row level security;
alter table public.fahrgemeinschaft_fahrt_mitfahrer enable row level security;
alter table public.fahrgemeinschaften               enable row level security;
alter table public.fahrgemeinschaft_teilnehmer      enable row level security;
alter table public.fahrgemeinschaft_vorschlaege     enable row level security;
alter table public.fahrgemeinschaft_regeln          enable row level security;
alter table public.fahrgemeinschaft_probleme        enable row level security;

-- G1 — Unterkunft : lecture unterkunft.select ; le MA voit la maison où il
--      dort (sans les contrats, sans les loyers, sans les autres occupants).
drop policy if exists unterkuenfte_select on public.unterkuenfte;
create policy unterkuenfte_select on public.unterkuenfte
  for select to authenticated
  using (
    (select public.authorize('unterkunft.select'))
    or exists (
      select 1 from public.unterkunft_belegungen b
       where b.unterkunft_id = unterkuenfte.id
         and b.mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    )
  );
drop policy if exists unterkuenfte_schreiben on public.unterkuenfte;
create policy unterkuenfte_schreiben on public.unterkuenfte
  for all to authenticated
  using ((select public.authorize('unterkunft.write')))
  with check ((select public.authorize('unterkunft.write')));

drop policy if exists unterkunft_betten_select on public.unterkunft_betten;
create policy unterkunft_betten_select on public.unterkunft_betten
  for select to authenticated
  using ((select public.authorize('unterkunft.select')));
drop policy if exists unterkunft_betten_schreiben on public.unterkunft_betten;
create policy unterkunft_betten_schreiben on public.unterkunft_betten
  for all to authenticated
  using ((select public.authorize('unterkunft.write')))
  with check ((select public.authorize('unterkunft.write')));

drop policy if exists unterkunft_belegungen_select on public.unterkunft_belegungen;
create policy unterkunft_belegungen_select on public.unterkunft_belegungen
  for select to authenticated
  using (
    (select public.authorize('unterkunft.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists unterkunft_belegungen_schreiben on public.unterkunft_belegungen;
create policy unterkunft_belegungen_schreiben on public.unterkunft_belegungen
  for all to authenticated
  using ((select public.authorize('unterkunft.write')))
  with check ((select public.authorize('unterkunft.write')));

drop policy if exists unterkunft_zuordnungen_select on public.unterkunft_zuordnungen;
create policy unterkunft_zuordnungen_select on public.unterkunft_zuordnungen
  for select to authenticated
  using ((select public.authorize('unterkunft.select')));
drop policy if exists unterkunft_zuordnungen_schreiben on public.unterkunft_zuordnungen;
create policy unterkunft_zuordnungen_schreiben on public.unterkunft_zuordnungen
  for all to authenticated
  using ((select public.authorize('unterkunft.write')))
  with check ((select public.authorize('unterkunft.write')));

-- Règle 13 : pas de policy DELETE sur les contrats — ils se terminent.
drop policy if exists unterkunft_vertraege_select on public.unterkunft_vertraege;
create policy unterkunft_vertraege_select on public.unterkunft_vertraege
  for select to authenticated
  using ((select public.authorize('unterkunft.select')));
drop policy if exists unterkunft_vertraege_insert on public.unterkunft_vertraege;
create policy unterkunft_vertraege_insert on public.unterkunft_vertraege
  for insert to authenticated
  with check ((select public.authorize('unterkunft.write')));
drop policy if exists unterkunft_vertraege_update on public.unterkunft_vertraege;
create policy unterkunft_vertraege_update on public.unterkunft_vertraege
  for update to authenticated
  using ((select public.authorize('unterkunft.write')))
  with check ((select public.authorize('unterkunft.write')));

drop policy if exists unterkunft_zahlungen_select on public.unterkunft_zahlungen;
create policy unterkunft_zahlungen_select on public.unterkunft_zahlungen
  for select to authenticated
  using ((select public.authorize('unterkunft.select')));
drop policy if exists unterkunft_zahlungen_schreiben on public.unterkunft_zahlungen;
create policy unterkunft_zahlungen_schreiben on public.unterkunft_zahlungen
  for all to authenticated
  using ((select public.authorize('unterkunft.write')))
  with check ((select public.authorize('unterkunft.write')));

drop policy if exists unterkunft_zahlungseingaenge_select on public.unterkunft_zahlungseingaenge;
create policy unterkunft_zahlungseingaenge_select on public.unterkunft_zahlungseingaenge
  for select to authenticated
  using ((select public.authorize('unterkunft.select')));
drop policy if exists unterkunft_zahlungseingaenge_schreiben on public.unterkunft_zahlungseingaenge;
create policy unterkunft_zahlungseingaenge_schreiben on public.unterkunft_zahlungseingaenge
  for all to authenticated
  using ((select public.authorize('unterkunft.write')))
  with check ((select public.authorize('unterkunft.write')));

-- Les seuils se LISENT par tout compte connecté (l'écran calcule avec eux) ;
-- ils ne s'écrivent qu'avec la permission dédiée.
drop policy if exists unterkunft_regeln_select on public.unterkunft_regeln;
create policy unterkunft_regeln_select on public.unterkunft_regeln
  for select to authenticated using (true);
drop policy if exists unterkunft_regeln_schreiben on public.unterkunft_regeln;
create policy unterkunft_regeln_schreiben on public.unterkunft_regeln
  for all to authenticated
  using ((select public.authorize('unterkunft.regeln.write')))
  with check ((select public.authorize('unterkunft.regeln.write')));

-- G2 — Fahrgemeinschaft : lecture fahrgemeinschaft.select ; le MA voit les
--      trajets et covoiturages OÙ IL EST, et répond pour lui-même (§22).
drop policy if exists fg_fahrten_select on public.fahrgemeinschaft_fahrten;
create policy fg_fahrten_select on public.fahrgemeinschaft_fahrten
  for select to authenticated
  using (
    (select public.authorize('fahrgemeinschaft.select'))
    or fahrer_id = (select public.eigene_mitarbeiter_id())
    or public.ist_eigene_fahrt(id)
  );
drop policy if exists fg_fahrten_schreiben on public.fahrgemeinschaft_fahrten;
create policy fg_fahrten_schreiben on public.fahrgemeinschaft_fahrten
  for all to authenticated
  using ((select public.authorize('fahrgemeinschaft.write')))
  with check ((select public.authorize('fahrgemeinschaft.write')));

drop policy if exists fg_fahrt_mitfahrer_select on public.fahrgemeinschaft_fahrt_mitfahrer;
create policy fg_fahrt_mitfahrer_select on public.fahrgemeinschaft_fahrt_mitfahrer
  for select to authenticated
  using (
    (select public.authorize('fahrgemeinschaft.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    or public.ist_eigene_fahrt(fahrt_id)
  );
drop policy if exists fg_fahrt_mitfahrer_schreiben on public.fahrgemeinschaft_fahrt_mitfahrer;
create policy fg_fahrt_mitfahrer_schreiben on public.fahrgemeinschaft_fahrt_mitfahrer
  for all to authenticated
  using ((select public.authorize('fahrgemeinschaft.write')))
  with check ((select public.authorize('fahrgemeinschaft.write')));

drop policy if exists fahrgemeinschaften_select on public.fahrgemeinschaften;
create policy fahrgemeinschaften_select on public.fahrgemeinschaften
  for select to authenticated
  using (
    (select public.authorize('fahrgemeinschaft.select'))
    or public.ist_eigene_fahrgemeinschaft(id)
  );
drop policy if exists fahrgemeinschaften_schreiben on public.fahrgemeinschaften;
create policy fahrgemeinschaften_schreiben on public.fahrgemeinschaften
  for all to authenticated
  using ((select public.authorize('fahrgemeinschaft.write')))
  with check ((select public.authorize('fahrgemeinschaft.write')));

drop policy if exists fg_teilnehmer_select on public.fahrgemeinschaft_teilnehmer;
create policy fg_teilnehmer_select on public.fahrgemeinschaft_teilnehmer
  for select to authenticated
  using (
    (select public.authorize('fahrgemeinschaft.select'))
    or public.ist_eigene_fahrgemeinschaft(fahrgemeinschaft_id)
  );
drop policy if exists fg_teilnehmer_schreiben on public.fahrgemeinschaft_teilnehmer;
create policy fg_teilnehmer_schreiben on public.fahrgemeinschaft_teilnehmer
  for all to authenticated
  using ((select public.authorize('fahrgemeinschaft.write')))
  with check ((select public.authorize('fahrgemeinschaft.write')));
-- §22 — sa propre réponse, et rien d'autre : le trigger trg_10 refuse toute
-- autre colonne à qui n'a pas le domaine en écriture.
drop policy if exists fg_teilnehmer_eigene_zusage on public.fahrgemeinschaft_teilnehmer;
create policy fg_teilnehmer_eigene_zusage on public.fahrgemeinschaft_teilnehmer
  for update to authenticated
  using (mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
  with check (mitarbeiter_id = (select public.eigene_mitarbeiter_id()));

drop policy if exists fg_vorschlaege_select on public.fahrgemeinschaft_vorschlaege;
create policy fg_vorschlaege_select on public.fahrgemeinschaft_vorschlaege
  for select to authenticated
  using ((select public.authorize('fahrgemeinschaft.select')));
drop policy if exists fg_vorschlaege_schreiben on public.fahrgemeinschaft_vorschlaege;
create policy fg_vorschlaege_schreiben on public.fahrgemeinschaft_vorschlaege
  for all to authenticated
  using ((select public.authorize('fahrgemeinschaft.write')))
  with check ((select public.authorize('fahrgemeinschaft.write')));

drop policy if exists fg_regeln_select on public.fahrgemeinschaft_regeln;
create policy fg_regeln_select on public.fahrgemeinschaft_regeln
  for select to authenticated using (true);
drop policy if exists fg_regeln_schreiben on public.fahrgemeinschaft_regeln;
create policy fg_regeln_schreiben on public.fahrgemeinschaft_regeln
  for all to authenticated
  using ((select public.authorize('fahrgemeinschaft.regeln.write')))
  with check ((select public.authorize('fahrgemeinschaft.regeln.write')));

drop policy if exists fg_probleme_select on public.fahrgemeinschaft_probleme;
create policy fg_probleme_select on public.fahrgemeinschaft_probleme
  for select to authenticated
  using ((select public.authorize('fahrgemeinschaft.select')));
drop policy if exists fg_probleme_schreiben on public.fahrgemeinschaft_probleme;
create policy fg_probleme_schreiben on public.fahrgemeinschaft_probleme
  for all to authenticated
  using ((select public.authorize('fahrgemeinschaft.write')))
  with check ((select public.authorize('fahrgemeinschaft.write')));


-- ---------------------------------------------------------------------------
-- H) GRANTs minimaux (la RLS fait autorité) — et les bretelles du n°366 :
--    ce que Supabase donne par défaut à `anon` sur toute table qui naît dans
--    `public` n'est pas retiré par le fait de ne pas l'accorder.
-- ---------------------------------------------------------------------------
grant select, insert, update, delete on
  public.unterkuenfte,
  public.unterkunft_betten,
  public.unterkunft_belegungen,
  public.unterkunft_zuordnungen,
  public.unterkunft_zahlungen,
  public.unterkunft_zahlungseingaenge,
  public.unterkunft_regeln,
  public.fahrgemeinschaft_fahrten,
  public.fahrgemeinschaft_fahrt_mitfahrer,
  public.fahrgemeinschaften,
  public.fahrgemeinschaft_teilnehmer,
  public.fahrgemeinschaft_vorschlaege,
  public.fahrgemeinschaft_regeln,
  public.fahrgemeinschaft_probleme
to authenticated;

-- Règle 13, jusque dans le privilège : pas de DELETE sur les contrats.
grant select, insert, update on public.unterkunft_vertraege to authenticated;

grant all on
  public.unterkuenfte,
  public.unterkunft_betten,
  public.unterkunft_belegungen,
  public.unterkunft_zuordnungen,
  public.unterkunft_vertraege,
  public.unterkunft_zahlungen,
  public.unterkunft_zahlungseingaenge,
  public.unterkunft_regeln,
  public.fahrgemeinschaft_fahrten,
  public.fahrgemeinschaft_fahrt_mitfahrer,
  public.fahrgemeinschaften,
  public.fahrgemeinschaft_teilnehmer,
  public.fahrgemeinschaft_vorschlaege,
  public.fahrgemeinschaft_regeln,
  public.fahrgemeinschaft_probleme
to service_role;

revoke select, insert, update, delete, truncate, references, trigger on
  public.unterkuenfte,
  public.unterkunft_betten,
  public.unterkunft_belegungen,
  public.unterkunft_zuordnungen,
  public.unterkunft_vertraege,
  public.unterkunft_zahlungen,
  public.unterkunft_zahlungseingaenge,
  public.unterkunft_regeln,
  public.fahrgemeinschaft_fahrten,
  public.fahrgemeinschaft_fahrt_mitfahrer,
  public.fahrgemeinschaften,
  public.fahrgemeinschaft_teilnehmer,
  public.fahrgemeinschaft_vorschlaege,
  public.fahrgemeinschaft_regeln,
  public.fahrgemeinschaft_probleme
from anon;


-- ═══════════════════════════════════════════════════════════════════════════
--  I — LE DÉVERSEMENT. Ce qui est dans la clef entre dans les tables.
--      COPIE, jamais déplacement : les onze clefs sortent d'ici intactes.
--      Rejouable : `on conflict (source_key) do nothing` — une seconde passe
--      n'écrase pas ce que les tables auraient appris entre-temps.
-- ═══════════════════════════════════════════════════════════════════════════
do $$
declare
  v      jsonb;
  u      jsonb;
  x      jsonb;
  v_uk   uuid;
  v_fg   uuid;
  v_bett uuid;
  i      int;
begin
  -- ---- I.1  state:unterkunft → unterkuenfte + betten + belegungen + encaissements
  select value::jsonb into v from public.app_state where key = 'state:unterkunft';
  for u in select * from jsonb_array_elements(public.als_array(v->'unterkuenfte')) loop
    if u->>'id' is null then continue; end if;   -- sans id, pas de source_key : rejouer ferait un doublon
    insert into public.unterkuenfte (
      source_key, name, adresse, baustelle, baustelle_id, typ, entfernung_km,
      plaetze, kosten_monat, vertrags_beginn, vertrags_ende, kontakt, eigentuemer,
      telefon, email, verfuegbar_von, verfuegbar_bis, status, notiz, dateien, zusatz)
    values (
      u->>'id',
      coalesce(nullif(btrim(u->>'name'), ''), '(ohne Namen)'),
      u->>'adresse',
      u->>'baustelle',
      public.kv_baustelle_id(u->>'baustelle'),
      nullif(u->>'typ', ''),
      nullif(u->>'entfernungKm', '')::numeric,
      coalesce(nullif(u->>'plaetze', '')::int, 0),
      coalesce(nullif(u->>'kostenMonat', '')::numeric, 0),
      nullif(left(u->>'vertragsBeginn', 10), '')::date,
      nullif(left(u->>'vertragsEnde', 10), '')::date,
      u->>'kontakt', u->>'eigentuemer', u->>'telefon', u->>'email',
      nullif(left(u->>'verfuegbarVon', 10), '')::date,
      nullif(left(u->>'verfuegbarBis', 10), '')::date,
      coalesce(nullif(u->>'status', ''), 'Aktiv'),
      u->>'notiz',
      case when jsonb_typeof(u->'dateien') = 'array' then u->'dateien' else '[]'::jsonb end,
      u - 'id' - 'name' - 'adresse' - 'baustelle' - 'typ' - 'entfernungKm' - 'plaetze'
        - 'kostenMonat' - 'vertragsBeginn' - 'vertragsEnde' - 'kontakt' - 'eigentuemer'
        - 'telefon' - 'email' - 'verfuegbarVon' - 'verfuegbarBis' - 'status' - 'notiz'
        - 'dateien' - 'betten' - 'belegungen' - 'zahlungen')
    on conflict (source_key) do nothing;

    select id into v_uk from public.unterkuenfte where source_key = u->>'id';
    if v_uk is null then continue; end if;

    -- les lits nommés (aucun = B1…B{plaetze} dérivés à la lecture, rien à écrire)
    i := 0;
    for x in select * from jsonb_array_elements(case when jsonb_typeof(u->'betten') = 'array' then u->'betten' else '[]'::jsonb end) loop
      i := i + 1;
      if btrim(coalesce(x #>> '{}', '')) <> '' then
        insert into public.unterkunft_betten (source_key, unterkunft_id, name, position)
        values ('ukb:' || (u->>'id') || ':' || btrim(x #>> '{}'), v_uk, btrim(x #>> '{}'), i)
        on conflict (source_key) do nothing;
      end if;
    end loop;

    -- les occupations
    for x in select * from jsonb_array_elements(case when jsonb_typeof(u->'belegungen') = 'array' then u->'belegungen' else '[]'::jsonb end) loop
      if x->>'id' is null then continue; end if;
      if nullif(left(x->>'von', 10), '') is null then continue; end if;  -- sans début, ce n'est pas une occupation
      select id into v_bett from public.unterkunft_betten
       where unterkunft_id = v_uk and name = btrim(coalesce(x->>'bett', ''));
      insert into public.unterkunft_belegungen (
        source_key, unterkunft_id, bett_id, bett, mitarbeiter_id, ma_quelle_id, name,
        von, bis, zusatz)
      values (
        x->>'id', v_uk, v_bett, nullif(x->>'bett', ''),
        public.kv_mitarbeiter_id(x->>'maId'), nullif(x->>'maId', ''), x->>'name',
        nullif(left(x->>'von', 10), '')::date,
        nullif(left(x->>'bis', 10), '')::date,
        x - 'id' - 'maId' - 'name' - 'von' - 'bis' - 'bett')
      on conflict (source_key) do nothing;
    end loop;

    -- les encaissements saisis SUR la maison (legacy zahlungErfassen)
    for x in select * from jsonb_array_elements(case when jsonb_typeof(u->'zahlungen') = 'array' then u->'zahlungen' else '[]'::jsonb end) loop
      if x->>'id' is null then continue; end if;
      insert into public.unterkunft_zahlungseingaenge (
        source_key, unterkunft_id, monat, betrag, bezahlt_am, notiz, akteur, zusatz)
      values (
        x->>'id', v_uk, nullif(x->>'monat', ''),
        coalesce(nullif(x->>'betrag', '')::numeric, 0),
        nullif(left(x->>'bezahltAm', 10), '')::date,
        x->>'notiz', x->>'akteur',
        x - 'id' - 'monat' - 'betrag' - 'bezahltAm' - 'notiz' - 'akteur')
      on conflict (source_key) do nothing;
    end loop;
  end loop;

  -- ---- I.2  state:unterkunft_zuordnungen
  select value::jsonb into v from public.app_state where key = 'state:unterkunft_zuordnungen';
  for x in select * from jsonb_array_elements(public.als_array(v->'zuordnungen')) loop
    select id into v_uk from public.unterkuenfte where source_key = x->>'unterkunftId';
    if x->>'id' is null or v_uk is null or nullif(left(x->>'von', 10), '') is null then continue; end if;
    insert into public.unterkunft_zuordnungen (
      source_key, unterkunft_id, baustelle, baustelle_id, von, bis, geplant,
      tatsaechlich, anteil_prozent, quelle, beendet, beendet_vorher_bis, notiz, zusatz)
    values (
      x->>'id', v_uk,
      coalesce(nullif(btrim(x->>'baustelle'), ''), '(ohne Baustelle)'),
      public.kv_baustelle_id(x->>'baustelle'),
      nullif(left(x->>'von', 10), '')::date,
      nullif(left(x->>'bis', 10), '')::date,
      coalesce(nullif(x->>'geplant', '')::int, 0),
      coalesce(nullif(x->>'tatsaechlich', '')::int, 0),
      nullif(x->>'anteilProzent', '')::numeric,
      case when x->>'quelle' = 'einsatzplanung' then 'einsatzplanung' else 'manuell' end,
      coalesce((x->>'beendet')::boolean, false),
      nullif(left(x->>'beendetVorherBis', 10), '')::date,
      x->>'notiz',
      x - 'id' - 'unterkunftId' - 'baustelle' - 'von' - 'bis' - 'geplant'
        - 'tatsaechlich' - 'anteilProzent' - 'quelle' - 'beendet'
        - 'beendetVorherBis' - 'notiz')
    on conflict (source_key) do nothing;
  end loop;

  -- ---- I.3  state:unterkunft_vertraege
  select value::jsonb into v from public.app_state where key = 'state:unterkunft_vertraege';
  for x in select * from jsonb_array_elements(public.als_array(v->'vertraege')) loop
    select id into v_uk from public.unterkuenfte where source_key = x->>'unterkunftId';
    if x->>'id' is null or v_uk is null or nullif(left(x->>'von', 10), '') is null then continue; end if;
    insert into public.unterkunft_vertraege (
      source_key, unterkunft_id, partner, von, bis, betrag, nebenkosten, kaution,
      zyklus, kuendigungsfrist_tage, status, beendet_vorher_bis, notiz, dateien, zusatz)
    values (
      x->>'id', v_uk, x->>'partner',
      nullif(left(x->>'von', 10), '')::date,
      nullif(left(x->>'bis', 10), '')::date,
      coalesce(nullif(x->>'betrag', '')::numeric, 0),
      coalesce(nullif(x->>'nebenkosten', '')::numeric, 0),
      coalesce(nullif(x->>'kaution', '')::numeric, 0),
      coalesce(nullif(x->>'zyklus', ''), 'monatlich'),
      coalesce(nullif(x->>'kuendigungsfristTage', '')::int, 0),
      case when x->>'status' = 'Beendet' then 'Beendet' else 'Aktiv' end,
      nullif(left(x->>'beendetVorherBis', 10), '')::date,
      x->>'notiz',
      case when jsonb_typeof(x->'dateien') = 'array' then x->'dateien' else '[]'::jsonb end,
      x - 'id' - 'unterkunftId' - 'partner' - 'von' - 'bis' - 'betrag' - 'nebenkosten'
        - 'kaution' - 'zyklus' - 'kuendigungsfristTage' - 'status'
        - 'beendetVorherBis' - 'notiz' - 'dateien')
    on conflict (source_key) do nothing;
  end loop;

  -- ---- I.4  state:unterkunft_zahlungen (les échéances Soll/Ist)
  select value::jsonb into v from public.app_state where key = 'state:unterkunft_zahlungen';
  for x in select * from jsonb_array_elements(public.als_array(v->'zahlungen')) loop
    if x->>'id' is null then continue; end if;
    insert into public.unterkunft_zahlungen (
      source_key, unterkunft_id, vertrag_id, monat, faellig_am, betrag_soll,
      betrag_ist, bezahlt_am, status, notiz, korrigiert_von, korrigiert_grund,
      korrigiert_am, zusatz)
    values (
      x->>'id',
      (select id from public.unterkuenfte        where source_key = x->>'unterkunftId'),
      (select id from public.unterkunft_vertraege where source_key = x->>'vertragId'),
      nullif(x->>'monat', ''),
      nullif(left(x->>'faelligAm', 10), '')::date,
      coalesce(nullif(x->>'betragSoll', '')::numeric, 0),
      coalesce(nullif(x->>'betragIst', '')::numeric, 0),
      nullif(left(x->>'bezahltAm', 10), '')::date,
      nullif(x->>'status', ''),
      x->>'notiz', x->>'korrigiertVon', x->>'korrigiertGrund',
      nullif(x->>'korrigiertTs', '')::timestamptz,
      x - 'id' - 'unterkunftId' - 'vertragId' - 'monat' - 'faelligAm' - 'betragSoll'
        - 'betragIst' - 'bezahltAm' - 'status' - 'notiz' - 'korrigiertVon'
        - 'korrigiertGrund' - 'korrigiertTs')
    on conflict (source_key) do nothing;
  end loop;

  -- ---- I.5  state:unterkunft_regeln → un seuil, une ligne
  select value::jsonb into v from public.app_state where key = 'state:unterkunft_regeln';
  if jsonb_typeof(v) = 'object' then
    insert into public.unterkunft_regeln (schluessel, wert)
    select s.k, v->s.k from jsonb_object_keys(v) as s(k)
    on conflict (schluessel) do nothing;
  end if;

  -- ---- I.6  state:fahrgemeinschaft (+ papierkorb) → trajets + passagers
  select value::jsonb into v from public.app_state where key = 'state:fahrgemeinschaft';
  for u in select * from jsonb_array_elements(public.als_array(v->'fahrten')) loop
    if u->>'id' is null then continue; end if;
    if nullif(left(u->>'datum', 10), '') is null then continue; end if;
    insert into public.fahrgemeinschaft_fahrten (
      source_key, datum, baustelle, baustelle_id, abfahrt_ort, abfahrt_zeit,
      ziel_ort, fahrzeug_id, fahrzeug_quelle, fahrer_id, fahrer_quelle_id,
      fahrer_name, plaetze, mehrfahrzeug_grund, zusatz)
    values (
      u->>'id',
      nullif(left(u->>'datum', 10), '')::date,
      coalesce(nullif(btrim(u->>'baustelle'), ''), '(ohne Baustelle)'),
      public.kv_baustelle_id(u->>'baustelle'),
      u->>'abfahrtOrt', u->>'abfahrtZeit', u->>'zielOrt',
      (select f.id from public.fahrzeuge f where f.source_key = u->>'fahrzeugId'),
      nullif(u->>'fahrzeugId', ''),
      public.kv_mitarbeiter_id(u->>'fahrerId'), nullif(u->>'fahrerId', ''),
      u->>'fahrerName',
      coalesce(nullif(u->>'plaetze', '')::int, 0),
      nullif(u->>'mehrfahrzeugGrund', ''),
      u - 'id' - 'datum' - 'baustelle' - 'abfahrtOrt' - 'abfahrtZeit' - 'zielOrt'
        - 'fahrzeugId' - 'fahrerId' - 'fahrerName' - 'plaetze'
        - 'mehrfahrzeugGrund' - 'mitfahrer')
    on conflict (source_key) do nothing;

    select id into v_fg from public.fahrgemeinschaft_fahrten where source_key = u->>'id';
    if v_fg is null then continue; end if;
    for x in select * from jsonb_array_elements(case when jsonb_typeof(u->'mitfahrer') = 'array' then u->'mitfahrer' else '[]'::jsonb end) loop
      insert into public.fahrgemeinschaft_fahrt_mitfahrer (fahrt_id, mitarbeiter_id, ma_quelle_id, name, zusatz)
      select v_fg, public.kv_mitarbeiter_id(x->>'maId'), nullif(x->>'maId', ''),
             x->>'name', x - 'maId' - 'name'
      where not exists (
        select 1 from public.fahrgemeinschaft_fahrt_mitfahrer m
         where m.fahrt_id = v_fg
           and ((x->>'maId' is not null and m.ma_quelle_id = x->>'maId')
             or (coalesce(x->>'maId', '') = '' and m.name_norm = lower(btrim(coalesce(x->>'name', ''))))));
    end loop;
  end loop;

  -- la corbeille : la MÊME table, la pièce marquée supprimée.
  select value::jsonb into v from public.app_state where key = 'state:fahrgemeinschaft_papierkorb';
  for u in select * from jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]'::jsonb end) loop
    if u->>'id' is null or nullif(left(u->>'datum', 10), '') is null then continue; end if;
    insert into public.fahrgemeinschaft_fahrten (
      source_key, datum, baustelle, baustelle_id, abfahrt_ort, abfahrt_zeit,
      ziel_ort, fahrzeug_quelle, fahrer_id, fahrer_quelle_id, fahrer_name,
      plaetze, mehrfahrzeug_grund, geloescht_am, geloescht_von, geloescht_grund, zusatz)
    values (
      u->>'id',
      nullif(left(u->>'datum', 10), '')::date,
      coalesce(nullif(btrim(u->>'baustelle'), ''), '(ohne Baustelle)'),
      public.kv_baustelle_id(u->>'baustelle'),
      u->>'abfahrtOrt', u->>'abfahrtZeit', u->>'zielOrt',
      nullif(u->>'fahrzeugId', ''),
      public.kv_mitarbeiter_id(u->>'fahrerId'), nullif(u->>'fahrerId', ''),
      u->>'fahrerName',
      coalesce(nullif(u->>'plaetze', '')::int, 0),
      nullif(u->>'mehrfahrzeugGrund', ''),
      coalesce(nullif(u->>'deletedAt', '')::timestamptz, now()),
      u->>'geloeschtVon', u->>'geloeschtGrund',
      u - 'id' - 'datum' - 'baustelle' - 'abfahrtOrt' - 'abfahrtZeit' - 'zielOrt'
        - 'fahrzeugId' - 'fahrerId' - 'fahrerName' - 'plaetze' - 'mehrfahrzeugGrund'
        - 'mitfahrer' - 'geloescht' - 'deletedAt' - 'geloeschtVon' - 'geloeschtGrund')
    on conflict (source_key) do nothing;
  end loop;

  -- ---- I.7  state:fahrgemeinschaften → covoiturages + participants
  select value::jsonb into v from public.app_state where key = 'state:fahrgemeinschaften';
  for u in select * from jsonb_array_elements(public.als_array(v->'fahrgemeinschaften')) loop
    if u->>'id' is null or nullif(left(u->>'datum', 10), '') is null then continue; end if;
    insert into public.fahrgemeinschaften (
      source_key, datum, baustelle, baustelle_id, uhrzeit, abfahrt_zeit,
      abfahrt_empfohlen, fahrzeug_id, fahrzeug_quelle, fahrzeug_art, kennzeichen,
      plaetze, treffpunkt, unterkunft_id, unterkunft_name, status, ablehn_grund,
      durchgefuehrt, quelle_vorschlag_id, bestaetigt_von, abgelehnt_von,
      km_referenz, km_fahrgemeinschaft, km_ersparnis, umweg_gesamt, liter, betrag, zusatz)
    values (
      u->>'id',
      nullif(left(u->>'datum', 10), '')::date,
      coalesce(nullif(btrim(u->>'baustelle'), ''), '(ohne Baustelle)'),
      public.kv_baustelle_id(u->>'baustelle'),
      u->>'uhrzeit', u->>'abfahrtZeit', u->>'abfahrtEmpfohlen',
      (select f.id from public.fahrzeuge f where f.source_key = u->>'fahrzeugId'),
      nullif(u->>'fahrzeugId', ''), nullif(u->>'fahrzeugArt', ''), u->>'kennzeichen',
      coalesce(nullif(u->>'plaetze', '')::int, 0),
      u->>'treffpunkt',
      (select id from public.unterkuenfte where source_key = u->>'unterkunftId'),
      u->>'unterkunftName',
      case when u->>'status' in ('Vorschlag','Bestätigt','Abgelehnt','Änderung erforderlich','Problem','Beendet')
           then u->>'status' else 'Vorschlag' end,
      u->>'ablehnGrund',
      coalesce((u->>'durchgefuehrt')::boolean, false),
      nullif(u->>'quelleVorschlagId', ''), u->>'bestaetigtVon', u->>'abgelehntVon',
      nullif(u->>'kmReferenz', '')::numeric,
      nullif(u->>'kmFahrgemeinschaft', '')::numeric,
      nullif(u->>'kmErsparnis', '')::numeric,
      nullif(u->>'umwegGesamt', '')::numeric,
      nullif(u->>'liter', '')::numeric,
      nullif(u->>'betrag', '')::numeric,
      u - 'id' - 'datum' - 'baustelle' - 'uhrzeit' - 'abfahrtZeit' - 'abfahrtEmpfohlen'
        - 'fahrzeugId' - 'fahrzeugArt' - 'kennzeichen' - 'plaetze' - 'treffpunkt'
        - 'unterkunftId' - 'unterkunftName' - 'status' - 'ablehnGrund'
        - 'durchgefuehrt' - 'quelleVorschlagId' - 'bestaetigtVon' - 'abgelehntVon'
        - 'kmReferenz' - 'kmFahrgemeinschaft' - 'kmErsparnis' - 'umwegGesamt'
        - 'liter' - 'betrag' - 'fahrer' - 'mitfahrer' - 'empfangen'
        - 'empfangZurueckgezogen' - 'absagen')
    on conflict (source_key) do nothing;

    select id into v_fg from public.fahrgemeinschaften where source_key = u->>'id';
    if v_fg is null then continue; end if;

    -- le conducteur, puis chaque passager — chacun sa ligne, chacun sa réponse.
    for x in
      select jsonb_set(coalesce(u->'fahrer', '{}'::jsonb), '{__rolle}', '"fahrer"'::jsonb)
       where jsonb_typeof(u->'fahrer') = 'object'
      union all
      select jsonb_set(m, '{__rolle}', '"mitfahrer"'::jsonb)
        from jsonb_array_elements(case when jsonb_typeof(u->'mitfahrer') = 'array' then u->'mitfahrer' else '[]'::jsonb end) m
       where jsonb_typeof(m) = 'object'
    loop
      insert into public.fahrgemeinschaft_teilnehmer (
        fahrgemeinschaft_id, rolle, mitarbeiter_id, ma_quelle_id, name,
        start_quelle, unterkunft_name, umweg_km, von,
        empfang_am, empfang_zurueckgezogen_am, empfang_zurueckgezogen_grund,
        empfang_zurueckgezogen_von, absage_am, absage_grund, absage_von, zusatz)
      select
        v_fg, x->>'__rolle',
        public.kv_mitarbeiter_id(x->>'maId'), nullif(x->>'maId', ''), x->>'name',
        nullif(x->>'startQuelle', ''), x->>'unterkunftName',
        nullif(x->>'umweg', '')::numeric, x->>'von',
        nullif(u #>> array['empfangen', coalesce(nullif(x->>'maId',''), lower(btrim(coalesce(x->>'name',''))))], '')::timestamptz,
        nullif(u #>> array['empfangZurueckgezogen', coalesce(nullif(x->>'maId',''), lower(btrim(coalesce(x->>'name','')))), 'ts'], '')::timestamptz,
        u #>> array['empfangZurueckgezogen', coalesce(nullif(x->>'maId',''), lower(btrim(coalesce(x->>'name','')))), 'grund'],
        u #>> array['empfangZurueckgezogen', coalesce(nullif(x->>'maId',''), lower(btrim(coalesce(x->>'name','')))), 'von'],
        nullif(u #>> array['absagen', coalesce(nullif(x->>'maId',''), lower(btrim(coalesce(x->>'name','')))), 'ts'], '')::timestamptz,
        u #>> array['absagen', coalesce(nullif(x->>'maId',''), lower(btrim(coalesce(x->>'name','')))), 'grund'],
        u #>> array['absagen', coalesce(nullif(x->>'maId',''), lower(btrim(coalesce(x->>'name','')))), 'von'],
        x - 'maId' - 'name' - 'startQuelle' - 'unterkunftName' - 'umweg' - 'von' - '__rolle' - 'start'
      where not exists (
        select 1 from public.fahrgemeinschaft_teilnehmer t
         where t.fahrgemeinschaft_id = v_fg
           and ((x->>'maId' is not null and t.ma_quelle_id = x->>'maId')
             or (coalesce(x->>'maId', '') = '' and t.name_norm = lower(btrim(coalesce(x->>'name', ''))))));
    end loop;
  end loop;

  -- ---- I.8  state:fahrgemeinschaft_vorschlaege
  select value::jsonb into v from public.app_state where key = 'state:fahrgemeinschaft_vorschlaege';
  for x in select * from jsonb_array_elements(public.als_array(v->'vorschlaege')) loop
    if x->>'id' is null or nullif(left(x->>'datum', 10), '') is null then continue; end if;
    insert into public.fahrgemeinschaft_vorschlaege (
      source_key, datum, baustelle, baustelle_slug, baustelle_id, fahrer_id,
      fahrer_quelle_id, fahrer_name, fahrzeug_id, fahrzeug_quelle, fahrzeug_art,
      kennzeichen, plaetze, mitfahrer, treffpunkt, unterkunft_name, km_ersparnis,
      umweg_gesamt, betrag, simulation, status, berechnet_am, zusatz)
    values (
      x->>'id',
      nullif(left(x->>'datum', 10), '')::date,
      coalesce(nullif(btrim(x->>'baustelle'), ''), '(ohne Baustelle)'),
      lower(regexp_replace(btrim(coalesce(x->>'baustelle', '')), '[^a-z0-9äöüß]+', '-', 'gi')),
      public.kv_baustelle_id(x->>'baustelle'),
      public.kv_mitarbeiter_id(x #>> '{fahrer,maId}'),
      nullif(x #>> '{fahrer,maId}', ''),
      x #>> '{fahrer,name}',
      (select f.id from public.fahrzeuge f where f.source_key = x->>'fahrzeugId'),
      nullif(x->>'fahrzeugId', ''), nullif(x->>'fahrzeugArt', ''), x->>'kennzeichen',
      coalesce(nullif(x->>'plaetze', '')::int, 0),
      case when jsonb_typeof(x->'mitfahrer') = 'array' then x->'mitfahrer' else '[]'::jsonb end,
      x->>'treffpunkt', x->>'unterkunftName',
      nullif(x->>'kmErsparnis', '')::numeric,
      nullif(x->>'umwegGesamt', '')::numeric,
      nullif(x->>'betrag', '')::numeric,
      coalesce((x->>'simulation')::boolean, false),
      coalesce(nullif(x->>'status', ''), 'Vorschlag'),
      coalesce(nullif(x->>'ts', '')::timestamptz, now()),
      x - 'id' - 'datum' - 'baustelle' - 'fahrer' - 'fahrzeugId' - 'fahrzeugArt'
        - 'kennzeichen' - 'plaetze' - 'mitfahrer' - 'treffpunkt' - 'unterkunftName'
        - 'kmErsparnis' - 'umwegGesamt' - 'betrag' - 'simulation' - 'status' - 'ts')
    on conflict (source_key) do nothing;
  end loop;

  -- ---- I.9  state:fahrgemeinschaft_regeln → un réglage, une ligne
  select value::jsonb into v from public.app_state where key = 'state:fahrgemeinschaft_regeln';
  if jsonb_typeof(v) = 'object' then
    insert into public.fahrgemeinschaft_regeln (schluessel, wert)
    select s.k, v->s.k from jsonb_object_keys(v) as s(k)
    on conflict (schluessel) do nothing;
  end if;

  -- ---- I.10 state:fahrgemeinschaft_probleme
  select value::jsonb into v from public.app_state where key = 'state:fahrgemeinschaft_probleme';
  for x in select * from jsonb_array_elements(public.als_array(v->'probleme')) loop
    if x->>'id' is null or btrim(coalesce(x->>'text', '')) = '' then continue; end if;
    insert into public.fahrgemeinschaft_probleme (
      source_key, fahrgemeinschaft_id, fg_quelle_id, typ, beschreibung, status, von,
      geklaert_am, wieder_geoeffnet_am, wieder_geoeffnet_von, wieder_geoeffnet_grund, zusatz)
    values (
      x->>'id',
      (select id from public.fahrgemeinschaften where source_key = x->>'fgId'),
      nullif(x->>'fgId', ''),
      coalesce(nullif(x->>'typ', ''), 'sonstiges'),
      btrim(x->>'text'),
      case when x->>'status' = 'geklaert' then 'geklaert' else 'offen' end,
      x->>'von',
      nullif(x->>'geklaertAm', '')::timestamptz,
      nullif(x->>'wiederGeoeffnetAm', '')::timestamptz,
      x->>'wiederGeoeffnetVon', x->>'wiederGeoeffnetGrund',
      x - 'id' - 'fgId' - 'typ' - 'text' - 'status' - 'von' - 'geklaertAm'
        - 'wiederGeoeffnetAm' - 'wiederGeoeffnetVon' - 'wiederGeoeffnetGrund')
    on conflict (source_key) do nothing;
  end loop;
end $$;


-- ═══════════════════════════════════════════════════════════════════════════
--  J — LE DRAPEAU, ET LE RETOUR ARRIÈRE.
--
--  app_config.read_from ne connaissait que huit domaines. Les deux nouveaux y
--  entrent à « kv » : RIEN NE CHANGE À L'ÉCRAN aujourd'hui — l'app lit le
--  magasin, exactement comme avant ce fichier. Le drapeau existe pour que la
--  bascule, le jour venu, soit une ligne — et le retour aussi.
--
--  BASCULER (quand les dépôts liront les tables) :
--    update public.app_config
--       set value = value || '{"unterkunft":"tables","fahrgemeinschaft":"tables"}'::jsonb,
--           geaendert_am = now()
--     where key = 'read_from';
--
--  REVENIR (si l'écran ne montre pas la même chose) :
--    update public.app_config
--       set value = value || '{"unterkunft":"kv","fahrgemeinschaft":"kv"}'::jsonb,
--           geaendert_am = now()
--     where key = 'read_from';
--  Effet au prochain chargement de chaque navigateur (cache client 5 min).
--  Les onze clefs n'ont pas bougé : le retour ne reconstruit rien, il relit.
--  Les tables restent en place, et le déversement reste rejouable.
-- ═══════════════════════════════════════════════════════════════════════════
insert into public.app_config (key, value)
values ('read_from', '{"unterkunft":"kv","fahrgemeinschaft":"kv"}'::jsonb)
on conflict (key) do update
  set value = coalesce(public.app_config.value, '{}'::jsonb)
              || jsonb_build_object(
                   'unterkunft',       coalesce(public.app_config.value::jsonb ->'unterkunft',       '"kv"'::jsonb),
                   'fahrgemeinschaft', coalesce(public.app_config.value::jsonb ->'fahrgemeinschaft', '"kv"'::jsonb)),
      geaendert_am = now();
