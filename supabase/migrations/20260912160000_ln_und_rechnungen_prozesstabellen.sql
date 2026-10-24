-- =============================================================================
--  20260912130000_ln_und_rechnungen_prozesstabellen.sql
--  GROUPE « ln-et-factures » : sept couloirs du magasin app_state deviennent
--  des tables dont UNE LIGNE EST UNE UNITÉ DU MÉTIER.
--
--  Ordre de Wilfrid : « il faut que chaque prossessus a sa propre table » et
--  « il ne doit plus avoir de probleme de collision ». Donner un nom de table
--  à une clef ne suffit pas : si la table reçoit UNE ligne qui porte tout le
--  domaine, la collision a seulement déménagé. Ici, chaque ligne est un
--  Nachweis, une réclamation, une relance, une clarification, un message, une
--  ligne du registre Ausgangsrechnung, une attribution.
--
--  LES SEPT COULOIRS, ET CE QUI LES TUE AUJOURD'HUI.
--
--   1. state:ln — UNE valeur JSON qui porte TOUS les Leistungsnachweise de
--      TOUTES les semaines, indexés `<weekTag>|<bi>|<tag>`. Le module LN
--      (src/modules/ln/repository.js) et le LN-Management
--      (src/modules/ln/managementRepository.js) partagent la même file
--      sérielle EXACTEMENT parce qu'ils écrivent cette valeur unique : un
--      dépôt de Sakra et une acceptation simultanés se perdaient l'un l'autre
--      (commentaire « Bloc 27b, n°85 SYNCHRONISATION »). La même valeur porte
--      DEUX natures : le rec d'un JOUR (`tag|bi|d`) et le rec d'une BOX
--      (`tag|bi|box`, boxKey(), management.js:369), qui n'est pas un Nachweis
--      mais la confirmation d'un Leistungszeitraum.
--   2. state:lnanfragen — un TABLEAU de réclamations ; réclamer un LN relit et
--      réécrit tout le tableau.
--   3. state:lnklaerung — un TABLEAU de clarifications ; répondre à l'une
--      réécrit toutes les autres.
--   4. state:rechnungzuordnung — une MAP `<weekTag>|<bi>` → attribution de
--      facture.
--   5. state:rechnreg — le registre Ausgangsrechnung ENTIER (stand + rows)
--      dans une seule valeur, réécrit en bloc à chaque import
--      (App.jsx:11507, setRechnreg({stand, rows})).
--   6. state:sakrakanal — les messages du canal LN-Management ↔ Sakras dans
--      UNE valeur, BORNÉE À 300 (kanalRepository.js, KANAL_MAX) : le 301ᵉ
--      message efface le premier, et `gelesenVon` réécrit la valeur entière à
--      chaque lecture.
--   7. state:tankbelegzuordnung — une MAP belegId → attribution, ÉCRITE PAR
--      DEUX MODULES (ln/managementRepository.js:33 et
--      kraftstoff/repository.js:64, deux littéraux pour la même clef, n°436),
--      et dont un rec peut porter PLUSIEURS cibles dans un tableau `ziele`.
--
--  CE QUI EXISTE DÉJÀ, ET QU'ON NE RECRÉE PAS.
--   · leistungsnachweise (P4, 20260717300000 ; + von_datum/bis_datum et
--     zuordnung_* en 20260717350000 ; + quelle en 20260717360000 ; + v2kv en
--     20260724200000) : le cycle angefordert → eingereicht → abgelehnt /
--     akzeptiert, la version, le compteur de refus, le Prüfer. IL LUI MANQUE
--     l'ADRESSE MÉTIER du Kasten-jour : elle ne sait se raccrocher qu'à
--     schicht_id (uuid) ou baustelle_id (uuid), et la table schichten est VIDE
--     en staging comme en production. Sans (week_tag, block_index, tag_index),
--     le contenu de state:ln n'a littéralement pas où atterrir, et rien
--     n'empêche deux Nachweise sur la même journée. Il lui manque aussi le
--     CANAL d'arrivée (l'enum ln_status ne distingue pas hochgeladen, whatsapp
--     et excel — c'est pour cela que le sidecar v2kv avait été inventé), les
--     FICHIERS MULTIPLES (Wortlaut 57 : « le sakra doit pouvoir upload plusieus
--     pdf pour un leistungsnachweise »), et les DÉCISIONS de retour en arrière
--     (akzeptanzZurueck du 04.09, entkoppelt de S77, umgehaengtVon).
--   · ln_schichten et ln_baustellen (20260717350000 / 20260717360000) : les
--     liaisons N:N d'un LN de Leistungszeitraum. Elles restent telles quelles ;
--     elles ne peuvent pas se remplir tant que schichten et baustellen sont
--     vides, et la reprise ci-dessous ne les touche pas.
--   · ln_ablehnungen : le refus motivé. Il lui manque le CODE de motif v1
--     (grundId, un texte, alors que grund_id est un uuid du catalogue), le nom
--     de l'acteur (le KV ne connaît que des noms, pas des profiles.id) et un
--     source_key d'idempotence.
--   · rechnungen : la facture reconnue (nummer unique, betrag, quelle, storno,
--     status, von/bis, source_ausgang). ELLE N'EST PAS LE REGISTRE : le
--     registre est une donnée IMPORTÉE, brute, intégralement remplacée à
--     chaque upload, et l'y verser obligerait à ouvrir rechnungen à l'écriture
--     cliente et à lui coller quinze colonnes d'import (eingB, offen, blatt,
--     jahr, status texte « bez. »). Le registre reçoit donc ses deux tables à
--     lui ; rechnungen ne gagne que anr et le lien vers la ligne d'origine.
--   · rechnung_zuordnungen : l'attribution facture ↔ Baustelle. Il lui manque
--     l'ADRESSE KASTEN (`<weekTag>|<bi>`, la seule que le KV connaisse), le
--     numéro en texte quand la facture n'est pas encore une ligne de
--     rechnungen, le REFUS explicite du Vorschlag (Wortlaut : « le ln manager
--     doit pouvoir refuser »), et les modes Leistungszeitraum (§88) et
--     A-Nummer (§139).
--
--  CE QUE CETTE MIGRATION N'ÉTEINT PAS. Rien. app_config.read_from vaut « kv »
--  pour les huit domaines : l'application ne lit AUCUNE table de domaine. Ces
--  tables naissent vides, la reprise se déclenche à la main, et le KV reste la
--  source jusqu'à ce que le drapeau bouge. Voir le bloc REPRISE en fin de
--  fichier.
--
--  IDEMPOTENTE : create table if not exists, add column if not exists,
--  contraintes sous bloc gardé, drop policy if exists, on conflict do nothing,
--  et chaque table porte un source_key unique.
--
--  APPLICATION : par Wilfrid, au tableau de bord. Le moteur écrit les
--  migrations, il ne les applique pas.
-- =============================================================================

-- ---------------------------------------------------------------------------
--  0) Deux casts qui ne lèvent jamais. Le KV porte des dates et des
--     horodatages écrits par quinze versions successives de l'application :
--     un seul « 2026-13-01 » ferait échouer toute la reprise, et une reprise
--     qui s'arrête au milieu est pire qu'une reprise qui ne part pas.
-- ---------------------------------------------------------------------------
create or replace function public.kv_datum(p text)
returns date language plpgsql immutable as $$
begin
  if p is null or btrim(p) = '' then return null; end if;
  return p::date;
exception when others then return null;
end $$;

create or replace function public.kv_ts(p text)
returns timestamptz language plpgsql immutable as $$
begin
  if p is null or btrim(p) = '' then return null; end if;
  return p::timestamptz;
exception when others then return null;
end $$;

revoke execute on function public.kv_datum(text) from public;
revoke execute on function public.kv_ts(text)    from public;
grant execute on function public.kv_datum(text) to service_role;
grant execute on function public.kv_ts(text)    to service_role;

-- ---------------------------------------------------------------------------
--  1) Enums.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.ln_kanal as enum (
  'app',       -- déposé dans l'application (st 'hochgeladen')
  'digital',   -- saisi numériquement (st 'digital')
  'whatsapp',  -- reçu hors app et constaté par le LN-Management (st 'whatsapp')
  'excel'      -- repris d'un import Excel (st 'excel')
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.ln_entscheidung_art as enum (
  'akzeptiert',                  -- le haken tombe sur le chantier
  'abgelehnt',                   -- motif dans ln_ablehnungen
  'erhalten_vermerkt',           -- « per WhatsApp erhalten » (alsErhalten)
  'akzeptanz_zurueckgenommen',   -- 04.09 : un LN accepté s'invalide, motif obligatoire
  'entkoppelt',                  -- S77 : le chantier est parti, le Nachweis reste juste
  'neu_zugeordnet'               -- « le LN peut etre juste mais mal zugeornen »
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.ln_anfrage_status as enum ('offen', 'erledigt');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.ln_klaerung_status as enum ('offen', 'beantwortet', 'abgeschlossen');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.sakra_nachricht_typ as enum (
  'nachricht',  -- message du fil
  'bericht'     -- message rattaché à une Schicht ou à une Baustelle
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.zuordnung_modus as enum (
  'direkt',    -- une facture / un Beleg → un Kasten
  'zeitraum',  -- par Leistungszeitraum (Wortlaut §88 / §131)
  'anr'        -- par A-Nummer + Einsatzzeitraum (Wortlaut §139)
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.tankbeleg_zuordnung_status as enum (
  'vorschlag',    -- proposée par la machine : se voit, ne compte dans aucun chiffre
  'freigegeben'   -- libérée par un humain (Wortlaut 25.07, 34)
);
exception when duplicate_object then null; end $$;

-- =============================================================================
--  COULOIR 1 — state:ln
-- =============================================================================

-- ---------------------------------------------------------------------------
--  1.1) leistungsnachweise : l'adresse métier du Kasten-jour, le canal
--       d'arrivée, et les noms que le KV est seul à porter.
-- ---------------------------------------------------------------------------
alter table public.leistungsnachweise
  add column if not exists week_tag       text,
  add column if not exists block_index    int,
  add column if not exists tag_index      int,
  add column if not exists kanal          public.ln_kanal,
  add column if not exists wer_name       text,
  add column if not exists pruefer_name   text,
  add column if not exists baustelle_text text;

comment on column public.leistungsnachweise.week_tag is
  'Semaine du plan (le « tag » de plan:week:<tag>) — adresse métier du Kasten, indépendante de schichten.';
comment on column public.leistungsnachweise.block_index is
  'Index du bloc (Baustelle) dans la semaine — le bi de la clé v1 <weekTag>|<bi>|<tag>.';
comment on column public.leistungsnachweise.tag_index is
  'Index du jour dans le bloc. NULL pour un LN de Leistungszeitraum (il couvre plusieurs jours).';
comment on column public.leistungsnachweise.kanal is
  'Canal d''arrivée du Nachweis : app | digital | whatsapp | excel. L''enum ln_status ne le distingue pas, d''où le sidecar v2kv de 20260724200000 — cette colonne le rend interrogeable.';
comment on column public.leistungsnachweise.wer_name is
  'Nom du déposant tel que le KV l''a écrit. Le lien fort reste sakra_mitarbeiter_id ; ce nom est le seul témoin quand la fiche n''existe pas encore.';
comment on column public.leistungsnachweise.baustelle_text is
  'Nom du chantier POUR LEQUEL le Nachweis a été déposé (A10, 03.09) : la clé v1 est positionnelle, si un autre chantier reprend le même index de bloc c''est le seul témoin d''une mauvaise Zuordnung.';

-- UNE journée de chantier ne porte qu'UN Leistungsnachweis. C'est la
-- contrainte que la map KV n'avait pas : elle indexait par clé, donc deux
-- écritures concurrentes sur deux clés différentes se piétinaient quand même
-- (même valeur JSON), et rien n'empêchait un doublon après un umhängen.
create unique index if not exists leistungsnachweise_kasten_tag_uidx
  on public.leistungsnachweise (week_tag, block_index, tag_index)
  where week_tag is not null and tag_index is not null;
create index if not exists leistungsnachweise_woche_idx
  on public.leistungsnachweise (week_tag, block_index);

-- ---------------------------------------------------------------------------
--  1.2) ln_dateien — Wortlaut 57 : plusieurs PDF pour UN Leistungsnachweis.
--       Le KV les empilait dans un tableau `dateien` DANS le rec : ajouter une
--       pièce réécrivait le rec entier, et l'ordre était le seul lien.
-- ---------------------------------------------------------------------------
create table if not exists public.ln_dateien (
  id          uuid primary key default gen_random_uuid(),
  ln_id       uuid not null references public.leistungsnachweise (id) on delete cascade,
  datei_id    uuid references public.dateien (id),   -- quand le fichier est déjà en table
  datei_key   text,                                  -- l'id v1 du magasin (file:<uid>)
  dateiname   text,
  position    int not null default 0,
  source_key  text unique,
  created_at  timestamptz not null default now(),
  created_by  uuid references public.profiles (id),
  constraint ln_dateien_ziel_ck check (datei_id is not null or datei_key is not null)
);
create index if not exists ln_dateien_ln_idx on public.ln_dateien (ln_id, position);
comment on table public.ln_dateien is
  'UNE pièce jointe d''UN Leistungsnachweis (Wortlaut 57). Une ligne par PDF : ajouter ou retirer une pièce ne réécrit plus le Nachweis.';

-- ---------------------------------------------------------------------------
--  1.3) ln_entscheidungen — le fil des décisions du LN-Management. Le KV les
--       écrasait les unes sur les autres DANS le rec (pruefer/pruefTs
--       remplacés, akzeptanzZurueck et entkoppelt en objets imbriqués) : on ne
--       pouvait pas dire combien de fois un Nachweis avait fait l'aller-retour.
--       Le MOTIF d'un refus reste dans ln_ablehnungen, qui existe : ici on
--       n'écrit que l'acte, relié par ablehnung_id.
-- ---------------------------------------------------------------------------
create table if not exists public.ln_entscheidungen (
  id             uuid primary key default gen_random_uuid(),
  ln_id          uuid not null references public.leistungsnachweise (id) on delete cascade,
  art            public.ln_entscheidung_art not null,
  grund          text,                      -- obligatoire côté application pour les reprises
  akteur_name    text,
  akteur_id      uuid references public.profiles (id),
  entschieden_am timestamptz not null default now(),
  ablehnung_id   uuid references public.ln_ablehnungen (id) on delete set null,
  von_kasten_key text,                      -- neu_zugeordnet : d'où il vient
  nach_kasten_key text,                     -- neu_zugeordnet : où il va
  war_pruefer    text,                      -- akzeptanz_zurueckgenommen : qui avait accepté
  war_pruef_ts   timestamptz,
  details        jsonb,
  source_key     text unique,
  created_at     timestamptz not null default now()
);
create index if not exists ln_entscheidungen_ln_idx on public.ln_entscheidungen (ln_id, entschieden_am);
create index if not exists ln_entscheidungen_art_idx on public.ln_entscheidungen (art);
comment on table public.ln_entscheidungen is
  'UNE décision du LN-Management sur UN Nachweis : accepter, refuser, constater une réception hors app, reprendre une acceptation (04.09), découpler un chantier disparu (S77), réattribuer. Le fil complet, au lieu d''un pruefer/pruefTs écrasé.';

-- ---------------------------------------------------------------------------
--  1.4) ln_zeitraum_freigaben — la BOX. `<weekTag>|<bi>|box` vivait dans la
--       MÊME map que les Nachweise du jour alors qu'elle n'est pas un
--       Nachweis : c'est la confirmation du Leistungszeitraum proposé pour une
--       Baustellenbox (boxAkzeptieren, management.js:369). Deux natures dans
--       une valeur : c'est la collision dans sa forme la plus pure.
-- ---------------------------------------------------------------------------
create table if not exists public.ln_zeitraum_freigaben (
  id             uuid primary key default gen_random_uuid(),
  week_tag       text not null,
  block_index    int  not null,
  ln_id          uuid references public.leistungsnachweise (id) on delete set null,
  baustelle_text text,
  von_text       text,                      -- bornes telles que l'écran les a écrites
  bis_text       text,
  von_datum      date,
  bis_datum      date,
  tage           jsonb not null default '[]'::jsonb,  -- jours couverts, tels que proposés
  bestaetigt     boolean not null default false,
  akteur_name    text,
  akteur_id      uuid references public.profiles (id),
  bestaetigt_am  timestamptz,
  v2kv           jsonb,
  source_key     text unique,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
create unique index if not exists ln_zeitraum_freigaben_box_uidx
  on public.ln_zeitraum_freigaben (week_tag, block_index);
comment on table public.ln_zeitraum_freigaben is
  'UNE confirmation de Leistungszeitraum pour UNE Baustellenbox (le rec « <weekTag>|<bi>|box » de state:ln). Séparée des Nachweise du jour : ce n''est pas le même objet métier.';

-- ---------------------------------------------------------------------------
--  1.5) ln_ablehnungen : le code de motif v1, le nom de l'acteur, le
--       source_key. grund_id (uuid du catalogue) reste la référence forte.
-- ---------------------------------------------------------------------------
alter table public.ln_ablehnungen
  add column if not exists grund_code  text,
  add column if not exists akteur_name text,
  add column if not exists source_key  text;
do $$ begin
  create unique index ln_ablehnungen_source_key_uidx on public.ln_ablehnungen (source_key);
exception when duplicate_table then null; end $$;
comment on column public.ln_ablehnungen.grund_code is
  'Code de motif tel que le KV l''écrit (grundId) — le catalogue ln_ablehnungsgruende l''adresse par code ; grund_id reste la référence forte quand elle est résolue.';

-- =============================================================================
--  COULOIR 2 — state:lnanfragen
-- =============================================================================

create table if not exists public.ln_anfragen (
  id                uuid primary key default gen_random_uuid(),
  kasten_key        text not null,              -- <weekTag>|<bi> de la Baustellenbox réclamée
  week_tag          text,
  block_index       int,
  baustelle_text    text,
  anr               text,                       -- A-Nummer du chantier
  von_datum         date,
  bis_datum         date,
  ganzes_team       boolean not null default false,
  status            public.ln_anfrage_status not null default 'offen',
  mahnungen_anzahl  int not null default 0,     -- miroir du compteur v1
  letzte_mahnung_am timestamptz,
  erstellt_von_name text,
  erstellt_von      uuid references public.profiles (id),
  erledigt_am       timestamptz,
  erledigt_grund    text,
  source_key        text unique,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists ln_anfragen_kasten_idx on public.ln_anfragen (kasten_key);
create unique index if not exists ln_anfragen_offen_uidx
  on public.ln_anfragen (kasten_key) where status = 'offen';
comment on table public.ln_anfragen is
  'UNE réclamation de Leistungsnachweis sur UNE Baustellenbox (Wortlaut 24.07, 14a/16). L''index partiel dit la règle du métier : une seule réclamation OUVERTE par box — une deuxième demande est une RELANCE, pas un doublon.';

create table if not exists public.ln_anfrage_empfaenger (
  id              uuid primary key default gen_random_uuid(),
  anfrage_id      uuid not null references public.ln_anfragen (id) on delete cascade,
  mitarbeiter_id  uuid references public.mitarbeiter (id),
  mitarbeiter_key text,                        -- l'id v1 quand la fiche n'est pas encore en table
  name            text,
  source_key      text unique,
  created_at      timestamptz not null default now(),
  constraint ln_anfrage_empfaenger_ziel_ck check (mitarbeiter_id is not null or mitarbeiter_key is not null or name is not null)
);
create index if not exists ln_anfrage_empfaenger_anfrage_idx on public.ln_anfrage_empfaenger (anfrage_id);
create index if not exists ln_anfrage_empfaenger_ma_idx on public.ln_anfrage_empfaenger (mitarbeiter_id);
comment on table public.ln_anfrage_empfaenger is
  'UN destinataire d''UNE réclamation. n°321 : « une réclamation qu''on ne rattache pas est une réclamation que son destinataire ne voit jamais » — le rattachement devient une ligne, pas un élément de tableau JSON.';

create table if not exists public.ln_anfrage_mahnungen (
  id                uuid primary key default gen_random_uuid(),
  anfrage_id        uuid not null references public.ln_anfragen (id) on delete cascade,
  rang              int not null default 1,
  gemahnt_am        timestamptz not null default now(),
  akteur_name       text,
  akteur_id         uuid references public.profiles (id),
  anzahl_uebernommen int,                      -- reprise : le compteur v1, qui n'a pas gardé le détail
  source_key        text unique,
  created_at        timestamptz not null default now()
);
create index if not exists ln_anfrage_mahnungen_anfrage_idx on public.ln_anfrage_mahnungen (anfrage_id, gemahnt_am);
comment on table public.ln_anfrage_mahnungen is
  'UNE relance. Le KV n''en gardait que le COMPTE et la dernière date : « pourquoi ce Nachweis a mis trois semaines » ne se relisait pas. À partir d''ici, chaque relance laisse sa ligne.';

-- =============================================================================
--  COULOIR 3 — state:lnklaerung
-- =============================================================================

create table if not exists public.ln_klaerungen (
  id                 uuid primary key default gen_random_uuid(),
  week_tag           text not null,
  block_index        int  not null,
  tag_index          int  not null,
  schicht_id         uuid references public.schichten (id) on delete set null,
  baustelle_text     text,
  status             public.ln_klaerung_status not null default 'offen',
  frage              text not null,
  frage_von_name     text,
  frage_von          uuid references public.profiles (id),
  frage_am           timestamptz not null default now(),
  antwort            text,
  antwort_von_name   text,
  antwort_von        uuid references public.profiles (id),
  antwort_am         timestamptz,
  entscheidung       text,
  entschieden_von_name text,
  entschieden_von    uuid references public.profiles (id),
  abschluss_am       timestamptz,
  source_key         text unique,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index if not exists ln_klaerungen_schicht_idx on public.ln_klaerungen (week_tag, block_index, tag_index);
create index if not exists ln_klaerungen_offen_idx on public.ln_klaerungen (created_at) where status <> 'abgeschlossen';
comment on table public.ln_klaerungen is
  'UNE demande de clarification du LN-Management à l''Einsatzleitung, rattachée à UNE Schicht (cahier §3/§4). Les trois moments — question, réponse, décision finale — sont trois états d''UN MÊME objet, pas trois unités : c''est le fil que le Wortlaut exige (« la réponse et la décision finale doivent rester rattachées à la Schicht »).';

create table if not exists public.ln_klaerung_dateien (
  id           uuid primary key default gen_random_uuid(),
  klaerung_id  uuid not null references public.ln_klaerungen (id) on delete cascade,
  datei_id     uuid references public.dateien (id),
  datei_key    text,
  dateiname    text,
  position     int not null default 0,
  source_key   text unique,
  created_at   timestamptz not null default now(),
  constraint ln_klaerung_dateien_ziel_ck check (datei_id is not null or datei_key is not null)
);
create index if not exists ln_klaerung_dateien_klaerung_idx on public.ln_klaerung_dateien (klaerung_id, position);
comment on table public.ln_klaerung_dateien is
  'UNE pièce jointe d''UNE Klärung.';

-- =============================================================================
--  COULOIR 4 — state:sakrakanal
-- =============================================================================

create table if not exists public.sakra_kanal_nachrichten (
  id              uuid primary key default gen_random_uuid(),
  typ             public.sakra_nachricht_typ not null default 'nachricht',
  text            text,
  von_name        text not null default '—',
  von_rolle       text,                       -- lnb | chefin | master | teamleiter | einsatzleiter | sakra
  von_id          text,                       -- id v1 du membre
  autor_id        uuid references public.profiles (id),
  gepinnt         boolean not null default false,
  week_tag        text,                       -- schichtRef
  block_index     int,
  tag_index       int,
  baustelle_text  text,
  gesendet_am     timestamptz not null default now(),
  source_key      text unique,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  -- 12.09.2026 — LA CONTRAINTE D'ORIGINE NOMMAIT UNE COLONNE QUI N'EXISTE PAS
  --  (`exists_platzhalter`), ce que la base a refuse net. Elle voulait dire :
  --  un message doit porter quelque chose. Cette table n'a pas de piece
  --  jointe : le seul contenu possible EST le texte, sauf pour les entrees de
  --  service (`typ` autre que 'nachricht') qui n'en portent pas.
  constraint sakra_kanal_inhalt_ck
    check (typ <> 'nachricht' or nullif(btrim(text), '') is not null)
);
-- La contrainte ci-dessus ne peut pas regarder une autre table : un message
-- sans texte est légitime s'il porte une pièce. On la remplace par une
-- contrainte honnête, posée sous bloc gardé pour rester idempotente.
alter table public.sakra_kanal_nachrichten drop constraint if exists sakra_kanal_inhalt_ck;
alter table public.sakra_kanal_nachrichten drop column if exists exists_platzhalter;
alter table public.sakra_kanal_nachrichten
  add column if not exists hat_dateien boolean not null default false;
do $$ begin
  alter table public.sakra_kanal_nachrichten
    add constraint sakra_kanal_inhalt_ck
    check (coalesce(btrim(text), '') <> '' or hat_dateien);
exception when duplicate_object then null; end $$;
create index if not exists sakra_kanal_nachrichten_zeit_idx on public.sakra_kanal_nachrichten (gesendet_am);
create index if not exists sakra_kanal_nachrichten_gepinnt_idx on public.sakra_kanal_nachrichten (gesendet_am) where gepinnt;
create index if not exists sakra_kanal_nachrichten_schicht_idx on public.sakra_kanal_nachrichten (week_tag, block_index, tag_index);
comment on table public.sakra_kanal_nachrichten is
  'UN message du canal LN-Management ↔ Sakras (cahier §14). Le KV bornait le fil à 300 messages (KANAL_MAX) : le 301ᵉ effaçait le premier. Ici rien ne s''efface, et poster n''oblige plus à réécrire les 300 autres.';

create table if not exists public.sakra_kanal_empfaenger (
  id              uuid primary key default gen_random_uuid(),
  nachricht_id    uuid not null references public.sakra_kanal_nachrichten (id) on delete cascade,
  mitarbeiter_id  uuid references public.mitarbeiter (id),
  empfaenger_key  text,
  name            text,
  source_key      text unique,
  created_at      timestamptz not null default now()
);
create index if not exists sakra_kanal_empfaenger_nachricht_idx on public.sakra_kanal_empfaenger (nachricht_id);
create index if not exists sakra_kanal_empfaenger_ma_idx on public.sakra_kanal_empfaenger (mitarbeiter_id);
comment on table public.sakra_kanal_empfaenger is
  'UN destinataire nommé d''UN message. Aucune ligne = le message s''adresse à tout le canal.';

create table if not exists public.sakra_kanal_dateien (
  id           uuid primary key default gen_random_uuid(),
  nachricht_id uuid not null references public.sakra_kanal_nachrichten (id) on delete cascade,
  datei_id     uuid references public.dateien (id),
  datei_key    text,
  dateiname    text,
  position     int not null default 0,
  source_key   text unique,
  created_at   timestamptz not null default now(),
  constraint sakra_kanal_dateien_ziel_ck check (datei_id is not null or datei_key is not null)
);
create index if not exists sakra_kanal_dateien_nachricht_idx on public.sakra_kanal_dateien (nachricht_id, position);

create table if not exists public.sakra_kanal_lesungen (
  id           uuid primary key default gen_random_uuid(),
  nachricht_id uuid not null references public.sakra_kanal_nachrichten (id) on delete cascade,
  leser_key    text not null,                -- michId : l'id v1 du lecteur
  leser_id     uuid references public.profiles (id),
  gelesen_am   timestamptz not null default now(),
  source_key   text unique,
  unique (nachricht_id, leser_key)
);
create index if not exists sakra_kanal_lesungen_nachricht_idx on public.sakra_kanal_lesungen (nachricht_id);
comment on table public.sakra_kanal_lesungen is
  'UNE lecture, par UN lecteur, d''UN message. Dans le KV, marquer lu réécrivait la valeur ENTIÈRE du canal (gelesenVon dans chaque message) : deux lecteurs simultanés s''effaçaient mutuellement. Ici, lire n''écrit que sa propre ligne.';

-- =============================================================================
--  COULOIR 5 — state:rechnreg (le registre Ausgangsrechnung)
-- =============================================================================

create table if not exists public.rechnung_register_importe (
  id             uuid primary key default gen_random_uuid(),
  stand          timestamptz not null,        -- le « stand » du KV : l'heure de l'import
  dateiname      text,
  anzahl_zeilen  int not null default 0,
  akteur_name    text,
  akteur_id      uuid references public.profiles (id),
  aktiv          boolean not null default true,
  source_key     text unique,
  created_at     timestamptz not null default now()
);
create unique index if not exists rechnung_register_importe_aktiv_uidx
  on public.rechnung_register_importe ((aktiv)) where aktiv;
comment on table public.rechnung_register_importe is
  'UN chargement du tableau Ausgangsrechnung. Le KV n''en gardait que la DATE (rechnreg.stand) : un nouvel import écrasait le précédent et personne ne pouvait dire ce qui avait changé. L''index partiel garantit qu''un seul import est actif à la fois — c''est la règle de l''écran (« Immer die aktuelle Version hochladen — sie ersetzt die alte »), écrite là où elle tient.';

create table if not exists public.rechnung_register_zeilen (
  id              uuid primary key default gen_random_uuid(),
  import_id       uuid not null references public.rechnung_register_importe (id) on delete cascade,
  nummer          text not null,
  anr             text,                       -- « Objekt » : l'A-Nummer du chantier
  sammel          boolean not null default false,
  von_datum       date,                       -- Leistungszeitraum
  bis_datum       date,
  netto           numeric(12,2),
  brutto          numeric(12,2),
  eingegangen_brutto numeric(12,2),
  eingegangen_netto  numeric(12,2),
  offen           numeric(12,2),
  register_status text,                       -- « bez. » | « offen » | « Storniert » — le mot du registre
  kunde           text,
  baustelle_text  text,
  datum           date,
  faellig         date,
  jahr            int,
  blatt           text,
  source_key      text unique,
  created_at      timestamptz not null default now(),
  unique (import_id, nummer)
);
create index if not exists rechnung_register_zeilen_nummer_idx on public.rechnung_register_zeilen (nummer);
create index if not exists rechnung_register_zeilen_anr_idx on public.rechnung_register_zeilen (anr);
create index if not exists rechnung_register_zeilen_baustelle_idx on public.rechnung_register_zeilen (baustelle_text);
comment on table public.rechnung_register_zeilen is
  'UNE ligne du tableau Ausgangsrechnung. Le KV portait les mille lignes dans UNE valeur JSON, remplacée en bloc à chaque import (App.jsx:11507) : une facture encaissée pendant l''upload disparaissait sans trace.';

-- Le lien entre la donnée importée et l'objet métier. rechnungen ne gagne pas
-- les colonnes du registre : elles vivent dans la ligne, qui est leur source.
alter table public.rechnungen
  add column if not exists anr               text,
  add column if not exists register_zeile_id uuid references public.rechnung_register_zeilen (id) on delete set null;
create index if not exists rechnungen_anr_idx on public.rechnungen (anr);
comment on column public.rechnungen.anr is
  'A-Nummer (« Objekt ») portée par la facture — sert au rapprochement par A-Nummer (Wortlaut §139).';
comment on column public.rechnungen.register_zeile_id is
  'Ligne du registre Ausgangsrechnung d''où cette facture est née. Les montants bruts de l''import restent là-bas : ici vit l''objet métier.';

-- =============================================================================
--  COULOIR 6 — state:rechnungzuordnung
-- =============================================================================

alter table public.rechnung_zuordnungen
  add column if not exists kasten_key     text,   -- <weekTag>|<bi> : l'adresse que le KV connaît
  add column if not exists week_tag       text,
  add column if not exists block_index    int,
  add column if not exists rechnung_nr    text,   -- la Nr quand la facture n'est pas encore une ligne
  add column if not exists baustelle_text text,
  add column if not exists modus          public.zuordnung_modus not null default 'direkt',
  add column if not exists anr            text,
  add column if not exists zr_von         date,
  add column if not exists zr_bis         date,
  add column if not exists akteur_name    text,
  add column if not exists abgelehnt_am   timestamptz,
  add column if not exists abgelehnt_von_name text,
  add column if not exists abgelehnt_von  uuid references public.profiles (id),
  add column if not exists source_key     text;

-- Le KV n'a ni uuid de facture ni uuid de chantier : il n'a qu'un numéro et
-- une clé de Kasten. Tant que rechnungen et baustellen ne sont pas peuplées,
-- ces deux colonnes doivent pouvoir rester vides — sinon la reprise ne peut
-- pas commencer, et le couloir reste dans le KV pour toujours.
alter table public.rechnung_zuordnungen alter column rechnung_id  drop not null;
alter table public.rechnung_zuordnungen alter column baustelle_id drop not null;

do $$ begin
  alter table public.rechnung_zuordnungen
    add constraint rechnung_zuordnungen_rechnung_ck
    check (rechnung_id is not null or coalesce(btrim(rechnung_nr), '') <> '');
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.rechnung_zuordnungen
    add constraint rechnung_zuordnungen_ziel_ck
    check (baustelle_id is not null or coalesce(btrim(kasten_key), '') <> '');
exception when duplicate_object then null; end $$;
do $$ begin
  create unique index rechnung_zuordnungen_source_key_uidx on public.rechnung_zuordnungen (source_key);
exception when duplicate_table then null; end $$;
create index if not exists rechnung_zuordnungen_kasten_idx on public.rechnung_zuordnungen (kasten_key);
create index if not exists rechnung_zuordnungen_nr_idx on public.rechnung_zuordnungen (rechnung_nr);
create index if not exists rechnung_zuordnungen_abgelehnt_idx
  on public.rechnung_zuordnungen (abgelehnt_am) where abgelehnt_am is not null;

comment on column public.rechnung_zuordnungen.kasten_key is
  'Adresse du Baustellenkasten « <weekTag>|<bi> » — la seule que le sidecar state:rechnungzuordnung connaisse (herkunft.js:78 : « indexé par KASTEN, pas par Baustelle »).';
comment on column public.rechnung_zuordnungen.modus is
  'direkt = une facture, un Kasten ; zeitraum = par Leistungszeitraum (§88) ; anr = par A-Nummer + Einsatzzeitraum (§139). Un lot pose PLUSIEURS lignes, une par Kasten : c''est ce qui rend le lot défaisable Kasten par Kasten.';
comment on column public.rechnung_zuordnungen.abgelehnt_am is
  'Refus explicite du Vorschlag automatique (Wortlaut : « le ln manager doit pouvoir refuser »). Une attribution refusée n''est pas une attribution absente : elle se relit, et peut être re-proposée.';

-- =============================================================================
--  COULOIR 7 — state:tankbelegzuordnung
-- =============================================================================

-- 12.09.2026 — CETTE TABLE A DEJA UN PROPRIETAIRE, ET C'EST VOULU.
--  Deux migrations du meme jour l'ont dessinee, chacune de son cote : celle du
--  Kraftstoff (20260912180000) et celle-ci. Les deux avaient raison sur le
--  fond — le commentaire ci-dessous dit pourquoi : la clef
--  `state:tankbelegzuordnung` etait ecrite par DEUX modules. Mais deux tables
--  du meme nom, c'est la collision qu'on voulait supprimer, deplacee d'un
--  cran : la premiere appliquee gagne, la seconde echoue, et laquelle gagne
--  depend de l'ordre des fichiers.
--  LA REGLE POSEE ICI : une table, un proprietaire. Le Kraftstoff la pose,
--  parce que c'est lui qui recoit le justificatif ; le LN-Management y ajoute
--  ce dont SA reprise a besoin, et rien de plus.
-- 12.09.2026 — LE LIEN VERS LE JUSTIFICATIF DEVIENT FACULTATIF, et ce n'est
--  pas un relachement : c'est l'ordre des reprises. Une attribution vient du
--  magasin avec l'id TEXTE du Beleg (`beleg_key`) ; le Beleg lui-meme n'est
--  peut-etre pas encore passe en table, parce qu'il appartient a une autre
--  migration. Exiger l'uuid des maintenant reviendrait a exiger que deux
--  reprises s'executent dans un ordre que rien ne garantit — et la migration
--  mourrait sur la premiere attribution orpheline.
--  CE QUI TIENT LE LIEN EN ATTENDANT : `beleg_key`, qui est la clef d'origine
--  et ne se perd pas. L'uuid se remplira quand le Beleg passera.
-- ------------------------------------------------------------------
--  24.10.2026 · ABW-MIGRATIONS-REJEU-01 — CETTE MIGRATION NE POUVAIT PAS SE
--  REJOUER DEPUIS ZERO, ET ELLE EMPORTAIT TOUT SON FICHIER AVEC ELLE.
--
--  LE FAIT, MESURE DEUX FOIS (analyseur statique des references + rejeu reel
--  de la serie entiere sur PGlite) : les lignes qui suivent retouchent
--  `tankbeleg_zuordnungen`, table creee SEULEMENT par
--  20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql — donc PLUS
--  TARD dans l'ordre lexical. Sur une base vivante l'ordre ne se voit pas : la
--  table y est nee avant. Sur une base REBATIE depuis les migrations (un
--  staging neuf, une reprise), le `alter table` echoue, et comme une migration
--  est UNE transaction, c'est le fichier ENTIER qui est annule : les six
--  colonnes ci-dessous, les index, les declencheurs, les droits et les
--  fonctions de conversion de ce fichier n'existent jamais.
--
--  LE CORRECTIF, et pourquoi celui-la : la table est simplement RENDUE
--  DISPONIBLE ICI, avec la definition VERBATIM de 20260912180000 et ses deux
--  types, tous en forme tolerante (`if not exists`, `exception when
--  duplicate_object`). Sur une base vivante : aucun effet, tout existe deja.
--  Au rejeu : la table nait ici, les retouches ci-dessous prennent, et
--  20260912180000 la retrouve intacte sans rien recreer. L'ordre des deux
--  fichiers n'a plus d'importance, ce qui est le seul etat stable.
--
--  Les prerequis de cette definition naissent tous en juillet, verifie :
--  tankbelege (20260717200001), baustellen (20260717000002), profiles
--  (20260717000000). Mesure : docs/.../TRAIN-5/AUDIT-SUPABASE.md
-- ------------------------------------------------------------------
do $$ begin
create type public.tankbeleg_zuordnung_modus as enum ('manuell', 'zeitraum', 'anr');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.tankbeleg_zuordnung_status as enum ('vorschlag', 'freigegeben');
exception when duplicate_object then null; end $$;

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

alter table public.tankbeleg_zuordnungen alter column beleg_id drop not null;

alter table public.tankbeleg_zuordnungen
  add column if not exists tankbeleg_id uuid references public.tankbelege (id) on delete cascade,
  add column if not exists beleg_key    text,
  add column if not exists kasten_key   text,
  add column if not exists week_tag     text,
  add column if not exists block_index  int,
  add column if not exists zugeordnet_am timestamptz not null default now();

create unique index if not exists tankbeleg_zuordnungen_beleg_kasten_unique
  on public.tankbeleg_zuordnungen (beleg_key, kasten_key)
  where beleg_key is not null and kasten_key is not null;
create index if not exists tankbeleg_zuordnungen_beleg_idx on public.tankbeleg_zuordnungen (beleg_key);
create index if not exists tankbeleg_zuordnungen_kasten_idx on public.tankbeleg_zuordnungen (kasten_key);

comment on table public.tankbeleg_zuordnungen is
  'UNE attribution d''UN Tankbeleg à UN Baustellenkasten. Deux collisions tombent ici : (1) la clef state:tankbelegzuordnung était écrite par DEUX modules (ln/managementRepository.js:33 et kraftstoff/repository.js:64, deux littéraux pour la même valeur, n°436) — un Beleg attribué par le Kraftstoff et un autre par le LN-Management se perdaient ; (2) un rec « multi-cibles » empilait plusieurs chantiers dans un tableau ziele, si bien qu''on ne pouvait ni défaire une seule cible ni compter une part par chantier.';
comment on column public.tankbeleg_zuordnungen.status is
  'vorschlag = proposé par la machine, se voit mais ne compte dans aucun chiffre ; freigegeben = libéré par un humain (Wortlaut 25.07, 34 : « tout ce qui se fait automatiquement doit tjrs etre freigegeben par l''homme »).';

-- =============================================================================
--  TRIGGERS — updated_at, created_by, et le « verlauf : qui a fait quoi ».
-- =============================================================================
drop trigger if exists trg_90_updated_at on public.ln_zeitraum_freigaben;
create trigger trg_90_updated_at before update on public.ln_zeitraum_freigaben
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.ln_anfragen;
create trigger trg_90_updated_at before update on public.ln_anfragen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.ln_klaerungen;
create trigger trg_90_updated_at before update on public.ln_klaerungen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.sakra_kanal_nachrichten;
create trigger trg_90_updated_at before update on public.sakra_kanal_nachrichten
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.tankbeleg_zuordnungen;
create trigger trg_90_updated_at before update on public.tankbeleg_zuordnungen
  for each row execute function public.setze_updated_at();

drop trigger if exists trg_04_created_by on public.sakra_kanal_nachrichten;
create trigger trg_04_created_by before insert on public.sakra_kanal_nachrichten
  for each row execute function public.erzwinge_created_by();

drop trigger if exists trg_99_audit on public.ln_entscheidungen;
create trigger trg_99_audit after insert or update or delete on public.ln_entscheidungen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.ln_zeitraum_freigaben;
create trigger trg_99_audit after insert or update or delete on public.ln_zeitraum_freigaben
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.ln_anfragen;
create trigger trg_99_audit after insert or update or delete on public.ln_anfragen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.ln_anfrage_mahnungen;
create trigger trg_99_audit after insert or update or delete on public.ln_anfrage_mahnungen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.ln_klaerungen;
create trigger trg_99_audit after insert or update or delete on public.ln_klaerungen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.sakra_kanal_nachrichten;
create trigger trg_99_audit after insert or update or delete on public.sakra_kanal_nachrichten
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.rechnung_register_importe;
create trigger trg_99_audit after insert or update or delete on public.rechnung_register_importe
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.tankbeleg_zuordnungen;
create trigger trg_99_audit after insert or update or delete on public.tankbeleg_zuordnungen
  for each row execute function public.audit_zeile();
-- ln_dateien, ln_klaerung_dateien, sakra_kanal_dateien/_empfaenger/_lesungen et
-- rechnung_register_zeilen : pièces et volumétrie d'import, pas d'audit ligne
-- à ligne (l'acte auditable est le message, la Klärung, l'import).

-- =============================================================================
--  PERMISSIONS — deux nouvelles, le reste réutilise ln.select / ln.bearbeiten.
-- =============================================================================
insert into public.role_permissions (rolle, permission) values
  -- l'Einsatzleitung RÉPOND aux Klärungen : elle doit les voir et les écrire,
  -- sans recevoir pour autant ln.bearbeiten (qui ouvre tout le LN-Management).
  ('einsatzleiter',      'ln.klaerung.antworten'),
  ('administrator',      'ln.klaerung.antworten'),
  ('geschaeftsfuehrung', 'ln.klaerung.antworten'),
  -- le canal Sakra : ses membres non-Sakra (kanal.js, sakraKanalMitglieder).
  ('ln_manager',         'ln.kanal.select'),
  ('administrator',      'ln.kanal.select'),
  ('geschaeftsfuehrung', 'ln.kanal.select'),
  ('teamleiter',         'ln.kanal.select'),
  -- charger le tableau Ausgangsrechnung est un geste d'écran (excel.js tourne
  -- dans le navigateur), pas un geste de service_role.
  ('ln_manager',         'rechnung.register.import'),
  ('administrator',      'rechnung.register.import'),
  ('geschaeftsfuehrung', 'rechnung.register.import')
on conflict do nothing;

-- =============================================================================
--  RLS — deny par défaut partout. Depuis le 12.09 (migration
--  audit_rls_zwei_tische_und_authenticated), les privilèges par défaut de
--  public n'ouvrent plus rien à authenticated : sans les GRANT explicites de la
--  section suivante, ces tables seraient muettes.
-- =============================================================================
alter table public.ln_dateien                 enable row level security;
alter table public.ln_entscheidungen          enable row level security;
alter table public.ln_zeitraum_freigaben      enable row level security;
alter table public.ln_anfragen                enable row level security;
alter table public.ln_anfrage_empfaenger      enable row level security;
alter table public.ln_anfrage_mahnungen       enable row level security;
alter table public.ln_klaerungen              enable row level security;
alter table public.ln_klaerung_dateien        enable row level security;
alter table public.sakra_kanal_nachrichten    enable row level security;
alter table public.sakra_kanal_empfaenger     enable row level security;
alter table public.sakra_kanal_dateien        enable row level security;
alter table public.sakra_kanal_lesungen       enable row level security;
alter table public.rechnung_register_importe  enable row level security;
alter table public.rechnung_register_zeilen   enable row level security;
alter table public.tankbeleg_zuordnungen      enable row level security;

-- ---- ln_dateien : celui qui a déposé le Nachweis voit ses propres pièces ----
drop policy if exists ln_dateien_select on public.ln_dateien;
create policy ln_dateien_select on public.ln_dateien
  for select to authenticated
  using (
    (select public.authorize('ln.select'))
    or exists (select 1 from public.leistungsnachweise l
                where l.id = ln_id
                  and l.sakra_mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
  );
drop policy if exists ln_dateien_schreiben on public.ln_dateien;
create policy ln_dateien_schreiben on public.ln_dateien
  for all to authenticated
  using ((select public.authorize('ln.bearbeiten')))
  with check ((select public.authorize('ln.bearbeiten')));

-- ---- ln_entscheidungen : lecture ln.select ; l'acte s'écrit par ln.bearbeiten ----
drop policy if exists ln_entscheidungen_select on public.ln_entscheidungen;
create policy ln_entscheidungen_select on public.ln_entscheidungen
  for select to authenticated
  using (
    (select public.authorize('ln.select'))
    or exists (select 1 from public.leistungsnachweise l
                where l.id = ln_id
                  and l.sakra_mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
  );
drop policy if exists ln_entscheidungen_schreiben on public.ln_entscheidungen;
create policy ln_entscheidungen_schreiben on public.ln_entscheidungen
  for all to authenticated
  using ((select public.authorize('ln.bearbeiten')))
  with check ((select public.authorize('ln.bearbeiten')));

-- ---- ln_zeitraum_freigaben ----
drop policy if exists ln_zeitraum_freigaben_select on public.ln_zeitraum_freigaben;
create policy ln_zeitraum_freigaben_select on public.ln_zeitraum_freigaben
  for select to authenticated using ((select public.authorize('ln.select')));
drop policy if exists ln_zeitraum_freigaben_schreiben on public.ln_zeitraum_freigaben;
create policy ln_zeitraum_freigaben_schreiben on public.ln_zeitraum_freigaben
  for all to authenticated
  using ((select public.authorize('ln.bearbeiten')))
  with check ((select public.authorize('ln.bearbeiten')));

-- ---- ln_anfragen : le destinataire voit CE qu'on lui réclame ----
drop policy if exists ln_anfragen_select on public.ln_anfragen;
create policy ln_anfragen_select on public.ln_anfragen
  for select to authenticated
  using (
    (select public.authorize('ln.select'))
    or exists (select 1 from public.ln_anfrage_empfaenger e
                where e.anfrage_id = id
                  and e.mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
  );
drop policy if exists ln_anfragen_schreiben on public.ln_anfragen;
create policy ln_anfragen_schreiben on public.ln_anfragen
  for all to authenticated
  using ((select public.authorize('ln.bearbeiten')))
  with check ((select public.authorize('ln.bearbeiten')));

drop policy if exists ln_anfrage_empfaenger_select on public.ln_anfrage_empfaenger;
create policy ln_anfrage_empfaenger_select on public.ln_anfrage_empfaenger
  for select to authenticated
  using (
    (select public.authorize('ln.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists ln_anfrage_empfaenger_schreiben on public.ln_anfrage_empfaenger;
create policy ln_anfrage_empfaenger_schreiben on public.ln_anfrage_empfaenger
  for all to authenticated
  using ((select public.authorize('ln.bearbeiten')))
  with check ((select public.authorize('ln.bearbeiten')));

drop policy if exists ln_anfrage_mahnungen_select on public.ln_anfrage_mahnungen;
create policy ln_anfrage_mahnungen_select on public.ln_anfrage_mahnungen
  for select to authenticated
  using (
    (select public.authorize('ln.select'))
    or exists (select 1 from public.ln_anfrage_empfaenger e
                where e.anfrage_id = anfrage_id
                  and e.mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
  );
drop policy if exists ln_anfrage_mahnungen_schreiben on public.ln_anfrage_mahnungen;
create policy ln_anfrage_mahnungen_schreiben on public.ln_anfrage_mahnungen
  for all to authenticated
  using ((select public.authorize('ln.bearbeiten')))
  with check ((select public.authorize('ln.bearbeiten')));

-- ---- ln_klaerungen : le LN-Management demande, l'Einsatzleitung répond ----
drop policy if exists ln_klaerungen_select on public.ln_klaerungen;
create policy ln_klaerungen_select on public.ln_klaerungen
  for select to authenticated
  using ((select public.authorize('ln.select'))
      or (select public.authorize('ln.klaerung.antworten')));
drop policy if exists ln_klaerungen_schreiben on public.ln_klaerungen;
create policy ln_klaerungen_schreiben on public.ln_klaerungen
  for all to authenticated
  using ((select public.authorize('ln.bearbeiten')))
  with check ((select public.authorize('ln.bearbeiten')));
drop policy if exists ln_klaerungen_antworten on public.ln_klaerungen;
create policy ln_klaerungen_antworten on public.ln_klaerungen
  for update to authenticated
  using ((select public.authorize('ln.klaerung.antworten')))
  with check ((select public.authorize('ln.klaerung.antworten')));

drop policy if exists ln_klaerung_dateien_select on public.ln_klaerung_dateien;
create policy ln_klaerung_dateien_select on public.ln_klaerung_dateien
  for select to authenticated
  using ((select public.authorize('ln.select'))
      or (select public.authorize('ln.klaerung.antworten')));
drop policy if exists ln_klaerung_dateien_schreiben on public.ln_klaerung_dateien;
create policy ln_klaerung_dateien_schreiben on public.ln_klaerung_dateien
  for all to authenticated
  using ((select public.authorize('ln.bearbeiten')))
  with check ((select public.authorize('ln.bearbeiten')));

-- ---- le canal Sakra : membres nommés, auteurs, destinataires ----
drop policy if exists sakra_kanal_nachrichten_select on public.sakra_kanal_nachrichten;
create policy sakra_kanal_nachrichten_select on public.sakra_kanal_nachrichten
  for select to authenticated
  using (
    (select public.authorize('ln.kanal.select'))
    or autor_id = (select auth.uid())
    or exists (select 1 from public.sakra_kanal_empfaenger e
                where e.nachricht_id = id
                  and e.mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
    -- un message sans destinataire nommé s'adresse à TOUT le canal : un Sakra
    -- (un compte rattaché à une fiche Mitarbeiter) le lit.
    or (not exists (select 1 from public.sakra_kanal_empfaenger e where e.nachricht_id = id)
        and (select public.eigene_mitarbeiter_id()) is not null)
  );
drop policy if exists sakra_kanal_nachrichten_insert on public.sakra_kanal_nachrichten;
create policy sakra_kanal_nachrichten_insert on public.sakra_kanal_nachrichten
  for insert to authenticated
  with check (
    autor_id = (select auth.uid())
    and ((select public.authorize('ln.kanal.select'))
         or (select public.eigene_mitarbeiter_id()) is not null)
  );
-- épingler, c'est faire d'un message une ANNONCE DE LA DIRECTION (§14) :
-- ce n'est pas un geste de membre.
drop policy if exists sakra_kanal_nachrichten_pinnen on public.sakra_kanal_nachrichten;
create policy sakra_kanal_nachrichten_pinnen on public.sakra_kanal_nachrichten
  for update to authenticated
  using ((select public.authorize('ln.bearbeiten')))
  with check ((select public.authorize('ln.bearbeiten')));

drop policy if exists sakra_kanal_empfaenger_select on public.sakra_kanal_empfaenger;
create policy sakra_kanal_empfaenger_select on public.sakra_kanal_empfaenger
  for select to authenticated
  using ((select public.authorize('ln.kanal.select'))
      or mitarbeiter_id = (select public.eigene_mitarbeiter_id()));
drop policy if exists sakra_kanal_empfaenger_schreiben on public.sakra_kanal_empfaenger;
create policy sakra_kanal_empfaenger_schreiben on public.sakra_kanal_empfaenger
  for all to authenticated
  using ((select public.authorize('ln.bearbeiten')))
  with check ((select public.authorize('ln.bearbeiten')));

drop policy if exists sakra_kanal_dateien_select on public.sakra_kanal_dateien;
create policy sakra_kanal_dateien_select on public.sakra_kanal_dateien
  for select to authenticated
  using (exists (select 1 from public.sakra_kanal_nachrichten n where n.id = nachricht_id));
drop policy if exists sakra_kanal_dateien_schreiben on public.sakra_kanal_dateien;
create policy sakra_kanal_dateien_schreiben on public.sakra_kanal_dateien
  for all to authenticated
  using ((select public.authorize('ln.bearbeiten')))
  with check ((select public.authorize('ln.bearbeiten')));

-- lire n'est pas décider : chacun n'écrit QUE sa propre lecture.
drop policy if exists sakra_kanal_lesungen_select on public.sakra_kanal_lesungen;
create policy sakra_kanal_lesungen_select on public.sakra_kanal_lesungen
  for select to authenticated
  using (exists (select 1 from public.sakra_kanal_nachrichten n where n.id = nachricht_id));
drop policy if exists sakra_kanal_lesungen_eigene on public.sakra_kanal_lesungen;
create policy sakra_kanal_lesungen_eigene on public.sakra_kanal_lesungen
  for insert to authenticated
  with check (leser_id = (select auth.uid()));
drop policy if exists sakra_kanal_lesungen_eigene_loeschen on public.sakra_kanal_lesungen;
create policy sakra_kanal_lesungen_eigene_loeschen on public.sakra_kanal_lesungen
  for delete to authenticated
  using (leser_id = (select auth.uid()));

-- ---- le registre Ausgangsrechnung ----
drop policy if exists rechnung_register_importe_select on public.rechnung_register_importe;
create policy rechnung_register_importe_select on public.rechnung_register_importe
  for select to authenticated using ((select public.authorize('ln.select')));
drop policy if exists rechnung_register_importe_schreiben on public.rechnung_register_importe;
create policy rechnung_register_importe_schreiben on public.rechnung_register_importe
  for all to authenticated
  using ((select public.authorize('rechnung.register.import')))
  with check ((select public.authorize('rechnung.register.import')));

drop policy if exists rechnung_register_zeilen_select on public.rechnung_register_zeilen;
create policy rechnung_register_zeilen_select on public.rechnung_register_zeilen
  for select to authenticated using ((select public.authorize('ln.select')));
drop policy if exists rechnung_register_zeilen_schreiben on public.rechnung_register_zeilen;
create policy rechnung_register_zeilen_schreiben on public.rechnung_register_zeilen
  for all to authenticated
  using ((select public.authorize('rechnung.register.import')))
  with check ((select public.authorize('rechnung.register.import')));

-- ---- Tankbeleg → Kasten : DEUX métiers écrivent ici, et c'est assumé ----
drop policy if exists tankbeleg_zuordnungen_select on public.tankbeleg_zuordnungen;
create policy tankbeleg_zuordnungen_select on public.tankbeleg_zuordnungen
  for select to authenticated
  using ((select public.authorize('ln.select'))
      or (select public.authorize('kraftstoff.select')));
drop policy if exists tankbeleg_zuordnungen_schreiben on public.tankbeleg_zuordnungen;
create policy tankbeleg_zuordnungen_schreiben on public.tankbeleg_zuordnungen
  for all to authenticated
  using ((select public.authorize('ln.bearbeiten'))
      or (select public.authorize('kraftstoff.bearbeiten')))
  with check ((select public.authorize('ln.bearbeiten'))
           or (select public.authorize('kraftstoff.bearbeiten')));

-- rechnung_zuordnungen garde sa règle de P4 : lecture ln.select, écriture par
-- les RPC security definer. Les colonnes ajoutées plus haut n'ouvrent aucune
-- porte cliente nouvelle.

-- =============================================================================
--  GRANTS — explicites, parce que les default privileges ne donnent plus rien.
-- =============================================================================
grant select on
  public.ln_dateien,
  public.ln_entscheidungen,
  public.ln_zeitraum_freigaben,
  public.ln_anfragen,
  public.ln_anfrage_empfaenger,
  public.ln_anfrage_mahnungen,
  public.ln_klaerungen,
  public.ln_klaerung_dateien,
  public.sakra_kanal_nachrichten,
  public.sakra_kanal_empfaenger,
  public.sakra_kanal_dateien,
  public.sakra_kanal_lesungen,
  public.rechnung_register_importe,
  public.rechnung_register_zeilen,
  public.tankbeleg_zuordnungen
to authenticated;

grant insert, update, delete on
  public.ln_dateien,
  public.ln_entscheidungen,
  public.ln_zeitraum_freigaben,
  public.ln_anfragen,
  public.ln_anfrage_empfaenger,
  public.ln_anfrage_mahnungen,
  public.ln_klaerungen,
  public.ln_klaerung_dateien,
  public.sakra_kanal_empfaenger,
  public.sakra_kanal_dateien,
  public.rechnung_register_importe,
  public.rechnung_register_zeilen,
  public.tankbeleg_zuordnungen
to authenticated;
grant insert, update on public.sakra_kanal_nachrichten to authenticated;
grant insert, delete on public.sakra_kanal_lesungen    to authenticated;

revoke all on
  public.ln_dateien,
  public.ln_entscheidungen,
  public.ln_zeitraum_freigaben,
  public.ln_anfragen,
  public.ln_anfrage_empfaenger,
  public.ln_anfrage_mahnungen,
  public.ln_klaerungen,
  public.ln_klaerung_dateien,
  public.sakra_kanal_nachrichten,
  public.sakra_kanal_empfaenger,
  public.sakra_kanal_dateien,
  public.sakra_kanal_lesungen,
  public.rechnung_register_importe,
  public.rechnung_register_zeilen,
  public.tankbeleg_zuordnungen
from anon;

grant all on
  public.ln_dateien,
  public.ln_entscheidungen,
  public.ln_zeitraum_freigaben,
  public.ln_anfragen,
  public.ln_anfrage_empfaenger,
  public.ln_anfrage_mahnungen,
  public.ln_klaerungen,
  public.ln_klaerung_dateien,
  public.sakra_kanal_nachrichten,
  public.sakra_kanal_empfaenger,
  public.sakra_kanal_dateien,
  public.sakra_kanal_lesungen,
  public.rechnung_register_importe,
  public.rechnung_register_zeilen,
  public.tankbeleg_zuordnungen
to service_role;

-- Temps réel : ce que le LN-Management et les Sakras doivent voir arriver
-- sans recharger (leistungsnachweise y est depuis 20260724200000).
do $$ begin alter publication supabase_realtime add table public.sakra_kanal_nachrichten;
exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.ln_anfragen;
exception when duplicate_object then null; end $$;
do $$ begin alter publication supabase_realtime add table public.ln_klaerungen;
exception when duplicate_object then null; end $$;

-- =============================================================================
--  REPRISE — le contenu du KV se déverse ici, et le KV n'est PAS touché.
--
--  Chaque fonction est idempotente (source_key unique + on conflict do
--  nothing), ne lit QUE la clef réelle (jamais « demo:… »), et se rejoue sans
--  rien dupliquer. AUCUNE n'est appelée par cette migration : appliquer le
--  fichier crée les tables, rien de plus. La reprise est un geste à part,
--  exécuté par service_role au tableau de bord, et mesurable (chaque fonction
--  rend ses comptes en jsonb).
-- =============================================================================

-- ---- 1) state:ln → leistungsnachweise + ln_dateien + ln_entscheidungen
--         + ln_ablehnungen + ln_zeitraum_freigaben ----
create or replace function public.uebernahme_ln_kv()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v jsonb; k text; rec jsonb; m text[]; v_ln uuid; v_abl uuid; d jsonb; i int;
  n_ln int := 0; n_box int := 0; n_datei int := 0; n_ents int := 0;
begin
  select value::jsonb into v from public.app_state where key = 'state:ln';
  if v is null or jsonb_typeof(v) <> 'object' then
    return jsonb_build_object('quelle', 'state:ln', 'uebersprungen', true);
  end if;

  for k, rec in select key, value from jsonb_each(v) loop
    if rec is null or jsonb_typeof(rec) <> 'object' then continue; end if;

    -- (a) la BOX : « <weekTag>|<bi>|box »
    m := regexp_match(k, '^(.*)\|([0-9]+)\|box$');
    if m is not null then
      insert into public.ln_zeitraum_freigaben
        (week_tag, block_index, baustelle_text, von_text, bis_text, von_datum, bis_datum,
         tage, bestaetigt, akteur_name, bestaetigt_am, v2kv, source_key)
      values (m[1], m[2]::int, rec->>'baustelle', rec->>'von', rec->>'bis',
              public.kv_datum(rec->>'vonD'), public.kv_datum(rec->>'bisD'),
              case when jsonb_typeof(rec->'tage') = 'array' then rec->'tage' else '[]'::jsonb end,
              coalesce((rec->>'bestaetigt')::boolean, false),
              rec->>'akteur', public.kv_ts(rec->>'ts'), rec, 'kv:' || k)
      on conflict (source_key) do nothing;
      n_box := n_box + 1;
      continue;
    end if;

    -- (b) le Nachweis d'une journée : « <weekTag>|<bi>|<tag> ». Le weekTag peut
    --     contenir des « | » : seuls les DEUX derniers segments sont numériques
    --     (même découpage que lnIdFinden, repository.js).
    m := regexp_match(k, '^(.*)\|([0-9]+)\|([0-9]+)$');
    if m is null then continue; end if;

    insert into public.leistungsnachweise
      (week_tag, block_index, tag_index, status, kanal, quelle, wer_name, pruefer_name,
       baustelle_text, von_datum, bis_datum, anzahl_ablehnungen,
       eingereicht_am, geprueft_am, v2kv, source_key)
    values (m[1], m[2]::int, m[3]::int,
      (case coalesce(rec->>'st', '')
         when 'hochgeladen' then 'eingereicht'
         when 'digital'     then 'eingereicht'
         when 'geprueft'    then 'akzeptiert'
         when 'whatsapp'    then 'akzeptiert'
         when 'excel'       then 'akzeptiert'
         when 'abgelehnt'   then 'abgelehnt'
         else 'angefordert' end)::public.ln_status,
      (case coalesce(rec->>'st', '')
         when 'digital'  then 'digital'
         when 'whatsapp' then 'whatsapp'
         when 'excel'    then 'excel'
         else 'app' end)::public.ln_kanal,
      (case coalesce(rec->>'quelle', 'sakra')
         when 'mitarbeiter' then 'mitarbeiter'
         when 'ln_manager'  then 'ln_manager'
         else 'sakra' end)::public.ln_quelle,
      rec->>'wer', rec->>'pruefer', rec->>'baustelle',
      public.kv_datum(rec#>>'{zeitraum,von}'), public.kv_datum(rec#>>'{zeitraum,bis}'),
      coalesce(nullif(rec->>'anzahlAblehnungen', '')::int, 0),
      public.kv_ts(rec->>'ts'), public.kv_ts(rec->>'pruefTs'),
      rec, 'kv:' || k)
    on conflict (source_key) do nothing
    returning id into v_ln;
    if v_ln is null then
      select id into v_ln from public.leistungsnachweise where source_key = 'kv:' || k;
    end if;
    if v_ln is null then continue; end if;
    n_ln := n_ln + 1;

    -- les pièces : le tableau `dateien` (Wortlaut 57) ou le fileId unique
    if jsonb_typeof(rec->'dateien') = 'array' then
      i := 0;
      for d in select value from jsonb_array_elements(public.als_array(rec->'dateien')) loop
        if coalesce(d->>'fileId', '') <> '' then
          insert into public.ln_dateien (ln_id, datei_key, dateiname, position, source_key)
          values (v_ln, d->>'fileId', d->>'fname', i, 'kv:' || k || ':datei:' || i)
          on conflict (source_key) do nothing;
          n_datei := n_datei + 1;
        end if;
        i := i + 1;
      end loop;
    elsif coalesce(rec->>'fileId', '') <> '' then
      insert into public.ln_dateien (ln_id, datei_key, dateiname, position, source_key)
      values (v_ln, rec->>'fileId', rec->>'fname', 0, 'kv:' || k || ':datei:0')
      on conflict (source_key) do nothing;
      n_datei := n_datei + 1;
    end if;

    -- les décisions
    if rec->>'st' = 'abgelehnt' then
      insert into public.ln_ablehnungen (ln_id, grund_code, note, akteur_name, erstellt_am, source_key)
      values (v_ln, nullif(rec->>'grundId', ''), nullif(rec->>'note', ''), rec->>'pruefer',
              coalesce(public.kv_ts(rec->>'pruefTs'), now()), 'kv:' || k)
      on conflict (source_key) do nothing
      returning id into v_abl;
      if v_abl is null then
        select id into v_abl from public.ln_ablehnungen where source_key = 'kv:' || k;
      end if;
      insert into public.ln_entscheidungen (ln_id, art, grund, akteur_name, entschieden_am, ablehnung_id, source_key)
      values (v_ln, 'abgelehnt', coalesce(nullif(rec->>'motiv', ''), nullif(rec->>'note', '')),
              rec->>'pruefer', coalesce(public.kv_ts(rec->>'pruefTs'), now()), v_abl,
              'kv:' || k || ':abgelehnt')
      on conflict (source_key) do nothing;
      n_ents := n_ents + 1;
    elsif rec->>'st' in ('geprueft', 'whatsapp', 'excel') then
      insert into public.ln_entscheidungen (ln_id, art, akteur_name, entschieden_am, details, source_key)
      values (v_ln,
              case when rec->>'st' = 'geprueft' then 'akzeptiert' else 'erhalten_vermerkt' end::public.ln_entscheidung_art,
              rec->>'pruefer',
              coalesce(public.kv_ts(rec->>'pruefTs'), public.kv_ts(rec->>'ts'), now()),
              jsonb_build_object('st', rec->>'st'),
              'kv:' || k || ':akzeptiert')
      on conflict (source_key) do nothing;
      n_ents := n_ents + 1;
    end if;

    if jsonb_typeof(rec->'akzeptanzZurueck') = 'object' then
      insert into public.ln_entscheidungen
        (ln_id, art, grund, akteur_name, entschieden_am, war_pruefer, war_pruef_ts, details, source_key)
      values (v_ln, 'akzeptanz_zurueckgenommen', rec#>>'{akzeptanzZurueck,grund}',
              rec#>>'{akzeptanzZurueck,von}',
              coalesce(public.kv_ts(rec#>>'{akzeptanzZurueck,ts}'), now()),
              rec#>>'{akzeptanzZurueck,warPruefer}',
              public.kv_ts(rec#>>'{akzeptanzZurueck,warPruefTs}'),
              rec->'akzeptanzZurueck', 'kv:' || k || ':akzeptanz-zurueck')
      on conflict (source_key) do nothing;
      n_ents := n_ents + 1;
    end if;

    if jsonb_typeof(rec->'entkoppelt') = 'object' then
      insert into public.ln_entscheidungen
        (ln_id, art, grund, akteur_name, entschieden_am, details, source_key)
      values (v_ln, 'entkoppelt', rec#>>'{entkoppelt,grund}', rec#>>'{entkoppelt,von}',
              coalesce(public.kv_ts(rec#>>'{entkoppelt,ts}'), now()),
              rec->'entkoppelt', 'kv:' || k || ':entkoppelt')
      on conflict (source_key) do nothing;
      n_ents := n_ents + 1;
    end if;

    if coalesce(rec->>'umgehaengtVon', '') <> '' then
      insert into public.ln_entscheidungen
        (ln_id, art, akteur_name, entschieden_am, von_kasten_key, nach_kasten_key, details, source_key)
      values (v_ln, 'neu_zugeordnet', rec->>'pruefer',
              coalesce(public.kv_ts(rec->>'umgehaengtAm'), now()),
              rec->>'umgehaengtVon', k,
              jsonb_build_object('vonBaustelle', rec->>'umgehaengtVonBaustelle'),
              'kv:' || k || ':umgehaengt')
      on conflict (source_key) do nothing;
      n_ents := n_ents + 1;
    end if;
  end loop;

  return jsonb_build_object('quelle', 'state:ln', 'nachweise', n_ln, 'boxen', n_box,
                            'dateien', n_datei, 'entscheidungen', n_ents);
end $$;

-- ---- 2) state:lnanfragen → ln_anfragen + empfaenger + mahnungen ----
create or replace function public.uebernahme_lnanfragen_kv()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v jsonb; a jsonb; e jsonb; v_id uuid; m text[];
  n int := 0; n_emp int := 0; n_mah int := 0;
begin
  select value::jsonb into v from public.app_state where key = 'state:lnanfragen';
  if v is null or jsonb_typeof(v) <> 'array' then
    return jsonb_build_object('quelle', 'state:lnanfragen', 'uebersprungen', true);
  end if;

  for a in select value from jsonb_array_elements(v) loop
    if coalesce(a->>'id', '') = '' or coalesce(a->>'key', '') = '' then continue; end if;
    m := regexp_match(a->>'key', '^(.*)\|([0-9]+)$');

    insert into public.ln_anfragen
      (kasten_key, week_tag, block_index, baustelle_text, anr, von_datum, bis_datum,
       ganzes_team, status, mahnungen_anzahl, letzte_mahnung_am, erstellt_von_name,
       erledigt_am, erledigt_grund, created_at, source_key)
    values (a->>'key',
            coalesce(m[1], a->>'tag'),
            coalesce(nullif(m[2], '')::int, nullif(a->>'bi', '')::int),
            a->>'titel', nullif(a->>'anr', ''),
            public.kv_datum(a->>'von'), public.kv_datum(a->>'bis'),
            coalesce((a->>'ganzesTeam')::boolean, false),
            (case a->>'status' when 'erledigt' then 'erledigt' else 'offen' end)::public.ln_anfrage_status,
            coalesce(nullif(a->>'mahnungen', '')::int, 0),
            public.kv_ts(a->>'letzteMahnung'), a->>'wer',
            public.kv_ts(a->>'erledigtAm'), nullif(a->>'erledigtGrund', ''),
            coalesce(public.kv_ts(a->>'createdAt'), now()),
            'kv:lnanfragen:' || (a->>'id'))
    on conflict (source_key) do nothing
    returning id into v_id;
    if v_id is null then
      select id into v_id from public.ln_anfragen where source_key = 'kv:lnanfragen:' || (a->>'id');
    end if;
    if v_id is null then continue; end if;
    n := n + 1;

    if jsonb_typeof(a->'empfaenger') = 'array' then
      for e in select value from jsonb_array_elements(public.als_array(a->'empfaenger')) loop
        insert into public.ln_anfrage_empfaenger (anfrage_id, mitarbeiter_key, name, mitarbeiter_id, source_key)
        values (v_id, nullif(e->>'id', ''), nullif(e->>'name', ''),
                (select ma.id from public.mitarbeiter ma
                  where ma.source_key = 'ma:' || (e->>'id') limit 1),
                'kv:lnanfragen:' || (a->>'id') || ':' || coalesce(nullif(e->>'id', ''), e->>'name'))
        on conflict (source_key) do nothing;
        n_emp := n_emp + 1;
      end loop;
    end if;

    -- Le KV n'a gardé que le COMPTE des relances et la date de la dernière.
    -- On ne fabrique pas des relances qui n'ont pas d'heure : une seule ligne,
    -- celle qu'on connaît, avec le compte repris à côté.
    if coalesce(nullif(a->>'mahnungen', '')::int, 0) > 0 then
      insert into public.ln_anfrage_mahnungen
        (anfrage_id, rang, gemahnt_am, anzahl_uebernommen, akteur_name, source_key)
      values (v_id, coalesce(nullif(a->>'mahnungen', '')::int, 1),
              coalesce(public.kv_ts(a->>'letzteMahnung'), public.kv_ts(a->>'createdAt'), now()),
              coalesce(nullif(a->>'mahnungen', '')::int, 0), a->>'wer',
              'kv:lnanfragen:' || (a->>'id') || ':mahnung')
      on conflict (source_key) do nothing;
      n_mah := n_mah + 1;
    end if;
  end loop;

  return jsonb_build_object('quelle', 'state:lnanfragen', 'anfragen', n,
                            'empfaenger', n_emp, 'mahnungen', n_mah);
end $$;

-- ---- 3) state:lnklaerung → ln_klaerungen + ln_klaerung_dateien ----
create or replace function public.uebernahme_lnklaerung_kv()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v jsonb; k jsonb; d jsonb; v_id uuid; i int; n int := 0; n_d int := 0;
begin
  select value::jsonb into v from public.app_state where key = 'state:lnklaerung';
  if v is null or jsonb_typeof(v) <> 'array' then
    return jsonb_build_object('quelle', 'state:lnklaerung', 'uebersprungen', true);
  end if;

  for k in select value from jsonb_array_elements(v) loop
    if coalesce(k->>'id', '') = '' or coalesce(k#>>'{ref,weekTag}', '') = '' then continue; end if;

    insert into public.ln_klaerungen
      (week_tag, block_index, tag_index, baustelle_text, status,
       frage, frage_von_name, frage_am,
       antwort, antwort_von_name, antwort_am,
       entscheidung, entschieden_von_name, abschluss_am, created_at, source_key)
    values (k#>>'{ref,weekTag}', (k#>>'{ref,bi}')::int, (k#>>'{ref,tag}')::int,
            k->>'baustelle',
            (case k->>'status' when 'beantwortet' then 'beantwortet'
                               when 'abgeschlossen' then 'abgeschlossen'
                               else 'offen' end)::public.ln_klaerung_status,
            coalesce(nullif(k->>'frage', ''), '(ohne Frage)'), k->>'von',
            coalesce(public.kv_ts(k->>'createdAt'), now()),
            nullif(k->>'antwort', ''), nullif(k->>'antwortVon', ''), public.kv_ts(k->>'antwortTs'),
            nullif(k->>'entscheidung', ''), nullif(k->>'entschiedenVon', ''), public.kv_ts(k->>'abschlussTs'),
            coalesce(public.kv_ts(k->>'createdAt'), now()),
            'kv:lnklaerung:' || (k->>'id'))
    on conflict (source_key) do nothing
    returning id into v_id;
    if v_id is null then
      select id into v_id from public.ln_klaerungen where source_key = 'kv:lnklaerung:' || (k->>'id');
    end if;
    if v_id is null then continue; end if;
    n := n + 1;

    if jsonb_typeof(k->'dateien') = 'array' then
      i := 0;
      for d in select value from jsonb_array_elements(public.als_array(k->'dateien')) loop
        if coalesce(d->>'fileId', '') <> '' then
          insert into public.ln_klaerung_dateien (klaerung_id, datei_key, dateiname, position, source_key)
          values (v_id, d->>'fileId', d->>'fname', i, 'kv:lnklaerung:' || (k->>'id') || ':' || i)
          on conflict (source_key) do nothing;
          n_d := n_d + 1;
        end if;
        i := i + 1;
      end loop;
    end if;
  end loop;

  return jsonb_build_object('quelle', 'state:lnklaerung', 'klaerungen', n, 'dateien', n_d);
end $$;

-- ---- 4) state:sakrakanal → les quatre tables du canal ----
create or replace function public.uebernahme_sakrakanal_kv()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v jsonb; msg jsonb; e jsonb; d jsonb; l jsonb; v_id uuid; i int;
  n int := 0; n_e int := 0; n_d int := 0; n_l int := 0; v_dateien boolean;
begin
  select value::jsonb into v from public.app_state where key = 'state:sakrakanal';
  if v is null or jsonb_typeof(v->'messages') <> 'array' then
    return jsonb_build_object('quelle', 'state:sakrakanal', 'uebersprungen', true);
  end if;

  for msg in select value from jsonb_array_elements(public.als_array(v->'messages')) loop
    if coalesce(msg->>'id', '') = '' then continue; end if;
    v_dateien := jsonb_typeof(msg->'dateien') = 'array'
                 and jsonb_array_length(msg->'dateien') > 0;

    insert into public.sakra_kanal_nachrichten
      (typ, text, von_name, von_rolle, von_id, gepinnt, hat_dateien,
       week_tag, block_index, tag_index, baustelle_text, gesendet_am, created_at, source_key)
    values ((case msg->>'typ' when 'bericht' then 'bericht' else 'nachricht' end)::public.sakra_nachricht_typ,
            nullif(msg->>'text', ''), coalesce(nullif(msg->>'vonName', ''), '—'),
            nullif(msg->>'vonRolle', ''), nullif(msg->>'vonId', ''),
            coalesce((msg->>'gepinnt')::boolean, false), v_dateien,
            msg#>>'{schichtRef,weekTag}',
            nullif(msg#>>'{schichtRef,bi}', '')::int,
            nullif(msg#>>'{schichtRef,tag}', '')::int,
            coalesce(msg#>>'{schichtRef,baustelle}', msg#>>'{baustelleRef,baustelle}'),
            coalesce(public.kv_ts(msg->>'ts'), now()),
            coalesce(public.kv_ts(msg->>'ts'), now()),
            'kv:sakrakanal:' || (msg->>'id'))
    on conflict (source_key) do nothing
    returning id into v_id;
    if v_id is null then
      select id into v_id from public.sakra_kanal_nachrichten
       where source_key = 'kv:sakrakanal:' || (msg->>'id');
    end if;
    if v_id is null then continue; end if;
    n := n + 1;

    -- destinataires : anListe quand il y en a plusieurs, sinon an
    if jsonb_typeof(msg->'anListe') = 'array' then
      for e in select value from jsonb_array_elements(public.als_array(msg->'anListe')) loop
        insert into public.sakra_kanal_empfaenger (nachricht_id, empfaenger_key, name, mitarbeiter_id, source_key)
        values (v_id, nullif(e->>'id', ''), nullif(e->>'name', ''),
                (select ma.id from public.mitarbeiter ma where ma.source_key = 'ma:' || (e->>'id') limit 1),
                'kv:sakrakanal:' || (msg->>'id') || ':' || coalesce(nullif(e->>'id', ''), e->>'name'))
        on conflict (source_key) do nothing;
        n_e := n_e + 1;
      end loop;
    elsif jsonb_typeof(msg->'an') = 'object' then
      insert into public.sakra_kanal_empfaenger (nachricht_id, empfaenger_key, name, mitarbeiter_id, source_key)
      values (v_id, nullif(msg#>>'{an,id}', ''), nullif(msg#>>'{an,name}', ''),
              (select ma.id from public.mitarbeiter ma where ma.source_key = 'ma:' || (msg#>>'{an,id}') limit 1),
              'kv:sakrakanal:' || (msg->>'id') || ':an')
      on conflict (source_key) do nothing;
      n_e := n_e + 1;
    end if;

    if v_dateien then
      i := 0;
      for d in select value from jsonb_array_elements(public.als_array(msg->'dateien')) loop
        insert into public.sakra_kanal_dateien (nachricht_id, datei_key, dateiname, position, source_key)
        values (v_id, coalesce(nullif(d->>'fileId', ''), d #>> '{}'), d->>'fname', i,
                'kv:sakrakanal:' || (msg->>'id') || ':datei:' || i)
        on conflict (source_key) do nothing;
        n_d := n_d + 1; i := i + 1;
      end loop;
    end if;

    if jsonb_typeof(msg->'gelesenVon') = 'array' then
      for l in select value from jsonb_array_elements(public.als_array(msg->'gelesenVon')) loop
        insert into public.sakra_kanal_lesungen (nachricht_id, leser_key, gelesen_am, source_key)
        values (v_id, l #>> '{}', coalesce(public.kv_ts(msg->>'ts'), now()),
                'kv:sakrakanal:' || (msg->>'id') || ':gelesen:' || (l #>> '{}'))
        on conflict (source_key) do nothing;
        n_l := n_l + 1;
      end loop;
    end if;
  end loop;

  return jsonb_build_object('quelle', 'state:sakrakanal', 'nachrichten', n,
                            'empfaenger', n_e, 'dateien', n_d, 'lesungen', n_l);
end $$;

-- ---- 5) state:rechnreg → rechnung_register_importe + _zeilen ----
create or replace function public.uebernahme_rechnreg_kv()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v jsonb; r jsonb; v_imp uuid; v_stand timestamptz; n int := 0;
begin
  select value::jsonb into v from public.app_state where key = 'state:rechnreg';
  if v is null or jsonb_typeof(v->'rows') <> 'array' then
    return jsonb_build_object('quelle', 'state:rechnreg', 'uebersprungen', true);
  end if;
  v_stand := coalesce(public.kv_ts(v->>'stand'), now());

  update public.rechnung_register_importe set aktiv = false where aktiv;

  insert into public.rechnung_register_importe (stand, anzahl_zeilen, aktiv, source_key)
  values (v_stand, jsonb_array_length(v->'rows'), true, 'kv:rechnreg:' || v_stand::text)
  on conflict (source_key) do update set aktiv = true, anzahl_zeilen = excluded.anzahl_zeilen
  returning id into v_imp;

  for r in select value from jsonb_array_elements(public.als_array(v->'rows')) loop
    if coalesce(r->>'nr', '') = '' then continue; end if;
    insert into public.rechnung_register_zeilen
      (import_id, nummer, anr, sammel, von_datum, bis_datum, netto, brutto,
       eingegangen_brutto, eingegangen_netto, offen, register_status, kunde,
       baustelle_text, datum, faellig, jahr, blatt, source_key)
    values (v_imp, r->>'nr', nullif(r->>'anr', ''),
            coalesce((r->>'sammel')::boolean, false),
            public.kv_datum(left(r->>'von', 10)), public.kv_datum(left(r->>'bis', 10)),
            nullif(r->>'netto', '')::numeric, nullif(r->>'brutto', '')::numeric,
            nullif(r->>'eingB', '')::numeric, nullif(r->>'eingNetto', '')::numeric,
            nullif(r->>'offen', '')::numeric, nullif(r->>'status', ''),
            nullif(r->>'kunde', ''), nullif(r->>'baustelle', ''),
            public.kv_datum(left(r->>'datum', 10)), public.kv_datum(left(r->>'faellig', 10)),
            nullif(r->>'jahr', '')::int, nullif(r->>'blatt', ''),
            'kv:rechnreg:' || v_stand::text || ':' || (r->>'nr'))
    on conflict (source_key) do nothing;
    n := n + 1;
  end loop;

  return jsonb_build_object('quelle', 'state:rechnreg', 'import', v_imp, 'zeilen', n);
end $$;

-- ---- 6) state:rechnungzuordnung → rechnung_zuordnungen ----
create or replace function public.uebernahme_rechnungzuordnung_kv()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v jsonb; k text; rec jsonb; m text[]; n int := 0;
begin
  select value::jsonb into v from public.app_state where key = 'state:rechnungzuordnung';
  if v is null or jsonb_typeof(v) <> 'object' then
    return jsonb_build_object('quelle', 'state:rechnungzuordnung', 'uebersprungen', true);
  end if;

  for k, rec in select key, value from jsonb_each(v) loop
    if rec is null or jsonb_typeof(rec) <> 'object' then continue; end if;
    m := regexp_match(k, '^(.*)\|([0-9]+)$');

    insert into public.rechnung_zuordnungen
      (kasten_key, week_tag, block_index, rechnung_nr, rechnung_id, betrag_anteil,
       typ, modus, anr, zr_von, zr_bis, akteur_name, bestaetigt_am,
       abgelehnt_am, abgelehnt_von_name, created_at, source_key)
    values (k, m[1], nullif(m[2], '')::int,
            nullif(rec->>'nr', ''),
            (select r.id from public.rechnungen r where r.nummer = rec->>'nr' limit 1),
            nullif(rec->>'betrag', '')::numeric,
            (case when coalesce((rec->>'manuell')::boolean, false) then 'manuell'
                  else 'auto_vorschlag' end)::public.rechnung_zuordnung_typ,
            (case when coalesce(rec->>'anr', '') <> '' then 'anr'
                  when coalesce((rec->>'zeitraum')::boolean, false) then 'zeitraum'
                  else 'direkt' end)::public.zuordnung_modus,
            nullif(rec->>'anr', ''),
            public.kv_datum(rec->>'zr_von'), public.kv_datum(rec->>'zr_bis'),
            nullif(rec->>'von', ''),
            case when coalesce((rec->>'bestaetigt')::boolean, false)
                 then coalesce(public.kv_ts(rec->>'ts'), now()) end,
            public.kv_ts(rec->>'abgelehnt_am'), nullif(rec->>'abgelehnt_von', ''),
            coalesce(public.kv_ts(rec->>'ts'), now()),
            'kv:rechnungzuordnung:' || k)
    on conflict (source_key) do nothing;
    n := n + 1;
  end loop;

  return jsonb_build_object('quelle', 'state:rechnungzuordnung', 'zuordnungen', n);
end $$;

-- ---- 7) state:tankbelegzuordnung → tankbeleg_zuordnungen (UNE ligne par cible) ----
create or replace function public.uebernahme_tankbelegzuordnung_kv()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v jsonb; beleg text; rec jsonb; z jsonb; m text[]; kk text; n int := 0;
begin
  select value::jsonb into v from public.app_state where key = 'state:tankbelegzuordnung';
  if v is null or jsonb_typeof(v) <> 'object' then
    return jsonb_build_object('quelle', 'state:tankbelegzuordnung', 'uebersprungen', true);
  end if;

  for beleg, rec in select key, value from jsonb_each(v) loop
    if rec is null or jsonb_typeof(rec) <> 'object' then continue; end if;

    if jsonb_typeof(rec->'ziele') = 'array' then
      -- le rec multi-cibles : autant de lignes que de chantiers touchés
      for z in select value from jsonb_array_elements(public.als_array(rec->'ziele')) loop
        kk := z->>'baustelleKey';
        if coalesce(kk, '') = '' then continue; end if;
        m := regexp_match(kk, '^(.*)\|([0-9]+)$');
        insert into public.tankbeleg_zuordnungen
          (beleg_key, kasten_key, baustelle_key, week_tag, block_index, baustelle_text, modus,
           anr, zr_von, zr_bis, note, status, automatisch, akteur_name, "von", zugeordnet_am, ts, source_key)
        values (beleg, kk, kk, m[1], nullif(m[2], '')::int, z->>'baustelle',
                -- 12.09.2026 : la table appartient a la migration du Kraftstoff,
                --  dont l'enum nomme « manuell » ce que le LN appelle « direkt ».
                --  On ecrit le mot du proprietaire au lieu d'ajouter un synonyme.
                (case rec->>'modus' when 'anr' then 'anr' else 'zeitraum' end)::public.tankbeleg_zuordnung_modus,
                nullif(rec->>'anr', ''), public.kv_datum(rec->>'zr_von'), public.kv_datum(rec->>'zr_bis'),
                nullif(rec->>'note', ''), 'freigegeben', false,
                coalesce(nullif(rec->>'von', ''), 'SEMIS-213 Reprise'),
                coalesce(nullif(rec->>'von', ''), 'SEMIS-213 Reprise'),
                coalesce(public.kv_ts(rec->>'ts'), now()),
                coalesce(public.kv_ts(rec->>'ts'), now()),
                'kv:tankbelegzuordnung:' || beleg || ':' || kk)
        on conflict (source_key) do nothing;
        n := n + 1;
      end loop;
    elsif coalesce(rec->>'baustelleKey', '') <> '' then
      kk := rec->>'baustelleKey';
      m := regexp_match(kk, '^(.*)\|([0-9]+)$');
      insert into public.tankbeleg_zuordnungen
        (beleg_key, kasten_key, baustelle_key, week_tag, block_index, baustelle_text, modus, note,
         status, automatisch, akteur_name, "von", freigegeben_von_name, freigegeben_am,
         zugeordnet_am, ts, source_key)
      values (beleg, kk, kk, m[1], nullif(m[2], '')::int, nullif(rec->>'baustelle', ''),
              'manuell', nullif(rec->>'note', ''),
              (case when coalesce((rec->>'automatisch')::boolean, false)
                         and coalesce(rec->>'status', '') <> 'freigegeben'
                    then 'vorschlag' else 'freigegeben' end)::public.tankbeleg_zuordnung_status,
              coalesce((rec->>'automatisch')::boolean, false),
              nullif(rec->>'von', ''),
              coalesce(nullif(rec->>'von', ''), 'SEMIS-213 Reprise'),
              nullif(rec->>'freigegebenVon', ''),
              public.kv_ts(rec->>'freigegebenAm'),
              coalesce(public.kv_ts(rec->>'ts'), now()),
              coalesce(public.kv_ts(rec->>'ts'), now()),
              'kv:tankbelegzuordnung:' || beleg || ':' || kk)
      on conflict (source_key) do nothing;
      n := n + 1;
    end if;
  end loop;

  return jsonb_build_object('quelle', 'state:tankbelegzuordnung', 'zuordnungen', n);
end $$;

-- ---- La reprise entière, et son retour ----
create or replace function public.uebernahme_ln_und_rechnungen()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  return jsonb_build_array(
    public.uebernahme_ln_kv(),
    public.uebernahme_lnanfragen_kv(),
    public.uebernahme_lnklaerung_kv(),
    public.uebernahme_sakrakanal_kv(),
    public.uebernahme_rechnreg_kv(),
    public.uebernahme_rechnungzuordnung_kv(),
    public.uebernahme_tankbelegzuordnung_kv()
  );
end $$;

-- Le retour en arrière des TABLES : on n'efface que ce que la reprise a écrit
-- (source_key « kv:… »). Le magasin app_state n'est jamais touché, ni ici ni
-- dans les fonctions ci-dessus : rien à restaurer de ce côté.
create or replace function public.uebernahme_ln_und_rechnungen_zuruecknehmen()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare n jsonb := '{}'::jsonb; c int;
begin
  delete from public.tankbeleg_zuordnungen    where source_key like 'kv:tankbelegzuordnung:%';
  get diagnostics c = row_count; n := n || jsonb_build_object('tankbeleg_zuordnungen', c);
  delete from public.rechnung_zuordnungen     where source_key like 'kv:rechnungzuordnung:%';
  get diagnostics c = row_count; n := n || jsonb_build_object('rechnung_zuordnungen', c);
  delete from public.rechnung_register_importe where source_key like 'kv:rechnreg:%';
  get diagnostics c = row_count; n := n || jsonb_build_object('register_importe', c);
  delete from public.sakra_kanal_nachrichten  where source_key like 'kv:sakrakanal:%';
  get diagnostics c = row_count; n := n || jsonb_build_object('sakra_kanal', c);
  delete from public.ln_klaerungen            where source_key like 'kv:lnklaerung:%';
  get diagnostics c = row_count; n := n || jsonb_build_object('klaerungen', c);
  delete from public.ln_anfragen              where source_key like 'kv:lnanfragen:%';
  get diagnostics c = row_count; n := n || jsonb_build_object('anfragen', c);
  delete from public.ln_zeitraum_freigaben    where source_key like 'kv:%';
  get diagnostics c = row_count; n := n || jsonb_build_object('zeitraum_freigaben', c);
  delete from public.leistungsnachweise       where source_key like 'kv:%';
  get diagnostics c = row_count; n := n || jsonb_build_object('leistungsnachweise', c);
  return n;
end $$;

revoke execute on function public.uebernahme_ln_kv()                        from public;
revoke execute on function public.uebernahme_lnanfragen_kv()                from public;
revoke execute on function public.uebernahme_lnklaerung_kv()                from public;
revoke execute on function public.uebernahme_sakrakanal_kv()                from public;
revoke execute on function public.uebernahme_rechnreg_kv()                  from public;
revoke execute on function public.uebernahme_rechnungzuordnung_kv()         from public;
revoke execute on function public.uebernahme_tankbelegzuordnung_kv()        from public;
revoke execute on function public.uebernahme_ln_und_rechnungen()            from public;
revoke execute on function public.uebernahme_ln_und_rechnungen_zuruecknehmen() from public;

grant execute on function public.uebernahme_ln_kv()                        to service_role;
grant execute on function public.uebernahme_lnanfragen_kv()                to service_role;
grant execute on function public.uebernahme_lnklaerung_kv()                to service_role;
grant execute on function public.uebernahme_sakrakanal_kv()                to service_role;
grant execute on function public.uebernahme_rechnreg_kv()                  to service_role;
grant execute on function public.uebernahme_rechnungzuordnung_kv()         to service_role;
grant execute on function public.uebernahme_tankbelegzuordnung_kv()        to service_role;
grant execute on function public.uebernahme_ln_und_rechnungen()            to service_role;
grant execute on function public.uebernahme_ln_und_rechnungen_zuruecknehmen() to service_role;

comment on function public.uebernahme_ln_und_rechnungen() is
  'Déverse les sept couloirs du groupe ln-et-factures (state:ln, lnanfragen, lnklaerung, sakrakanal, rechnreg, rechnungzuordnung, tankbelegzuordnung) dans leurs tables. Idempotente, ne touche jamais app_state, rend ses comptes. À exécuter par service_role, jamais par la migration.';