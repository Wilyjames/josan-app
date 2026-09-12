-- =============================================================================
-- 20260912130000_lohn_buero_prozesstabellen.sql
-- Groupe LOHN & BÜRO — onze couloirs KV deviennent seize tables de processus.
-- =============================================================================
-- Ordre de Wilfrid : « il faut que chaque prossessus a sa propre table » et
-- « il ne doit plus avoir de probleme de collision ».
--
-- LES ONZE COULOIRS COUVERTS ICI (ce sont EXACTEMENT les onze clefs que
-- `public.app_state_ist_lohn` nomme depuis le 13.08 — `state:lohn%` plus
-- `state:nachweis`, `state:buero`, `state:buerokonfig`, `state:bueroabschluss`,
-- `state:lohnklaerung`) :
--
--   state:lohn            → lohn_abrechnungen
--   state:lohnabschluss   → lohn_abrechnungsstand
--   state:lohnkonfig      → lohn_konfig
--   state:lohnsaetze      → lohn_stundensaetze, lohn_funktionszusaetze,
--                           lohn_zuschlagsregeln, lohn_feiertage, lohn_vma_regeln
--   state:lohnfreigabe    → lohn_freigaben
--   state:lohnklaerung    → lohn_klaerungsfaelle
--   state:lohnexporte     → lohn_exporte
--   state:nachweis        → lohn_nachweis_azk
--   state:buero           → buero_zeiten
--   state:buerokonfig     → buero_konditionen
--   state:bueroabschluss  → buero_monatsabschluss + buero_abschluss_verlauf
--
-- POURQUOI SEIZE ET PAS ONZE. Donner un nom de table à une clef ne supprime
-- aucune collision : une table qui reçoit UNE ligne portant tout le domaine
-- est le même blob avec un autre nom. Trois clefs portaient plusieurs
-- processus sous un seul toit, et elles se scindent :
--   · `state:lohnsaetze` porte QUATRE barèmes indépendants (`loehne`,
--     `funktionsZusaetze`, `zuschlaege.regeln`, `zuschlaege.feiertage`, `vma`) —
--     régler le Nachtzuschlag réécrivait le salaire horaire de chacun ;
--   · `state:bueroabschluss` porte la clôture d'un mois ET son `verlauf`
--     (tableau interne : deux poses simultanées s'écrasent dans la ligne) ;
--   · `state:lohn` mêlait la pièce de paie et son état de libération.
--
-- CE QUE LA MAISON A TRANCHÉ ET QUI NE BOUGE PAS ICI (Wortlaut n°143) :
-- la paie du BUREAU est séparée de celle du CHANTIER. Deux Nachweise, deux
-- DATEV, deux AZK — et « un jour de congé ne compte jamais deux fois ». Cette
-- phrase devient une PORTE, pas un commentaire : `buero_tag_nicht_doppelt`
-- (§8) refuse une journée d'absence au bureau quand le même homme est déjà
-- porté sur une Schicht ce jour-là.
--
-- CE QUE CETTE MIGRATION NE FAIT PAS : elle ne bascule RIEN.
-- `app_config.read_from` garde `"lohn":"kv"` et reçoit `"buero":"kv"`. L'app
-- continue de lire et d'écrire `app_state`, à la lettre. Les tables naissent
-- vides, la reprise (§10) est idempotente et rejouable, et le retour arrière
-- est une seule ligne de JSON (§11).
-- =============================================================================


-- ---------------------------------------------------------------------------
-- 1) Enums — les vocabulaires que le code porte déjà, mot pour mot.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.lohn_freigabe_status as enum (
  'freigegeben',      -- lohn/repository.js#FREIGEGEBEN
  'zurückgenommen'    -- lohn/repository.js#ZURUECKGENOMMEN
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.lohn_klaerung_status as enum (
  'Klärung erforderlich',
  'Frage gesendet',
  'Antwort erhalten',
  'geklärt',
  'für Lohn freigegeben'
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.lohn_satz_art as enum (
  'grundlohn',        -- loehne[maId].std
  'funktionssatz',    -- loehne[maId][<Funktion>] — taux FIXE qui écrase la composition
  'eigener_zusatz'    -- loehne[maId].zusaetze[<code>] — le ± propre à cet homme
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.vma_modus as enum ('hinweis', 'auszahlung');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.lohn_export_stand as enum ('aktuell', 'archiviert');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.lohn_export_kanal as enum ('baustelle', 'buero');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.buero_lohn_modus as enum ('stunden', 'fix');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.buero_zeit_kategorie as enum (
  'arbeit', 'urlaub', 'krank', 'feiertag', 'ausfall'
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.monatsstand as enum ('offen', 'geschlossen');
exception when duplicate_object then null; end $$;


-- ---------------------------------------------------------------------------
-- 2) Le pont vers la fiche Mitarbeiter.
--
--    Les clefs KV nomment l'homme par `maId` — l'id du blob `app:stammdaten`,
--    qui n'est PAS un uuid. `mitarbeiter.source_key` est le pont que la maison
--    a posé pour ça (20260717000002, §6). Chaque table de ce fichier porte donc
--    DEUX colonnes : `mitarbeiter_ref` (l'id KV, celle qui fait l'unicité, car
--    c'est celle que l'app écrit aujourd'hui) et `mitarbeiter_id` (le lien
--    propre, posé quand la fiche existe). Une ligne dont l'homme est inconnu
--    de `mitarbeiter` se reprend quand même : on ne perd pas un salaire parce
--    qu'une fiche manque.
--
--    `state:lohnabschluss` est le seul couloir dont la clef peut être un NOM
--    (App.jsx:10787 : `maByName(sd,name)?.id || name`) — d'où la branche nom.
-- ---------------------------------------------------------------------------
create or replace function public.lohn_ma_uuid(p_ref text)
returns uuid
language sql stable
security definer set search_path = public, pg_temp
as $$
  with r as (select nullif(btrim(p_ref), '') as ref)
  select m.id
    from public.mitarbeiter m, r
   where r.ref is not null
     and (m.source_key = r.ref or m.id::text = r.ref or lower(m.name) = lower(r.ref))
   order by (m.source_key = r.ref) desc,
            (m.id::text   = r.ref) desc,
            m.deleted_at nulls first
   limit 1;
$$;
comment on function public.lohn_ma_uuid(text) is
  'Pont maId (KV) → mitarbeiter.id : source_key, puis id, puis nom (state:lohnabschluss).';

-- Le mois de la maison, partout la même forme : JJJJ-MM, mois 01..12
-- (buero.js#monatFehler, abschluss/repository.js).
create or replace function public.ist_monat(p text)
returns boolean
language sql immutable
as $$ select p ~ '^\d{4}-(0[1-9]|1[0-2])$' $$;


-- =============================================================================
-- 3) LOHN — LA PAIE DU CHANTIER
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 3.1) lohn_abrechnungen ← state:lohn
--      UNE LIGNE = UNE fiche de paie déposée pour UN salarié sur UN mois.
--
--      COLLISION SUPPRIMÉE. `state:lohn` est un TABLEAU qui porte toutes les
--      fiches de paie de l'entreprise, et il est écrit par `spiegelSchreiben`
--      (App.jsx:1220) — donc par `sSet` NU, hors de tout repository et hors de
--      `sSeriell` : aucune file, aucun CAS de rattrapage. Deux dépôts la même
--      seconde (`setLohn([...lohn, neu])`, App.jsx:8732) partent du même
--      tableau en mémoire : le second écrase la fiche du premier. La
--      suppression d'une fiche (l.8751) réécrivait le tableau entier, et la
--      libération de place (l.9526, l.9538) toutes les fiches à la fois.
-- ---------------------------------------------------------------------------
create table if not exists public.lohn_abrechnungen (
  id                uuid primary key default gen_random_uuid(),
  mitarbeiter_ref   text not null,                              -- maId du blob app:stammdaten
  mitarbeiter_id    uuid references public.mitarbeiter (id),
  name              text,                                       -- le nom AU MOMENT du dépôt (KV le fige déjà)
  monat             text not null,
  datei_ref         text,                                       -- l'id de `file:<uid>` — null après « Speicher freigegeben »
  datei_id          uuid references public.dateien (id),
  dateiname         text,
  freigegeben       boolean not null default false,             -- fichier effacé, l'entrée reste (App.jsx:9526)
  hochgeladen_am    timestamptz not null default now(),
  source_key        text unique,                                -- 'state:lohn|<id KV>'
  client_request_id text unique,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  created_by        uuid references public.profiles (id),
  constraint lohn_abrechnungen_monat check (public.ist_monat(monat))
);
create index if not exists lohn_abrechnungen_ma_idx on public.lohn_abrechnungen (mitarbeiter_ref, monat desc);
create index if not exists lohn_abrechnungen_uuid_idx on public.lohn_abrechnungen (mitarbeiter_id);
create index if not exists lohn_abrechnungen_monat_idx on public.lohn_abrechnungen (monat);
comment on table public.lohn_abrechnungen is
  'Une fiche de paie déposée : un salarié, un mois, un fichier. Remplace le tableau state:lohn.';

-- ---------------------------------------------------------------------------
-- 3.2) lohn_abrechnungsstand ← state:lohnabschluss
--      UNE LIGNE = la case « abgerechnet » d'UN salarié sur UN mois.
--
--      COLLISION SUPPRIMÉE. `{ "YYYY-MM": { <maId|nom>: ts|null } }` : une
--      carte de cartes, écrite elle aussi par `spiegelSchreiben` (App.jsx:1227)
--      donc SANS file. Le geste est `setLohnAb({...lohnAb,[mk]:{...abM,[id]:…}})`
--      (l.10824) : il recopie le mois ENTIER depuis l'état React. Deux mains qui
--      cochent deux hommes du même mois au même moment — la seconde repose la
--      carte d'avant et DÉCOCHE le premier en silence. C'est une libération de
--      salaire qui disparaît.
--
--      La ligne garde son histoire : décocher n'efface rien (`zurueckgenommen_am`).
-- ---------------------------------------------------------------------------
create table if not exists public.lohn_abrechnungsstand (
  id                 uuid primary key default gen_random_uuid(),
  monat              text not null,
  mitarbeiter_ref    text not null,                             -- maId OU nom (App.jsx:10787)
  mitarbeiter_id     uuid references public.mitarbeiter (id),
  abgerechnet        boolean not null default false,
  abgerechnet_am     timestamptz,                               -- l'horodatage que le KV posait comme valeur
  abgerechnet_von    uuid references public.profiles (id),
  zurueckgenommen_am timestamptz,
  zurueckgenommen_von uuid references public.profiles (id),
  source_key         text unique,                               -- 'state:lohnabschluss|<monat>|<ref>'
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint lohn_abrechnungsstand_monat check (public.ist_monat(monat)),
  constraint lohn_abrechnungsstand_eindeutig unique (monat, mitarbeiter_ref)
);
create index if not exists lohn_abrechnungsstand_monat_idx on public.lohn_abrechnungsstand (monat) where abgerechnet;
create index if not exists lohn_abrechnungsstand_ma_idx on public.lohn_abrechnungsstand (mitarbeiter_id);

-- ---------------------------------------------------------------------------
-- 3.3) lohn_konfig ← state:lohnkonfig
--      UNE LIGNE = UN réglage du calcul automatique.
--
--      COLLISION SUPPRIMÉE. `normLohnKonfig` (lohn/logic.js:58) rend TOUJOURS
--      les quatre champs — `ausfallBezahltZuschlaege`, `nurBestaetigt`,
--      `rundung`, `zielStundenWoche`. `konfigSetzen` relit, fusionne et
--      réécrit le quatuor : celui qui change l'arrondi repose aussi les trois
--      autres, avec les valeurs qu'il avait lues. Le repository est sérialisé
--      sur SA clef (`seriellesRepository(LOHN_KONFIG_KEY, …)`), ce qui protège
--      de deux écritures simultanées mais pas de deux ONGLETS : le second
--      remet le seuil d'heures d'avant. Un réglage par ligne, et deux mains qui
--      règlent deux choses différentes ne se croisent plus.
-- ---------------------------------------------------------------------------
create table if not exists public.lohn_konfig (
  schluessel   text primary key,                                -- 'ausfallBezahltZuschlaege' | 'nurBestaetigt' | 'rundung' | 'zielStundenWoche'
  wert         jsonb not null,
  geaendert_von uuid references public.profiles (id),
  geaendert_am timestamptz not null default now(),
  source_key   text unique,
  constraint lohn_konfig_bekannt check (schluessel in
    ('ausfallBezahltZuschlaege', 'nurBestaetigt', 'rundung', 'zielStundenWoche'))
);
comment on table public.lohn_konfig is
  'Un réglage par ligne (state:lohnkonfig). Régler l''arrondi ne repose plus le seuil d''heures.';

-- ---------------------------------------------------------------------------
-- 3.4) lohn_stundensaetze ← state:lohnsaetze.loehne
--      UNE LIGNE = UN taux : un salarié, une base (Grundlohn / un taux fixe de
--      fonction / son ± propre pour un code), valable à partir d'une date.
--
--      COLLISION SUPPRIMÉE — c'est la plus lourde du groupe. `state:lohnsaetze`
--      porte le barème de TOUTE la maison dans une seule valeur JSON :
--      `{ loehne: { maId: { std, <Funktion>: n, zusaetze: {code:n} } }, … }`.
--      Poser le salaire d'un homme réécrivait le salaire de tous. Une lecture
--      un peu vieille — et `sGet` rend son repli SANS erreur quand la lecture
--      tombe (storage.js:162-169) — reposait le barème d'avant sur tout le
--      monde. La serrure du 13.08 protège la LECTURE de cette clef ; elle ne
--      protège pas ses habitants les uns des autres.
--
--      `gueltig_ab` : la maison a déjà tranché que le barème porte sa date
--      d'effet (DÉCISION 3 du 05.09, `regelGiltAm`, lib/lohn.js:163) — le KV ne
--      sait la porter que sur les Zuschläge et le VMA. Ici chaque taux l'a, et
--      un mois clos ne peut plus se recalculer parce qu'on a réglé octobre.
-- ---------------------------------------------------------------------------
create table if not exists public.lohn_stundensaetze (
  id              uuid primary key default gen_random_uuid(),
  mitarbeiter_ref text not null,
  mitarbeiter_id  uuid references public.mitarbeiter (id),
  art             public.lohn_satz_art not null,
  funktion        text,                                         -- null pour 'grundlohn' ; le code de fonction sinon
  satz            numeric(12,4) not null,
  gueltig_ab      date not null default date '1970-01-01',       -- '1970-01-01' = « depuis toujours » (le KV n'en portait pas)
  notiz           text,
  geaendert_von   uuid references public.profiles (id),
  geaendert_am    timestamptz not null default now(),
  source_key      text unique,                                  -- 'state:lohnsaetze|loehne|<maId>|<art>|<funktion>'
  created_at      timestamptz not null default now(),
  constraint lohn_stundensaetze_funktion check (
    (art = 'grundlohn' and funktion is null)
    or (art <> 'grundlohn' and nullif(btrim(funktion), '') is not null)),
  constraint lohn_stundensaetze_eindeutig unique (mitarbeiter_ref, art, funktion, gueltig_ab)
);
create index if not exists lohn_stundensaetze_ma_idx on public.lohn_stundensaetze (mitarbeiter_ref, art);
create index if not exists lohn_stundensaetze_uuid_idx on public.lohn_stundensaetze (mitarbeiter_id);
create index if not exists lohn_stundensaetze_gueltig_idx on public.lohn_stundensaetze (gueltig_ab desc);

-- ---------------------------------------------------------------------------
-- 3.5) lohn_funktionszusaetze ← state:lohnsaetze.funktionsZusaetze
--      UNE LIGNE = le supplément GLOBAL d'UN code de fonction.
--
--      COLLISION SUPPRIMÉE : `{code: n}` vivait dans la même valeur JSON que
--      les salaires horaires. Régler le ± d'une fonction reposait tout le
--      barème horaire de l'entreprise. Ici les deux n'ont plus rien en commun.
-- ---------------------------------------------------------------------------
create table if not exists public.lohn_funktionszusaetze (
  id            uuid primary key default gen_random_uuid(),
  funktion      text not null,
  zusatz        numeric(12,4) not null,
  gueltig_ab    date not null default date '1970-01-01',
  geaendert_von uuid references public.profiles (id),
  geaendert_am  timestamptz not null default now(),
  source_key    text unique,
  created_at    timestamptz not null default now(),
  constraint lohn_funktionszusaetze_eindeutig unique (funktion, gueltig_ab)
);

-- ---------------------------------------------------------------------------
-- 3.6) lohn_zuschlagsregeln ← state:lohnsaetze.zuschlaege.regeln
--      UNE LIGNE = UNE règle de Zuschlag (nuit, dimanche, férié, samedi…),
--      avec sa date d'effet.
--
--      COLLISION SUPPRIMÉE : le tableau `regeln` vivait dans la même valeur que
--      les salaires. Désactiver le Samstagszuschlag réécrivait les quatre
--      règles ET les taux horaires ET les jours fériés ET le VMA. Le cas
--      mesuré le 05.09 (S13) est écrit dans le code même (lib/lohn.js:125-141) :
--      « septembre recalculé à 30 % », +7,00 € par homme sur un mois déjà clos.
-- ---------------------------------------------------------------------------
create table if not exists public.lohn_zuschlagsregeln (
  id            uuid primary key default gen_random_uuid(),
  regel_ref     text not null,                                  -- 'z-nacht', 'z-so', 'z-fei', 'z-sa'…
  name          text not null,
  proz          numeric(6,2) not null default 0,
  typ           text not null default 'tag',                    -- nacht | tag | feiertag | immer (ZUSCHLAG_TYP)
  von           time,
  bis           time,
  tage          int[] not null default '{}',                    -- 0=Mo … 6=So, comme le KV
  aktiv         boolean not null default true,
  lohnart       int,
  gueltig_ab    date,                                           -- null = « de tout temps » (regelGiltAm)
  geaendert_von uuid references public.profiles (id),
  geaendert_am  timestamptz not null default now(),
  source_key    text unique,
  created_at    timestamptz not null default now(),
  constraint lohn_zuschlagsregeln_typ check (typ in ('nacht', 'tag', 'feiertag', 'immer')),
  constraint lohn_zuschlagsregeln_eindeutig unique (regel_ref, gueltig_ab)
);
create index if not exists lohn_zuschlagsregeln_aktiv_idx on public.lohn_zuschlagsregeln (aktiv, gueltig_ab desc);

-- ---------------------------------------------------------------------------
-- 3.7) lohn_feiertage ← state:lohnsaetze.zuschlaege.feiertage
--      UNE LIGNE = UN jour férié.
--
--      COLLISION SUPPRIMÉE : un tableau de dates dans la valeur du barème.
--      Ajouter un férié réécrivait les salaires horaires de toute la maison.
-- ---------------------------------------------------------------------------
create table if not exists public.lohn_feiertage (
  datum         date primary key,
  bezeichnung   text,
  aktiv         boolean not null default true,
  geaendert_von uuid references public.profiles (id),
  geaendert_am  timestamptz not null default now(),
  source_key    text unique
);

-- ---------------------------------------------------------------------------
-- 3.8) lohn_vma_regeln ← state:lohnsaetze.vma
--      UNE LIGNE = UN régime de Verpflegungsmehraufwand valable à partir d'une
--      date (modus, satz, schwelle, lohnart).
--
--      COLLISION SUPPRIMÉE : `{modus, satz, schwelle, gueltigAb, lohnart}` est
--      UN objet unique dans la valeur du barème — le code n'a donc jamais pu
--      garder DEUX régimes (celui d'avant et celui d'après). `vmaRegelAm`
--      (lib/lohn.js:302) fait ce qu'il peut avec ça : si la date d'effet n'est
--      pas atteinte, il retombe sur le DÉFAUT de la maison (« hinweis »), pas
--      sur le régime réellement en vigueur la veille. Une ligne par régime, et
--      le passé garde le sien.
-- ---------------------------------------------------------------------------
create table if not exists public.lohn_vma_regeln (
  id            uuid primary key default gen_random_uuid(),
  gueltig_ab    date not null default date '1970-01-01',
  modus         public.vma_modus not null default 'hinweis',
  satz          numeric(12,2) not null default 14,
  schwelle      numeric(6,2) not null default 8,                -- heures nettes du jour (alias historique : abStunden)
  lohnart       int,
  geaendert_von uuid references public.profiles (id),
  geaendert_am  timestamptz not null default now(),
  source_key    text unique,
  created_at    timestamptz not null default now(),
  constraint lohn_vma_regeln_eindeutig unique (gueltig_ab),
  constraint lohn_vma_regeln_schwelle check (schwelle > 0)
);

-- ---------------------------------------------------------------------------
-- 3.9) lohn_freigaben ← state:lohnfreigabe
--      UNE LIGNE = la libération de la paie d'UN salarié sur UN mois.
--
--      COLLISION SUPPRIMÉE. La clef du KV dit déjà l'unité — `freigabeSchluessel
--      (monat, mitarbeiterId)` = « monat|maId » (lohn/repository.js:152) — mais
--      les vingt lignes vivent dans UNE valeur : `sSet(LOHN_FREIGABE_KEY,
--      {...alle, [k]: rec})` (l.532, l.560) repose les dix-neuf autres à chaque
--      clic. Libérer la paie d'un homme pouvait reprendre celle d'un autre, et
--      c'est un verrou d'argent (`freigabeSperre` en dépend, et `buero.js`
--      #eintragen l'interroge avant d'écrire une heure).
-- ---------------------------------------------------------------------------
create table if not exists public.lohn_freigaben (
  id                    uuid primary key default gen_random_uuid(),
  monat                 text not null,
  mitarbeiter_ref       text not null,
  mitarbeiter_id        uuid references public.mitarbeiter (id),
  name                  text,
  status                public.lohn_freigabe_status not null default 'freigegeben',
  freigegeben_von       text,                                   -- le nom d'acteur que le KV porte (« Lohnbuchhaltung »)
  freigegeben_von_id    uuid references public.profiles (id),
  freigabe_ts           timestamptz,
  zurueck_von           text,
  zurueck_von_id        uuid references public.profiles (id),
  zurueck_ts            timestamptz,
  zurueck_grund         text,                                   -- OBLIGATOIRE à la reprise (« un refus exige son motif »)
  source_key            text unique,                            -- 'state:lohnfreigabe|<monat>|<maId>'
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  constraint lohn_freigaben_monat check (public.ist_monat(monat)),
  constraint lohn_freigaben_eindeutig unique (monat, mitarbeiter_ref),
  -- Rien n'est effacé, et une reprise SANS motif n'existe pas.
  constraint lohn_freigaben_zurueck_grund check (
    status <> 'zurückgenommen' or nullif(btrim(zurueck_grund), '') is not null)
);
create index if not exists lohn_freigaben_monat_idx on public.lohn_freigaben (monat, status);
create index if not exists lohn_freigaben_ma_idx on public.lohn_freigaben (mitarbeiter_id);

-- ---------------------------------------------------------------------------
-- 3.10) lohn_klaerungsfaelle ← state:lohnklaerung
--       UNE LIGNE = UN point contesté (un homme, un mois, une Schicht, un motif),
--       de « Klärung erforderlich » à « für Lohn freigegeben ».
--
--       COLLISION SUPPRIMÉE : un TABLEAU de cas dans une valeur. Huit portes
--       d'écriture font toutes `alt.map(x => x.id === id ? neu : x)` puis
--       réécrivent le tableau entier (klaerung.js:510, 534, 554, 597, 684) :
--       répondre à un cas repose les vingt autres. `seriellesRepository` couvre
--       cette clef, donc deux écritures d'un même onglet s'attendent — mais un
--       second navigateur repart d'une liste qu'il a lue avant, et le cas ouvert
--       entre-temps disparaît. Un cas ouvert qui disparaît, c'est un mois qui se
--       ferme alors qu'il ne devait pas (`klaerungSperre`, `offeneFaelleImMonat`).
-- ---------------------------------------------------------------------------
create table if not exists public.lohn_klaerungsfaelle (
  id               uuid primary key default gen_random_uuid(),
  nummer           int,                                         -- naît AVEC le cas, jamais recalculé (klaerung.js#naechsteNummer)
  monat            text,
  name             text not null,
  mitarbeiter_ref  text,
  mitarbeiter_id   uuid references public.mitarbeiter (id),
  schicht_ref      text,                                        -- « plan:<semaine>:b<bloc>:t<jour> » ou l'étiquette de la Schicht
  schicht_id       uuid references public.schichten (id),
  grund            text not null,
  frist            date,
  status           public.lohn_klaerung_status not null default 'Klärung erforderlich',
  frage            text,
  frage_ts         timestamptz,
  antwort          text,
  antwort_von      text,
  antwort_ts       timestamptz,
  entscheidung     text,
  geklaert_von     text,
  geklaert_ts      timestamptz,
  freigegeben_von  text,
  freigabe_ts      timestamptz,
  verworfen        boolean not null default false,              -- le DRAPEAU, jamais un 6ᵉ statut (klaerung.js#offeneFaelle)
  verworfen_von    text,
  verworfen_ts     timestamptz,
  verworfen_grund  text,
  angelegt_von     text,
  source_key       text unique,                                 -- 'state:lohnklaerung|<id KV>'
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  created_by       uuid references public.profiles (id),
  constraint lohn_klaerungsfaelle_monat check (monat is null or public.ist_monat(monat)),
  constraint lohn_klaerungsfaelle_grund check (nullif(btrim(grund), '') is not null),
  constraint lohn_klaerungsfaelle_verwerfen_grund check (
    not verworfen or nullif(btrim(verworfen_grund), '') is not null),
  constraint lohn_klaerungsfaelle_nummer unique (monat, nummer)
);
-- L'index qui porte la question que la paie pose vraiment : « ce mois a-t-il
-- encore un point ouvert ? » (klaerungSperre, avant que l'argent ne parte).
create index if not exists lohn_klaerungsfaelle_offen_idx
  on public.lohn_klaerungsfaelle (monat)
  where not verworfen and status <> 'für Lohn freigegeben';
create index if not exists lohn_klaerungsfaelle_ma_idx on public.lohn_klaerungsfaelle (mitarbeiter_id);

-- ---------------------------------------------------------------------------
-- 3.11) lohn_exporte ← state:lohnexporte
--       UNE LIGNE = UNE pièce déposée (un mois, un type, un homme, un canal).
--
--       COLLISION SUPPRIMÉE : `{items:[…]}`. `hinterlegen` relit la liste,
--       marque `archiviert` ce que la pièce neuve remplace, et réécrit le
--       tableau ENTIER (lohnexport.js:360). Le fichier lui-même est déjà parti
--       chez l'utilisateur quand ce dépôt s'écrit : un tableau écrasé, c'est un
--       DATEV qui existe dehors et n'existe plus dedans — donc une clôture de
--       mois qui compte mal ses pièces (`gehalteneExporte`).
--
--       L'index unique PARTIEL fait la promesse que le code écrit à la main :
--       au plus UNE pièce « aktuell » par clef (mois|type|homme|canal).
-- ---------------------------------------------------------------------------
create table if not exists public.lohn_exporte (
  id              uuid primary key default gen_random_uuid(),
  schluessel      text not null,                                -- exportSchluessel() : '<monat>|<typ>|<mitarbeiter>[|buero]'
  kanal           public.lohn_export_kanal not null default 'baustelle',
  monat           text,
  typ             text not null,                                -- DATEV | CSV | PDF | Excel | Nachweis | Verlauf
  art             text,
  modul           text,
  dateiname       text,
  mitarbeiter_ref text,
  mitarbeiter_id  uuid references public.mitarbeiter (id),
  personen        int,
  ohne_freigabe   int,
  umfang          text,
  herkunft        text not null default 'Lohn-Export',
  pruefsumme      text,
  summe_quelle    text,                                         -- 'inhalt' | 'angabe'
  status          public.lohn_export_stand not null default 'aktuell',
  akteur          text,
  rolle           text,
  abgelegt_am     timestamptz not null default now(),
  ersetzt         uuid references public.lohn_exporte (id),     -- la pièce que celle-ci remplace
  ersetzt_am      timestamptz,
  ersetzt_durch   uuid references public.lohn_exporte (id),
  source_key      text unique,                                  -- 'state:lohnexporte|<id KV>'
  created_at      timestamptz not null default now(),
  created_by      uuid references public.profiles (id),
  constraint lohn_exporte_monat check (monat is null or public.ist_monat(monat)),
  constraint lohn_exporte_typ check (typ in ('DATEV','CSV','PDF','Excel','Nachweis','Verlauf'))
);
create unique index if not exists lohn_exporte_aktuell_idx
  on public.lohn_exporte (schluessel) where status = 'aktuell';
create index if not exists lohn_exporte_monat_idx on public.lohn_exporte (monat, kanal);
create index if not exists lohn_exporte_ma_idx on public.lohn_exporte (mitarbeiter_id);

-- ---------------------------------------------------------------------------
-- 3.12) lohn_nachweis_azk ← state:nachweis
--       UNE LIGNE = la reprise d'AZK du mois précédent pour UN salarié sur UN mois.
--
--       COLLISION SUPPRIMÉE, et elle est écrite noir sur blanc dans le code :
--       `state:nachweis` porte les corrections AZK de TOUS les Mitarbeiter, et
--       l'écran relit tout, patche, et réécrit tout (NachweisTab.jsx:140-168).
--       Quand la lecture tombe, `sGet` rend son repli `{}` SANS erreur — et le
--       `sSet` qui suit réécrit alors `state:nachweis` avec un objet vide plus
--       la seule correction en cours : les corrections de tous les autres
--       salariés disparaissent. C'est la neuvième forme du faux vert, appliquée
--       à des heures payées.
-- ---------------------------------------------------------------------------
create table if not exists public.lohn_nachweis_azk (
  id              uuid primary key default gen_random_uuid(),
  monat           text not null,
  mitarbeiter_ref text not null,
  mitarbeiter_id  uuid references public.mitarbeiter (id),
  azk_vormonat    numeric(10,2),                                -- l'heure reprise du mois d'avant
  autor           text,
  autor_id        uuid references public.profiles (id),
  erfasst_am      timestamptz not null default now(),
  grund           text,
  source_key      text unique,                                  -- 'state:nachweis|<maId>|<monat>'
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint lohn_nachweis_azk_monat check (public.ist_monat(monat)),
  constraint lohn_nachweis_azk_eindeutig unique (monat, mitarbeiter_ref)
);
create index if not exists lohn_nachweis_azk_ma_idx on public.lohn_nachweis_azk (mitarbeiter_id);


-- =============================================================================
-- 4) BÜRO — LA PAIE SÉPARÉE DU BUREAU (Wortlaut n°143)
--    Deux Nachweise, deux DATEV, deux AZK. Aucune table de ce bloc ne partage
--    une ligne avec le chantier : la séparation est dans le MODÈLE, pas dans un
--    filtre d'écran.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 4.1) buero_zeiten ← state:buero
--      UNE LIGNE = UNE saisie d'heures de bureau : un salarié, un jour, des
--      heures (von/bis ou un nombre direct).
--
--      COLLISION SUPPRIMÉE : un TABLEAU dans une valeur. Sept portes du dépôt
--      font `alt.map(...)` puis réécrivent le tableau entier (buero.js:210, 231,
--      298, 326, 345, 388). Valider une journée (`pruefen`) reposait toutes les
--      autres ; la validation en masse d'un mois (`monatPruefen`, l.345)
--      réécrivait la totalité du magasin du bureau. Et la corbeille vit dans le
--      même tableau : restaurer une pièce jetée repose aussi les vivantes.
--
--      La corbeille reste une COLONNE, pas une suppression (décision du 04.09 :
--      « une pièce qui porte de l'argent va à la corbeille, jamais au néant »).
-- ---------------------------------------------------------------------------
create table if not exists public.buero_zeiten (
  id                uuid primary key default gen_random_uuid(),
  mitarbeiter_ref   text not null,
  mitarbeiter_id    uuid references public.mitarbeiter (id),
  datum             date not null,
  von               time,
  bis               time,
  stunden           numeric(6,2) not null,                      -- NET, Pausenregel déjà appliquée (buero.js#netMinutes)
  kategorie         public.buero_zeit_kategorie not null default 'arbeit',
  notiz             text,
  akteur            text,
  erfasst_am        timestamptz not null default now(),
  -- La validation : `geprueft: {von, ts}` du KV, à plat.
  geprueft          boolean not null default false,
  geprueft_von      text,
  geprueft_ts       timestamptz,
  geprueft_zurueck_von   text,
  geprueft_zurueck_ts    timestamptz,
  geprueft_zurueck_grund text,
  -- La corbeille.
  geloescht         boolean not null default false,
  geloescht_von     text,
  geloescht_am      timestamptz,
  loesch_grund      text,
  source_key        text unique,                                -- 'state:buero|<id KV>'
  client_request_id text unique,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  created_by        uuid references public.profiles (id),
  constraint buero_zeiten_stunden check (stunden > 0),
  -- Jeter des heures payables est une décision, pas un geste (n°« un refus
  -- exige son motif ») ; reprendre une validation aussi.
  constraint buero_zeiten_loesch_grund check (
    not geloescht or nullif(btrim(loesch_grund), '') is not null),
  constraint buero_zeiten_zurueck_grund check (
    geprueft_zurueck_ts is null or nullif(btrim(geprueft_zurueck_grund), '') is not null)
);
create index if not exists buero_zeiten_ma_idx on public.buero_zeiten (mitarbeiter_ref, datum);
create index if not exists buero_zeiten_uuid_idx on public.buero_zeiten (mitarbeiter_id, datum);
-- Le mois du bureau, tel que `wennOffen` et `bueroLohnMonat` le découpent.
-- 12.09.2026 — `to_char` n'est pas IMMUTABLE (son rendu depend de la langue
--  et du style de date de la session), donc la base refuse de l'indexer. Un
--  index sur la DATE elle-meme rend le meme service : « le mois de septembre »
--  se lit comme un intervalle de dates, que le planificateur parcourt aussi
--  bien, et sans dependre d'un reglage de session.
create index if not exists buero_zeiten_monat_idx
  on public.buero_zeiten (datum) where not geloescht;
create index if not exists buero_zeiten_papierkorb_idx
  on public.buero_zeiten (geloescht_am desc) where geloescht;

-- « Un jour de congé ne compte jamais deux fois », côté bureau : une journée
-- d'ABSENCE (urlaub, krank, feiertag, ausfall) ne se saisit qu'UNE fois par
-- homme et par jour. Les journées travaillées gardent leurs segments multiples
-- (matin / après-midi), que la maison saisit vraiment ainsi.
create unique index if not exists buero_zeiten_abwesenheit_einmal_idx
  on public.buero_zeiten (mitarbeiter_ref, datum)
  where kategorie <> 'arbeit' and not geloescht;

-- ---------------------------------------------------------------------------
-- 4.2) buero_konditionen ← state:buerokonfig
--      UNE LIGNE = les conditions du Bürolohn d'UN salarié, valables à partir
--      d'UN mois (modus stunden|fix, Fixgehalt, Soll-Stunden).
--
--      COLLISION SUPPRIMÉE : `{maId: rec}` dans une valeur.
--      `sSet(BUERO_KONFIG_KEY, {...alt, [maId]: neu})` (buero.js:437) repose les
--      conditions de tout le bureau à chaque réglage — et ce réglage porte le
--      FIXGEHALT, c'est-à-dire le montant même du salaire.
--
--      `gueltig_ab` : `konditionSetzen` reçoit déjà un `monat` — il ne s'en sert
--      que pour interroger le verrou, puis écrase la condition d'avant. Ici le
--      mois devient la DATE D'EFFET : un mois clos garde la condition sous
--      laquelle il a été payé, et régler octobre ne réécrit plus septembre.
-- ---------------------------------------------------------------------------
create table if not exists public.buero_konditionen (
  id              uuid primary key default gen_random_uuid(),
  mitarbeiter_ref text not null,
  mitarbeiter_id  uuid references public.mitarbeiter (id),
  gueltig_ab      text not null,                                -- JJJJ-MM : le mois où la condition prend effet
  modus           public.buero_lohn_modus not null default 'stunden',
  fixgehalt       numeric(12,2),
  stunden_tag     numeric(6,2),
  stunden_woche   numeric(6,2),
  stunden_monat   numeric(7,2),
  notiz           text,
  gesetzt_von     text,
  gesetzt_von_id  uuid references public.profiles (id),
  gesetzt_ts      timestamptz not null default now(),
  source_key      text unique,                                  -- 'state:buerokonfig|<maId>|<monat>'
  created_at      timestamptz not null default now(),
  constraint buero_konditionen_monat check (public.ist_monat(gueltig_ab)),
  constraint buero_konditionen_fix check (modus <> 'fix' or fixgehalt is not null),
  constraint buero_konditionen_eindeutig unique (mitarbeiter_ref, gueltig_ab)
);
create index if not exists buero_konditionen_ma_idx on public.buero_konditionen (mitarbeiter_ref, gueltig_ab desc);
create index if not exists buero_konditionen_uuid_idx on public.buero_konditionen (mitarbeiter_id);

-- ---------------------------------------------------------------------------
-- 4.3) buero_monatsabschluss ← state:bueroabschluss (la clôture)
--      UNE LIGNE = la clôture d'UN mois de bureau, avec la PHOTO de ce qu'elle
--      fige (K-1675 : « le verrou fige une valeur, pas un drapeau »).
--
--      COLLISION SUPPRIMÉE : `{ "YYYY-MM": rec }` dans une valeur —
--      `sSet(BUERO_ABSCHLUSS_KEY, {...alt, [monat]: rec})` (buero.js:519, 595)
--      repose TOUS les mois. Fermer octobre pouvait rouvrir septembre, et la
--      photo gravée de septembre s'en allait avec lui.
-- ---------------------------------------------------------------------------
create table if not exists public.buero_monatsabschluss (
  monat          text primary key,
  status         public.monatsstand not null default 'offen',
  schnappschuss  jsonb,                                         -- bueroSchnappschuss : {lohn:{mitarbeiter,stunden,betrag,unlesbar}, …}
  von            text,
  von_id         uuid references public.profiles (id),
  ts             timestamptz not null default now(),
  source_key     text unique,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint buero_monatsabschluss_monat check (public.ist_monat(monat)),
  -- On ne ferme pas ce qu'on n'a pas lu : un mois clos porte sa photo.
  constraint buero_monatsabschluss_foto check (status <> 'geschlossen' or schnappschuss is not null)
);

-- ---------------------------------------------------------------------------
-- 4.4) buero_abschluss_verlauf ← state:bueroabschluss[monat].verlauf
--      UNE LIGNE = UNE pose ou UNE levée du verrou du mois de bureau.
--
--      COLLISION SUPPRIMÉE, et c'est celle qu'on oublie : même si chaque mois
--      avait sa ligne, son histoire restait un TABLEAU DANS la ligne
--      (`verlauf: [...(vorher.verlauf||[]), {aktion, akteur, ts}]`). Deux
--      gestes concurrents sur le même mois — fermer et rouvrir — repartent du
--      même tableau : l'un des deux gestes n'a jamais eu lieu, alors que la
--      valeur figée, elle, a changé. Une décision sur de l'argent qui
--      s'évapore de sa propre chronique.
-- ---------------------------------------------------------------------------
create table if not exists public.buero_abschluss_verlauf (
  id         uuid primary key default gen_random_uuid(),
  monat      text not null references public.buero_monatsabschluss (monat) on delete cascade,
  aktion     text not null,                                     -- 'geschlossen' | 'wieder_geoeffnet'
  akteur     text,
  akteur_id  uuid references public.profiles (id),
  grund      text,
  ts         timestamptz not null default now(),
  source_key text unique,                                       -- 'state:bueroabschluss|<monat>|verlauf|<n>'
  constraint buero_abschluss_verlauf_aktion check (aktion in ('geschlossen', 'wieder_geoeffnet'))
);
create index if not exists buero_abschluss_verlauf_monat_idx
  on public.buero_abschluss_verlauf (monat, ts desc);


-- =============================================================================
-- 5) Triggers techniques — updated_at, created_by, audit (« qui a fait quoi »).
-- =============================================================================
do $$
declare t text;
begin
  foreach t in array array[
    'lohn_abrechnungen', 'lohn_abrechnungsstand', 'lohn_stundensaetze',
    'lohn_freigaben', 'lohn_klaerungsfaelle', 'lohn_nachweis_azk',
    'buero_zeiten', 'buero_monatsabschluss'
  ] loop
    execute format('drop trigger if exists trg_90_updated_at on public.%I', t);
    execute format('create trigger trg_90_updated_at before update on public.%I
                      for each row execute function public.setze_updated_at()', t);
  end loop;

  foreach t in array array[
    'lohn_abrechnungen', 'lohn_klaerungsfaelle', 'lohn_exporte', 'buero_zeiten'
  ] loop
    execute format('drop trigger if exists trg_04_created_by on public.%I', t);
    execute format('create trigger trg_04_created_by before insert on public.%I
                      for each row execute function public.erzwinge_created_by()', t);
  end loop;

  -- L'audit porte sur TOUT ce qui décide d'un euro. Les deux catalogues quasi
  -- statiques (lohn_feiertage, lohn_konfig) l'ont aussi : ils changent la paie.
  foreach t in array array[
    'lohn_abrechnungen', 'lohn_abrechnungsstand', 'lohn_konfig',
    'lohn_stundensaetze', 'lohn_funktionszusaetze', 'lohn_zuschlagsregeln',
    'lohn_feiertage', 'lohn_vma_regeln', 'lohn_freigaben',
    'lohn_klaerungsfaelle', 'lohn_exporte', 'lohn_nachweis_azk',
    'buero_zeiten', 'buero_konditionen', 'buero_monatsabschluss',
    'buero_abschluss_verlauf'
  ] loop
    execute format('drop trigger if exists trg_99_audit on public.%I', t);
    execute format('create trigger trg_99_audit after insert or update or delete on public.%I
                      for each row execute function public.audit_zeile()', t);
  end loop;
end $$;


-- =============================================================================
-- 6) LE VERROU DU MOIS, DESCENDU DANS LA BASE.
--    `wennOffen` vit dans buero.js : il protège les six portes du dépôt et
--    AUCUN autre chemin. Une écriture directe (import, reprise manuelle, RPC
--    futur) passait par-dessus. Ici, un mois clos refuse en nommant sa sortie.
-- =============================================================================
create or replace function public.buero_monat_offen()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_monat text; v_status public.monatsstand;
begin
  if coalesce(current_setting('josan.intern', true), '') = 'on' then return new; end if;
  v_monat := to_char(new.datum, 'YYYY-MM');
  select status into v_status from public.buero_monatsabschluss where monat = v_monat;
  if v_status = 'geschlossen' then
    raise exception 'Büro-Monat % ist geschlossen.', v_monat using errcode = '23514';
  end if;
  return new;
end $$;

drop trigger if exists trg_10_monat_offen on public.buero_zeiten;
create trigger trg_10_monat_offen before insert or update on public.buero_zeiten
  for each row execute function public.buero_monat_offen();


-- =============================================================================
-- 7) LE VERROU DE LA FREIGABE, DESCENDU LUI AUSSI.
--    `freigabeSperre` est « la SEULE autorité » côté app (lohn/repository.js).
--    Elle le reste — mais la base ne laisse plus compléter des heures de bureau
--    après que le chiffre de cet homme a été libéré pour ce mois.
-- =============================================================================
create or replace function public.buero_freigabe_frei()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_monat text;
begin
  if coalesce(current_setting('josan.intern', true), '') = 'on' then return new; end if;
  v_monat := to_char(new.datum, 'YYYY-MM');
  if exists (select 1 from public.lohn_freigaben f
              where f.monat = v_monat
                and f.mitarbeiter_ref = new.mitarbeiter_ref
                and f.status = 'freigegeben') then
    raise exception 'Der Lohn ist freigegeben (%) — erst Freigabe zurücknehmen (mit Grund).', v_monat
      using errcode = '23514';
  end if;
  return new;
end $$;

drop trigger if exists trg_11_freigabe_frei on public.buero_zeiten;
create trigger trg_11_freigabe_frei before insert or update on public.buero_zeiten
  for each row execute function public.buero_freigabe_frei();


-- =============================================================================
-- 8) « UN JOUR DE CONGÉ NE COMPTE JAMAIS DEUX FOIS » (Wortlaut n°143).
--
--    La séparation des deux paies est structurelle (tables distinctes) ; ce qui
--    manquait, c'est la JOINTURE INTERDITE : le même jour d'absence porté des
--    deux côtés. Un jour de bureau qui n'est pas du travail (urlaub, krank,
--    feiertag, ausfall) est refusé quand le même homme est déjà porté sur une
--    Schicht ce jour-là. Le contrôle est mécanique et nomme son motif.
--
--    Il ne juge QUE l'absence : une journée où quelqu'un travaille le matin au
--    bureau et l'après-midi sur un chantier reste possible, et c'est voulu.
--    Le garde-fou symétrique (côté chantier) appartient au groupe `planung` :
--    voir le doute au bas de ce fichier.
-- =============================================================================
create or replace function public.buero_tag_nicht_doppelt()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_ma uuid;
begin
  if new.kategorie = 'arbeit' or new.geloescht then return new; end if;
  v_ma := coalesce(new.mitarbeiter_id, public.lohn_ma_uuid(new.mitarbeiter_ref));
  if v_ma is null then return new; end if;         -- un homme inconnu ne se juge pas
  if exists (
    select 1
      from public.zuweisungen z
      join public.schichten s on s.id = z.schicht_id
     where z.mitarbeiter_id = v_ma
       and s.datum = new.datum
       and z.status <> 'abgelehnt'
  ) then
    raise exception
      'Büro: % ist am % bereits auf einer Baustelle geführt — ein Abwesenheitstag zählt nie zweimal.',
      coalesce(new.mitarbeiter_ref, v_ma::text), to_char(new.datum, 'DD.MM.YYYY')
      using errcode = '23514';
  end if;
  return new;
end $$;

drop trigger if exists trg_12_kein_doppelter_tag on public.buero_zeiten;
create trigger trg_12_kein_doppelter_tag before insert or update on public.buero_zeiten
  for each row execute function public.buero_tag_nicht_doppelt();


-- =============================================================================
-- 9) RLS — la MÊME autorité que les onze clefs qu'on remplace.
--
--    `app_state_ist_lohn` (20260813120000) + Q23 (20260902190000) ont tranché :
--    LECTURE = `lohn.select` (lohn, geschaeftsfuehrung, administrator,
--    einsatzleiter) ; ÉCRITURE = `lohn.write` (lohn, geschaeftsfuehrung,
--    administrator) ; les BARÈMES = `lohnsatz.select` en plus (Q15,
--    20260903091000). On ne réouvre rien et on ne referme rien : la
--    granularité change, pas la liste des ayants droit.
--
--    UNE SEULE CHOSE S'OUVRE, et c'est la granularité qui la permet : le
--    salarié voit SA fiche de paie. `MaProfil` la lui affiche déjà
--    (App.jsx:14774, `lohn.filter(l => l.maId === me.id)`) et la notification
--    « Deine Lohnabrechnung ist da » l'y envoie (l.8738) — mais la serrure du
--    13.08 porte sur la CLEF entière, donc il recevait zéro ligne et son écran
--    restait vide. C'est exactement la limite que cette migration-là annonçait :
--    « le KV app_state n'a pas la granularité ». Elle l'a maintenant.
--
--    AUCUNE PORTE DE SUPPRESSION — pas de policy `for delete`, pas de grant
--    `delete`. La maison n'en a jamais eu (« supprimer se dit sSet(clef, null) »)
--    et les corbeilles sont des colonnes.
-- =============================================================================
alter table public.lohn_abrechnungen        enable row level security;
alter table public.lohn_abrechnungsstand    enable row level security;
alter table public.lohn_konfig              enable row level security;
alter table public.lohn_stundensaetze       enable row level security;
alter table public.lohn_funktionszusaetze   enable row level security;
alter table public.lohn_zuschlagsregeln     enable row level security;
alter table public.lohn_feiertage           enable row level security;
alter table public.lohn_vma_regeln          enable row level security;
alter table public.lohn_freigaben           enable row level security;
alter table public.lohn_klaerungsfaelle     enable row level security;
alter table public.lohn_exporte             enable row level security;
alter table public.lohn_nachweis_azk        enable row level security;
alter table public.buero_zeiten             enable row level security;
alter table public.buero_konditionen        enable row level security;
alter table public.buero_monatsabschluss    enable row level security;
alter table public.buero_abschluss_verlauf  enable row level security;

-- 9.a) Les douze tables « paie », lecture lohn.select / écriture lohn.write.
do $$
declare t text;
begin
  foreach t in array array[
    'lohn_abrechnungsstand', 'lohn_konfig', 'lohn_freigaben',
    'lohn_klaerungsfaelle', 'lohn_exporte', 'lohn_nachweis_azk',
    'buero_zeiten', 'buero_konditionen', 'buero_monatsabschluss',
    'buero_abschluss_verlauf'
  ] loop
    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format('create policy %I on public.%I for select to authenticated
                      using ((select public.authorize(''lohn.select'')))', t || '_select', t);
    execute format('drop policy if exists %I on public.%I', t || '_insert', t);
    execute format('create policy %I on public.%I for insert to authenticated
                      with check ((select public.authorize(''lohn.write'')))', t || '_insert', t);
    execute format('drop policy if exists %I on public.%I', t || '_update', t);
    execute format('create policy %I on public.%I for update to authenticated
                      using ((select public.authorize(''lohn.write'')))
                      with check ((select public.authorize(''lohn.write'')))', t || '_update', t);
  end loop;
end $$;

-- 9.b) Les cinq BARÈMES : lecture lohnsatz.select (Q15), écriture lohn.write
--      ET lohnsatz.select — régler un taux n'est pas gérer un dossier de paie.
do $$
declare t text;
begin
  foreach t in array array[
    'lohn_stundensaetze', 'lohn_funktionszusaetze', 'lohn_zuschlagsregeln',
    'lohn_feiertage', 'lohn_vma_regeln'
  ] loop
    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format('create policy %I on public.%I for select to authenticated
                      using ((select public.authorize(''lohnsatz.select'')))', t || '_select', t);
    execute format('drop policy if exists %I on public.%I', t || '_insert', t);
    execute format('create policy %I on public.%I for insert to authenticated
                      with check ((select public.authorize(''lohnsatz.select''))
                                  and (select public.authorize(''lohn.write'')))', t || '_insert', t);
    execute format('drop policy if exists %I on public.%I', t || '_update', t);
    execute format('create policy %I on public.%I for update to authenticated
                      using ((select public.authorize(''lohnsatz.select''))
                             and (select public.authorize(''lohn.write'')))
                      with check ((select public.authorize(''lohnsatz.select''))
                                  and (select public.authorize(''lohn.write'')))', t || '_update', t);
  end loop;
end $$;

-- 9.c) lohn_abrechnungen : lohn.select, PLUS le salarié sur SA propre fiche.
drop policy if exists lohn_abrechnungen_select on public.lohn_abrechnungen;
create policy lohn_abrechnungen_select on public.lohn_abrechnungen
  for select to authenticated
  using (
    (select public.authorize('lohn.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists lohn_abrechnungen_insert on public.lohn_abrechnungen;
create policy lohn_abrechnungen_insert on public.lohn_abrechnungen
  for insert to authenticated
  with check ((select public.authorize('lohn.write')));
drop policy if exists lohn_abrechnungen_update on public.lohn_abrechnungen;
create policy lohn_abrechnungen_update on public.lohn_abrechnungen
  for update to authenticated
  using ((select public.authorize('lohn.write')))
  with check ((select public.authorize('lohn.write')));


-- =============================================================================
-- 10) GRANTs — le plancher d'abord (anon ne voit rien, jamais), puis
--     SELECT/INSERT/UPDATE aux sessions connectées, que la RLS filtre.
--     Aucun DELETE à personne sauf service_role.
-- =============================================================================
do $$
declare t text; liste text[] := array[
    'lohn_abrechnungen', 'lohn_abrechnungsstand', 'lohn_konfig',
    'lohn_stundensaetze', 'lohn_funktionszusaetze', 'lohn_zuschlagsregeln',
    'lohn_feiertage', 'lohn_vma_regeln', 'lohn_freigaben',
    'lohn_klaerungsfaelle', 'lohn_exporte', 'lohn_nachweis_azk',
    'buero_zeiten', 'buero_konditionen', 'buero_monatsabschluss',
    'buero_abschluss_verlauf'];
begin
  foreach t in array liste loop
    execute format('revoke all on public.%I from public', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

revoke all on function public.lohn_ma_uuid(text) from public, anon;
revoke all on function public.ist_monat(text)    from public, anon;
grant execute on function public.lohn_ma_uuid(text) to authenticated;
grant execute on function public.ist_monat(text)    to authenticated;


-- =============================================================================
-- 11) LA REPRISE — le contenu des onze clefs se déverse dans les seize tables.
--
--     Idempotente (tout passe par `source_key` + `on conflict do nothing`),
--     rejouable autant de fois qu'on veut, et elle N'ÉCRIT PAS DANS app_state :
--     les clefs KV restent intactes, mot pour mot. `p_prefix` permet de reprendre
--     le magasin PARALLÈLE de la démo (`demo:state:lohn`, echteKey/storage.js:177)
--     sans mélanger les deux mondes.
--
--     `josan.intern` est levé le temps de la reprise : les trois verrous du §6
--     à §8 refuseraient sinon de reprendre l'histoire d'un mois déjà clos.
-- =============================================================================
create or replace function public.reprise_lohn_buero_aus_kv(p_prefix text default '')
returns table (tabelle text, uebernommen bigint)
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v jsonb; n bigint;
begin
  perform set_config('josan.intern', 'on', true);

  -- 11.1) state:lohn → lohn_abrechnungen
  select value into v from public.app_state where key = p_prefix || 'state:lohn';
  with q as (
    insert into public.lohn_abrechnungen
      (mitarbeiter_ref, mitarbeiter_id, name, monat, datei_ref, dateiname,
       freigegeben, hochgeladen_am, source_key)
    select e->>'maId', public.lohn_ma_uuid(e->>'maId'), e->>'name', e->>'monat',
           nullif(e->>'fileId', ''), e->>'fname',
           coalesce((e->>'freigegeben')::boolean, false),
           coalesce((e->>'ts')::timestamptz, now()),
           p_prefix || 'state:lohn|' || (e->>'id')
      from jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]'::jsonb end) e
     where public.ist_monat(e->>'monat')
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_abrechnungen'; uebernommen := n; return next;

  -- 11.2) state:lohnabschluss → lohn_abrechnungsstand
  --       { "YYYY-MM": { <maId|nom>: "ts" | null } } ; null = décoché.
  select value into v from public.app_state where key = p_prefix || 'state:lohnabschluss';
  with q as (
    insert into public.lohn_abrechnungsstand
      (monat, mitarbeiter_ref, mitarbeiter_id, abgerechnet, abgerechnet_am, source_key)
    select m.key, r.key, public.lohn_ma_uuid(r.key),
           jsonb_typeof(r.value::jsonb) = 'string',
           case when jsonb_typeof(r.value::jsonb) = 'string' then (r.value::jsonb #>> '{}')::timestamptz end,
           p_prefix || 'state:lohnabschluss|' || m.key || '|' || r.key
      from jsonb_each(public.als_objekt(v)) m,
           lateral jsonb_each(case when jsonb_typeof(m.value::jsonb) = 'object' then m.value::jsonb else '{}'::jsonb end) r
     where public.ist_monat(m.key)
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_abrechnungsstand'; uebernommen := n; return next;

  -- 11.3) state:lohnkonfig → lohn_konfig (un réglage par ligne)
  select value into v from public.app_state where key = p_prefix || 'state:lohnkonfig';
  with q as (
    insert into public.lohn_konfig (schluessel, wert, source_key)
    select k.key, k.value, p_prefix || 'state:lohnkonfig|' || k.key
      from jsonb_each(public.als_objekt(v)) k
     where k.key in ('ausfallBezahltZuschlaege', 'nurBestaetigt', 'rundung', 'zielStundenWoche')
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_konfig'; uebernommen := n; return next;

  -- 11.4) state:lohnsaetze → cinq tables de barème
  select value into v from public.app_state where key = p_prefix || 'state:lohnsaetze';

  --  a) loehne[maId].std                → grundlohn
  --  b) loehne[maId][<Funktion>]        → funktionssatz (taux fixe)
  --  c) loehne[maId].zusaetze[<code>]   → eigener_zusatz
  with q as (
    insert into public.lohn_stundensaetze (mitarbeiter_ref, mitarbeiter_id, art, funktion, satz, source_key)
    select * from (
      select ma.key, public.lohn_ma_uuid(ma.key), 'grundlohn'::public.lohn_satz_art, null::text,
             (ma.value::jsonb ->>'std')::numeric,
             p_prefix || 'state:lohnsaetze|loehne|' || ma.key || '|grundlohn'
        from jsonb_each(public.als_objekt(v->'loehne')) ma
       where (ma.value::jsonb ->>'std') ~ '^-?[0-9]+([.,][0-9]+)?$'
      union all
      select ma.key, public.lohn_ma_uuid(ma.key), 'funktionssatz', f.key,
             (f.value::jsonb #>> '{}')::numeric,
             p_prefix || 'state:lohnsaetze|loehne|' || ma.key || '|funktionssatz|' || f.key
        from jsonb_each(public.als_objekt(v->'loehne')) ma,
             lateral jsonb_each(case when jsonb_typeof(ma.value::jsonb) = 'object' then ma.value::jsonb else '{}'::jsonb end) f
       where f.key not in ('std', 'zusaetze')
         and (f.value::jsonb #>> '{}') ~ '^-?[0-9]+([.][0-9]+)?$'
      union all
      select ma.key, public.lohn_ma_uuid(ma.key), 'eigener_zusatz', z.key,
             (z.value::jsonb #>> '{}')::numeric,
             p_prefix || 'state:lohnsaetze|loehne|' || ma.key || '|eigener_zusatz|' || z.key
        from jsonb_each(public.als_objekt(v->'loehne')) ma,
             lateral jsonb_each(case when jsonb_typeof(ma.value::jsonb ->'zusaetze') = 'object'
                                     then ma.value::jsonb ->'zusaetze' else '{}'::jsonb end) z
       where (z.value::jsonb #>> '{}') ~ '^-?[0-9]+([.][0-9]+)?$'
    ) s
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_stundensaetze'; uebernommen := n; return next;

  with q as (
    insert into public.lohn_funktionszusaetze (funktion, zusatz, source_key)
    select f.key, (f.value::jsonb #>> '{}')::numeric,
           p_prefix || 'state:lohnsaetze|funktionsZusaetze|' || f.key
      from jsonb_each(public.als_objekt(v->'funktionsZusaetze')) f
     where (f.value::jsonb #>> '{}') ~ '^-?[0-9]+([.][0-9]+)?$'
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_funktionszusaetze'; uebernommen := n; return next;

  with q as (
    insert into public.lohn_zuschlagsregeln
      (regel_ref, name, proz, typ, von, bis, tage, aktiv, lohnart, gueltig_ab, source_key)
    select r->>'id', coalesce(r->>'name', r->>'id'),
           coalesce(nullif(r->>'proz', '')::numeric, 0),
           coalesce(nullif(r->>'typ', ''), 'tag'),
           nullif(r->>'von', '')::time, nullif(r->>'bis', '')::time,
           coalesce((select array_agg((t #>> '{}')::int)
                       from jsonb_array_elements(public.als_array(r->'tage')) t), '{}'),
           coalesce((r->>'aktiv')::boolean, true),
           nullif(r->>'lohnart', '')::int,
           case when (r->>'gueltigAb') ~ '^\d{4}-\d{2}-\d{2}$' then (r->>'gueltigAb')::date end,
           p_prefix || 'state:lohnsaetze|zuschlaege|regeln|' || (r->>'id')
             || coalesce('|' || nullif(r->>'gueltigAb', ''), '')
      from jsonb_array_elements(public.als_array(v->'zuschlaege'->'regeln')) r
     where nullif(r->>'id', '') is not null
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_zuschlagsregeln'; uebernommen := n; return next;

  with q as (
    insert into public.lohn_feiertage (datum, source_key)
    select (d #>> '{}')::date, p_prefix || 'state:lohnsaetze|zuschlaege|feiertage|' || (d #>> '{}')
      from jsonb_array_elements(public.als_array(v->'zuschlaege'->'feiertage')) d
     where (d #>> '{}') ~ '^\d{4}-\d{2}-\d{2}$'
    on conflict (datum) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_feiertage'; uebernommen := n; return next;

  with q as (
    insert into public.lohn_vma_regeln (gueltig_ab, modus, satz, schwelle, lohnart, source_key)
    select case when (v->'vma'->>'gueltigAb') ~ '^\d{4}-\d{2}-\d{2}$'
                then (v->'vma'->>'gueltigAb')::date else date '1970-01-01' end,
           case when v->'vma'->>'modus' = 'auszahlung' then 'auszahlung' else 'hinweis' end::public.vma_modus,
           coalesce(nullif(v->'vma'->>'satz', '')::numeric, 14),
           coalesce(nullif(coalesce(v->'vma'->>'schwelle', v->'vma'->>'abStunden'), '')::numeric, 8),
           nullif(v->'vma'->>'lohnart', '')::int,
           p_prefix || 'state:lohnsaetze|vma|'
             || coalesce(nullif(v->'vma'->>'gueltigAb', ''), '1970-01-01')
     where jsonb_typeof(v->'vma') = 'object'
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_vma_regeln'; uebernommen := n; return next;

  -- 11.5) state:lohnfreigabe → lohn_freigaben ; clef « monat|maId »
  select value into v from public.app_state where key = p_prefix || 'state:lohnfreigabe';
  with q as (
    insert into public.lohn_freigaben
      (monat, mitarbeiter_ref, mitarbeiter_id, name, status, freigegeben_von, freigabe_ts,
       zurueck_von, zurueck_ts, zurueck_grund, source_key)
    select f.value::jsonb ->>'monat', f.value::jsonb ->>'mitarbeiterId', public.lohn_ma_uuid(f.value::jsonb ->>'mitarbeiterId'),
           f.value::jsonb ->>'name',
           case when f.value::jsonb ->>'status' = 'freigegeben' then 'freigegeben'
                else 'zurückgenommen' end::public.lohn_freigabe_status,
           f.value::jsonb ->>'freigegebenVon', nullif(f.value::jsonb ->>'freigabeTs', '')::timestamptz,
           f.value::jsonb ->>'freigabeZurueckVon', nullif(f.value::jsonb ->>'freigabeZurueckTs', '')::timestamptz,
           -- Une reprise ancienne sans motif ne peut pas entrer sans mentir :
           -- on inscrit qu'il manque, on n'en invente pas un.
           case when f.value::jsonb ->>'status' <> 'freigegeben'
                then coalesce(nullif(btrim(f.value::jsonb ->>'freigabeZurueckGrund'), ''),
                              'Grund nicht erfasst (Übernahme aus state:lohnfreigabe)') end,
           p_prefix || 'state:lohnfreigabe|' || f.key
      from jsonb_each(public.als_objekt(v)) f
     where public.ist_monat(f.value::jsonb ->>'monat')
       and nullif(f.value::jsonb ->>'mitarbeiterId', '') is not null
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_freigaben'; uebernommen := n; return next;

  -- 11.6) state:lohnklaerung → lohn_klaerungsfaelle
  select value into v from public.app_state where key = p_prefix || 'state:lohnklaerung';
  with q as (
    insert into public.lohn_klaerungsfaelle
      (nummer, monat, name, schicht_ref, grund, frist, status, frage, frage_ts,
       antwort, antwort_von, antwort_ts, entscheidung, geklaert_von, geklaert_ts,
       freigegeben_von, freigabe_ts, verworfen, verworfen_von, verworfen_ts,
       verworfen_grund, angelegt_von, created_at, source_key)
    select nullif(e->>'nummer', '')::int,
           nullif(e->>'monat', ''), e->>'name', nullif(e->>'schicht', ''), e->>'grund',
           case when (e->>'frist') ~ '^\d{4}-\d{2}-\d{2}$' then (e->>'frist')::date end,
           coalesce(nullif(e->>'status', ''), 'Klärung erforderlich')::public.lohn_klaerung_status,
           e->>'frage', nullif(e->>'frageTs', '')::timestamptz,
           e->>'antwort', e->>'antwortVon', nullif(e->>'antwortTs', '')::timestamptz,
           e->>'entscheidung', e->>'geklaertVon', nullif(e->>'geklaertTs', '')::timestamptz,
           e->>'freigegebenVon', nullif(e->>'freigabeTs', '')::timestamptz,
           coalesce((e->>'verworfen')::boolean, false),
           e->>'verworfenVon', nullif(e->>'verworfenTs', '')::timestamptz,
           case when coalesce((e->>'verworfen')::boolean, false)
                then coalesce(nullif(btrim(e->>'verworfenGrund'), ''),
                              'Grund nicht erfasst (Übernahme aus state:lohnklaerung)') end,
           e->>'von', coalesce(nullif(e->>'createdAt', '')::timestamptz, now()),
           p_prefix || 'state:lohnklaerung|' || (e->>'id')
      from jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]'::jsonb end) e
     where nullif(e->>'name', '') is not null and nullif(e->>'grund', '') is not null
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_klaerungsfaelle'; uebernommen := n; return next;

  -- 11.7) state:lohnexporte.items → lohn_exporte
  select value into v from public.app_state where key = p_prefix || 'state:lohnexporte';
  with q as (
    insert into public.lohn_exporte
      (schluessel, kanal, monat, typ, art, modul, dateiname, mitarbeiter_ref, mitarbeiter_id,
       personen, ohne_freigabe, umfang, herkunft, pruefsumme, summe_quelle, status,
       akteur, rolle, abgelegt_am, ersetzt_am, source_key)
    select coalesce(nullif(e->>'schluessel', ''),
                    concat_ws('|', e->>'monat', e->>'typ', e->>'mitarbeiter')),
           case when e->>'kanal' = 'buero' then 'buero' else 'baustelle' end::public.lohn_export_kanal,
           nullif(e->>'monat', ''), e->>'typ', e->>'art', e->>'modul',
           coalesce(nullif(e->>'datei', ''),
                    concat_ws(' ', coalesce(nullif(e->>'typ', ''), 'Datei'), e->>'monat', e->>'mitarbeiter')),
           nullif(e->>'mitarbeiter', ''), public.lohn_ma_uuid(e->>'mitarbeiter'),
           nullif(e->>'personen', '')::int, nullif(e->>'ohneFreigabe', '')::int,
           nullif(e->>'umfang', ''), coalesce(nullif(e->>'herkunft', ''), 'Lohn-Export'),
           e->>'pruefsumme', e->>'summeQuelle',
           case when e->>'status' = 'archiviert' then 'archiviert' else 'aktuell' end::public.lohn_export_stand,
           e->>'akteur', e->>'rolle',
           coalesce(nullif(e->>'ts', '')::timestamptz, now()),
           nullif(e->>'ersetztAm', '')::timestamptz,
           p_prefix || 'state:lohnexporte|' || (e->>'id')
      from jsonb_array_elements(
             case when jsonb_typeof(v->'items') = 'array' then v->'items' else '[]'::jsonb end) e
     where nullif(e->>'typ', '') is not null
       and (e->>'typ') in ('DATEV','CSV','PDF','Excel','Nachweis','Verlauf')
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_exporte'; uebernommen := n; return next;
  -- Le chaînage remplaçant → remplacé se repose une fois les lignes en place.
  update public.lohn_exporte a
     set ersetzt_durch = b.id
    from public.lohn_exporte b, public.app_state s,
         lateral jsonb_array_elements(
           case when jsonb_typeof(s.value::jsonb ->'items') = 'array' then s.value::jsonb ->'items' else '[]'::jsonb end) e
   where s.key = p_prefix || 'state:lohnexporte'
     and a.source_key = p_prefix || 'state:lohnexporte|' || (e->>'id')
     and b.source_key = p_prefix || 'state:lohnexporte|' || (e->>'ersetztDurch')
     and a.ersetzt_durch is null;

  -- 11.8) state:nachweis → lohn_nachweis_azk ; clef « maId|monat »
  select value into v from public.app_state where key = p_prefix || 'state:nachweis';
  with q as (
    insert into public.lohn_nachweis_azk
      (monat, mitarbeiter_ref, mitarbeiter_id, azk_vormonat, autor, erfasst_am, grund, source_key)
    select split_part(k.key, '|', 2), split_part(k.key, '|', 1),
           public.lohn_ma_uuid(split_part(k.key, '|', 1)),
           nullif(k.value::jsonb ->>'azkVormonat', '')::numeric,
           k.value::jsonb ->>'autor',
           coalesce(nullif(k.value::jsonb ->>'datum', '')::timestamptz, now()),
           k.value::jsonb ->>'grund',
           p_prefix || 'state:nachweis|' || k.key
      from jsonb_each(public.als_objekt(v)) k
     where public.ist_monat(split_part(k.key, '|', 2))
       and nullif(split_part(k.key, '|', 1), '') is not null
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'lohn_nachweis_azk'; uebernommen := n; return next;

  -- 11.9) state:bueroabschluss → buero_monatsabschluss (+ son verlauf)
  --       AVANT buero_zeiten : le verrou du §6 doit connaître les mois clos.
  select value into v from public.app_state where key = p_prefix || 'state:bueroabschluss';
  with q as (
    insert into public.buero_monatsabschluss (monat, status, schnappschuss, von, ts, source_key)
    select m.key,
           case when coalesce(m.value::jsonb ->>'status', 'offen') = 'offen' then 'offen'
                else 'geschlossen' end::public.monatsstand,
           m.value::jsonb ->'schnappschuss', m.value::jsonb ->>'von',
           coalesce(nullif(m.value::jsonb ->>'ts', '')::timestamptz, now()),
           p_prefix || 'state:bueroabschluss|' || m.key
      from jsonb_each(public.als_objekt(v)) m
     where public.ist_monat(m.key)
       -- Un mois dit « geschlossen » SANS photo ne peut pas entrer clos : la
       -- contrainte le refuserait. Il entre OUVERT, et la ligne de reprise le
       -- dit. On ne fabrique pas une photo qui n'a pas été prise.
       and (coalesce(m.value::jsonb ->>'status', 'offen') = 'offen' or m.value ? 'schnappschuss')
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'buero_monatsabschluss'; uebernommen := n; return next;

  with q as (
    insert into public.buero_abschluss_verlauf (monat, aktion, akteur, ts, source_key)
    select m.key,
           case when h.value::jsonb ->>'aktion' = 'geschlossen' then 'geschlossen'
                else 'wieder_geoeffnet' end,
           h.value::jsonb ->>'akteur',
           coalesce(nullif(h.value::jsonb ->>'ts', '')::timestamptz, now()),
           p_prefix || 'state:bueroabschluss|' || m.key || '|verlauf|' || h.ordinality
      from jsonb_each(public.als_objekt(v)) m,
           lateral jsonb_array_elements(
             case when jsonb_typeof(m.value::jsonb ->'verlauf') = 'array'
                  then m.value::jsonb ->'verlauf' else '[]'::jsonb end) with ordinality h(value, ordinality)
     where exists (select 1 from public.buero_monatsabschluss b where b.monat = m.key)
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'buero_abschluss_verlauf'; uebernommen := n; return next;

  -- 11.10) state:buerokonfig → buero_konditionen
  --        Le KV ne porte AUCUNE date d'effet : la condition reprise vaut
  --        « depuis toujours » (1970-01) pour ne rien antidater ni écraser.
  select value into v from public.app_state where key = p_prefix || 'state:buerokonfig';
  with q as (
    insert into public.buero_konditionen
      (mitarbeiter_ref, mitarbeiter_id, gueltig_ab, modus, fixgehalt,
       stunden_tag, stunden_woche, stunden_monat, notiz, gesetzt_von, gesetzt_ts, source_key)
    select k.key, public.lohn_ma_uuid(k.key), '1970-01',
           case when k.value::jsonb ->>'modus' = 'fix' then 'fix' else 'stunden' end::public.buero_lohn_modus,
           nullif(k.value::jsonb ->>'fixgehalt', '')::numeric,
           nullif(k.value::jsonb ->>'stundenTag', '')::numeric,
           nullif(k.value::jsonb ->>'stundenWoche', '')::numeric,
           nullif(k.value::jsonb ->>'stundenMonat', '')::numeric,
           k.value::jsonb ->>'notiz', k.value::jsonb ->>'von',
           coalesce(nullif(k.value::jsonb ->>'ts', '')::timestamptz, now()),
           p_prefix || 'state:buerokonfig|' || k.key
      from jsonb_each(public.als_objekt(v)) k
     where jsonb_typeof(k.value::jsonb) = 'object'
       and (k.value::jsonb ->>'modus' <> 'fix' or nullif(k.value::jsonb ->>'fixgehalt', '') is not null)
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'buero_konditionen'; uebernommen := n; return next;

  -- 11.11) state:buero → buero_zeiten (corbeille comprise)
  select value into v from public.app_state where key = p_prefix || 'state:buero';
  with q as (
    insert into public.buero_zeiten
      (mitarbeiter_ref, mitarbeiter_id, datum, von, bis, stunden, notiz, akteur, erfasst_am,
       geprueft, geprueft_von, geprueft_ts,
       geprueft_zurueck_von, geprueft_zurueck_ts, geprueft_zurueck_grund,
       geloescht, geloescht_von, geloescht_am, loesch_grund, source_key)
    select e->>'maId', public.lohn_ma_uuid(e->>'maId'), (e->>'datum')::date,
           nullif(e->>'von', '')::time, nullif(e->>'bis', '')::time,
           (e->>'stunden')::numeric, e->>'notiz', e->>'akteur',
           coalesce(nullif(e->>'ts', '')::timestamptz, now()),
           (e->'geprueft') is not null and jsonb_typeof(e->'geprueft') = 'object',
           e->'geprueft'->>'von', nullif(e->'geprueft'->>'ts', '')::timestamptz,
           e->'gepruefetZurueck'->>'von', nullif(e->'gepruefetZurueck'->>'ts', '')::timestamptz,
           case when jsonb_typeof(e->'gepruefetZurueck') = 'object'
                then coalesce(nullif(btrim(e->'gepruefetZurueck'->>'grund'), ''),
                              'Grund nicht erfasst (Übernahme aus state:buero)') end,
           coalesce((e->>'geloescht')::boolean, false),
           e->>'geloeschtVon', nullif(e->>'deletedAt', '')::timestamptz,
           case when coalesce((e->>'geloescht')::boolean, false)
                then coalesce(nullif(btrim(e->>'loeschGrund'), ''),
                              'Grund nicht erfasst (Übernahme aus state:buero)') end,
           p_prefix || 'state:buero|' || (e->>'id')
      from jsonb_array_elements(case when jsonb_typeof(v) = 'array' then v else '[]'::jsonb end) e
     where (e->>'datum') ~ '^\d{4}-\d{2}-\d{2}$'
       and (e->>'stunden') ~ '^[0-9]+([.][0-9]+)?$' and (e->>'stunden')::numeric > 0
    on conflict (source_key) do nothing
    returning 1)
  select count(*) into n from q;
  tabelle := 'buero_zeiten'; uebernommen := n; return next;

  perform set_config('josan.intern', '', true);
  return;
end $$;

revoke all on function public.reprise_lohn_buero_aus_kv(text) from public, anon, authenticated;
comment on function public.reprise_lohn_buero_aus_kv(text) is
  'Déverse les onze clefs KV du groupe Lohn/Büro dans les seize tables. Idempotente (source_key), n''écrit jamais dans app_state. p_prefix = ''demo:'' pour le magasin parallèle.';


-- =============================================================================
-- 12) LE CONTRÔLE — ce que le KV porte, face à ce que les tables portent.
--     À lire AVANT et APRÈS la reprise : deux colonnes qui ne se rejoignent
--     pas veulent dire que la reprise a écarté des lignes, et lesquelles.
-- =============================================================================
create or replace function public.reprise_lohn_buero_pruefen(p_prefix text default '')
returns table (couloir text, im_kv bigint, in_tabellen bigint)
language sql stable
security definer set search_path = public, pg_temp
as $$
  with kv as (select key, value from public.app_state)
  select 'state:lohn',
         (select count(*) from kv, lateral jsonb_array_elements(
            case when jsonb_typeof(kv.value::jsonb)='array' then kv.value::jsonb else '[]'::jsonb end)
           where kv.key = p_prefix||'state:lohn'),
         (select count(*) from public.lohn_abrechnungen)
  union all select 'state:lohnabschluss',
         (select count(*) from kv, lateral jsonb_each(public.als_objekt(kv.value::jsonb)) m,
            lateral jsonb_each(case when jsonb_typeof(m.value::jsonb)='object' then m.value::jsonb else '{}'::jsonb end)
           where kv.key = p_prefix||'state:lohnabschluss'),
         (select count(*) from public.lohn_abrechnungsstand)
  union all select 'state:lohnkonfig',
         (select count(*) from kv, lateral jsonb_each(public.als_objekt(kv.value::jsonb))
           where kv.key = p_prefix||'state:lohnkonfig'),
         (select count(*) from public.lohn_konfig)
  union all select 'state:lohnsaetze',
         (select count(*) from kv where kv.key = p_prefix||'state:lohnsaetze'),
         (select count(*) from public.lohn_stundensaetze)
       + (select count(*) from public.lohn_funktionszusaetze)
       + (select count(*) from public.lohn_zuschlagsregeln)
       + (select count(*) from public.lohn_feiertage)
       + (select count(*) from public.lohn_vma_regeln)
  union all select 'state:lohnfreigabe',
         (select count(*) from kv, lateral jsonb_each(public.als_objekt(kv.value::jsonb))
           where kv.key = p_prefix||'state:lohnfreigabe'),
         (select count(*) from public.lohn_freigaben)
  union all select 'state:lohnklaerung',
         (select count(*) from kv, lateral jsonb_array_elements(
            case when jsonb_typeof(kv.value::jsonb)='array' then kv.value::jsonb else '[]'::jsonb end)
           where kv.key = p_prefix||'state:lohnklaerung'),
         (select count(*) from public.lohn_klaerungsfaelle)
  union all select 'state:lohnexporte',
         (select count(*) from kv, lateral jsonb_array_elements(
            case when jsonb_typeof(kv.value::jsonb ->'items')='array' then kv.value::jsonb ->'items' else '[]'::jsonb end)
           where kv.key = p_prefix||'state:lohnexporte'),
         (select count(*) from public.lohn_exporte)
  union all select 'state:nachweis',
         (select count(*) from kv, lateral jsonb_each(public.als_objekt(kv.value::jsonb))
           where kv.key = p_prefix||'state:nachweis'),
         (select count(*) from public.lohn_nachweis_azk)
  union all select 'state:buero',
         (select count(*) from kv, lateral jsonb_array_elements(
            case when jsonb_typeof(kv.value::jsonb)='array' then kv.value::jsonb else '[]'::jsonb end)
           where kv.key = p_prefix||'state:buero'),
         (select count(*) from public.buero_zeiten)
  union all select 'state:buerokonfig',
         (select count(*) from kv, lateral jsonb_each(public.als_objekt(kv.value::jsonb))
           where kv.key = p_prefix||'state:buerokonfig'),
         (select count(*) from public.buero_konditionen)
  union all select 'state:bueroabschluss',
         (select count(*) from kv, lateral jsonb_each(public.als_objekt(kv.value::jsonb))
           where kv.key = p_prefix||'state:bueroabschluss'),
         (select count(*) from public.buero_monatsabschluss);
$$;
revoke all on function public.reprise_lohn_buero_pruefen(text) from public, anon;
grant execute on function public.reprise_lohn_buero_pruefen(text) to authenticated;


-- =============================================================================
-- 13) LE DRAPEAU — il ne bouge pas. `lohn` reste en KV, `buero` naît en KV.
--     C'est la seule ligne à changer le jour de la bascule, et la seule à
--     remettre le jour du retour arrière.
-- =============================================================================
insert into public.app_config (key, value)
values ('read_from', '{"lohn":"kv","buero":"kv"}'::jsonb)
on conflict (key) do update
  set value = coalesce(public.app_config.value, '{}'::jsonb)
              || jsonb_build_object('lohn',  coalesce(public.app_config.value::jsonb ->>'lohn',  'kv'),
                                    'buero', coalesce(public.app_config.value::jsonb ->>'buero', 'kv')),
      geaendert_am = now();