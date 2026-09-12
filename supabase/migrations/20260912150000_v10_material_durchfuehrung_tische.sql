-- =============================================================================
-- 20260912130000_v10_material_durchfuehrung_tische.sql
--   Groupe de processus « material-durchfuehrung » : les cinq couloirs
--   state:material, state:durchfuehrung, state:elkontrolle, state:ist,
--   state:anwesen quittent le blob unique et reçoivent chacun une table dont
--   UNE LIGNE EST L UNITÉ DU MÉTIER.
-- =============================================================================
-- ORDRE DE WILFRID : « il faut que chaque prossessus a sa propre table », « il
-- ne doit plus avoir de probleme de collision », « n oublie aucun couloir ».
--
-- CE QUE CE FICHIER NE FAIT PAS. Il ne touche PAS app_config.read_from : les
-- huit domaines continuent de lire le KV, en staging comme en production. Les
-- tables sont créées vides, la reprise est OFFERTE (deux fonctions) et n est
-- PAS jouée par la migration. Rien ne change à l écran tant que personne n a
-- appelé la reprise ni basculé le drapeau.
--
-- CE QUI EXISTE DÉJÀ ET N EST PAS RECRÉÉ (P1, 20260717000002) :
--   · material_katalog    — Stammdaten d un article : name (unique), einheit,
--                           min_bestand, aktiv. Il LUI MANQUE tout ce que le
--                           KV porte : l id KV, la catégorie, le groupe, le
--                           patrimoine, le prix, le Standort, le Lager, le
--                           nombre de QR, la note. → ALTER, §1.
--   · material_bestand    — (material_id, standort, menge). Elle couvre une
--                           question que le KV ne pose pas : le KV ne range
--                           AUCUNE quantité par Standort, il dérive le
--                           disponible des bewegungen. Laissée telle quelle,
--                           la reprise n y écrit rien. → commentaire, §2.
--   · material_bewegungen — bonne UNITÉ (un mouvement), mais taillée pour la
--                           mosaïque de l Einsatzplan : material/schicht/
--                           baustelle/richtung/menge/status/standort/notiz.
--                           Il lui manque les trente champs que le module
--                           écrit réellement. → ALTER, §3.
--
-- LES COLLISIONS SUPPRIMÉES, nommées une par une, sont dans les commentaires
-- de chaque table. La plus grosse n avait jamais été écrite nulle part :
-- state:anwesen porte DEUX faits différents sous LA MÊME clef (le Mitarbeiter
-- qui dit « je suis en route » — App.jsx l.14201 — et le SAKRA qui dit « il
-- est absent » — l.14235). Ici ce sont deux tables, §13 et §12.
-- =============================================================================


-- ---------------------------------------------------------------------------
-- 0) Enums. Style maison : do $$ … duplicate_object → null.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.material_bewegung_typ as enum (
  'ausgabe', 'rueckgabe', 'transfer', 'verlust', 'schaden'
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.material_annahme as enum ('voll', 'teilweise', 'abgelehnt');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.material_rueckgabe_status as enum (
  'pruefung', 'akzeptiert', 'abgelehnt'
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.material_entscheidung as enum ('akzeptiert', 'abgelehnt');
exception when duplicate_object then null; end $$;

-- « offen » n existe PAS ici : dans le KV, remettre une Schicht à « offen »
-- SUPPRIME l entrée (durchfuehrung/repository.js l.262 : delete schichten[k]).
-- L absence de ligne est donc le troisième état, et c est le bon : un constat
-- retiré n est pas un constat neutre, c est un constat qui n existe plus.
do $$ begin
create type public.durchfuehrung_befund as enum (
  'durchgefuehrt', 'nicht_durchgefuehrt'
);
exception when duplicate_object then null; end $$;

-- Les quatre premiers états de KONTROLL_STATUS (kontrolle.js l.29) sont
-- DÉRIVÉS des faits et ne se saisissent jamais. Seuls les deux derniers sont
-- une décision de l Einsatzleitung, et seuls eux se rangent.
do $$ begin
create type public.kontroll_entscheidung as enum ('bestaetigt', 'abgeschlossen');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.ist_status as enum ('ok', 'offen', 'abgelehnt');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.anwesenheit_befund as enum ('anwesend', 'abwesend');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.anwesenheit_selbst as enum ('unterwegs', 'vorort', 'feierabend');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.anwesenheit_quelle as enum ('sakra', 'einsatzleitung');
exception when duplicate_object then null; end $$;


-- ---------------------------------------------------------------------------
-- 1) material_katalog — ALTER. Une ligne = UN ARTICLE du Lager.
--    Le KV identifie un article par son `id` (uid), jamais par son nom ;
--    la table l identifiait par son `name`. source_key porte l identité du KV
--    et devient l ancre de la reprise et de toute réécriture ultérieure.
-- ---------------------------------------------------------------------------
alter table public.material_katalog
  add column if not exists source_key     text,
  add column if not exists kategorie      text,
  add column if not exists gruppe         text,
  add column if not exists bestand_gesamt numeric not null default 0,
  add column if not exists preis          numeric not null default 0,
  add column if not exists standort       text,
  add column if not exists notiz          text,
  add column if not exists lager          text,
  add column if not exists qr_anzahl      numeric,
  add column if not exists stammdatum     boolean not null default false,
  add column if not exists kv_erstellt_am timestamptz;

do $$ begin
  alter table public.material_katalog
    add constraint material_katalog_source_key_key unique (source_key);
exception when duplicate_table then null; when duplicate_object then null; end $$;

do $$ begin
  alter table public.material_katalog
    add constraint material_katalog_lager_bekannt
    check (lager is null or lager in ('buero', 'baustelle'));
exception when duplicate_object then null; end $$;

comment on column public.material_katalog.source_key is
  'Identité KV de l''article (state:material → inventar[].id). Ancre d''idempotence de la reprise : le nom ne fait pas l''identité.';
comment on column public.material_katalog.bestand_gesamt is
  'PATRIMOINE total de l''article (inventar[].bestand). Le disponible, le « draußen » et le « defekt » se DÉRIVENT des bewegungen (logic.js artikelStand) — ils ne se rangent pas.';
comment on column public.material_katalog.qr_anzahl is
  'Nombre d''étiquettes QR par pièce choisi pour cet article (KV qrAnzahl).';


-- ---------------------------------------------------------------------------
-- 2) material_bestand — INCHANGÉE, et laissée vide par la reprise.
-- ---------------------------------------------------------------------------
comment on table public.material_bestand is
  'Quantité par Standort, issue de la mosaïque Einsatzplan (P1). Le sidecar state:material ne range AUCUNE quantité par Standort — il la dérive des bewegungen. La reprise KV n''écrit donc rien ici : la remplir doublerait une vérité déjà calculée et ferait diverger les deux.';


-- ---------------------------------------------------------------------------
-- 3) material_bewegungen — ALTER. Une ligne = UN MOUVEMENT de marchandise :
--    une pièce qui sort, une pièce qui rentre, un transfert d un chantier à
--    l autre, une perte, un dommage.
--
--    COLLISION SUPPRIMÉE : aujourd hui les ~N mouvements de la maison vivent
--    dans le tableau `bewegungen` D UNE SEULE ligne app_state. Deux personnes
--    qui bookent au même moment relisent, modifient et réécrivent le MÊME
--    blob : le CAS fait rejouer la perdante (storage.js sSeriell), mais entre
--    deux onglets ou deux appareils, la sérialisation ne couvre plus rien et
--    la sortie de l un peut effacer la sortie de l autre. Une ligne par
--    mouvement supprime le blob, donc supprime la course.
-- ---------------------------------------------------------------------------
alter table public.material_bewegungen
  add column if not exists source_key                text,
  add column if not exists typ                       public.material_bewegung_typ not null default 'ausgabe',
  add column if not exists baustelle_name            text,
  add column if not exists wer                       text,
  add column if not exists empfaenger                text,
  add column if not exists empfaenger_id             text,
  add column if not exists empfaenger_mitarbeiter_id uuid references public.mitarbeiter (id),
  add column if not exists empfaenger_geplant        text,
  add column if not exists abweichung_grund          text,
  add column if not exists einheit_nr                int,
  add column if not exists foto_id                   text,
  add column if not exists foto_name                 text,
  add column if not exists uebergabe_art             text not null default 'direkt',
  add column if not exists zustand                   text not null default 'einsatzbereit',
  add column if not exists geplant_fuer              date,
  add column if not exists grund                     text,
  add column if not exists quelle                    text,
  add column if not exists transfer_id               text,
  add column if not exists von_baustelle             text,
  add column if not exists nach_baustelle            text,
  add column if not exists absender                  text,
  add column if not exists annahme                   public.material_annahme,
  add column if not exists menge_erhalten            numeric,
  add column if not exists menge_abgelehnt           numeric,
  add column if not exists empfang_bestaetigt        boolean,
  add column if not exists empfang_zustand           text,
  add column if not exists empfang_maengel           text,
  add column if not exists empfang_notiz             text,
  add column if not exists empfang_foto_id           text,
  add column if not exists annahme_von               text,
  add column if not exists erste_annahme             public.material_annahme,
  add column if not exists erste_menge_erhalten      numeric,
  add column if not exists annahme_korrigiert_von    text,
  add column if not exists annahme_korrigiert_grund  text,
  add column if not exists storniert                 boolean not null default false,
  add column if not exists storniert_von             text,
  add column if not exists storniert_ts              timestamptz,
  add column if not exists storno_von                text,
  add column if not exists fehlgeschlagen            boolean not null default false,
  add column if not exists fehlschlag_von            text,
  add column if not exists rueckgabe_id              text,
  add column if not exists rueckgabe_eingereicht_ts  timestamptz,
  add column if not exists pruefer                   text,
  add column if not exists pruef_notiz               text,
  add column if not exists pruef_ts                  timestamptz,
  add column if not exists freigegeben_von           text,
  add column if not exists gebucht_am                timestamptz,
  add column if not exists kv_rest                   jsonb not null default '{}'::jsonb;

do $$ begin
  alter table public.material_bewegungen
    add constraint material_bewegungen_source_key_key unique (source_key);
exception when duplicate_table then null; when duplicate_object then null; end $$;

do $$ begin
  alter table public.material_bewegungen
    add constraint material_bewegungen_menge_positiv check (menge > 0);
exception when duplicate_object then null; end $$;

-- Un transfert nomme ses deux bouts : sans eux, le reliquat d un Fehlschlag
-- ne sait pas où retourner (logic.js transferQuelle).
do $$ begin
  alter table public.material_bewegungen
    add constraint material_bewegungen_transfer_zwei_enden check (
      typ <> 'transfer'
      or (nullif(btrim(coalesce(von_baustelle, '')), '') is not null
          and nullif(btrim(coalesce(nach_baustelle, '')), '') is not null)
    );
exception when duplicate_object then null; end $$;

-- Un Verlust et un Schaden exigent leur motif — même doctrine que
-- ausfallGrundFehler : nommer n est pas condamner, mais accuser sans motif
-- n est pas un constat.
do $$ begin
  alter table public.material_bewegungen
    add constraint material_bewegungen_verlust_grund check (
      typ not in ('verlust', 'schaden')
      or nullif(btrim(coalesce(grund, '')), '') is not null
    );
exception when duplicate_object then null; end $$;

create index if not exists material_bewegungen_typ_idx        on public.material_bewegungen (typ);
create index if not exists material_bewegungen_ts_idx         on public.material_bewegungen (gebucht_am desc);
create index if not exists material_bewegungen_bstname_idx    on public.material_bewegungen (lower(btrim(baustelle_name)));
create index if not exists material_bewegungen_empfaenger_idx on public.material_bewegungen (lower(btrim(empfaenger)));
create index if not exists material_bewegungen_einheit_idx    on public.material_bewegungen (material_id, einheit_nr)
  where einheit_nr is not null;
create index if not exists material_bewegungen_offen_idx      on public.material_bewegungen (material_id, typ)
  where not storniert and not fehlgeschlagen;

comment on column public.material_bewegungen.foto_id is
  'Id KV du fichier (« file:<uid> », src/lib/files.js) — TEXTE, pas une FK vers dateien : les fichiers vivent encore dans le magasin, et une FK inventerait un lien qui n''existe pas.';
comment on column public.material_bewegungen.baustelle_name is
  'Le NOM de chantier tel que le KV l''écrit. baustelle_id reste la FK quand le nom se résout ; le nom, lui, ne se perd jamais — c''est la clef que la cascade Baustelle réindexe.';
comment on column public.material_bewegungen.kv_rest is
  'Ce que le KV portait et qu''aucune colonne ne nomme. La reprise ne perd rien ; RIEN dans l''app ne lit ce champ — il est là pour qu''un retour en arrière soit exact.';


-- ---------------------------------------------------------------------------
-- 4) material_rueckgaben — NEUVE. Une ligne = UNE DEMANDE DE RESTITUTION
--    déposée par un Mitarbeiter (photo obligatoire) et sa décision.
--
--    COLLISION SUPPRIMÉE : le dépôt d une Rückgabe par un homme sur le
--    chantier et l acceptation d une autre Rückgabe par la Materialwirtschaft
--    au comptoir réécrivaient, à la même seconde, le MÊME tableau
--    `rueckgaben` du MÊME blob. Ce sont deux gestes sans le moindre rapport.
-- ---------------------------------------------------------------------------
create table if not exists public.material_rueckgaben (
  id                uuid primary key default gen_random_uuid(),
  source_key        text unique,                       -- id KV de la Rückgabe
  material_id       uuid not null references public.material_katalog (id),
  baustelle_id      uuid references public.baustellen (id) on delete set null,
  baustelle_name    text not null,
  menge             numeric not null,
  einheit_nr        int,
  ma_id             text,                              -- id KV du Mitarbeiter
  mitarbeiter_id    uuid references public.mitarbeiter (id),
  ma_name           text not null,
  foto_id           text not null,                     -- Pflicht (repository.js l.1006)
  foto_name         text,
  zustand           text not null default 'einsatzbereit',
  notiz             text,
  status            public.material_rueckgabe_status not null default 'pruefung',
  pruefer           text,
  pruef_notiz       text,
  pruef_ts          timestamptz,
  bewegung_id       uuid references public.material_bewegungen (id) on delete set null,
  kv_erstellt_am    timestamptz,
  kv_rest           jsonb not null default '{}'::jsonb,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  created_by        uuid references public.profiles (id),
  constraint material_rueckgabe_menge_positiv check (menge > 0),
  constraint material_rueckgabe_entscheidung_datiert check (
    status = 'pruefung' or pruef_ts is not null
  )
);
create index if not exists material_rueckgaben_status_idx on public.material_rueckgaben (status);
create index if not exists material_rueckgaben_ma_idx     on public.material_rueckgaben (lower(btrim(ma_name)));
create index if not exists material_rueckgaben_mat_idx    on public.material_rueckgaben (material_id);
comment on table public.material_rueckgaben is
  'Une ligne = une demande de restitution et sa Prüfung. La Freigabe crée la bewegung de retour (bewegung_id) — la demande et le mouvement restent deux faits distincts.';


-- ---------------------------------------------------------------------------
-- 5) material_vorschlag_entscheidungen — NEUVE. Une ligne = UNE DÉCISION
--    prise sur UNE proposition du radar.
--
--    COLLISION SUPPRIMÉE : la carte `vorschlagEntscheidungen` est un objet du
--    blob. Deux gestionnaires tranchant deux propositions différentes au même
--    moment se réécrivaient l un l autre.
-- ---------------------------------------------------------------------------
create table if not exists public.material_vorschlag_entscheidungen (
  id             uuid primary key default gen_random_uuid(),
  vorschlag_key  text not null unique,                 -- vorschlag.key (radar)
  status         public.material_entscheidung not null,
  wer            text,
  notiz          text,
  entschieden_am timestamptz not null default now(),
  kv_rest        jsonb not null default '{}'::jsonb,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  created_by     uuid references public.profiles (id)
);
create index if not exists material_vorschlag_status_idx
  on public.material_vorschlag_entscheidungen (status, entschieden_am desc);
comment on table public.material_vorschlag_entscheidungen is
  'Le radar propose, quelqu''un tranche. Une re-décision REMPLACE la ligne (le Verlauf garde l''ancien état) — clef métier : vorschlag_key.';


-- ---------------------------------------------------------------------------
-- 6) material_qr_kategorien — NEUVE. Une ligne = UNE CATÉGORIE et son
--    réglage « suivi pièce par pièce ».
-- ---------------------------------------------------------------------------
create table if not exists public.material_qr_kategorien (
  kategorie   text primary key,
  einzel_qr   boolean not null default false,
  wer         text,
  gesetzt_am  timestamptz not null default now(),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
comment on table public.material_qr_kategorien is
  'Réglage par catégorie : le suivi se fait pièce par pièce (QR par unité) ou en vrac. Ce réglage change la façon dont tout un pan du Lager est compté.';


-- ---------------------------------------------------------------------------
-- 7) material_journal — NEUVE. Une ligne = UNE ENTRÉE du journal PROPRE du
--    module (`audit`), celui que l écran Material-QR lit.
--    Ce n est PAS event_log : la maison a son journal universel (logEreignis),
--    le module garde le sien — les deux coexistent depuis toujours
--    (repository.js, en-tête l.24). Les recopier l un dans l autre les ferait
--    diverger au premier changement.
-- ---------------------------------------------------------------------------
create table if not exists public.material_journal (
  id             uuid primary key default gen_random_uuid(),
  source_key     text unique,                          -- id KV de l'entrée
  aktion         text not null,
  ziel_id        text,                                 -- id KV de l'objet touché
  material_id    uuid references public.material_katalog (id) on delete set null,
  artikel_key    text,                                 -- artikelId KV, même quand l'article a disparu
  artikel_name   text,
  kategorie      text,
  baustelle_name text,
  menge          numeric,
  wer            text,
  empfaenger     text,
  ma_id          text,
  zustand        text,
  notiz          text,
  pruef_notiz    text,
  grund          text,
  foto_id        text,
  foto_name      text,
  vorher         jsonb,
  nachher        jsonb,
  daten          jsonb,
  geschehen_am   timestamptz not null default now(),
  created_at     timestamptz not null default now()
);
create index if not exists material_journal_zeit_idx    on public.material_journal (geschehen_am desc);
create index if not exists material_journal_ziel_idx    on public.material_journal (ziel_id);
create index if not exists material_journal_artikel_idx on public.material_journal (artikel_key);
comment on table public.material_journal is
  'Journal interne du module Material (KV state:material → audit[]). Append-only côté application : une correction est une NOUVELLE entrée.';


-- ---------------------------------------------------------------------------
-- 8) material_stammdaten_tombstones — NEUVE. Une ligne = UN ARTICLE DE BASE
--    SUPPRIMÉ qu on ne re-sème plus jamais.
--    (Le KV le range dans geloeschteStammdaten[] ; sans lui, le semis des
--    Stammdaten ressuscite l article au prochain chargement.)
-- ---------------------------------------------------------------------------
create table if not exists public.material_stammdaten_tombstones (
  source_key    text primary key,
  geloescht_am  timestamptz not null default now(),
  geloescht_von uuid references public.profiles (id)
);
comment on table public.material_stammdaten_tombstones is
  'Articles Stammdaten supprimés à la main. Leur présence ici INTERDIT au semis de les recréer.';


-- ---------------------------------------------------------------------------
-- 9) durchfuehrung_befunde — NEUVE. Une ligne = LE CONSTAT D UN MITARBEITER
--    SUR UNE SCHICHT : « il est venu » / « il n est pas venu ».
--
--    CLEF DU MÉTIER, lue dans le KV : la clef extérieure est
--    `<semaine>_<namensSchluessel(nom)>` (logic.js dwKey) et la clef
--    intérieure `b<bloc>:t<jour>:p<poste>` (dsKey). Les deux ensemble font
--    l unité : une semaine, un bloc, un jour, un poste, un homme.
--
--    COLLISION SUPPRIMÉE : deux Einsatzplaner constatant deux hommes de deux
--    chantiers différents le même jour écrivaient le MÊME state:durchfuehrung.
--    Et ce blob COMMANDE LA PAIE (woche.js durchfuehrungStatus) : une écriture
--    perdue, c est une Schicht qui se remet à compter toute seule.
--
--    Pas de ligne = « offen ». Remettre à offen SUPPRIME la ligne.
-- ---------------------------------------------------------------------------
create table if not exists public.durchfuehrung_befunde (
  id                uuid primary key default gen_random_uuid(),
  woche_tag         text not null,                     -- week.tag
  block_idx         int  not null,
  tag_idx           int  not null check (tag_idx between 0 and 6),
  pos_idx           int  not null,
  ma_schluessel     text not null,                     -- namensSchluessel(name)
  ma_name           text not null,
  ma_id             text,                              -- maId KV, tel quel
  mitarbeiter_id    uuid references public.mitarbeiter (id),
  schicht_datum     date,
  baustelle_name    text,
  status            public.durchfuehrung_befund not null,
  grund_id          text,
  notiz             text,
  akteur            text not null default 'Einsatzplanung',
  festgestellt_am   timestamptz not null default now(),
  zugeordnet_von    text,                              -- herkunftFelder
  zugeordnet_am     timestamptz,
  schicht_source_key text generated always as
    ('plan:' || woche_tag || ':b' || block_idx::text || ':t' || tag_idx::text) stored,
  schicht_id        uuid references public.schichten (id) on delete set null,
  kv_rest           jsonb not null default '{}'::jsonb,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  created_by        uuid references public.profiles (id),
  -- S-072 : un constat négatif exige son motif, au magasin comme à l'écran.
  constraint durchfuehrung_ausfall_grund check (
    status <> 'nicht_durchgefuehrt'
    or nullif(btrim(coalesce(grund_id, '')), '') is not null
  ),
  unique (woche_tag, block_idx, tag_idx, pos_idx, ma_schluessel)
);
create index if not exists durchfuehrung_befunde_schicht_idx on public.durchfuehrung_befunde (schicht_source_key);
create index if not exists durchfuehrung_befunde_ma_idx      on public.durchfuehrung_befunde (ma_schluessel, schicht_datum desc);
create index if not exists durchfuehrung_befunde_datum_idx   on public.durchfuehrung_befunde (schicht_datum);
comment on column public.durchfuehrung_befunde.schicht_source_key is
  'Troisième couloir honoré : la MÊME adresse que schichten.source_key (planung.js l.161). Le constat et la Schicht se rejoignent sans passer par le KV.';


-- ---------------------------------------------------------------------------
-- 10) einsatz_kontrollen — NEUVE. Une ligne = LA DÉCISION DE CONTRÔLE D UN
--     KASTEN-JOUR : « je valide la situation finale » / « je clôture ».
--     (KV state:elkontrolle, clef pipe `<semaine>|<bloc>|<jour>`.)
--
--     COLLISION SUPPRIMÉE : la clôture d un chantier par un Einsatzleiter et
--     celle d un autre chantier par son collègue, à la même minute, sur le
--     même blob.
-- ---------------------------------------------------------------------------
create table if not exists public.einsatz_kontrollen (
  id                 uuid primary key default gen_random_uuid(),
  woche_tag          text not null,
  block_idx          int  not null,
  tag_idx            int  not null check (tag_idx between 0 and 6),
  status             public.kontroll_entscheidung not null,
  wer                text,
  bemerkung          text,
  entschieden_am     timestamptz not null default now(),
  schicht_source_key text generated always as
    ('plan:' || woche_tag || ':b' || block_idx::text || ':t' || tag_idx::text) stored,
  schicht_id         uuid references public.schichten (id) on delete set null,
  kv_rest            jsonb not null default '{}'::jsonb,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  created_by         uuid references public.profiles (id),
  unique (woche_tag, block_idx, tag_idx)
);
create index if not exists einsatz_kontrollen_schicht_idx on public.einsatz_kontrollen (schicht_source_key);
create index if not exists einsatz_kontrollen_status_idx  on public.einsatz_kontrollen (status);
comment on table public.einsatz_kontrollen is
  'Les quatre premiers KONTROLL_STATUS sont DÉRIVÉS des faits et ne se rangent pas ; seuls « bestaetigt » et « abgeschlossen » sont une décision, donc une ligne.';


-- ---------------------------------------------------------------------------
-- 11) ist_zeiten — NEUVE. Une ligne = L HEURE RÉELLE déclarée pour UN POSTE
--     d UN JOUR. Clef KV : l id d Einsatz `<semaine>_<bloc>_<jour>_<poste>`
--     (woche.js l.385).
--
--     COLLISION SUPPRIMÉE, et c est la pire du groupe : TOUS les Mitarbeiter
--     de la maison saisissent leur heure de fin dans le MÊME state:ist, le
--     même soir, à la même heure. Le blob est réécrit en entier à chaque
--     saisie. C est aussi la clef que `spiegelSchreiben` écrit DIRECTEMENT
--     depuis App.jsx (l.1232), hors de tout repository et hors de sSeriell.
-- ---------------------------------------------------------------------------
create table if not exists public.ist_zeiten (
  id                 uuid primary key default gen_random_uuid(),
  woche_tag          text not null,
  block_idx          int  not null,
  tag_idx            int  not null check (tag_idx between 0 and 6),
  pos_idx            int  not null,
  mitarbeiter_id     uuid references public.mitarbeiter (id),
  ma_name            text,
  von                text,                              -- « HH:MM » tel que saisi
  bis                text,
  status             public.ist_status not null default 'offen',
  motiv              text,                              -- motif d'un refus (App.jsx l.3684)
  plan_minuten       int,                               -- e.net au moment de la saisie
  gemeldet_am        timestamptz not null default now(),
  schicht_source_key text generated always as
    ('plan:' || woche_tag || ':b' || block_idx::text || ':t' || tag_idx::text) stored,
  schicht_id         uuid references public.schichten (id) on delete set null,
  kv_rest            jsonb not null default '{}'::jsonb,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  created_by         uuid references public.profiles (id),
  constraint ist_zeiten_hhmm check (
    (von is null or von ~ '^[0-2][0-9]:[0-5][0-9]$')
    and (bis is null or bis ~ '^[0-2][0-9]:[0-5][0-9]$')
  ),
  constraint ist_zeiten_ablehnung_motiv check (
    status <> 'abgelehnt' or nullif(btrim(coalesce(motiv, '')), '') is not null
  ),
  unique (woche_tag, block_idx, tag_idx, pos_idx)
);
create index if not exists ist_zeiten_schicht_idx on public.ist_zeiten (schicht_source_key);
create index if not exists ist_zeiten_ma_idx      on public.ist_zeiten (mitarbeiter_id, gemeldet_am desc);
create index if not exists ist_zeiten_status_idx  on public.ist_zeiten (status) where status <> 'ok';


-- ---------------------------------------------------------------------------
-- 12) anwesenheit_befunde — NEUVE. Une ligne = LE CONSTAT DE PRÉSENCE d un
--     homme sur un poste d un jour : anwesend / abwesend, par le SAKRA ou par
--     l Einsatzleitung.
--
--     COLLISION SUPPRIMÉE, jamais écrite nulle part jusqu ici : state:anwesen
--     porte DEUX faits sous LA MÊME clef. Le Mitarbeiter y range son propre
--     « unterwegs / vor Ort / Feierabend » (App.jsx l.14201) et le SAKRA y
--     range « anwesend / abwesend » du MÊME poste (l.14235). Le second clic
--     écrase le premier fait, qui n est pas le même fait. Ici : deux tables
--     (§12 et §13), un fait chacune.
--
--     ATTENTION AU CHAMP `name` DU KV : il nomme l AUTEUR du pointage, pas le
--     sujet. Sur la voie du SAKRA, le sujet est k2.name et l auteur est le
--     SAKRA. La colonne s appelle donc `melder`, et le sujet est le poste.
-- ---------------------------------------------------------------------------
create table if not exists public.anwesenheit_befunde (
  id                 uuid primary key default gen_random_uuid(),
  woche_tag          text not null,
  block_idx          int  not null,
  tag_idx            int  not null check (tag_idx between 0 and 6),
  pos_idx            int  not null,
  mitarbeiter_id     uuid references public.mitarbeiter (id),
  ma_name            text,
  status             public.anwesenheit_befund not null,
  grund              text,
  quelle             public.anwesenheit_quelle not null default 'einsatzleitung',
  melder             text,                              -- l'AUTEUR du pointage
  gemeldet_am        timestamptz not null default now(),
  schicht_source_key text generated always as
    ('plan:' || woche_tag || ':b' || block_idx::text || ':t' || tag_idx::text) stored,
  schicht_id         uuid references public.schichten (id) on delete set null,
  kv_rest            jsonb not null default '{}'::jsonb,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  created_by         uuid references public.profiles (id),
  -- S05 : une absence sans motif n'est pas un constat. Le SAKRA, lui, MELDE
  -- sans qualifier (décision 38) — sa voie reconduit le motif déjà écrit et
  -- n'en exige pas de neuf.
  constraint anwesenheit_abwesend_grund check (
    status <> 'abwesend' or quelle = 'sakra'
    or nullif(btrim(coalesce(grund, '')), '') is not null
  ),
  unique (woche_tag, block_idx, tag_idx, pos_idx)
);
create index if not exists anwesenheit_befunde_schicht_idx on public.anwesenheit_befunde (schicht_source_key);
create index if not exists anwesenheit_befunde_ma_idx      on public.anwesenheit_befunde (mitarbeiter_id, gemeldet_am desc);
create index if not exists anwesenheit_befunde_fehlt_idx   on public.anwesenheit_befunde (status) where status = 'abwesend';


-- ---------------------------------------------------------------------------
-- 13) anwesenheit_selbstmeldungen — NEUVE. Une ligne = CE QUE LE MITARBEITER
--     DIT DE LUI-MÊME sur un poste d un jour : unterwegs / vor Ort /
--     Feierabend. L autre moitié de la collision du §12.
-- ---------------------------------------------------------------------------
create table if not exists public.anwesenheit_selbstmeldungen (
  id                 uuid primary key default gen_random_uuid(),
  woche_tag          text not null,
  block_idx          int  not null,
  tag_idx            int  not null check (tag_idx between 0 and 6),
  pos_idx            int  not null,
  mitarbeiter_id     uuid references public.mitarbeiter (id),
  ma_name            text,
  status             public.anwesenheit_selbst not null,
  gemeldet_am        timestamptz not null default now(),
  schicht_source_key text generated always as
    ('plan:' || woche_tag || ':b' || block_idx::text || ':t' || tag_idx::text) stored,
  schicht_id         uuid references public.schichten (id) on delete set null,
  kv_rest            jsonb not null default '{}'::jsonb,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  created_by         uuid references public.profiles (id),
  unique (woche_tag, block_idx, tag_idx, pos_idx)
);
create index if not exists anwesenheit_selbst_schicht_idx on public.anwesenheit_selbstmeldungen (schicht_source_key);
create index if not exists anwesenheit_selbst_ma_idx      on public.anwesenheit_selbstmeldungen (mitarbeiter_id, gemeldet_am desc);


-- ---------------------------------------------------------------------------
-- 14) Triggers techniques de la maison : updated_at + audit de ligne.
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'material_rueckgaben', 'material_vorschlag_entscheidungen',
    'material_qr_kategorien', 'durchfuehrung_befunde', 'einsatz_kontrollen',
    'ist_zeiten', 'anwesenheit_befunde', 'anwesenheit_selbstmeldungen'
  ] loop
    execute format('drop trigger if exists trg_90_updated_at on public.%I', t);
    execute format('create trigger trg_90_updated_at before update on public.%I
                      for each row execute function public.setze_updated_at()', t);
    execute format('drop trigger if exists trg_99_audit on public.%I', t);
    execute format('create trigger trg_99_audit after insert or update or delete on public.%I
                      for each row execute function public.audit_zeile()', t);
  end loop;
end $$;

-- Le journal du module est append-only : une correction est une NOUVELLE
-- entrée (même doctrine que ma_konto_bewegungen, P3).
create or replace function public.material_journal_unveraenderlich()
returns trigger
language plpgsql
as $$
begin
  raise exception 'material_journal ist unveränderlich — Korrektur = neuer Eintrag'
    using errcode = '42501';
end $$;

drop trigger if exists trg_00_unveraenderlich on public.material_journal;
create trigger trg_00_unveraenderlich before update or delete on public.material_journal
  for each row execute function public.material_journal_unveraenderlich();


-- ---------------------------------------------------------------------------
-- 15) Helpers RLS.
--     Le SAKRA n est pas un rôle : c est une fonction portée par la Zuweisung
--     (ist_sakra_funktion, P9l). Sa voie de pointage se juge donc sur la
--     Schicht, par l adresse source_key — le troisième couloir, réutilisé.
-- ---------------------------------------------------------------------------
create or replace function public.ist_sakra_auf_schicht_key(p_key text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.schichten s
    join public.zuweisungen z on z.schicht_id = s.id
    where s.source_key = p_key
      and z.mitarbeiter_id = public.eigene_mitarbeiter_id()
      and public.ist_sakra_funktion(z.funktion)
  )
$$;

grant execute on function public.ist_sakra_auf_schicht_key(text) to authenticated, service_role;


-- ---------------------------------------------------------------------------
-- 16) Droits : deux permissions neuves, posées sur l inventaire des écrans
--     existants (Durchführung, Präsenz-Kontrolle, Kontroll-Abschluss).
--     On n élargit rien : on recopie ce que l app montre déjà.
-- ---------------------------------------------------------------------------
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'durchfuehrung.select'),
  ('geschaeftsfuehrung', 'durchfuehrung.select'),
  ('teamleiter',         'durchfuehrung.select'),
  ('einsatzplaner',      'durchfuehrung.select'),
  ('einsatzleiter',      'durchfuehrung.select'),
  ('statistiker',        'durchfuehrung.select'),
  ('lohn',               'durchfuehrung.select'),
  ('ln_manager',         'durchfuehrung.select'),
  ('verwaltung',         'durchfuehrung.select'),
  ('administrator',      'durchfuehrung.write'),
  ('geschaeftsfuehrung', 'durchfuehrung.write'),
  ('teamleiter',         'durchfuehrung.write'),
  ('einsatzplaner',      'durchfuehrung.write'),
  ('einsatzleiter',      'durchfuehrung.write')
on conflict do nothing;


-- ---------------------------------------------------------------------------
-- 17) RLS — deny by default partout (§3), puis policies ciblées.
-- ---------------------------------------------------------------------------
alter table public.material_rueckgaben                enable row level security;
alter table public.material_vorschlag_entscheidungen  enable row level security;
alter table public.material_qr_kategorien             enable row level security;
alter table public.material_journal                   enable row level security;
alter table public.material_stammdaten_tombstones     enable row level security;
alter table public.durchfuehrung_befunde              enable row level security;
alter table public.einsatz_kontrollen                 enable row level security;
alter table public.ist_zeiten                         enable row level security;
alter table public.anwesenheit_befunde                enable row level security;
alter table public.anwesenheit_selbstmeldungen        enable row level security;

-- material_rueckgaben : le Mitarbeiter DÉPOSE la sienne et la relit ; la
-- Materialwirtschaft (material.status) tranche. Personne d'autre n'écrit.
drop policy if exists material_rueckgaben_select on public.material_rueckgaben;
create policy material_rueckgaben_select on public.material_rueckgaben
  for select to authenticated
  using (
    (select public.authorize('material.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists material_rueckgaben_einreichen on public.material_rueckgaben;
create policy material_rueckgaben_einreichen on public.material_rueckgaben
  for insert to authenticated
  with check (
    mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    and status = 'pruefung'
  );
drop policy if exists material_rueckgaben_pruefen on public.material_rueckgaben;
create policy material_rueckgaben_pruefen on public.material_rueckgaben
  for update to authenticated
  using ((select public.authorize('material.status')))
  with check ((select public.authorize('material.status')));
drop policy if exists material_rueckgaben_loeschen on public.material_rueckgaben;
create policy material_rueckgaben_loeschen on public.material_rueckgaben
  for delete to authenticated
  using ((select public.authorize('material.katalog.write')));

drop policy if exists material_vorschlag_select on public.material_vorschlag_entscheidungen;
create policy material_vorschlag_select on public.material_vorschlag_entscheidungen
  for select to authenticated using ((select public.authorize('material.select')));
drop policy if exists material_vorschlag_schreiben on public.material_vorschlag_entscheidungen;
create policy material_vorschlag_schreiben on public.material_vorschlag_entscheidungen
  for all to authenticated
  using ((select public.authorize('material.status')))
  with check ((select public.authorize('material.status')));

drop policy if exists material_qr_select on public.material_qr_kategorien;
create policy material_qr_select on public.material_qr_kategorien
  for select to authenticated using ((select public.authorize('material.select')));
drop policy if exists material_qr_schreiben on public.material_qr_kategorien;
create policy material_qr_schreiben on public.material_qr_kategorien
  for all to authenticated
  using ((select public.authorize('material.katalog.write')))
  with check ((select public.authorize('material.katalog.write')));

-- Journal : lisible par le module, écrit par lui, JAMAIS modifié (trigger §14).
drop policy if exists material_journal_select on public.material_journal;
create policy material_journal_select on public.material_journal
  for select to authenticated using ((select public.authorize('material.select')));
drop policy if exists material_journal_insert on public.material_journal;
create policy material_journal_insert on public.material_journal
  for insert to authenticated
  with check (
    (select public.authorize('material.planen'))
    or (select public.authorize('material.status'))
    or (select public.authorize('material.katalog.write'))
  );

-- Tombstones : la Materialwirtschaft seule pose et lève une pierre tombale.
drop policy if exists material_tombstones_select on public.material_stammdaten_tombstones;
create policy material_tombstones_select on public.material_stammdaten_tombstones
  for select to authenticated using ((select public.authorize('material.select')));
drop policy if exists material_tombstones_schreiben on public.material_stammdaten_tombstones;
create policy material_tombstones_schreiben on public.material_stammdaten_tombstones
  for all to authenticated
  using ((select public.authorize('material.katalog.write')))
  with check ((select public.authorize('material.katalog.write')));

-- durchfuehrung_befunde : le constat COMMANDE LA PAIE. Lecture large par
-- permission, plus SA propre ligne pour le Mitarbeiter concerné (il ne doit
-- pas découvrir sur sa fiche une Schicht qu'on a cessé de lui payer).
drop policy if exists durchfuehrung_befunde_select on public.durchfuehrung_befunde;
create policy durchfuehrung_befunde_select on public.durchfuehrung_befunde
  for select to authenticated
  using (
    (select public.authorize('durchfuehrung.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists durchfuehrung_befunde_schreiben on public.durchfuehrung_befunde;
create policy durchfuehrung_befunde_schreiben on public.durchfuehrung_befunde
  for all to authenticated
  using ((select public.authorize('durchfuehrung.write')))
  with check ((select public.authorize('durchfuehrung.write')));

drop policy if exists einsatz_kontrollen_select on public.einsatz_kontrollen;
create policy einsatz_kontrollen_select on public.einsatz_kontrollen
  for select to authenticated using ((select public.authorize('durchfuehrung.select')));
drop policy if exists einsatz_kontrollen_schreiben on public.einsatz_kontrollen;
create policy einsatz_kontrollen_schreiben on public.einsatz_kontrollen
  for all to authenticated
  using ((select public.authorize('durchfuehrung.write')))
  with check ((select public.authorize('durchfuehrung.write')));

-- ist_zeiten : le Mitarbeiter saisit SON heure ; l'Einsatzleitung corrige.
drop policy if exists ist_zeiten_select on public.ist_zeiten;
create policy ist_zeiten_select on public.ist_zeiten
  for select to authenticated
  using (
    (select public.authorize('durchfuehrung.select'))
    or (select public.authorize('ln.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists ist_zeiten_eigene on public.ist_zeiten;
create policy ist_zeiten_eigene on public.ist_zeiten
  for insert to authenticated
  with check (mitarbeiter_id = (select public.eigene_mitarbeiter_id()));
drop policy if exists ist_zeiten_eigene_update on public.ist_zeiten;
create policy ist_zeiten_eigene_update on public.ist_zeiten
  for update to authenticated
  using (mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
  with check (mitarbeiter_id = (select public.eigene_mitarbeiter_id()));
drop policy if exists ist_zeiten_leitung on public.ist_zeiten;
create policy ist_zeiten_leitung on public.ist_zeiten
  for all to authenticated
  using ((select public.authorize('durchfuehrung.write')))
  with check ((select public.authorize('durchfuehrung.write')));

-- anwesenheit_befunde : l'Einsatzleitung par permission, le SAKRA par sa
-- FONCTION sur CETTE Schicht — jamais sur une autre.
drop policy if exists anwesenheit_befunde_select on public.anwesenheit_befunde;
create policy anwesenheit_befunde_select on public.anwesenheit_befunde
  for select to authenticated
  using (
    (select public.authorize('durchfuehrung.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    or (select public.ist_sakra_auf_schicht_key(schicht_source_key))
  );
drop policy if exists anwesenheit_befunde_leitung on public.anwesenheit_befunde;
create policy anwesenheit_befunde_leitung on public.anwesenheit_befunde
  for all to authenticated
  using ((select public.authorize('durchfuehrung.write')))
  with check ((select public.authorize('durchfuehrung.write')));
drop policy if exists anwesenheit_befunde_sakra_insert on public.anwesenheit_befunde;
create policy anwesenheit_befunde_sakra_insert on public.anwesenheit_befunde
  for insert to authenticated
  with check (
    quelle = 'sakra'
    and (select public.ist_sakra_auf_schicht_key(schicht_source_key))
  );
drop policy if exists anwesenheit_befunde_sakra_update on public.anwesenheit_befunde;
create policy anwesenheit_befunde_sakra_update on public.anwesenheit_befunde
  for update to authenticated
  using ((select public.ist_sakra_auf_schicht_key(schicht_source_key)))
  with check (
    quelle = 'sakra'
    and (select public.ist_sakra_auf_schicht_key(schicht_source_key))
  );

-- anwesenheit_selbstmeldungen : SA ligne, et rien d'autre.
drop policy if exists anwesenheit_selbst_select on public.anwesenheit_selbstmeldungen;
create policy anwesenheit_selbst_select on public.anwesenheit_selbstmeldungen
  for select to authenticated
  using (
    (select public.authorize('durchfuehrung.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists anwesenheit_selbst_eigene on public.anwesenheit_selbstmeldungen;
create policy anwesenheit_selbst_eigene on public.anwesenheit_selbstmeldungen
  for all to authenticated
  using (mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
  with check (mitarbeiter_id = (select public.eigene_mitarbeiter_id()));


-- ---------------------------------------------------------------------------
-- 18) GRANTs. Style maison : privilèges SQL larges pour authenticated, la RLS
--     fait autorité. anon : rien (et les révocations de 20260827 tiennent).
-- ---------------------------------------------------------------------------
grant select, insert, update, delete on
  public.material_rueckgaben,
  public.material_vorschlag_entscheidungen,
  public.material_qr_kategorien,
  public.material_stammdaten_tombstones,
  public.durchfuehrung_befunde,
  public.einsatz_kontrollen,
  public.ist_zeiten,
  public.anwesenheit_befunde,
  public.anwesenheit_selbstmeldungen
to authenticated;

grant select, insert on public.material_journal to authenticated;

revoke all on public.material_rueckgaben,
               public.material_vorschlag_entscheidungen,
               public.material_qr_kategorien,
               public.material_journal,
               public.material_stammdaten_tombstones,
               public.durchfuehrung_befunde,
               public.einsatz_kontrollen,
               public.ist_zeiten,
               public.anwesenheit_befunde,
               public.anwesenheit_selbstmeldungen
from anon;

grant all on all tables in schema public to service_role;


-- ===========================================================================
-- 19) REPRISE — deux fonctions, service_role SEULEMENT, idempotentes,
--     REJOUABLES, et qui NE SONT PAS APPELÉES par cette migration.
-- ===========================================================================

-- 19.a) Material. Lit app_state['state:material'] et déverse les sept
--       tableaux du blob dans leurs sept tables.
create or replace function public.reprise_material_aus_kv()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v          jsonb;
  v_doppelt  text;
  n_art int; n_bew int; n_rg int; n_vs int; n_qr int; n_jn int; n_tb int;
begin
  select value::jsonb into v from public.app_state where key = 'state:material';
  if v is null then
    return jsonb_build_object('quelle', 'state:material', 'gefunden', false);
  end if;

  -- GARDE, et elle refuse au lieu de fusionner en silence : material_katalog
  -- identifie un article par son NOM (unique, P1), le KV par son ID. Deux
  -- articles KV de même nom ne peuvent pas coexister — c'est un arbitrage
  -- humain, pas une décision de migration.
  select string_agg(nm, ', ') into v_doppelt from (
    select lower(btrim(a->>'name')) as nm
    from jsonb_array_elements(public.als_array(v->'inventar')) a
    group by 1 having count(*) > 1
  ) d;
  if v_doppelt is not null then
    raise exception 'Reprise Material abgebrochen — derselbe Artikelname mehrfach im KV: % (material_katalog.name ist unique)', v_doppelt
      using errcode = '23505';
  end if;

  -- 1) Les articles que le planning avait déjà créés PAR LEUR NOM reçoivent
  --    l'identité KV : sans cela l'upsert par source_key buterait sur le nom.
  update public.material_katalog k
     set source_key = a->>'id'
    from jsonb_array_elements(public.als_array(v->'inventar')) a
   where k.source_key is null
     and lower(btrim(k.name)) = lower(btrim(a->>'name'));

  -- 2) L'inventaire.
  insert into public.material_katalog as k
    (source_key, name, einheit, min_bestand, aktiv, kategorie, gruppe,
     bestand_gesamt, preis, standort, notiz, lager, qr_anzahl, stammdatum,
     kv_erstellt_am)
  select a->>'id',
         btrim(a->>'name'),
         coalesce(nullif(btrim(coalesce(a->>'einheit', '')), ''), 'Stück'),
         coalesce(nullif(a->>'mindest', '')::numeric, 0),
         true,
         nullif(btrim(coalesce(a->>'kategorie', '')), ''),
         nullif(btrim(coalesce(a->>'gruppe', '')), ''),
         coalesce(nullif(a->>'bestand', '')::numeric, 0),
         coalesce(nullif(a->>'preis', '')::numeric, 0),
         nullif(btrim(coalesce(a->>'standort', '')), ''),
         nullif(btrim(coalesce(a->>'notiz', '')), ''),
         nullif(btrim(coalesce(a->>'lager', '')), ''),
         nullif(a->>'qrAnzahl', '')::numeric,
         coalesce((a->>'stammdatum')::boolean, false),
         nullif(a->>'createdAt', '')::timestamptz
  from jsonb_array_elements(public.als_array(v->'inventar')) a
  on conflict (source_key) do update set
    name = excluded.name, einheit = excluded.einheit,
    min_bestand = excluded.min_bestand, kategorie = excluded.kategorie,
    gruppe = excluded.gruppe, bestand_gesamt = excluded.bestand_gesamt,
    preis = excluded.preis, standort = excluded.standort, notiz = excluded.notiz,
    lager = excluded.lager, qr_anzahl = excluded.qr_anzahl,
    stammdatum = excluded.stammdatum, updated_at = now();
  get diagnostics n_art = row_count;

  -- 3) Les mouvements. Le nom de chantier est conservé TEL QUEL ; la FK n'est
  --    posée que lorsqu'elle se résout — un chantier introuvable ne fait pas
  --    perdre le mouvement.
  insert into public.material_bewegungen as b
    (source_key, material_id, baustelle_id, baustelle_name, typ, richtung,
     menge, wer, empfaenger, empfaenger_id, empfaenger_geplant,
     abweichung_grund, einheit_nr, foto_id, foto_name, uebergabe_art, zustand,
     geplant_fuer, grund, notiz, quelle, transfer_id, von_baustelle,
     nach_baustelle, absender, annahme, menge_erhalten, menge_abgelehnt,
     empfang_bestaetigt, empfang_zustand, empfang_maengel, empfang_notiz,
     empfang_foto_id, annahme_von, erste_annahme, erste_menge_erhalten,
     annahme_korrigiert_von, annahme_korrigiert_grund, storniert,
     storniert_von, storniert_ts, storno_von, fehlgeschlagen, fehlschlag_von,
     rueckgabe_id, rueckgabe_eingereicht_ts, pruefer, pruef_notiz, pruef_ts,
     freigegeben_von, gebucht_am, kv_rest)
  select bw->>'id', k.id, bs.id,
         nullif(btrim(coalesce(bw->>'baustelle', '')), ''),
         (case when bw->>'typ' in ('ausgabe','rueckgabe','transfer','verlust','schaden')
               then bw->>'typ' else 'ausgabe' end)::public.material_bewegung_typ,
         (case when bw->>'typ' = 'rueckgabe' then 'rueck' else 'hin' end)::public.material_richtung,
         coalesce(nullif(bw->>'menge', '')::numeric, 1),
         nullif(btrim(coalesce(bw->>'wer', '')), ''),
         nullif(btrim(coalesce(bw->>'empfaenger', '')), ''),
         nullif(btrim(coalesce(bw->>'empfaengerId', '')), ''),
         nullif(btrim(coalesce(bw->>'empfaengerGeplant', '')), ''),
         nullif(btrim(coalesce(bw->>'abweichungGrund', '')), ''),
         nullif(bw->>'einheitNr', '')::int,
         nullif(bw->>'fotoId', ''), nullif(bw->>'fotoName', ''),
         coalesce(nullif(bw->>'uebergabeArt', ''), 'direkt'),
         coalesce(nullif(bw->>'zustand', ''), 'einsatzbereit'),
         nullif(bw->>'geplantFuer', '')::date,
         nullif(btrim(coalesce(bw->>'grund', '')), ''),
         nullif(btrim(coalesce(bw->>'notiz', '')), ''),
         nullif(bw->>'quelle', ''), nullif(bw->>'transferId', ''),
         nullif(btrim(coalesce(bw->>'vonBaustelle', '')), ''),
         nullif(btrim(coalesce(bw->>'nachBaustelle', '')), ''),
         nullif(btrim(coalesce(bw->>'absender', '')), ''),
         nullif(bw->>'annahme', '')::public.material_annahme,
         nullif(bw->>'mengeErhalten', '')::numeric,
         nullif(bw->>'mengeAbgelehnt', '')::numeric,
         (bw->>'empfangBestaetigt')::boolean,
         nullif(bw->>'empfangZustand', ''), nullif(bw->>'empfangMaengel', ''),
         nullif(bw->>'empfangNotiz', ''), nullif(bw->>'empfangFotoId', ''),
         nullif(bw->>'annahmeVon', ''),
         nullif(bw->>'ersteAnnahme', '')::public.material_annahme,
         nullif(bw->>'ersteMengeErhalten', '')::numeric,
         nullif(bw->>'annahmeKorrigiertVon', ''),
         nullif(bw->>'annahmeKorrigiertGrund', ''),
         coalesce((bw->>'storniert')::boolean, false),
         nullif(bw->>'storniertVon', ''),
         nullif(bw->>'storniertTs', '')::timestamptz,
         nullif(bw->>'stornoVon', ''),
         coalesce((bw->>'fehlgeschlagen')::boolean, false),
         nullif(bw->>'fehlschlagVon', ''),
         nullif(bw->>'rueckgabeId', ''),
         nullif(bw->>'rueckgabeEingereichtTs', '')::timestamptz,
         nullif(bw->>'pruefer', ''), nullif(bw->>'pruefNotiz', ''),
         nullif(bw->>'pruefTs', '')::timestamptz,
         nullif(bw->>'freigegebenVon', ''),
         nullif(bw->>'ts', '')::timestamptz,
         bw - array['id','artikelId','typ','menge','baustelle','wer','empfaenger',
                    'empfaengerId','empfaengerGeplant','abweichungGrund','einheitNr',
                    'fotoId','fotoName','uebergabeArt','zustand','geplantFuer','grund',
                    'notiz','quelle','transferId','vonBaustelle','nachBaustelle',
                    'absender','annahme','mengeErhalten','mengeAbgelehnt',
                    'empfangBestaetigt','empfangZustand','empfangMaengel',
                    'empfangNotiz','empfangFotoId','annahmeVon','ersteAnnahme',
                    'ersteMengeErhalten','annahmeKorrigiertVon','annahmeKorrigiertGrund',
                    'storniert','storniertVon','storniertTs','stornoVon',
                    'fehlgeschlagen','fehlschlagVon','rueckgabeId',
                    'rueckgabeEingereichtTs','pruefer','pruefNotiz','pruefTs',
                    'freigegebenVon','ts']
  from jsonb_array_elements(public.als_array(v->'bewegungen')) bw
  join public.material_katalog k on k.source_key = bw->>'artikelId'
  left join public.baustellen bs
         on lower(btrim(bs.name)) = lower(btrim(coalesce(bw->>'baustelle', '')))
        and bs.deleted_at is null
  on conflict (source_key) do nothing;
  get diagnostics n_bew = row_count;

  -- 4) Les demandes de restitution.
  insert into public.material_rueckgaben as r
    (source_key, material_id, baustelle_id, baustelle_name, menge, einheit_nr,
     ma_id, mitarbeiter_id, ma_name, foto_id, foto_name, zustand, notiz,
     status, pruefer, pruef_notiz, pruef_ts, kv_erstellt_am, kv_rest)
  select rg->>'id', k.id, bs.id, btrim(rg->>'baustelle'),
         coalesce(nullif(rg->>'menge', '')::numeric, 1),
         nullif(rg->>'einheitNr', '')::int,
         nullif(rg->>'maId', ''), ma.id, btrim(rg->>'maName'),
         rg->>'fotoId', nullif(rg->>'fotoName', ''),
         coalesce(nullif(rg->>'zustand', ''), 'einsatzbereit'),
         nullif(rg->>'notiz', ''),
         coalesce(nullif(rg->>'status', ''), 'pruefung')::public.material_rueckgabe_status,
         nullif(rg->>'pruefer', ''), nullif(rg->>'pruefNotiz', ''),
         nullif(rg->>'pruefTs', '')::timestamptz,
         nullif(rg->>'createdAt', '')::timestamptz,
         rg - array['id','artikelId','baustelle','menge','einheitNr','maId','maName',
                    'fotoId','fotoName','zustand','notiz','status','pruefer',
                    'pruefNotiz','pruefTs','createdAt']
  from jsonb_array_elements(public.als_array(v->'rueckgaben')) rg
  join public.material_katalog k on k.source_key = rg->>'artikelId'
  left join public.baustellen bs
         on lower(btrim(bs.name)) = lower(btrim(coalesce(rg->>'baustelle', '')))
        and bs.deleted_at is null
  left join public.mitarbeiter ma
         on lower(btrim(ma.name)) = lower(btrim(coalesce(rg->>'maName', '')))
        and ma.deleted_at is null
  on conflict (source_key) do nothing;
  get diagnostics n_rg = row_count;

  -- 5) Les décisions du radar.
  insert into public.material_vorschlag_entscheidungen as e
    (vorschlag_key, status, wer, notiz, entschieden_am)
  select kv.key,
         (kv.value::jsonb ->>'status')::public.material_entscheidung,
         nullif(kv.value::jsonb ->>'wer', ''), nullif(kv.value::jsonb ->>'notiz', ''),
         coalesce(nullif(kv.value::jsonb ->>'ts', '')::timestamptz, now())
  from jsonb_each(public.als_objekt(v->'vorschlagEntscheidungen')) kv
  where kv.value::jsonb ->>'status' in ('akzeptiert', 'abgelehnt')
  on conflict (vorschlag_key) do update set
    status = excluded.status, wer = excluded.wer, notiz = excluded.notiz,
    entschieden_am = excluded.entschieden_am, updated_at = now();
  get diagnostics n_vs = row_count;

  -- 6) Le réglage QR par catégorie.
  insert into public.material_qr_kategorien as q (kategorie, einzel_qr)
  select kv.key, coalesce((kv.value)::text::boolean, false)
  from jsonb_each(public.als_objekt(v->'qrEinzelKategorien')) kv
  on conflict (kategorie) do update set
    einzel_qr = excluded.einzel_qr, updated_at = now();
  get diagnostics n_qr = row_count;

  -- 7) Le journal interne.
  insert into public.material_journal as j
    (source_key, aktion, ziel_id, material_id, artikel_key, artikel_name,
     kategorie, baustelle_name, menge, wer, empfaenger, ma_id, zustand, notiz,
     pruef_notiz, grund, foto_id, foto_name, vorher, nachher, daten,
     geschehen_am)
  select a->>'id', coalesce(nullif(a->>'aktion', ''), 'unbekannt'),
         nullif(a->>'zielId', ''), k.id, nullif(a->>'artikelId', ''),
         nullif(a->>'artikel', ''), nullif(a->>'kategorie', ''),
         nullif(btrim(coalesce(a->>'baustelle', '')), ''),
         nullif(a->>'menge', '')::numeric,
         nullif(a->>'wer', ''), nullif(a->>'empfaenger', ''),
         nullif(a->>'maId', ''), nullif(a->>'zustand', ''),
         nullif(a->>'notiz', ''), nullif(a->>'pruefNotiz', ''),
         nullif(a->>'grund', ''), nullif(a->>'fotoId', ''),
         nullif(a->>'fotoName', ''),
         a->'vorher', a->'nachher', a->'daten',
         coalesce(nullif(a->>'ts', '')::timestamptz, now())
  from jsonb_array_elements(public.als_array(v->'audit')) a
  left join public.material_katalog k on k.source_key = a->>'artikelId'
  on conflict (source_key) do nothing;
  get diagnostics n_jn = row_count;

  -- 8) Les pierres tombales des Stammdaten.
  insert into public.material_stammdaten_tombstones (source_key)
  select t.value::jsonb #>> '{}'
  from jsonb_array_elements(public.als_array(v->'geloeschteStammdaten')) t
  on conflict (source_key) do nothing;
  get diagnostics n_tb = row_count;

  return jsonb_build_object(
    'quelle', 'state:material', 'gefunden', true,
    'artikel', n_art, 'bewegungen', n_bew, 'rueckgaben', n_rg,
    'vorschlaege', n_vs, 'qr_kategorien', n_qr, 'journal', n_jn,
    'tombstones', n_tb);
end $$;

revoke execute on function public.reprise_material_aus_kv() from public;
grant  execute on function public.reprise_material_aus_kv() to service_role;


-- 19.b) Durchführung, Kontrolle, Ist-Zeiten, Anwesenheit.
--       Les clefs composées du KV se DÉFONT ici, une fois, proprement :
--         durchfuehrung : '<semaine>_<nomclef>' × 'b<bloc>:t<jour>:p<poste>'
--         elkontrolle   : '<semaine>|<bloc>|<jour>'
--         ist / anwesen : '<semaine>_<bloc>_<jour>_<poste>'
--       Une clef qui ne se lit pas est IGNORÉE et COMPTÉE, jamais devinée.
create or replace function public.reprise_durchfuehrung_aus_kv()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v jsonb;
  n_df int := 0; n_ek int := 0; n_ist int := 0; n_anw int := 0; n_sm int := 0;
  n_unlesbar int := 0;
begin
  -- 1) state:durchfuehrung
  select value::jsonb into v from public.app_state where key = 'state:durchfuehrung';
  if v is not null then
    insert into public.durchfuehrung_befunde as d
      (woche_tag, block_idx, tag_idx, pos_idx, ma_schluessel, ma_name, ma_id,
       mitarbeiter_id, status, grund_id, notiz, akteur, festgestellt_am,
       zugeordnet_von, zugeordnet_am, schicht_id, kv_rest)
    select x.woche, x.bl, x.tg, x.po, x.maschl,
           coalesce(nullif(x.eintrag->>'maName', ''), x.maschl),
           nullif(x.eintrag->>'maId', ''), ma.id,
           (x.eintrag->>'st')::public.durchfuehrung_befund,
           nullif(btrim(coalesce(x.eintrag->>'grundId', '')), ''),
           nullif(x.eintrag->>'notiz', ''),
           coalesce(nullif(x.eintrag->>'akteur', ''), 'Einsatzplanung'),
           coalesce(nullif(x.eintrag->>'ts', '')::timestamptz, now()),
           nullif(x.eintrag->>'zugeordnetVon', ''),
           nullif(x.eintrag->>'zugeordnetAm', '')::timestamptz,
           s.id,
           x.eintrag - array['st','ts','akteur','grundId','notiz','maId','maName',
                            'zugeordnetVon','zugeordnetAm']
    from (
      select substring(aussen.key from '^(.*)_[^_]*$')                    as woche,
             substring(aussen.key from '_([^_]*)$')                       as maschl,
             (regexp_match(innen.key, '^b(\d+):t(\d+):p(\d+)$'))[1]::int  as bl,
             (regexp_match(innen.key, '^b(\d+):t(\d+):p(\d+)$'))[2]::int  as tg,
             (regexp_match(innen.key, '^b(\d+):t(\d+):p(\d+)$'))[3]::int  as po,
             innen.value                                                  as eintrag
      from jsonb_each(v) aussen
      cross join lateral jsonb_each(public.als_objekt(aussen.value::jsonb ->'schichten')) innen
      where innen.key ~ '^b\d+:t\d+:p\d+$'
        and innen.value::jsonb ->>'st' in ('durchgefuehrt', 'nicht_durchgefuehrt')
    ) x
    left join public.mitarbeiter ma on ma.source_key = 'ma:' || x.maschl and ma.deleted_at is null
    left join public.schichten  s  on s.source_key = 'plan:' || x.woche || ':b' || x.bl::text || ':t' || x.tg::text
    on conflict (woche_tag, block_idx, tag_idx, pos_idx, ma_schluessel) do update set
      status = excluded.status, grund_id = excluded.grund_id,
      notiz = excluded.notiz, akteur = excluded.akteur,
      festgestellt_am = excluded.festgestellt_am, updated_at = now();
    get diagnostics n_df = row_count;
  end if;

  -- 2) state:elkontrolle
  select value::jsonb into v from public.app_state where key = 'state:elkontrolle';
  if v is not null then
    insert into public.einsatz_kontrollen as e
      (woche_tag, block_idx, tag_idx, status, wer, bemerkung, entschieden_am,
       schicht_id, kv_rest)
    select x.woche, x.bl, x.tg,
           (x.eintrag->>'status')::public.kontroll_entscheidung,
           nullif(x.eintrag->>'wer', ''), nullif(x.eintrag->>'bemerkung', ''),
           coalesce(nullif(x.eintrag->>'ts', '')::timestamptz, now()),
           s.id,
           x.eintrag - array['status','wer','bemerkung','ts']
    from (
      select split_part(kv.key, '|', 1)        as woche,
             split_part(kv.key, '|', 2)::int   as bl,
             split_part(kv.key, '|', 3)::int   as tg,
             kv.value                          as eintrag
      from jsonb_each(v) kv
      where kv.key ~ '^[^|]+\|\d+\|\d+$'
        and kv.value::jsonb ->>'status' in ('bestaetigt', 'abgeschlossen')
    ) x
    left join public.schichten s
           on s.source_key = 'plan:' || x.woche || ':b' || x.bl::text || ':t' || x.tg::text
    on conflict (woche_tag, block_idx, tag_idx) do update set
      status = excluded.status, wer = excluded.wer,
      bemerkung = excluded.bemerkung, entschieden_am = excluded.entschieden_am,
      updated_at = now();
    get diagnostics n_ek = row_count;
  end if;

  -- 3) state:ist
  select value::jsonb into v from public.app_state where key = 'state:ist';
  if v is not null then
    insert into public.ist_zeiten as i
      (woche_tag, block_idx, tag_idx, pos_idx, von, bis, status, motiv,
       plan_minuten, gemeldet_am, schicht_id, kv_rest)
    select x.woche, x.bl, x.tg, x.po,
           nullif(x.eintrag->>'von', ''), nullif(x.eintrag->>'bis', ''),
           coalesce(nullif(x.eintrag->>'st', ''), 'offen')::public.ist_status,
           nullif(x.eintrag->>'motiv', ''),
           nullif(x.eintrag->>'plan', '')::int,
           coalesce(nullif(x.eintrag->>'ts', '')::timestamptz, now()),
           s.id,
           x.eintrag - array['von','bis','st','motiv','plan','ts']
    from (
      select (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[1]      as woche,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[2]::int as bl,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[3]::int as tg,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[4]::int as po,
             kv.value                                                    as eintrag
      from jsonb_each(v) kv
      where kv.key ~ '^.*_\d+_\d+_\d+$'
        and jsonb_typeof(kv.value::jsonb) = 'object'
    ) x
    left join public.schichten s
           on s.source_key = 'plan:' || x.woche || ':b' || x.bl::text || ':t' || x.tg::text
    on conflict (woche_tag, block_idx, tag_idx, pos_idx) do update set
      von = excluded.von, bis = excluded.bis, status = excluded.status,
      motiv = excluded.motiv, plan_minuten = excluded.plan_minuten,
      gemeldet_am = excluded.gemeldet_am, updated_at = now();
    get diagnostics n_ist = row_count;
  end if;

  -- 4) state:anwesen — LE BLOB SE COUPE EN DEUX, selon le fait qu'il porte.
  select value::jsonb into v from public.app_state where key = 'state:anwesen';
  if v is not null then
    -- 4.a) le constat (SAKRA / Einsatzleitung)
    insert into public.anwesenheit_befunde as a
      (woche_tag, block_idx, tag_idx, pos_idx, status, grund, quelle, melder,
       gemeldet_am, schicht_id, kv_rest)
    select x.woche, x.bl, x.tg, x.po,
           x.st::public.anwesenheit_befund,
           nullif(x.eintrag->>'grund', ''),
           (case when x.eintrag->>'von' = 'sakra' then 'sakra' else 'einsatzleitung' end)::public.anwesenheit_quelle,
           nullif(x.eintrag->>'name', ''),
           coalesce(nullif(x.eintrag->>'ts', '')::timestamptz, now()),
           s.id,
           x.eintrag - array['st','ts','name','von','grund']
    from (
      select (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[1]      as woche,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[2]::int as bl,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[3]::int as tg,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[4]::int as po,
             case when jsonb_typeof(kv.value::jsonb) = 'object' then kv.value::jsonb ->>'st'
                  else kv.value::jsonb #>> '{}' end                             as st,
             case when jsonb_typeof(kv.value::jsonb) = 'object' then kv.value::jsonb
                  else '{}'::jsonb end                                   as eintrag
      from jsonb_each(v) kv
      where kv.key ~ '^.*_\d+_\d+_\d+$'
    ) x
    left join public.schichten s
           on s.source_key = 'plan:' || x.woche || ':b' || x.bl::text || ':t' || x.tg::text
    where x.st in ('anwesend', 'abwesend')
    on conflict (woche_tag, block_idx, tag_idx, pos_idx) do update set
      status = excluded.status, grund = excluded.grund,
      quelle = excluded.quelle, melder = excluded.melder,
      gemeldet_am = excluded.gemeldet_am, updated_at = now();
    get diagnostics n_anw = row_count;

    -- 4.b) la parole du Mitarbeiter sur lui-même
    insert into public.anwesenheit_selbstmeldungen as a
      (woche_tag, block_idx, tag_idx, pos_idx, ma_name, mitarbeiter_id, status,
       gemeldet_am, schicht_id, kv_rest)
    select x.woche, x.bl, x.tg, x.po,
           nullif(x.eintrag->>'name', ''), ma.id,
           x.st::public.anwesenheit_selbst,
           coalesce(nullif(x.eintrag->>'ts', '')::timestamptz, now()),
           s.id,
           x.eintrag - array['st','ts','name','von','grund']
    from (
      select (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[1]      as woche,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[2]::int as bl,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[3]::int as tg,
             (regexp_match(kv.key, '^(.*)_(\d+)_(\d+)_(\d+)$'))[4]::int as po,
             case when jsonb_typeof(kv.value::jsonb) = 'object' then kv.value::jsonb ->>'st'
                  else kv.value::jsonb #>> '{}' end                             as st,
             case when jsonb_typeof(kv.value::jsonb) = 'object' then kv.value::jsonb
                  else '{}'::jsonb end                                   as eintrag
      from jsonb_each(v) kv
      where kv.key ~ '^.*_\d+_\d+_\d+$'
    ) x
    left join public.mitarbeiter ma
           on lower(btrim(ma.name)) = lower(btrim(coalesce(x.eintrag->>'name', '')))
          and ma.deleted_at is null
    left join public.schichten s
           on s.source_key = 'plan:' || x.woche || ':b' || x.bl::text || ':t' || x.tg::text
    where x.st in ('unterwegs', 'vorort', 'feierabend')
    on conflict (woche_tag, block_idx, tag_idx, pos_idx) do update set
      status = excluded.status, ma_name = excluded.ma_name,
      gemeldet_am = excluded.gemeldet_am, updated_at = now();
    get diagnostics n_sm = row_count;

    select count(*) into n_unlesbar
    from jsonb_each(v) kv
    where kv.key !~ '^.*_\d+_\d+_\d+$';
  end if;

  return jsonb_build_object(
    'durchfuehrung_befunde', n_df, 'einsatz_kontrollen', n_ek,
    'ist_zeiten', n_ist, 'anwesenheit_befunde', n_anw,
    'anwesenheit_selbstmeldungen', n_sm,
    'anwesen_schluessel_unlesbar', n_unlesbar);
end $$;

revoke execute on function public.reprise_durchfuehrung_aus_kv() from public;
grant  execute on function public.reprise_durchfuehrung_aus_kv() to service_role;


-- ---------------------------------------------------------------------------
-- 20) Le drapeau. RIEN N EST BASCULÉ ICI.
--     La bascule et le retour en arrière tiennent tous les deux dans une
--     ligne, à jouer SÉPARÉMENT et seulement après la reprise et la relecture
--     à l écran :
--
--       -- basculer la lecture du domaine material vers les tables :
--       update public.app_config
--          set value = jsonb_set(coalesce(value, '{}'::jsonb), '{material}', '"tables"'),
--              geaendert_am = now()
--        where key = 'read_from';
--
--       -- RETOUR EN ARRIÈRE, le même geste à l'envers :
--       update public.app_config
--          set value = jsonb_set(coalesce(value, '{}'::jsonb), '{material}', '"kv"'),
--              geaendert_am = now()
--        where key = 'read_from';
--
--     Il n existe AUCUN domaine « durchfuehrung » dans read_from aujourd hui :
--     le constat, le contrôle, les Ist-Zeiten et la présence n ont jamais eu
--     de drapeau. En ouvrir un est une décision d application, pas de schéma —
--     ce fichier ne l invente pas.
-- ---------------------------------------------------------------------------
insert into public.app_config (key, value)
values ('read_from', '{}'::jsonb)
on conflict (key) do nothing;