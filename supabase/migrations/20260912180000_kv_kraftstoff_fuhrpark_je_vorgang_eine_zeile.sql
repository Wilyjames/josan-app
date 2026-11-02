-- =============================================================================
-- 20260912130000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql
-- Groupe de processus « kraftstoff-fuhrpark » : les QUATRE couloirs KV
-- deviennent des tables où UNE LIGNE EST UN ACTE DU MÉTIER.
-- =============================================================================
-- Ordre de Wilfrid : « il faut que chaque prossessus a sa propre table » et
-- « il ne doit plus avoir de probleme de collision ». Les quatre clefs de ce
-- groupe portent aujourd'hui, chacune, UN SEUL objet JSON pour tout le domaine :
--
--   state:fuelreq            { anfragen[], transaktionen[], belege[],
--                              bewegungen[], konten{}, chats[], rueckzahlungen[],
--                              lohnabzuege[], belegverluste[] }
--   state:fuhrpark           { fahrzeuge[], zuordnungen[], einstellungen{},
--                              ereignisse[], kfzKosten[], versicherungen[],
--                              fuehrerscheine{}, protokolle[], dokumente[],
--                              fahrzeugAnfragen[] }
--   state:fuelwk             { "<wochentag>": {km,l,eur,n,proTag{…}} }
--   state:tankbelegzuordnung { "<belegId>": {ziele[],note,modus,von,ts} }
--
-- LA COLLISION, telle qu'elle se produit vraiment. Tout passe par la seule porte
-- d'écriture sSet(clef, valeur) : la valeur écrite est l'objet ENTIER, relu puis
-- réécrit. Deux gestes sans le moindre rapport (le Mitarbeiter A dépose son
-- Tankbeleg, le Manager libère la demande de B) écrivent la MÊME ligne
-- d'app_state. Le compare-and-swap et sSeriell sérialisent par clef, donc ils
-- ne perdent pas d'écriture, mais ils font attendre tout le domaine derrière un
-- geste, et le moindre rejeu hors ligne repose un magasin entier par-dessus un
-- autre. Donner un nom de table à la clef ne changerait rien : il faut que la
-- LIGNE soit la demande, le justificatif, le mouvement de compte, la période
-- d'attribution du véhicule, le jour de carburant calculé.
--
-- CE QUI EXISTE DÉJÀ, ET QU'ON NE RECRÉE PAS (P3 et P9d) : kraftstoff_anfragen,
-- kraftstoff_umwege, kraftstoff_transaktionen, tankbelege, ma_konten,
-- ma_konto_bewegungen, agg_kraftstoff, fahrzeuge, fahrzeug_zuordnungen,
-- fahrzeug_ereignisse, fahrzeug_kosten, fuehrerscheine, fahrzeug_protokolle,
-- fahrzeug_dokumente, fahrzeug_anfragen. Pour chacune, le ALTER comble ce que
-- le KV porte et que la table ne sait pas encore dire.
--
-- CE QUI MANQUAIT COMPLÈTEMENT, et qu'on crée ici : le fil de discussion par
-- transaction, les Rückzahlungen, les Lohnabzüge, les Belegverluste, les
-- assurances des véhicules, l'attribution d'un Tankbeleg à un chantier, et le
-- calcul du carburant de la semaine avec sa répartition JOUR PAR JOUR.
--
-- Cette migration ne bascule RIEN : app_config.read_from reste « kv » pour les
-- huit domaines. Elle prépare le sol. La reprise et le retour arrière sont
-- décrits dans la note de livraison qui accompagne ce fichier.
-- Idempotente : if not exists, do $$ … duplicate_object, create or replace.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 0) Enums : les nouveaux, et les élargissements de ceux de P3.
--    ALTER TYPE … ADD VALUE hors bloc : la valeur doit être visible pour les
--    instructions qui suivent.
-- ---------------------------------------------------------------------------
alter type public.konto_bewegung_grund add value if not exists 'lohnabzug';
alter type public.konto_bewegung_grund add value if not exists 'lohnabzug_storno';
alter type public.konto_bewegung_grund add value if not exists 'storno_vorschuss';
alter type public.konto_bewegung_grund add value if not exists 'storno_vorschuss_storno';

do $$ begin
create type public.kraftstoff_rueckzahlung_status as enum ('offen', 'erledigt');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.kraftstoff_lohnabzug_status as enum (
  'vorgeschlagen',   -- le Kraftstoff-Manager propose la retenue
  'bestaetigt',      -- la Lohnbuchhaltung confirme : le compte retombe à 0
  'abgelehnt',       -- la paie refuse, avec motif
  'storniert'        -- retenue confirmée puis annulée (contre-mouvement)
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.tankbeleg_zuordnung_modus as enum ('manuell', 'zeitraum', 'anr');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.tankbeleg_zuordnung_status as enum ('vorschlag', 'freigegeben');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.panne_status as enum ('gemeldet', 'geschaetzt', 'an_leitung', 'erledigt');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.versicherung_status as enum ('aktiv', 'gekuendigt', 'ruhend', 'beendet');
exception when duplicate_object then null; end $$;

-- ===========================================================================
--  A. KRAFTSTOFF — ce que les tables de P3 ne savaient pas encore dire.
-- ===========================================================================

-- ---------------------------------------------------------------------------
-- A1) kraftstoff_anfragen. La table couvre déjà la demande elle-même. Le KV
--     porte en plus : l'id KV (source_key, pour la reprise et l'idempotence),
--     le NOM du demandeur tel qu'il est écrit à l'écran, la Schicht sous sa
--     forme KV (« <wochentag>_<bi>_<block>_<tag> », qui n'est PAS la
--     source_key des schichten), l'adresse d'arrivée et les km simples, la
--     liste des Baustellen pour lesquelles le montant est libéré, et les deux
--     drapeaux qui ferment la chasse au justificatif.
-- ---------------------------------------------------------------------------
alter table public.kraftstoff_anfragen add column if not exists source_key         text;
alter table public.kraftstoff_anfragen add column if not exists ma_name            text;
alter table public.kraftstoff_anfragen add column if not exists schicht_source_key text;
alter table public.kraftstoff_anfragen add column if not exists schicht_info       jsonb;
alter table public.kraftstoff_anfragen add column if not exists ziel_adresse       text;
alter table public.kraftstoff_anfragen add column if not exists km_einfach         numeric;
alter table public.kraftstoff_anfragen add column if not exists datei_name         text;
alter table public.kraftstoff_anfragen add column if not exists freigegeben_fuer   jsonb;
alter table public.kraftstoff_anfragen add column if not exists beleg_verlust      boolean not null default false;
alter table public.kraftstoff_anfragen add column if not exists fehlendes_geld     boolean not null default false;
alter table public.kraftstoff_anfragen add column if not exists bearbeiter_name    text;

do $$ begin
alter table public.kraftstoff_anfragen add constraint kraftstoff_anfragen_source_key_key unique (source_key);
exception when duplicate_object then null; when duplicate_table then null; end $$;

comment on column public.kraftstoff_anfragen.schicht_source_key is
  'Forme KV de la Schicht (« <wochentag>_<bi>_<block>_<tag> »). Conservée telle
   quelle : elle ne se confond pas avec schichten.source_key (« plan:<semaine>:
   b<bloc>:t<jour> ») et c''est elle qui permet de rejouer la reprise.';
comment on column public.kraftstoff_anfragen.beleg_verlust is
  'Posé par une ligne de kraftstoff_belegverluste non retirée : la chasse au
   justificatif s''arrête, la demande reste ouverte et lisible.';

-- ---------------------------------------------------------------------------
-- A2) kraftstoff_umwege, kraftstoff_transaktionen, tankbelege : l'id KV et ce
--     que le dépôt du Mitarbeiter écrit réellement sur le justificatif
--     (plusieurs fichiers, ce que l'OCR a lu ticket par ticket, ce qu'il n'a
--     PAS su lire, le trajet réel, le compteur, la station).
-- ---------------------------------------------------------------------------
alter table public.kraftstoff_umwege        add column if not exists source_key text;
alter table public.kraftstoff_transaktionen add column if not exists source_key text;
alter table public.kraftstoff_transaktionen add column if not exists mitarbeiter_id uuid references public.mitarbeiter (id);
alter table public.kraftstoff_transaktionen add column if not exists gesendet_von_name text;

alter table public.tankbelege add column if not exists source_key        text;
alter table public.tankbelege add column if not exists dateien           jsonb not null default '[]'::jsonb;
alter table public.tankbelege add column if not exists ocr_tickets       jsonb not null default '[]'::jsonb;
alter table public.tankbelege add column if not exists ocr_nicht_gelesen jsonb not null default '[]'::jsonb;
alter table public.tankbelege add column if not exists trajekt_real      text;
alter table public.tankbelege add column if not exists km_stand          numeric;
alter table public.tankbelege add column if not exists tankstelle        text;
alter table public.tankbelege add column if not exists geprueft_von_name text;

do $$ begin
alter table public.kraftstoff_umwege add constraint kraftstoff_umwege_source_key_key unique (source_key);
exception when duplicate_object then null; when duplicate_table then null; end $$;
do $$ begin
alter table public.kraftstoff_transaktionen add constraint kraftstoff_transaktionen_source_key_key unique (source_key);
exception when duplicate_object then null; when duplicate_table then null; end $$;
do $$ begin
alter table public.tankbelege add constraint tankbelege_source_key_key unique (source_key);
exception when duplicate_object then null; when duplicate_table then null; end $$;

create index if not exists kraftstoff_transaktionen_ma_idx on public.kraftstoff_transaktionen (mitarbeiter_id, gesendet_am desc);
comment on column public.tankbelege.tankstelle is
  'Saisie du Mitarbeiter, à défaut la première station lue par l''OCR (K-1726).
   Un CONSTAT, jamais une vérité comptable : c''est le niveau ③ du contrôle des
   doublons qui en a besoin pour voir deux dépôts du même ticket.';

-- ---------------------------------------------------------------------------
-- A3) ma_konto_bewegungen : l'id KV, la référence au geste d'origine sous sa
--     forme KV (refId est un id texte, pas un uuid), et le NOM de celui qui a
--     porté le mouvement. Les lignes restent immuables (trigger de P3).
-- ---------------------------------------------------------------------------
alter table public.ma_konto_bewegungen add column if not exists source_key     text;
alter table public.ma_konto_bewegungen add column if not exists ref_source_key text;
alter table public.ma_konto_bewegungen add column if not exists zugeordnet_von text;
alter table public.ma_konto_bewegungen add column if not exists zugeordnet_am  timestamptz;

do $$ begin
alter table public.ma_konto_bewegungen add constraint ma_konto_bewegungen_source_key_key unique (source_key);
exception when duplicate_object then null; when duplicate_table then null; end $$;

create index if not exists ma_konto_bewegungen_ref_idx on public.ma_konto_bewegungen (ref_tabelle, ref_source_key);

-- ---------------------------------------------------------------------------
-- A4) kraftstoff_nachrichten — le fil par transaction (cahier §15).
--     UNE LIGNE = UN MESSAGE. Dans le KV, `chats` est un tableau posé dans le
--     même objet que l'argent : répondre à un Mitarbeiter réécrivait toutes
--     les demandes, toutes les transactions et tous les soldes du domaine.
--     C'est un fil d'ARGENT, distinct des konversationen de P6 (chat par
--     Schicht) : il suit la transaction, pas l'équipe du jour.
-- ---------------------------------------------------------------------------
create table if not exists public.kraftstoff_nachrichten (
  id             uuid primary key default gen_random_uuid(),
  transaktion_id uuid not null references public.kraftstoff_transaktionen (id) on delete cascade,
  von            text not null,                 -- 'ma' | 'kraftstoff'
  absender_name  text,
  mitarbeiter_id uuid references public.mitarbeiter (id),
  text           text not null,
  source_key     text unique,
  created_at     timestamptz not null default now(),
  created_by     uuid references public.profiles (id),
  constraint kraftstoff_nachricht_text_nicht_leer check (nullif(btrim(text), '') is not null),
  constraint kraftstoff_nachricht_von check (von in ('ma', 'kraftstoff'))
);
create index if not exists kraftstoff_nachrichten_tx_idx on public.kraftstoff_nachrichten (transaktion_id, created_at);
comment on table public.kraftstoff_nachrichten is
  'Fil Abweichung/Tankbeleg attaché à UNE transaction. Une ligne = un message
   (sidecar KV state:fuelreq.chats).';

-- ---------------------------------------------------------------------------
-- A5) kraftstoff_rueckzahlungen — Wortlaut 23.07 (8). UNE LIGNE = UNE SOMME
--     RÉCLAMÉE à un Mitarbeiter sur une demande précise. La règle du
--     repository (« Rückzahlung bereits angefordert ») devient une contrainte
--     du serveur : une seule réclamation OUVERTE par demande.
-- ---------------------------------------------------------------------------
create table if not exists public.kraftstoff_rueckzahlungen (
  id             uuid primary key default gen_random_uuid(),
  anfrage_id     uuid references public.kraftstoff_anfragen (id) on delete cascade,
  mitarbeiter_id uuid references public.mitarbeiter (id),
  ma_name        text,
  betrag         numeric(12,2) not null,
  grund          text,
  status         public.kraftstoff_rueckzahlung_status not null default 'offen',
  erledigt_art   text,                          -- 'zurückgezahlt' | 'mit Lohn aufgerechnet'
  erledigt_am    timestamptz,
  wer            text,                          -- qui a réclamé (nom, Wortlaut 24.07)
  wieder_geoeffnet_am    timestamptz,
  wieder_geoeffnet_von   text,
  wieder_geoeffnet_grund text,
  source_key     text unique,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  created_by     uuid references public.profiles (id),
  constraint kraftstoff_rueckzahlung_betrag check (betrag > 0),
  constraint kraftstoff_rueckzahlung_erledigt check (
    status <> 'erledigt' or erledigt_am is not null
  )
);
create unique index if not exists kraftstoff_rueckzahlungen_offen_uniq
  on public.kraftstoff_rueckzahlungen (anfrage_id) where status = 'offen';
create index if not exists kraftstoff_rueckzahlungen_ma_idx
  on public.kraftstoff_rueckzahlungen (mitarbeiter_id, created_at desc);

-- ---------------------------------------------------------------------------
-- A6) kraftstoff_lohnabzuege — Wortlaut 25.07 (24) : la différence remonte
--     dans la paie. UNE LIGNE = UNE RETENUE proposée pour un mois de paie
--     précis. Une seule proposition en attente par Mitarbeiter (la règle du
--     repository, portée par le serveur) : deux propositions concurrentes
--     couperaient deux fois le même argent.
-- ---------------------------------------------------------------------------
create table if not exists public.kraftstoff_lohnabzuege (
  id                uuid primary key default gen_random_uuid(),
  mitarbeiter_id    uuid references public.mitarbeiter (id),
  ma_name           text,
  betrag            numeric(12,2) not null,
  monat             text not null,              -- 'YYYY-MM' (mois de paie visé)
  grund             text not null,
  status            public.kraftstoff_lohnabzug_status not null default 'vorgeschlagen',
  vorgeschlagen_von text,
  vorgeschlagen_am  timestamptz,
  bestaetigt_von    text,
  bestaetigt_am     timestamptz,
  abgelehnt_grund   text,
  storniert_von     text,
  storniert_am      timestamptz,
  storno_grund      text,
  ausgleich_bewegung_id uuid references public.ma_konto_bewegungen (id),
  storno_bewegung_id    uuid references public.ma_konto_bewegungen (id),
  source_key        text unique,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  created_by        uuid references public.profiles (id),
  constraint kraftstoff_lohnabzug_betrag check (betrag > 0),
  constraint kraftstoff_lohnabzug_monat check (monat ~ '^[0-9]{4}-[0-9]{2}$'),
  constraint kraftstoff_lohnabzug_grund_nicht_leer check (nullif(btrim(grund), '') is not null),
  -- Un refus se motive (décision du 09.08 : « un refus exige son motif »).
  constraint kraftstoff_lohnabzug_ablehnung_motiviert check (
    status <> 'abgelehnt' or nullif(btrim(abgelehnt_grund), '') is not null
  ),
  constraint kraftstoff_lohnabzug_storno_motiviert check (
    status <> 'storniert' or nullif(btrim(storno_grund), '') is not null
  )
);
create unique index if not exists kraftstoff_lohnabzuege_offen_uniq
  on public.kraftstoff_lohnabzuege (mitarbeiter_id) where status = 'vorgeschlagen';
create index if not exists kraftstoff_lohnabzuege_monat_idx
  on public.kraftstoff_lohnabzuege (monat, status);
comment on table public.kraftstoff_lohnabzuege is
  'Retenue sur salaire née d''une différence de Tankbeleg (Wortlaut 25.07 §24).
   La Lohnbuchhaltung tranche ; à la confirmation, le compte Kraftstoff du
   Mitarbeiter est ramené à zéro par une ma_konto_bewegung.';

-- ---------------------------------------------------------------------------
-- A7) kraftstoff_belegverluste — cahier §7 : « une fois par mois et par
--     personne, enregistrable par le SEUL Tank-Manager ». UNE LIGNE = UNE
--     DÉCLARATION DE PERTE, pour un mois et une transaction. La limite
--     mensuelle devient une contrainte : elle ne dépend plus d'une relecture
--     du magasin entier.
-- ---------------------------------------------------------------------------
create table if not exists public.kraftstoff_belegverluste (
  id                 uuid primary key default gen_random_uuid(),
  transaktion_id     uuid not null references public.kraftstoff_transaktionen (id) on delete cascade,
  mitarbeiter_id     uuid references public.mitarbeiter (id),
  ma_name            text,
  monat              text not null,             -- 'YYYY-MM'
  grund              text not null,
  akteur             text,
  zurueckgenommen_am  timestamptz,
  zurueckgenommen_von text,
  storno_grund       text,
  source_key         text unique,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  created_by         uuid references public.profiles (id),
  constraint kraftstoff_belegverlust_monat check (monat ~ '^[0-9]{4}-[0-9]{2}$'),
  constraint kraftstoff_belegverlust_grund_nicht_leer check (nullif(btrim(grund), '') is not null),
  constraint kraftstoff_belegverlust_storno_motiviert check (
    zurueckgenommen_am is null or nullif(btrim(storno_grund), '') is not null
  )
);
create unique index if not exists kraftstoff_belegverluste_monat_uniq
  on public.kraftstoff_belegverluste (mitarbeiter_id, monat)
  where zurueckgenommen_am is null;
create index if not exists kraftstoff_belegverluste_tx_idx
  on public.kraftstoff_belegverluste (transaktion_id);
comment on index public.kraftstoff_belegverluste_monat_uniq is
  'Cahier §7 : une perte reconnue par mois et par personne. Une déclaration
   retirée (zurueckgenommen_am posé) libère le mois — le barème reste réglable
   sans réécrire le passé.';

-- ---------------------------------------------------------------------------
-- A8) tankbeleg_zuordnungen — couloir state:tankbelegzuordnung.
--     UNE LIGNE = UN TANKBELEG RATTACHÉ À UN CHANTIER. Le KV mettait toutes
--     les attributions de TOUTE l'entreprise dans un seul objet, et un Beleg
--     servant trois chantiers dans un tableau `ziele` interne : ni le chantier
--     ni le montant imputé n'étaient adressables. Trois portes écrivent ce
--     couloir (le dépôt du Mitarbeiter, le LN-Management, la proposition
--     automatique du Kraftstoff) ; elles écrivaient toutes la même ligne.
--     baustelle_key reste du TEXTE (« <wochentag>|<bloc> ») : c'est la forme
--     que le Baustellenkasten utilise, elle ne se réduit pas à baustellen.id.
-- ---------------------------------------------------------------------------
create table if not exists public.tankbeleg_zuordnungen (
  id               uuid primary key default gen_random_uuid(),
  beleg_id         uuid not null references public.tankbelege (id) on delete cascade,
  baustelle_key    text not null,
  baustelle        text,
  baustelle_id     uuid references public.baustellen (id),
  modus            public.tankbeleg_zuordnung_modus not null default 'manuell',
  status           public.tankbeleg_zuordnung_status not null default 'freigegeben',
  automatisch      boolean not null default false,
  note             text,
  anr              text,                        -- Wortlaut §139 : A-Nummer
  zeitraum_von     date,                        -- Wortlaut §131 : Leistungszeitraum
  zeitraum_bis     date,
  betrag_anteil    numeric(12,2),               -- part imputée à ce chantier
  von              text not null,               -- QUI a rattaché (Wortlaut 24.07)
  ts               timestamptz not null default now(),
  freigegeben_von  text,
  freigegeben_am   timestamptz,
  source_key       text unique,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  created_by       uuid references public.profiles (id),
  constraint tankbeleg_zuordnung_von_nicht_leer check (nullif(btrim(von), '') is not null),
  -- Une proposition de la machine attend l'homme (Wortlaut 25.07 §34) ; un
  -- geste humain vaut tout de suite.
  constraint tankbeleg_zuordnung_freigabe check (
    status <> 'freigegeben' or not automatisch or freigegeben_am is not null
  )
);
create unique index if not exists tankbeleg_zuordnungen_ziel_uniq
  on public.tankbeleg_zuordnungen (beleg_id, baustelle_key);
create index if not exists tankbeleg_zuordnungen_baustelle_idx
  on public.tankbeleg_zuordnungen (baustelle_key);
create index if not exists tankbeleg_zuordnungen_offen_idx
  on public.tankbeleg_zuordnungen (ts) where status = 'vorschlag';
comment on column public.tankbeleg_zuordnungen.von is
  'Wortlaut 24.07 : « dans tout les zuordnung il doit avoir le nom et la date ».
   Un NOM, jamais un horodatage (S51) : la date vit dans ts.';

-- ---------------------------------------------------------------------------
-- A9) kraftstoff_wochen + kraftstoff_tageskosten — couloir state:fuelwk.
--     Le calcul v1 du carburant de la semaine. Le KV range TOUTES les semaines
--     jamais calculées dans un seul objet : recalculer la semaine 37 réécrit
--     les semaines 1 à 36. Ici la semaine est une ligne, et le JOUR aussi,
--     puisque Wilfrid a tranché (Q23) que le carburant se lit aussi jour par
--     jour. La somme des jours reste exactement le total de la semaine : c'est
--     le calcul (fuelProTag) qui recolle le résidu, pas la base.
-- ---------------------------------------------------------------------------
create table if not exists public.kraftstoff_wochen (
  woche_tag              text primary key,      -- '2026-W37' (tag de la semaine)
  km                     numeric not null default 0,
  liter                  numeric not null default 0,
  eur                    numeric(12,2) not null default 0,
  anzahl                 int not null default 0,   -- Einsätze comptés
  ohne_route             int not null default 0,   -- « fails » : adresse ou géocodeur muet
  undatiert              int not null default 0,
  pro_tag_vollstaendig   boolean not null default true,
  verbrauch_l100         numeric,
  preis_eur_l            numeric,
  berechnet_am           timestamptz not null default now(),
  berechnet_von          text,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);
comment on table public.kraftstoff_wochen is
  'Calcul du carburant d''UNE semaine (state:fuelwk). ohne_route et undatiert
   disent ce que le calcul n''a PAS su mesurer : sans eux, un total rond passe
   pour complet.';

create table if not exists public.kraftstoff_tageskosten (
  id         uuid primary key default gen_random_uuid(),
  woche_tag  text not null references public.kraftstoff_wochen (woche_tag) on delete cascade,
  tag        date not null,
  km         numeric not null default 0,
  liter      numeric not null default 0,
  eur        numeric(12,2) not null default 0,
  anzahl     int not null default 0,
  created_at timestamptz not null default now()
);
create unique index if not exists kraftstoff_tageskosten_tag_uniq
  on public.kraftstoff_tageskosten (woche_tag, tag);
create index if not exists kraftstoff_tageskosten_tag_idx
  on public.kraftstoff_tageskosten (tag);
comment on table public.kraftstoff_tageskosten is
  'Q23 (03.09.2026) : la répartition JOUR PAR JOUR du carburant de la semaine.
   Une semaine à cheval sur deux mois (31.08 au 06.09) se lit sans diviser par
   sept et sans poser des euros de septembre sur le mois d''août.';

-- ===========================================================================
--  B. FUHRPARK — ce que les tables de P3 et P9d ne savaient pas encore dire.
-- ===========================================================================

-- ---------------------------------------------------------------------------
-- B1) fahrzeuge : le nom d'usage et la protection ADAC (Wortlaut 23.07).
--     source_key existe déjà (P3).
-- ---------------------------------------------------------------------------
alter table public.fahrzeuge add column if not exists name        text;
alter table public.fahrzeuge add column if not exists adac        boolean not null default false;
alter table public.fahrzeuge add column if not exists adac_nummer text;
alter table public.fahrzeuge add column if not exists adac_bis    date;

-- ---------------------------------------------------------------------------
-- B2) fahrzeug_zuordnungen : UNE LIGNE EST DÉJÀ UNE PÉRIODE. Ce qui manquait,
--     c'est le NOM du conducteur, l'auteur de l'attribution et surtout la main
--     qui a FERMÉ la période, avec son motif (n°417 : après un retrait,
--     l'Historie affichait strictement le même « qui, quand » qu'avant).
--     Et la règle qui ne tenait qu'au code : UNE SEULE période ouverte par
--     véhicule.
-- ---------------------------------------------------------------------------
alter table public.fahrzeug_zuordnungen add column if not exists source_key       text;
alter table public.fahrzeug_zuordnungen add column if not exists mitarbeiter_name text;
alter table public.fahrzeug_zuordnungen add column if not exists zugeordnet_von   text;
alter table public.fahrzeug_zuordnungen add column if not exists zugeordnet_am    timestamptz;
alter table public.fahrzeug_zuordnungen add column if not exists beendet_von      text;
alter table public.fahrzeug_zuordnungen add column if not exists beendet_am       timestamptz;
alter table public.fahrzeug_zuordnungen add column if not exists beendet_grund    text;
alter table public.fahrzeug_zuordnungen add column if not exists grund            text;

do $$ begin
alter table public.fahrzeug_zuordnungen add constraint fahrzeug_zuordnungen_source_key_key unique (source_key);
exception when duplicate_object then null; when duplicate_table then null; end $$;

do $$ begin
alter table public.fahrzeug_zuordnungen add constraint fahrzeug_zuordnung_periode check (bis is null or bis >= von);
exception when duplicate_object then null; end $$;

create unique index if not exists fahrzeug_zuordnungen_offen_uniq
  on public.fahrzeug_zuordnungen (fahrzeug_id) where bis is null;
comment on index public.fahrzeug_zuordnungen_offen_uniq is
  'Une voiture n''est dans qu''UNE main à la fois. La règle vivait dans
   zuordnungenAktualisiert ; deux écrans simultanés pouvaient la contourner.';

-- ---------------------------------------------------------------------------
-- B3) fahrzeug_ereignisse : le cycle de la PANNE (Wortlaut 23.07) que la table
--     ignorait — qui a signalé, où en est l'estimation, quelle facture est
--     partie à la Leitung.
-- ---------------------------------------------------------------------------
alter table public.fahrzeug_ereignisse add column if not exists source_key           text;
alter table public.fahrzeug_ereignisse add column if not exists panne_status         public.panne_status;
alter table public.fahrzeug_ereignisse add column if not exists meldung_von          text;
alter table public.fahrzeug_ereignisse add column if not exists meldung_mitarbeiter_id uuid references public.mitarbeiter (id);
alter table public.fahrzeug_ereignisse add column if not exists foto_id              text;
alter table public.fahrzeug_ereignisse add column if not exists rechnung_datei_id    text;
alter table public.fahrzeug_ereignisse add column if not exists rechnung_datei_name  text;

do $$ begin
alter table public.fahrzeug_ereignisse add constraint fahrzeug_ereignisse_source_key_key unique (source_key);
exception when duplicate_object then null; when duplicate_table then null; end $$;

-- Une panne remontée à la Leitung porte un chiffre réellement saisi (JOSAN-P1-034 :
-- `+null` vaut 0, et une panne « estimée » à zéro partait telle quelle).
do $$ begin
alter table public.fahrzeug_ereignisse add constraint fahrzeug_ereignis_panne_geschaetzt check (
  panne_status is null
  or panne_status in ('gemeldet')
  or kosten is not null
);
exception when duplicate_object then null; end $$;

create index if not exists fahrzeug_ereignisse_panne_idx
  on public.fahrzeug_ereignisse (panne_status) where panne_status is not null;

-- ---------------------------------------------------------------------------
-- B4) fahrzeug_kosten : le libellé que la Verwaltung saisit et le lien vers
--     l'événement d'origine (la réparation du Sprinter reprend le coût de sa
--     panne : sans ce lien, elle se compte deux fois).
-- ---------------------------------------------------------------------------
alter table public.fahrzeug_kosten add column if not exists source_key   text;
alter table public.fahrzeug_kosten add column if not exists bezeichnung  text;
alter table public.fahrzeug_kosten add column if not exists ereignis_id  uuid references public.fahrzeug_ereignisse (id) on delete set null;

do $$ begin
alter table public.fahrzeug_kosten add constraint fahrzeug_kosten_source_key_key unique (source_key);
exception when duplicate_object then null; when duplicate_table then null; end $$;

create index if not exists fahrzeug_kosten_ereignis_idx on public.fahrzeug_kosten (ereignis_id);

-- ---------------------------------------------------------------------------
-- B5) fahrzeug_anfragen : la demande d'un Mitarbeiter VISE souvent un véhicule
--     précis (« ce fourgon-là », S46). Sans ce lien, la suppression du véhicule
--     ne pouvait ni compter ni fermer les demandes qui le citaient.
-- ---------------------------------------------------------------------------
alter table public.fahrzeug_anfragen add column if not exists fahrzeug_id uuid references public.fahrzeuge (id) on delete set null;
alter table public.fahrzeug_anfragen add column if not exists kennzeichen text;
create index if not exists fahrzeug_anfragen_fahrzeug_idx on public.fahrzeug_anfragen (fahrzeug_id);

-- ---------------------------------------------------------------------------
-- B6) fahrzeug_protokolle : la main d'AVANT, écrite sur la pièce, et la
--     RÉVOCATION. Le trigger d'immuabilité de P9d interdisait tout update :
--     protokollWiderrufen (04.09) ne pouvait donc pas exister côté serveur.
--     On garde l'immuabilité de ce qui a été SIGNÉ et on n'ouvre que la
--     révocation, une seule fois, motivée, sans retour en arrière.
-- ---------------------------------------------------------------------------
alter table public.fahrzeug_protokolle add column if not exists kennzeichen              text;
alter table public.fahrzeug_protokolle add column if not exists mitarbeiter_id_vorher    uuid references public.mitarbeiter (id);
alter table public.fahrzeug_protokolle add column if not exists widerrufen               boolean not null default false;
alter table public.fahrzeug_protokolle add column if not exists widerruf_grund           text;
alter table public.fahrzeug_protokolle add column if not exists widerruf_von             text;
alter table public.fahrzeug_protokolle add column if not exists widerruf_ts              timestamptz;

do $$ begin
alter table public.fahrzeug_protokolle add constraint fahrzeug_protokoll_widerruf_motiviert check (
  not widerrufen or nullif(btrim(widerruf_grund), '') is not null
);
exception when duplicate_object then null; end $$;

create or replace function public.protokoll_unveraenderlich()
returns trigger
language plpgsql
as $$
begin
  if tg_op = 'DELETE' then
    raise exception 'Unterschriebene Protokolle werden nicht gelöscht — Korrektur = Widerruf mit Grund'
      using errcode = '42501';
  end if;
  -- Le SEUL update permis est la révocation : elle se pose une fois, avec son
  -- motif et son auteur, et rien d'autre ne bouge sur la pièce signée.
  if old.widerrufen then
    raise exception 'Dieses Protokoll ist bereits widerrufen'
      using errcode = '42501';
  end if;
  if not new.widerrufen then
    raise exception 'Unterschriebene Protokolle sind unveränderlich — Korrektur = neues Protokoll'
      using errcode = '42501';
  end if;
  if (new.fahrzeug_id, new.mitarbeiter_id, new.ma_name, new.art, new.km, new.tank,
      new.zustand, new.maengel, new.bedingungen, new.bedingungen_ok,
      new.schaeden_uebernahme, new.ort, new.selbst_abholung, new.unterschrift_id,
      new.wer, new.created_at)
     is distinct from
     (old.fahrzeug_id, old.mitarbeiter_id, old.ma_name, old.art, old.km, old.tank,
      old.zustand, old.maengel, old.bedingungen, old.bedingungen_ok,
      old.schaeden_uebernahme, old.ort, old.selbst_abholung, old.unterschrift_id,
      old.wer, old.created_at) then
    raise exception 'Am unterschriebenen Protokoll darf nur der Widerruf vermerkt werden'
      using errcode = '42501';
  end if;
  new.widerruf_ts := coalesce(new.widerruf_ts, now());
  return new;
end $$;

drop trigger if exists trg_00_unveraenderlich on public.fahrzeug_protokolle;
create trigger trg_00_unveraenderlich before update or delete on public.fahrzeug_protokolle
  for each row execute function public.protokoll_unveraenderlich();

comment on column public.fahrzeug_protokolle.mitarbeiter_id_vorher is
  'La main d''AVANT, écrite sur la pièce au moment où elle change (04.09.2026).
   La révocation remet la voiture là où elle était au lieu de le deviner.';

-- ---------------------------------------------------------------------------
-- B7) fahrzeug_versicherungen — couloir state:fuhrpark.versicherungen, qui
--     n'avait AUCUNE table. UNE LIGNE = UNE POLICE pour un véhicule et une
--     période. Le KV les empilait dans l'objet du Fuhrpark : ajouter une
--     assurance réécrivait les véhicules, les permis, les protocoles signés.
-- ---------------------------------------------------------------------------
create table if not exists public.fahrzeug_versicherungen (
  id                    uuid primary key default gen_random_uuid(),
  fahrzeug_id           uuid not null references public.fahrzeuge (id) on delete cascade,
  kennzeichen           text,
  versicherungsnummer   text not null,
  von                   date,
  bis                   date,
  beitrag               numeric(12,2) not null default 0,
  status                public.versicherung_status not null default 'aktiv',
  beitrag_bis_januar    numeric(12,2) not null default 0,
  status_bis_januar     text,
  quelle                text not null default 'App',
  source_key            text unique,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  created_by            uuid references public.profiles (id),
  constraint fahrzeug_versicherung_nummer_nicht_leer check (
    nullif(btrim(versicherungsnummer), '') is not null
  ),
  constraint fahrzeug_versicherung_periode check (bis is null or von is null or bis >= von)
);
create unique index if not exists fahrzeug_versicherungen_police_uniq
  on public.fahrzeug_versicherungen (fahrzeug_id, versicherungsnummer, coalesce(von, '0001-01-01'::date));
create index if not exists fahrzeug_versicherungen_fz_idx
  on public.fahrzeug_versicherungen (fahrzeug_id, von desc);

-- ===========================================================================
--  C. Helpers de lignes « propres » (même forme qu'en P1/P3).
-- ===========================================================================
create or replace function public.ist_eigener_tankbeleg(p_beleg uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.tankbelege b
    join public.kraftstoff_transaktionen t on t.id = b.transaktion_id
    join public.kraftstoff_anfragen a on a.id = t.anfrage_id
    where b.id = p_beleg
      and a.mitarbeiter_id = public.eigene_mitarbeiter_id()
  )
$$;
grant execute on function public.ist_eigener_tankbeleg(uuid) to authenticated, service_role;

-- ===========================================================================
--  D. Triggers techniques : updated_at, created_by, audit (§11).
-- ===========================================================================
drop trigger if exists trg_90_updated_at on public.kraftstoff_rueckzahlungen;
create trigger trg_90_updated_at before update on public.kraftstoff_rueckzahlungen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.kraftstoff_lohnabzuege;
create trigger trg_90_updated_at before update on public.kraftstoff_lohnabzuege
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.kraftstoff_belegverluste;
create trigger trg_90_updated_at before update on public.kraftstoff_belegverluste
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.tankbeleg_zuordnungen;
create trigger trg_90_updated_at before update on public.tankbeleg_zuordnungen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.kraftstoff_wochen;
create trigger trg_90_updated_at before update on public.kraftstoff_wochen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.fahrzeug_versicherungen;
create trigger trg_90_updated_at before update on public.fahrzeug_versicherungen
  for each row execute function public.setze_updated_at();

drop trigger if exists trg_04_created_by on public.kraftstoff_nachrichten;
create trigger trg_04_created_by before insert on public.kraftstoff_nachrichten
  for each row execute function public.erzwinge_created_by();
drop trigger if exists trg_04_created_by on public.tankbeleg_zuordnungen;
create trigger trg_04_created_by before insert on public.tankbeleg_zuordnungen
  for each row execute function public.erzwinge_created_by();
drop trigger if exists trg_04_created_by on public.fahrzeug_versicherungen;
create trigger trg_04_created_by before insert on public.fahrzeug_versicherungen
  for each row execute function public.erzwinge_created_by();

drop trigger if exists trg_99_audit on public.kraftstoff_nachrichten;
create trigger trg_99_audit after insert or update or delete on public.kraftstoff_nachrichten
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.kraftstoff_rueckzahlungen;
create trigger trg_99_audit after insert or update or delete on public.kraftstoff_rueckzahlungen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.kraftstoff_lohnabzuege;
create trigger trg_99_audit after insert or update or delete on public.kraftstoff_lohnabzuege
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.kraftstoff_belegverluste;
create trigger trg_99_audit after insert or update or delete on public.kraftstoff_belegverluste
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.tankbeleg_zuordnungen;
create trigger trg_99_audit after insert or update or delete on public.tankbeleg_zuordnungen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.fahrzeug_versicherungen;
create trigger trg_99_audit after insert or update or delete on public.fahrzeug_versicherungen
  for each row execute function public.audit_zeile();
-- Pas d'audit sur kraftstoff_wochen ni kraftstoff_tageskosten : ce sont des
-- résultats de calcul, recalculables, pas des décisions d'homme.

-- ===========================================================================
--  E. RLS — deny by default, policies ciblées, mêmes permissions que P3.
-- ===========================================================================
alter table public.kraftstoff_nachrichten   enable row level security;
alter table public.kraftstoff_rueckzahlungen enable row level security;
alter table public.kraftstoff_lohnabzuege   enable row level security;
alter table public.kraftstoff_belegverluste enable row level security;
alter table public.tankbeleg_zuordnungen    enable row level security;
alter table public.kraftstoff_wochen        enable row level security;
alter table public.kraftstoff_tageskosten   enable row level security;
alter table public.fahrzeug_versicherungen  enable row level security;

-- E1) Le fil d'une transaction : le gestionnaire, et le Mitarbeiter concerné.
--     Il ÉCRIT (c'est un dialogue) ; il ne réécrit ni n'efface un message posé.
drop policy if exists kraftstoff_nachrichten_select on public.kraftstoff_nachrichten;
create policy kraftstoff_nachrichten_select on public.kraftstoff_nachrichten
  for select to authenticated
  using (
    (select public.authorize('kraftstoff.select'))
    or public.ist_eigene_kraftstoff_transaktion(transaktion_id)
  );
drop policy if exists kraftstoff_nachrichten_insert on public.kraftstoff_nachrichten;
create policy kraftstoff_nachrichten_insert on public.kraftstoff_nachrichten
  for insert to authenticated
  with check (
    (select public.authorize('kraftstoff.bearbeiten'))
    or public.ist_eigene_kraftstoff_transaktion(transaktion_id)
  );

-- E2) Rückzahlungen, Lohnabzüge, Belegverluste : de l'ARGENT réclamé à un
--     homme. Il les voit toutes (il doit savoir ce qu'on lui demande) ; seul
--     le Kraftstoff-Manager décide. Le Lohnabzug se lit aussi par la paie.
drop policy if exists kraftstoff_rueckzahlungen_select on public.kraftstoff_rueckzahlungen;
create policy kraftstoff_rueckzahlungen_select on public.kraftstoff_rueckzahlungen
  for select to authenticated
  using (
    (select public.authorize('kraftstoff.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists kraftstoff_rueckzahlungen_schreiben on public.kraftstoff_rueckzahlungen;
create policy kraftstoff_rueckzahlungen_schreiben on public.kraftstoff_rueckzahlungen
  for all to authenticated
  using ((select public.authorize('kraftstoff.bearbeiten')))
  with check ((select public.authorize('kraftstoff.bearbeiten')));

drop policy if exists kraftstoff_lohnabzuege_select on public.kraftstoff_lohnabzuege;
create policy kraftstoff_lohnabzuege_select on public.kraftstoff_lohnabzuege
  for select to authenticated
  using (
    (select public.authorize('kraftstoff.select'))
    or (select public.authorize('lohn.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists kraftstoff_lohnabzuege_schreiben on public.kraftstoff_lohnabzuege;
create policy kraftstoff_lohnabzuege_schreiben on public.kraftstoff_lohnabzuege
  for all to authenticated
  using (
    (select public.authorize('kraftstoff.bearbeiten'))
    or (select public.authorize('lohn.select'))
  )
  with check (
    (select public.authorize('kraftstoff.bearbeiten'))
    or (select public.authorize('lohn.select'))
  );

drop policy if exists kraftstoff_belegverluste_select on public.kraftstoff_belegverluste;
create policy kraftstoff_belegverluste_select on public.kraftstoff_belegverluste
  for select to authenticated
  using (
    (select public.authorize('kraftstoff.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists kraftstoff_belegverluste_schreiben on public.kraftstoff_belegverluste;
create policy kraftstoff_belegverluste_schreiben on public.kraftstoff_belegverluste
  for all to authenticated
  using ((select public.authorize('kraftstoff.bearbeiten')))
  with check ((select public.authorize('kraftstoff.bearbeiten')));

-- E3) tankbeleg_zuordnungen : le LN-Management et le Kraftstoff la posent, le
--     Mitarbeiter voit celles de SES justificatifs (c'est son dépôt qui les a
--     créées), les rôles de coûts la lisent.
drop policy if exists tankbeleg_zuordnungen_select on public.tankbeleg_zuordnungen;
create policy tankbeleg_zuordnungen_select on public.tankbeleg_zuordnungen
  for select to authenticated
  using (
    (select public.authorize('kraftstoff.select'))
    or (select public.authorize('ln.select'))
    or (select public.authorize('kosten.select'))
    or public.ist_eigener_tankbeleg(beleg_id)
  );
drop policy if exists tankbeleg_zuordnungen_schreiben on public.tankbeleg_zuordnungen;
create policy tankbeleg_zuordnungen_schreiben on public.tankbeleg_zuordnungen
  for all to authenticated
  using (
    (select public.authorize('kraftstoff.bearbeiten'))
    or (select public.authorize('ln.bearbeiten'))
    or (select public.authorize('kosten.zuordnen'))
  )
  with check (
    (select public.authorize('kraftstoff.bearbeiten'))
    or (select public.authorize('ln.bearbeiten'))
    or (select public.authorize('kosten.zuordnen'))
  );

-- E4) Le calcul de la semaine : un CHIFFRE d'entreprise, pas une ligne
--     personnelle. Lecture pour qui voit les coûts, écriture pour qui calcule.
drop policy if exists kraftstoff_wochen_select on public.kraftstoff_wochen;
create policy kraftstoff_wochen_select on public.kraftstoff_wochen
  for select to authenticated
  using (
    (select public.authorize('kraftstoff.select'))
    or (select public.authorize('kosten.select'))
  );
drop policy if exists kraftstoff_wochen_schreiben on public.kraftstoff_wochen;
create policy kraftstoff_wochen_schreiben on public.kraftstoff_wochen
  for all to authenticated
  using (
    (select public.authorize('kraftstoff.bearbeiten'))
    or (select public.authorize('kosten.write'))
  )
  with check (
    (select public.authorize('kraftstoff.bearbeiten'))
    or (select public.authorize('kosten.write'))
  );

drop policy if exists kraftstoff_tageskosten_select on public.kraftstoff_tageskosten;
create policy kraftstoff_tageskosten_select on public.kraftstoff_tageskosten
  for select to authenticated
  using (
    (select public.authorize('kraftstoff.select'))
    or (select public.authorize('kosten.select'))
  );
drop policy if exists kraftstoff_tageskosten_schreiben on public.kraftstoff_tageskosten;
create policy kraftstoff_tageskosten_schreiben on public.kraftstoff_tageskosten
  for all to authenticated
  using (
    (select public.authorize('kraftstoff.bearbeiten'))
    or (select public.authorize('kosten.write'))
  )
  with check (
    (select public.authorize('kraftstoff.bearbeiten'))
    or (select public.authorize('kosten.write'))
  );

-- E5) Assurances : même règle que le reste du Fuhrpark, plus le conducteur du
--     véhicule qui doit pouvoir sortir sa carte verte (comme le Postfach).
drop policy if exists fahrzeug_versicherungen_select on public.fahrzeug_versicherungen;
create policy fahrzeug_versicherungen_select on public.fahrzeug_versicherungen
  for select to authenticated
  using (
    (select public.authorize('fuhrpark.select'))
    or exists (
      select 1 from public.fahrzeuge f
      where f.id = fahrzeug_id
        and f.aktueller_mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    )
  );
drop policy if exists fahrzeug_versicherungen_schreiben on public.fahrzeug_versicherungen;
create policy fahrzeug_versicherungen_schreiben on public.fahrzeug_versicherungen
  for all to authenticated
  using ((select public.authorize('fuhrpark.write')))
  with check ((select public.authorize('fuhrpark.write')));

-- ===========================================================================
--  F. GRANTs — minimaux, la RLS fait autorité. Aucun droit à anon
--     (migrations 20260827120000 / 20260827140000).
-- ===========================================================================
grant select, insert on public.kraftstoff_nachrichten to authenticated;
grant select, insert, update on
  public.kraftstoff_rueckzahlungen,
  public.kraftstoff_lohnabzuege,
  public.kraftstoff_belegverluste
to authenticated;
grant select, insert, update, delete on
  public.tankbeleg_zuordnungen,
  public.kraftstoff_wochen,
  public.kraftstoff_tageskosten,
  public.fahrzeug_versicherungen
to authenticated;

revoke all on public.kraftstoff_nachrichten, public.kraftstoff_rueckzahlungen,
              public.kraftstoff_lohnabzuege, public.kraftstoff_belegverluste,
              public.tankbeleg_zuordnungen, public.kraftstoff_wochen,
              public.kraftstoff_tageskosten, public.fahrzeug_versicherungen
from anon;

grant all on public.kraftstoff_nachrichten, public.kraftstoff_rueckzahlungen,
             public.kraftstoff_lohnabzuege, public.kraftstoff_belegverluste,
             public.tankbeleg_zuordnungen, public.kraftstoff_wochen,
             public.kraftstoff_tageskosten, public.fahrzeug_versicherungen
to service_role;

-- ===========================================================================
--  G. Permissions de rôles — aucune permission neuve n'est inventée. Deux
--     manques du semis de P3 sont comblés : le Kraftstoff-Manager pouvait
--     LIRE partout mais « kraftstoff.bearbeiten » n'était porté que par
--     kraftstoff et administrator (il n'était utilisé dans aucune policy) ;
--     le LN-Manager et la Verwaltung rattachent des Tankbelege aux
--     Baustellenkästen sans avoir jamais eu le droit nommé pour le faire.
-- ===========================================================================
insert into public.role_permissions (rolle, permission) values
  ('geschaeftsfuehrung', 'kraftstoff.bearbeiten'),
  ('ln_manager',         'kraftstoff.select')
on conflict do nothing;

-- ===========================================================================
--  H. Temps réel (publication P9b) : le gestionnaire voit arriver un message
--     et une réclamation sans recharger. Les tables d'argent seulement.
-- ===========================================================================
do $$ begin
  alter publication supabase_realtime add table public.kraftstoff_nachrichten;
exception when duplicate_object then null; when undefined_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.kraftstoff_rueckzahlungen;
exception when duplicate_object then null; when undefined_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.kraftstoff_lohnabzuege;
exception when duplicate_object then null; when undefined_object then null; end $$;
