-- =============================================================================
-- 20260912120000_projekte_statistik_doku_tabellen.sql
-- GROUPE « projekte-statistik-doku » — quinze couloirs du magasin app_state
-- deviennent des tables, UNE LIGNE PAR UNITÉ DU MÉTIER.
-- =============================================================================
-- ORDRE DE WILFRID : « il faut que chaque prossessus a sa propre table » et
-- « il ne doit plus avoir de probleme de collision ». Donner un nom de table à
-- une clef ne suffit pas : `state:koordination` déménagé dans une table d'UNE
-- SEULE LIGNE { todos, ziele, berichte } garderait EXACTEMENT la collision
-- d'aujourd'hui — le chef qui pose un objectif et le service qui dépose son
-- rapport écriraient encore le même octet. L'unité de la ligne est donc le
-- FAIT : une tâche, un objectif, un rapport, un avenant, un prix, un trajet,
-- une réponse à un cas, une version de pièce, un mois fermé, une semaine.
--
-- LES QUINZE COULOIRS, ET CE QU'ILS DEVIENNENT :
--   state:projekte                    → projekte + 5 tables filles
--   state:nachtraege                  → nachtraege + verlauf + dateien
--   state:kundenkataloge              → kunden_katalog_preise
--   state:statistik                   → statistik_eigene_kosten (+ aufteilung),
--                                       statistik_kostenmodell,
--                                       kosten_zuordnungen (EXISTE : ALTER)
--   state:statistik_entscheidungen    → statistik_entscheidungen + verlauf
--   state:statistik_wirtschaftregeln  → statistik_wirtschaftsregeln
--   state:dokumentationen             → dokumentationen + gliederung + nummernkreise
--   state:dokumentation_regeln        → dokumentation_schwellen
--   state:datencenter                 → datencenter_dokument_overlay + datencenter_ansicht
--   state:koordination                → todos (EXISTE : ALTER) + 5 filles,
--                                       ziele, berichte + anlagen + kennzahlen
--   state:monatsabschluss             → monatsabschluesse + verlauf + kennzahlen
--   state:abschluss                   → wochen_abschluesse + verlauf
--   state:bareme                      → bareme + barem_gewichte
--   state:distanzmatrix               → distanz_matrix
--   state:steuerfaelle                → steuerfall_antworten
--
-- CE QUE CETTE MIGRATION NE FAIT PAS : elle ne touche PAS `app_config.read_from`.
-- Les huit domaines restent en « kv », l'app continue de lire le magasin, et
-- aucune de ces tables n'est lue par un écran tant que Wilfrid ne bascule pas
-- le drapeau (bloc M en fin de fichier). Aucune clef app_state n'est effacée.
--
-- DEUX LIENS QUI RESTENT DU TEXTE, ET POURQUOI. Le KV nomme ses Baustellen et
-- ses acteurs par leur LIBELLÉ (`clean(daten.baustelle)`, `akteur`), pas par un
-- uuid : chaque table porte donc le couple (`*_id` facultatif vers la table de
-- référence, `*_name` qui est ce que le magasin contient vraiment). Poser une
-- clef étrangère obligatoire sur un nom perdrait des lignes à la reprise ;
-- garder le nom seul perdrait le lien. Les deux tiennent. Même raison pour
-- `datei_id text` : l'identifiant d'un fichier du magasin est `file:<uid>` avec
-- un uid de sept caractères, jamais un uuid.
--
-- CONVENTIONS DE LA MAISON, tenues ici : id uuid, created_at/updated_at,
-- trigger trg_90 (updated_at), trigger trg_99 (audit), RLS deny by default,
-- GRANT explicite. Depuis le 12.09 les privilèges par défaut n'ouvrent plus
-- rien à `authenticated` : une table sans grant est muette, et c'est voulu.
--
-- IDEMPOTENTE : create table if not exists, create index if not exists,
-- drop policy if exists + create policy, on conflict do nothing.
-- =============================================================================


-- ---------------------------------------------------------------------------
-- 0) Les énumérations. Celles dont les valeurs viennent du code sont reprises
--    MOT POUR MOT (nachtrag_status = NACHTRAG_STATUS de projekte/logic.js). Là
--    où l'app emploie des libellés avec espaces et accents (ENTSCHEIDUNG_STATUS :
--    « In Prüfung », « Wirkung bestätigt »), on garde du texte sous CHECK : la
--    reprise doit rendre la valeur telle quelle, sans table de traduction qui
--    divergerait un jour.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.nachtrag_status as enum (
  'erfasst', 'pruefung', 'eingereicht', 'genehmigt', 'abgelehnt', 'abgerechnet');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.nachtrag_typ as enum (
  'stunden', 'funktion_fremd', 'material', 'zeitraum', 'ausfall', 'budget', 'frei');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.kosten_wirkung as enum (
  'pauschal_tage', 'pauschal_umsatz', 'pauschal_schichten', 'pauschal_gleich',
  'direkt', 'aufteilen', 'nicht_umlegen');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.kosten_rhythmus as enum (
  'einmalig', 'monatlich', 'quartalsweise', 'jaehrlich');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.ziel_status as enum (
  'offen', 'gemeldet', 'unzureichend', 'erreicht', 'verfehlt');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.bericht_status as enum ('neu', 'gelesen', 'in_bearbeitung', 'erledigt');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.abschluss_kanal as enum ('baustelle', 'buero');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.monat_status as enum ('offen', 'geschlossen');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.distanz_lage as enum ('gemessen', 'berechnet', 'geschaetzt', 'unbekannt');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.distanz_art as enum ('ma_bau', 'bau_bau');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.barem_strategie as enum (
  'ausgewogen', 'guenstig', 'wenigste_aenderungen', 'benutzerdefiniert');
exception when duplicate_object then null; end $$;

-- Les cinq statuts de tâche que l'app connaît et que `todo_status` n'a pas
-- (koordination/logic.js#TODO_STATUS en compte neuf, l'enum quatre). ADD VALUE
-- et rien d'autre : aucune ligne de CE fichier ne les emploie — PostgreSQL
-- interdit d'utiliser dans la même transaction une valeur qu'on vient
-- d'ajouter à un type préexistant. Le statut des tâches reprises se pose au
-- bloc L.7bis, à rejouer après.
alter type public.todo_status add value if not exists 'zugewiesen';
alter type public.todo_status add value if not exists 'blockiert';
alter type public.todo_status add value if not exists 'unzureichend';
alter type public.todo_status add value if not exists 'geprueft';
alter type public.todo_status add value if not exists 'storniert';


-- ===========================================================================
-- A) PROJEKTE & NACHTRÄGE
-- ===========================================================================

-- A.1) projekte — UNE LIGNE = UNE MASSNAHME.
create table if not exists public.projekte (
  id                uuid primary key default gen_random_uuid(),
  kv_id             text unique,               -- l'id du magasin (uid) : l'ancre de la reprise
  titel             text,
  kunde             text,
  pnr               text,                      -- Projekt-Nr : le rattachement n°107
  share_id          text,
  sap               text,
  zeitraum_von      date,
  zeitraum_bis      date,
  budget_gesamt     numeric(12,2) not null default 0,
  soll_personal     text,
  anforderungen     text,
  angelegt_am       timestamptz,
  angelegt_von      uuid references public.profiles (id),
  angelegt_von_name text,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint projekt_titel_oder_pnr check (
    nullif(btrim(coalesce(titel, '')), '') is not null
    or nullif(btrim(coalesce(pnr, '')), '') is not null)
);
create index if not exists projekte_kunde_idx on public.projekte (lower(coalesce(kunde, '')));
create index if not exists projekte_pnr_idx on public.projekte (lower(coalesce(pnr, '')));
comment on table public.projekte is
  'Une ligne = une Maßnahme (§9.3, n°108). Remplace le tableau unique state:projekte.';

-- A.2) projekt_anummern — UNE LIGNE = UNE A-NUMMER.
create table if not exists public.projekt_anummern (
  projekt_id uuid not null references public.projekte (id) on delete cascade,
  anr        text not null,
  created_at timestamptz not null default now(),
  primary key (projekt_id, anr)
);

-- A.3) projekt_baustellen — UNE LIGNE = UN CHANTIER rattaché par son NOM (n°112).
create table if not exists public.projekt_baustellen (
  projekt_id     uuid not null references public.projekte (id) on delete cascade,
  baustelle_name text not null,
  baustelle_id   uuid references public.baustellen (id) on delete set null,
  uebernommen_am timestamptz not null default now(),
  primary key (projekt_id, baustelle_name)
);

-- A.4) projekt_preise — UNE LIGNE = LE PRIX DE VENTE D'UN CODE DE FONCTION.
create table if not exists public.projekt_preise (
  projekt_id uuid not null references public.projekte (id) on delete cascade,
  code       text not null,                    -- fnCode() : « 100 SI » → « 100 »
  preis      numeric(12,2) not null,
  updated_at timestamptz not null default now(),
  primary key (projekt_id, code)
);
comment on table public.projekt_preise is
  'Une ligne = un prix de vente €/h pour un code de fonction d''un projet. Corriger le prix du code 100 ne réécrit plus les seize autres.';

-- A.5) projekt_soll_stunden — UNE LIGNE = LE SOLL D'HEURES D'UN CODE.
create table if not exists public.projekt_soll_stunden (
  projekt_id uuid not null references public.projekte (id) on delete cascade,
  code       text not null,
  stunden    numeric(10,2) not null default 0,
  updated_at timestamptz not null default now(),
  primary key (projekt_id, code)
);

-- A.6) projekt_soll_material — UNE LIGNE = UNE POSITION DE MATÉRIEL AU DEVIS.
create table if not exists public.projekt_soll_material (
  id         uuid primary key default gen_random_uuid(),
  projekt_id uuid not null references public.projekte (id) on delete cascade,
  name       text not null,
  menge      numeric(12,3) not null default 0,
  einheit    text,
  created_at timestamptz not null default now()
);
create index if not exists projekt_soll_material_projekt_idx on public.projekt_soll_material (projekt_id);

-- A.7) nachtraege — UNE LIGNE = UN AVENANT. Le `on delete cascade` grave la
--      règle du n°126 : un Nachtrag n'existe QUE par son projet.
create table if not exists public.nachtraege (
  id               uuid primary key default gen_random_uuid(),
  kv_id            text unique,
  projekt_id       uuid not null references public.projekte (id) on delete cascade,
  nr               text not null,              -- naechsteNachtragNr : N-001 par projet
  ref              jsonb,                      -- le candidat de la machine qui l'a fait naître
  typ              public.nachtrag_typ not null default 'frei',
  betreff          text not null,
  menge            numeric(12,3) not null default 0,
  einheit          text,
  betrag           numeric(12,2) not null default 0,
  begruendung      text,
  status           public.nachtrag_status not null default 'erfasst',
  erfasst_von      uuid references public.profiles (id),
  erfasst_von_name text,
  erfasst_am       timestamptz not null default now(),
  pruefung_am      timestamptz,
  eingereicht_am   timestamptz,
  genehmigt_am     timestamptz,
  abgelehnt_am     timestamptz,
  abgerechnet_am   timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint nachtrag_betreff_nicht_leer check (nullif(btrim(betreff), '') is not null),
  constraint nachtrag_nr_je_projekt unique (projekt_id, nr)
);
create index if not exists nachtraege_projekt_idx on public.nachtraege (projekt_id);
create index if not exists nachtraege_status_idx on public.nachtraege (status);

-- A.8) nachtrag_verlauf — UNE LIGNE = UN PAS DU CIRCUIT.
create table if not exists public.nachtrag_verlauf (
  id          uuid primary key default gen_random_uuid(),
  nachtrag_id uuid not null references public.nachtraege (id) on delete cascade,
  von_status  public.nachtrag_status,
  nach_status public.nachtrag_status not null,
  akteur      uuid references public.profiles (id),
  akteur_name text,
  notiz       text,
  ts          timestamptz not null default now()
);
create index if not exists nachtrag_verlauf_nachtrag_idx on public.nachtrag_verlauf (nachtrag_id, ts);

-- A.9) nachtrag_dateien — UNE LIGNE = UNE PIÈCE JOINTE.
create table if not exists public.nachtrag_dateien (
  id          uuid primary key default gen_random_uuid(),
  nachtrag_id uuid not null references public.nachtraege (id) on delete cascade,
  datei_id    text not null,                   -- la clef file:<uid> du magasin
  name        text,
  created_at  timestamptz not null default now(),
  constraint nachtrag_datei_einmal unique (nachtrag_id, datei_id)
);

-- A.10) kunden_katalog_preise — UNE LIGNE = UN PRIX POUR UN (KUNDE, CODE).
create table if not exists public.kunden_katalog_preise (
  kunde            text not null,
  code             text not null,
  preis            numeric(12,2) not null,
  gesetzt_von      uuid references public.profiles (id),
  gesetzt_von_name text,
  updated_at       timestamptz not null default now(),
  primary key (kunde, code)
);
comment on table public.kunden_katalog_preise is
  'Une ligne = le prix de vente d''un code de fonction chez un Kunde (défaut de tout nouveau projet, n°108).';


-- ===========================================================================
-- B) STATISTIK
-- ===========================================================================

-- ---------------------------------------------------------------------------
-- B.1) kosten_zuordnungen — LA TABLE EXISTE DÉJÀ (20260718700000).
--
--   CE QU'ELLE COUVRE : la file des Vorschläge d'affectation d'un coût vers une
--   Baustelle, ses quatre statuts, le décideur, la mémoire de comptabilisation
--   (verbucht_*) et le delta vers agg_kosten_baustelle. C'est exactement le
--   métier de `state:statistik.zuordnungen`.
--
--   CE QUI LUI MANQUE POUR RECEVOIR LE MAGASIN :
--     · l'IDENTITÉ. Elle n'accepte qu'un `kosten_position_id` uuid NOT NULL ;
--       le magasin identifie un coût par sa clef économique §E
--       (kostenart|quellmodul|quellobjektId|zeitraum|baustelleId), un TEXTE.
--       Aucune ligne du KV ne rentre aujourd'hui.
--     · le NOM de la Baustelle : le magasin l'écrit en clair.
--     · le MONTANT quand la position ne vient pas de kosten_positionen. Sans
--       lui le trigger porte 0 en silence, et la rentabilité bouge de zéro
--       sans erreur ni trace.
--     · le MOTIF d'une décision (« un refus exige son motif »).
--     · le NOM du décideur (le magasin garde `zugeordnetVon`, un libellé).
-- ---------------------------------------------------------------------------
alter table public.kosten_zuordnungen alter column kosten_position_id drop not null;
alter table public.kosten_zuordnungen add column if not exists kosten_schluessel text;
alter table public.kosten_zuordnungen add column if not exists betrag numeric(12,2);
alter table public.kosten_zuordnungen add column if not exists datum date;
alter table public.kosten_zuordnungen add column if not exists vorschlag_baustelle_name text;
alter table public.kosten_zuordnungen add column if not exists ziel_baustelle_name text;
alter table public.kosten_zuordnungen add column if not exists entschieden_von_name text;
alter table public.kosten_zuordnungen add column if not exists grund text;
create unique index if not exists kosten_zuordnungen_schluessel_uidx
  on public.kosten_zuordnungen (kosten_schluessel) where kosten_schluessel is not null;
do $$ begin
alter table public.kosten_zuordnungen add constraint kosten_zuordnung_identitaet
  check (kosten_position_id is not null
         or nullif(btrim(coalesce(kosten_schluessel, '')), '') is not null);
exception when duplicate_object then null; end $$;
comment on column public.kosten_zuordnungen.kosten_schluessel is
  'Identité économique §E du magasin : kostenart|quellmodul|quellobjektId|zeitraum|baustelleId. Alternative à kosten_position_id pour les positions qui ne viennent pas de la table.';

-- Le trigger de comptabilisation lisait le montant UNIQUEMENT dans
-- kosten_positionen. Avec une Zuordnung venue du magasin il portait null,
-- coalescé à 0 par agg_delta. On lui apprend à lire le montant PORTÉ PAR LA
-- LIGNE quand il n'y a pas de position liée. Le reste est repris mot pour mot
-- de 20260718700000.
create or replace function public.kosten_zuordnung_verbuchung()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_zaehlt boolean;
  v_betrag numeric(12,2);
  v_tag    date;
begin
  if tg_op = 'DELETE' then
    if old.verbucht_baustelle_id is not null then
      perform public.agg_kosten_baustelle_delta(old.verbucht_baustelle_id, old.verbucht_tag,
        0, 0, 0, -old.verbucht_betrag, 0);
    end if;
    return old;
  end if;

  if tg_op = 'INSERT' then
    new.verbucht_baustelle_id := null;
    new.verbucht_betrag := null;
    new.verbucht_tag := null;
  end if;

  if new.kosten_position_id is not null then
    select betrag, coalesce(datum, current_date) into v_betrag, v_tag
      from public.kosten_positionen where id = new.kosten_position_id;
  else
    v_betrag := new.betrag;
    v_tag    := coalesce(new.datum, current_date);
  end if;

  v_zaehlt := new.status in ('bestaetigt', 'manuell')
          and new.ziel_baustelle_id is not null
          and v_betrag is not null;

  if tg_op = 'UPDATE' and old.verbucht_baustelle_id is not null
     and (not v_zaehlt
          or old.verbucht_baustelle_id is distinct from new.ziel_baustelle_id
          or old.verbucht_betrag is distinct from v_betrag
          or old.verbucht_tag is distinct from v_tag) then
    perform public.agg_kosten_baustelle_delta(old.verbucht_baustelle_id, old.verbucht_tag,
      0, 0, 0, -old.verbucht_betrag, 0);
    new.verbucht_baustelle_id := null;
    new.verbucht_betrag := null;
    new.verbucht_tag := null;
  end if;

  if v_zaehlt and new.verbucht_baustelle_id is null then
    new.verbucht_baustelle_id := new.ziel_baustelle_id;
    new.verbucht_betrag := v_betrag;
    new.verbucht_tag := v_tag;
    perform public.agg_kosten_baustelle_delta(new.ziel_baustelle_id, v_tag,
      0, 0, 0, v_betrag, 0);
  end if;

  return new;
end $$;

-- B.2) statistik_eigene_kosten — UNE LIGNE = UNE POSITION DE COÛT.
--      La corbeille du 04.09 devient deux colonnes : une position au panier
--      reste LA MÊME LIGNE, le retour la rend.
create table if not exists public.statistik_eigene_kosten (
  id                 uuid primary key default gen_random_uuid(),
  kv_id              text unique,
  kategorie          text not null,            -- catalogue ouvert (« frei » compris)
  kategorie_frei     text,
  bezeichnung        text,
  betrag             numeric(12,2) not null default 0,
  datum              date not null default current_date,
  baustelle_id       uuid references public.baustellen (id) on delete set null,
  baustelle_name     text,
  verteilungsregel   public.kosten_wirkung not null default 'direkt',
  rhythmus           public.kosten_rhythmus not null default 'einmalig',
  gueltig_bis        date,
  zeitraum_von       date,
  zeitraum_bis       date,
  satz_modus         text not null default 'betrag',
  satz               numeric(12,4),
  einheit            text,
  erstellt_rolle     public.rolle,
  erfasst_von        uuid references public.profiles (id),
  erfasst_von_name   text,
  geloescht_am       timestamptz,
  geloescht_von_name text,
  geloescht_grund    text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint eigene_kosten_satzmodus check (satz_modus in ('betrag', 'satz')),
  constraint eigene_kosten_kategorie_frei check (
    kategorie <> 'frei' or nullif(btrim(coalesce(kategorie_frei, '')), '') is not null),
  constraint eigene_kosten_loeschgrund check (
    geloescht_am is null or nullif(btrim(coalesce(geloescht_grund, '')), '') is not null)
);
create index if not exists statistik_eigene_kosten_datum_idx on public.statistik_eigene_kosten (datum desc);
create index if not exists statistik_eigene_kosten_offen_idx
  on public.statistik_eigene_kosten (kategorie) where geloescht_am is null;
comment on table public.statistik_eigene_kosten is
  'Une ligne = une position de coût du Statistiker. geloescht_am = corbeille réversible (04.09) : la ligne reste, le retour la rend.';

-- B.3) statistik_kosten_aufteilung — UNE LIGNE = LA PART D'UNE POSITION SUR UN CHANTIER.
create table if not exists public.statistik_kosten_aufteilung (
  kosten_id      uuid not null references public.statistik_eigene_kosten (id) on delete cascade,
  baustelle_name text not null,
  baustelle_id   uuid references public.baustellen (id) on delete set null,
  prozent        numeric(6,3) not null default 0,
  updated_at     timestamptz not null default now(),
  primary key (kosten_id, baustelle_name),
  constraint aufteilung_prozent_plausibel check (prozent >= 0 and prozent <= 100)
);

-- B.4) statistik_kostenmodell — UNE LIGNE = LA RÈGLE D'UNE CATÉGORIE.
create table if not exists public.statistik_kostenmodell (
  kategorie        text primary key,
  wirkung          public.kosten_wirkung not null,
  gesetzt_von      uuid references public.profiles (id),
  gesetzt_von_name text,
  updated_at       timestamptz not null default now()
);
comment on table public.statistik_kostenmodell is
  'Une ligne = ce que devient l''euro d''une catégorie (KOSTEN_WIRKUNG). Ce qui n''est pas ici garde le standard du code.';

-- B.5) statistik_entscheidungen — UNE LIGNE = UNE DÉCISION (§J/§K).
create table if not exists public.statistik_entscheidungen (
  id                     uuid primary key default gen_random_uuid(),
  kv_id                  text unique,
  baustelle_name         text not null,
  baustelle_id           uuid references public.baustellen (id) on delete set null,
  problem                text not null,
  massnahme              text not null,
  verantwortlich         text not null,        -- règle 14 : un responsable nommé
  bereich                text not null default 'sonstiges',
  kosten_aktuell         numeric(12,2) not null default 0,
  potenzial_kosten       numeric(12,2) not null default 0,
  potenzial_erloes       numeric(12,2) not null default 0,
  frist                  date,
  vertrauen              text not null default 'mittel',
  status                 text not null default 'Vorgeschlagen',
  erreicht               numeric(12,2),
  wirkung                jsonb,                -- le résultat mesuré (wirkungBewerten)
  vorgeschlagen_von      uuid references public.profiles (id),
  vorgeschlagen_von_name text,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  constraint entscheidung_status_katalog check (status in (
    'Vorgeschlagen', 'In Prüfung', 'Entschieden', 'In Umsetzung',
    'Umgesetzt', 'Abgelehnt', 'Wirkung bestätigt', 'Ohne Wirkung')),
  constraint entscheidung_vertrauen_katalog check (vertrauen in ('hoch', 'mittel', 'niedrig')),
  constraint entscheidung_pflichtfelder check (
    nullif(btrim(problem), '') is not null
    and nullif(btrim(massnahme), '') is not null
    and nullif(btrim(verantwortlich), '') is not null
    and nullif(btrim(baustelle_name), '') is not null)
);
create index if not exists statistik_entscheidungen_baustelle_idx
  on public.statistik_entscheidungen (lower(baustelle_name));
create index if not exists statistik_entscheidungen_status_idx on public.statistik_entscheidungen (status);

-- B.6) statistik_entscheidung_verlauf — UNE LIGNE = UN PAS DE LA DÉCISION.
create table if not exists public.statistik_entscheidung_verlauf (
  id              uuid primary key default gen_random_uuid(),
  entscheidung_id uuid not null references public.statistik_entscheidungen (id) on delete cascade,
  status          text not null,
  von_name        text,
  von             uuid references public.profiles (id),
  notiz           text,
  ts              timestamptz not null default now()
);
create index if not exists statistik_entscheidung_verlauf_idx
  on public.statistik_entscheidung_verlauf (entscheidung_id, ts);

-- B.7) statistik_wirtschaftsregeln — UNE LIGNE = UN SEUIL.
create table if not exists public.statistik_wirtschaftsregeln (
  schluessel       text primary key,
  wert_zahl        numeric(12,4),
  wert_text        text,
  gesetzt_von      uuid references public.profiles (id),
  gesetzt_von_name text,
  updated_at       timestamptz not null default now(),
  constraint wirtschaftsregel_hat_einen_wert check (wert_zahl is not null or wert_text is not null)
);
comment on table public.statistik_wirtschaftsregeln is
  'Une ligne = un seuil réglé dans l''app (§B.9/§H). Absent = le standard du code, jamais 0.';


-- ===========================================================================
-- C) DOKUMENTATION
-- ===========================================================================

-- C.1) dokumentationen — UNE LIGNE = UNE VERSION D'UNE PIÈCE PRODUITE.
--      L'empreinte garde sa loi : deux productions du même contenu ne font pas
--      deux versions, d'où l'unicité (linie, fingerprint).
create table if not exists public.dokumentationen (
  id                uuid primary key default gen_random_uuid(),
  kv_id             text unique,               -- « DOK-2026-EL-0007-v2 »
  nummer            text not null,             -- DOK-<jahr>-<kuerzel>-<nnnn>
  version           integer not null default 1,
  schluessel_linie  text not null,             -- abteilung|art|schluessel|fokus|variante
  abteilung_id      text not null,
  art               text not null,
  schluessel        text not null,             -- la période (2026-09, KW37…)
  fokus             text not null default '',
  variante          text not null default '',
  fingerprint       text not null,
  unterschied       text[] not null default '{}',
  titel             text,
  datei_name        text,
  datei_id          text,                      -- la clef file:<uid> du PDF déposé
  stand             text not null default 'vorlaeufig',
  erstellt_am       timestamptz not null default now(),
  erstellt_von      uuid references public.profiles (id),
  erstellt_von_name text,
  erstellt_rolle    text,
  created_at        timestamptz not null default now(),
  constraint dokumentation_version_je_linie unique (schluessel_linie, version),
  constraint dokumentation_empreinte_je_linie unique (schluessel_linie, fingerprint),
  constraint dokumentation_stand_katalog check (stand in ('vorlaeufig', 'endgueltig'))
);
create index if not exists dokumentationen_abteilung_idx
  on public.dokumentationen (abteilung_id, erstellt_am desc);
create index if not exists dokumentationen_nummer_idx on public.dokumentationen (nummer);
comment on table public.dokumentationen is
  'Une ligne = UNE VERSION d''une pièce (décision ⑮ du 12.09). L''unicité (linie, fingerprint) tient la loi « deux productions du même contenu ne font pas deux versions ».';

-- C.2) dokumentation_gliederung — UNE LIGNE = UNE SECTION D'UNE VERSION.
create table if not exists public.dokumentation_gliederung (
  dokumentation_id uuid not null references public.dokumentationen (id) on delete cascade,
  abschnitt        text not null,
  zeilen           integer not null default 0,
  position         integer not null default 0,
  primary key (dokumentation_id, abschnitt)
);

-- C.3) dokumentation_nummernkreise — UNE LIGNE = UN COMPTEUR (année, Kürzel).
create table if not exists public.dokumentation_nummernkreise (
  jahr       integer not null,
  kuerzel    text not null,                    -- EL, KS, LO… (ABK du module)
  stand      integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (jahr, kuerzel)
);

-- L'incrément est un UPDATE, la base arbitre. Une numérotation qu'un client
-- peut poser lui-même n'en est pas une : aucune policy sur la table.
create or replace function public.dokumentation_naechste_nummer(p_jahr integer, p_kuerzel text)
returns text
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_n integer;
begin
  insert into public.dokumentation_nummernkreise (jahr, kuerzel, stand)
  values (p_jahr, p_kuerzel, 1)
  on conflict (jahr, kuerzel) do update
    set stand = public.dokumentation_nummernkreise.stand + 1, updated_at = now()
  returning stand into v_n;
  return 'DOK-' || p_jahr::text || '-' || p_kuerzel || '-' || lpad(v_n::text, 4, '0');
end $$;
revoke execute on function public.dokumentation_naechste_nummer(integer, text) from public;
grant execute on function public.dokumentation_naechste_nummer(integer, text) to authenticated, service_role;

-- C.4) dokumentation_schwellen — UNE LIGNE = UN SEUIL D'AUFFÄLLIGKEIT.
create table if not exists public.dokumentation_schwellen (
  schluessel       text primary key,           -- lnTage, tankbelegTage, tuevTage…
  wert             numeric(12,4) not null,
  gesetzt_von      uuid references public.profiles (id),
  gesetzt_von_name text,
  updated_at       timestamptz not null default now(),
  constraint schwelle_nicht_negativ check (wert >= 0)
);
comment on table public.dokumentation_schwellen is
  'Une ligne = un seuil d''Auffälligkeit (Wortlaut 197 ⑥). Absent ou absurde = le standard du code (regeln.js#schwellen), jamais une règle éteinte en silence.';


-- ===========================================================================
-- D) DATENCENTER
-- ===========================================================================

-- D.1) datencenter_dokument_overlay — UNE LIGNE = LA COUCHE DOCUMENT D'UNE PIÈCE.
create table if not exists public.datencenter_dokument_overlay (
  dokument_id         text primary key,        -- l'id de la pièce chez SON domaine
  name                text,
  kategorie           text,
  geloescht           boolean not null default false,
  zugeordnet_von      uuid references public.profiles (id),
  zugeordnet_von_name text,
  zugeordnet_am       timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  -- « Un patch qui ne dit plus rien ne doit pas laisser d'entrée fantôme »
  -- (repository.js#dokumentSetzen) : la même règle, en contrainte.
  constraint overlay_nicht_leer check (
    nullif(btrim(coalesce(name, '')), '') is not null
    or nullif(btrim(coalesce(kategorie, '')), '') is not null
    or geloescht)
);
create index if not exists datencenter_overlay_papierkorb_idx
  on public.datencenter_dokument_overlay (geloescht) where geloescht;
comment on table public.datencenter_dokument_overlay is
  'Une ligne = la couche DOCUMENT du centre pour une pièce (Wortlaut 24.07, point 22). Aucune écriture métier : la pièce d''origine ne bouge pas.';

-- D.2) datencenter_ansicht — UNE LIGNE = LE RÉGLAGE D'AFFICHAGE D'UNE PERSONNE.
create table if not exists public.datencenter_ansicht (
  profil_id     uuid primary key references public.profiles (id) on delete cascade,
  sort_feld     text not null default 'datum',
  sort_richtung text not null default 'desc',
  kategorien    text[],                        -- l'ORDRE des catégories de CE lecteur
  updated_at    timestamptz not null default now(),
  constraint ansicht_richtung check (sort_richtung in ('asc', 'desc'))
);


-- ===========================================================================
-- E) KOORDINATION — le couloir où trois métiers sans rapport partagent un octet.
-- ===========================================================================

-- ---------------------------------------------------------------------------
-- E.1) todos — LA TABLE EXISTE DÉJÀ (20260718400000).
--
--   CE QU'ELLE COUVRE : la tâche, son propriétaire (compte OU rôle), priorité,
--   deadline, statut, source, délégant, cycle Organisation, référence métier,
--   achèvement, et des policies qui tiennent déjà « chacun voit les siennes,
--   la GF voit tout ».
--
--   CE QUI LUI MANQUE : besitzer_name (le responsable NOMMÉ, bloc 26),
--   gesetzt_von (qui a DONNÉ la tâche, champ relais du 04.09), vorschlag_key
--   (idempotence des Vorschläge auto), nachbesserung (ce qui reste à faire
--   quand la tâche revient), la Prüfung, les cinq statuts ajoutés plus haut,
--   et LES CINQ LISTES de la tâche, chacune dans sa table : cocher une
--   sous-tâche ne doit pas réécrire la checklist ni le fil de messages.
-- ---------------------------------------------------------------------------
alter table public.todos add column if not exists kv_id text;
alter table public.todos add column if not exists besitzer_name text;
-- Le service tel que le MAGASIN l'écrit (« lnb », « master », « material »).
-- `besitzer_rolle` reste l'enum serveur ; écraser l'un par l'autre perdrait la
-- seule valeur qui soit vraie aujourd'hui.
alter table public.todos add column if not exists besitzer_kv text;
alter table public.todos add column if not exists gesetzt_von text;
alter table public.todos add column if not exists vorschlag_key text;
alter table public.todos add column if not exists nachbesserung text;
alter table public.todos add column if not exists geprueft_von uuid references public.profiles (id);
alter table public.todos add column if not exists geprueft_am timestamptz;
create unique index if not exists todos_kv_id_uidx on public.todos (kv_id) where kv_id is not null;
create unique index if not exists todos_vorschlag_key_uidx
  on public.todos (vorschlag_key) where vorschlag_key is not null;

-- La contrainte « une tâche a un responsable » tenait sur DEUX colonnes : un
-- compte, ou un rôle de l'enum serveur. Le magasin en connaît deux autres — un
-- service sous son nom d'app, et une PERSONNE nommée (bloc 26). La règle ne
-- change pas de sens, elle cesse d'être plus étroite que la réalité qu'elle
-- juge : sans cela la reprise laisserait dehors toute tâche portée par un nom
-- propre.
alter table public.todos drop constraint if exists todo_besitzer_min;
alter table public.todos add constraint todo_besitzer_min check (
  besitzer_id is not null
  or besitzer_rolle is not null
  or nullif(btrim(coalesce(besitzer_kv, '')), '') is not null
  or nullif(btrim(coalesce(besitzer_name, '')), '') is not null);

-- Et le serveur tient la correspondance. `rolle_aus_drole` est la SEULE table
-- de correspondance de la maison (n°389) : on l'appelle, on ne la recopie pas.
create or replace function public.todo_rolle_aus_kv()
returns trigger
language plpgsql
as $$
begin
  if new.besitzer_kv is not null and new.besitzer_rolle is null then
    new.besitzer_rolle := public.rolle_aus_drole('disposition', new.besitzer_kv);
  end if;
  return new;
end $$;
drop trigger if exists trg_20_todo_rolle on public.todos;
create trigger trg_20_todo_rolle before insert or update of besitzer_kv on public.todos
  for each row execute function public.todo_rolle_aus_kv();

-- E.2) todo_unteraufgaben — UNE LIGNE = UNE SOUS-TÂCHE cochable.
create table if not exists public.todo_unteraufgaben (
  id         uuid primary key default gen_random_uuid(),
  todo_id    uuid not null references public.todos (id) on delete cascade,
  kv_id      text,
  titel      text not null,
  erledigt   boolean not null default false,
  position   integer not null default 0,
  updated_at timestamptz not null default now()
);
create index if not exists todo_unteraufgaben_todo_idx on public.todo_unteraufgaben (todo_id, position);

-- E.3) todo_mitwirkende — UNE LIGNE = UN COLLABORATEUR de la tâche.
create table if not exists public.todo_mitwirkende (
  todo_id    uuid not null references public.todos (id) on delete cascade,
  wer        text not null,
  profil_id  uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (todo_id, wer)
);

-- E.4) todo_dateien — UNE LIGNE = UNE PIÈCE JOINTE (cahier §13, bloc 5.2).
create table if not exists public.todo_dateien (
  id         uuid primary key default gen_random_uuid(),
  todo_id    uuid not null references public.todos (id) on delete cascade,
  datei_id   text not null,
  name       text,
  created_at timestamptz not null default now(),
  constraint todo_datei_einmal unique (todo_id, datei_id)
);

-- E.5) todo_nachrichten — UNE LIGNE = UN MESSAGE sur la tâche.
create table if not exists public.todo_nachrichten (
  id       uuid primary key default gen_random_uuid(),
  todo_id  uuid not null references public.todos (id) on delete cascade,
  kv_id    text,
  von_name text,
  von      uuid references public.profiles (id),
  text     text not null,
  ts       timestamptz not null default now()
);
create index if not exists todo_nachrichten_todo_idx on public.todo_nachrichten (todo_id, ts);

-- E.6) todo_status_verlauf — UNE LIGNE = UN CHANGEMENT DE STATUT.
--      Statuts en TEXTE ici, volontairement : les cinq valeurs ajoutées à
--      `todo_status` ne sont pas utilisables dans cette transaction, et un
--      historique doit pouvoir relire un statut retiré du catalogue un jour
--      sans perdre la ligne.
create table if not exists public.todo_status_verlauf (
  id          uuid primary key default gen_random_uuid(),
  todo_id     uuid not null references public.todos (id) on delete cascade,
  von_status  text,
  nach_status text not null,
  wer         text,
  wer_id      uuid references public.profiles (id),
  notiz       text,
  ts          timestamptz not null default now()
);
create index if not exists todo_status_verlauf_todo_idx on public.todo_status_verlauf (todo_id, ts);

-- E.7) ziele — UNE LIGNE = UN OBJECTIF D'ABTEILUNG.
create table if not exists public.ziele (
  id             uuid primary key default gen_random_uuid(),
  kv_id          text unique,
  periode        text,
  datum          date,
  titel          text not null,
  beschreibung   text,
  rolle          public.rolle,                 -- l'Abteilung visée ; null = « alle »
  rolle_kv       text,                         -- le nom d'app tel que le magasin l'écrit
  status         public.ziel_status not null default 'offen',
  gesetzt_von    text,                         -- le POSEUR (rôle), zielPoseur()
  gemeldet_am    timestamptz,
  gemeldet_von   text,
  gemeldet_notiz text,
  geprueft_am    timestamptz,
  geprueft_von   text,
  urteil_notiz   text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  constraint ziel_titel_nicht_leer check (nullif(btrim(titel), '') is not null)
);
create index if not exists ziele_rolle_idx on public.ziele (rolle) where rolle is not null;
create index if not exists ziele_status_idx on public.ziele (status);
comment on table public.ziele is
  'Une ligne = un objectif d''Abteilung. Posé, reçu, rendu (Rückmeldung), jugé : les quatre temps sur la même ligne, plus jamais dans le tableau des tâches.';

-- `rolle_kv` est ce que le magasin écrit (« lnb »), `rolle` ce que le JWT dit
-- (« ln_manager »). Le serveur les tient en phase, la policy ne compare que la
-- seconde : sans cela le LN-Management ne verrait pas ses propres objectifs.
create or replace function public.ziel_rolle_aus_kv()
returns trigger
language plpgsql
as $$
begin
  if new.rolle_kv is not null then
    new.rolle := public.rolle_aus_drole('disposition', new.rolle_kv);
  end if;
  return new;
end $$;
drop trigger if exists trg_20_ziel_rolle on public.ziele;
create trigger trg_20_ziel_rolle before insert or update of rolle_kv on public.ziele
  for each row execute function public.ziel_rolle_aus_kv();

-- E.8) berichte — UNE LIGNE = UN RAPPORT DE PÉRIODE.
create table if not exists public.berichte (
  id               uuid primary key default gen_random_uuid(),
  kv_id            text unique,
  abteilung        text not null,              -- le nom d'app (master, lnb, material…)
  abteilung_rolle  public.rolle,               -- le MÊME service, en langue serveur
  titel            text not null,
  text             text,
  periode          text not null default 'woche',
  datum            date not null default current_date,
  autor_name       text,
  autor            uuid references public.profiles (id),
  status           public.bericht_status not null default 'neu',
  gelesen_von_name text,
  gelesen_am       timestamptz,
  archiviert       boolean not null default false,
  archiviert_am    timestamptz,
  archiviert_von   text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint bericht_titel_nicht_leer check (nullif(btrim(titel), '') is not null)
);
create index if not exists berichte_abteilung_idx on public.berichte (abteilung, datum desc);
create index if not exists berichte_rolle_idx on public.berichte (abteilung_rolle) where abteilung_rolle is not null;
create index if not exists berichte_status_idx on public.berichte (status) where not archiviert;

create or replace function public.bericht_abteilung_rolle()
returns trigger
language plpgsql
as $$
begin
  new.abteilung_rolle := public.rolle_aus_drole('disposition', new.abteilung);
  return new;
end $$;
drop trigger if exists trg_20_abteilung_rolle on public.berichte;
create trigger trg_20_abteilung_rolle before insert or update of abteilung on public.berichte
  for each row execute function public.bericht_abteilung_rolle();

-- E.9) bericht_anlagen — UNE LIGNE = UNE PIÈCE JOINTE. « Rien n'est détruit » :
--      une pièce retirée porte archiviert, elle reste au Datencenter.
create table if not exists public.bericht_anlagen (
  id         uuid primary key default gen_random_uuid(),
  bericht_id uuid not null references public.berichte (id) on delete cascade,
  datei_id   text not null,
  name       text,
  typ        text,
  groesse    bigint,
  von_name   text,
  ts         timestamptz not null default now(),
  archiviert boolean not null default false,
  constraint bericht_anlage_einmal unique (bericht_id, datei_id)
);

-- E.10) bericht_kennzahlen — UNE LIGNE = UN CHIFFRE DU RAPPORT.
create table if not exists public.bericht_kennzahlen (
  bericht_id uuid not null references public.berichte (id) on delete cascade,
  schluessel text not null,
  wert_zahl  numeric(16,4),
  wert_text  text,
  position   integer not null default 0,
  primary key (bericht_id, schluessel)
);


-- ===========================================================================
-- F) ABSCHLUSS
-- ===========================================================================

-- F.1) monatsabschluesse — UNE LIGNE = UN MOIS D'UN CANAL DE PAIE.
--      Wortlaut n°143 + décision 29 : chantier et bureau sont DEUX paies, deux
--      clôtures, deux comptes, aucune fusion. La clef primaire (kanal, monat)
--      grave cette séparation dans la base.
create table if not exists public.monatsabschluesse (
  kanal                    public.abschluss_kanal not null default 'baustelle',
  monat                    text not null,      -- « 2026-09 »
  status                   public.monat_status not null default 'offen',
  erzwungen                boolean not null default false,
  notiz                    text,
  geschlossen_von          uuid references public.profiles (id),
  geschlossen_von_name     text,
  geschlossen_am           timestamptz,
  wiedergeoeffnet_grund    text,
  wiedergeoeffnet_am       timestamptz,
  wiedergeoeffnet_von_name text,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now(),
  primary key (kanal, monat),
  constraint monat_form check (monat ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  -- « Rouvrir n'est jamais en silence » : un motif est exigé.
  constraint monat_wiedereroeffnung_motiviert check (
    wiedergeoeffnet_am is null
    or nullif(btrim(coalesce(wiedergeoeffnet_grund, '')), '') is not null)
);
comment on table public.monatsabschluesse is
  'Une ligne = un mois de paie d''UN canal (n°143, décision 29). Chantier et bureau ne peuvent plus s''écraser.';

-- « Ein Monat in der Zukunft wird nicht geschlossen » (Q15). Cette règle ne
-- peut PAS être une contrainte CHECK : PostgreSQL exige des fonctions
-- IMMUTABLE dans un CHECK et `now()` ne l'est pas. Elle est donc un
-- déclencheur, ce qui vaut mieux qu'un CHECK qui refuserait de se créer et
-- laisserait la règle nulle part.
create or replace function public.monat_nicht_in_der_zukunft()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'geschlossen' and new.monat > to_char(now(), 'YYYY-MM') then
    raise exception 'Ein Monat in der Zukunft wird nicht geschlossen (%)', new.monat
      using errcode = '22023';
  end if;
  return new;
end $$;
drop trigger if exists trg_20_kein_zukunftsmonat on public.monatsabschluesse;
create trigger trg_20_kein_zukunftsmonat before insert or update on public.monatsabschluesse
  for each row execute function public.monat_nicht_in_der_zukunft();

-- F.2) monatsabschluss_verlauf — UNE LIGNE = UN ACTE (fermer / rouvrir).
--      Le magasin empile ce fil DANS l'enregistrement du mois : c'était « le
--      journal privé » du 02.09. Ici il se lit, se compte et se recoupe.
create table if not exists public.monatsabschluss_verlauf (
  id          uuid primary key default gen_random_uuid(),
  kanal       public.abschluss_kanal not null default 'baustelle',
  monat       text not null,
  aktion      text not null,
  akteur_name text,
  akteur      uuid references public.profiles (id),
  erzwungen   boolean not null default false,
  grund       text,
  ts          timestamptz not null default now(),
  foreign key (kanal, monat) references public.monatsabschluesse (kanal, monat) on delete cascade,
  constraint monatsabschluss_aktion_katalog check (aktion in ('geschlossen', 'wiedergeoeffnet'))
);
create index if not exists monatsabschluss_verlauf_idx on public.monatsabschluss_verlauf (kanal, monat, ts);

-- F.3) monatsabschluss_kennzahlen — UNE LIGNE = UN CHIFFRE DE LA PHOTO.
create table if not exists public.monatsabschluss_kennzahlen (
  kanal      public.abschluss_kanal not null default 'baustelle',
  monat      text not null,
  bereich    text not null,                    -- lohn, ln, kraftstoff…
  schluessel text not null,                    -- mitarbeiter, offenBeimSchliessen…
  wert_zahl  numeric(16,4),
  wert_text  text,
  primary key (kanal, monat, bereich, schluessel),
  foreign key (kanal, monat) references public.monatsabschluesse (kanal, monat) on delete cascade
);

-- F.4) wochen_abschluesse — UNE LIGNE = UNE SEMAINE FACTURÉE (ou reprise).
create table if not exists public.wochen_abschluesse (
  week_tag         text primary key,           -- le tag de la semaine du plan
  abgerechnet      boolean not null default false,
  gesetzt_am       timestamptz not null default now(),
  gesetzt_von      uuid references public.profiles (id),
  gesetzt_von_name text,
  ruecksetz_grund  text,
  updated_at       timestamptz not null default now(),
  -- Un motif vide n'est pas un motif. La règle (1) du 04.09 (A1-15) porte sur
  -- le GESTE, pas sur l'état : elle est opposable sur la ligne de verlauf.
  constraint woche_grund_nicht_leer check (
    ruecksetz_grund is null or nullif(btrim(ruecksetz_grund), '') is not null)
);

-- F.5) wochen_abschluss_verlauf — UNE LIGNE = UN GESTE sur la semaine.
--      Ce que le magasin PERD aujourd'hui : la marque précédente. Le champ
--      `ts` s'écrase à chaque bascule.
create table if not exists public.wochen_abschluss_verlauf (
  id          uuid primary key default gen_random_uuid(),
  week_tag    text not null references public.wochen_abschluesse (week_tag) on delete cascade,
  abgerechnet boolean not null,
  akteur_name text,
  akteur      uuid references public.profiles (id),
  grund       text,
  ts          timestamptz not null default now(),
  -- Règle (1) de Wilfrid du 04.09 : REPRENDRE une semaine facturée exige son
  -- motif ; poser la marque n'en exige pas.
  constraint woche_ruecksetzung_motiviert check (
    abgerechnet or nullif(btrim(coalesce(grund, '')), '') is not null)
);
create index if not exists wochen_abschluss_verlauf_idx on public.wochen_abschluss_verlauf (week_tag, ts);


-- ===========================================================================
-- G) EINSATZSTEUERUNG
-- ===========================================================================

-- G.1) bareme — UNE LIGNE = UNE VERSION DU BARÈME, valable À PARTIR d'un jour.
create table if not exists public.bareme (
  id           uuid primary key default gen_random_uuid(),
  barem_id     text not null,                  -- l'empreinte des poids (baremId)
  ab_tag       date not null,                  -- ne vaut que pour les FUTURES propositions
  strategie    public.barem_strategie not null,
  wer          text not null,                  -- l'auteur, exigé par baremWechsel
  wer_id       uuid references public.profiles (id),
  ohne_wirkung boolean not null default false, -- un geste sans effet s'enregistre quand même
  created_at   timestamptz not null default now(),
  constraint barem_wer_nicht_leer check (nullif(btrim(wer), '') is not null),
  constraint barem_version_je_tag unique (ab_tag, barem_id)
);
create index if not exists bareme_ab_tag_idx on public.bareme (ab_tag desc);
comment on table public.bareme is
  'Une ligne = une version du barème (U7.2). baremAm(jour) = la dernière ligne dont ab_tag <= jour : le passé ne se réécrit pas.';

-- G.2) barem_gewichte — UNE LIGNE = UN POIDS DE CETTE VERSION, avec ce qu'il
--      VALAIT avant. La différence survit exactement, sans second registre.
create table if not exists public.barem_gewichte (
  barem_id_ref uuid not null references public.bareme (id) on delete cascade,
  schluessel   text not null,
  wert         numeric(10,4) not null,
  wert_vorher  numeric(10,4),
  primary key (barem_id_ref, schluessel)
);

-- G.3) distanz_matrix — UNE LIGNE = UN TRAJET (une case de la matrice).
--      Une case PORTE SON ÉTAT : `lage` n'est pas décorative, un kilométrage
--      sans elle est le nombre inventé que cette étape existe pour empêcher.
--      `endgueltig` dit qu'on a RENONCÉ : sans lui la file repose la même
--      question à l'infini (n°174).
create table if not exists public.distanz_matrix (
  art         public.distanz_art not null,
  von         text not null,                   -- schluesselTeil() : normalisé
  nach        text not null,
  km          numeric(10,1),
  lage        public.distanz_lage not null default 'unbekannt',
  quelle      text,                            -- osrm, manuell, schaetzung…
  gemessen_am timestamptz,
  grund       text,                            -- « unbekannt avec son motif est une réponse »
  endgueltig  boolean not null default false,
  updated_at  timestamptz not null default now(),
  primary key (art, von, nach),
  constraint distanz_lage_koharent check (km is not null or lage = 'unbekannt')
);
create index if not exists distanz_matrix_offen_idx
  on public.distanz_matrix (art) where km is null and not endgueltig;
comment on table public.distanz_matrix is
  'Une ligne = un trajet. Pour art = bau_bau la paire est TRIÉE à l''écriture (symétrie assumée, logic.js#distanzSchluessel) : A→B et B→A tombent sur la même ligne.';

-- G.4) steuerfall_antworten — UNE LIGNE = UNE RÉPONSE HUMAINE À UN CAS.
--      On ne persiste QUE le fil, pas le cas : la détection se recalcule depuis
--      les faits, et « un store qui se réécrit quand on regarde un écran finit
--      par écrire ce qu'on n'a pas décidé ».
create table if not exists public.steuerfall_antworten (
  id              uuid primary key default gen_random_uuid(),
  fall_schluessel text not null,               -- fall:<art>:<baustelle>:<datum>
  art             text not null,
  baustelle_norm  text not null,
  datum           date not null,
  bereich         text,
  wer             text not null,               -- exigé : pas d'« Anonym »
  wer_id          uuid references public.profiles (id),
  text            text not null,               -- exigé
  am              date,
  vom_zielbereich boolean not null default false,
  created_at      timestamptz not null default now(),
  constraint steuerfall_antwort_vollstaendig check (
    nullif(btrim(wer), '') is not null and nullif(btrim(text), '') is not null)
);
create index if not exists steuerfall_antworten_fall_idx
  on public.steuerfall_antworten (fall_schluessel, created_at);
comment on table public.steuerfall_antworten is
  'Une ligne = une réponse à un cas de pilotage (U3.4). Le STATUT du cas n''est pas ici : il se ferme sur un FAIT (U3.2), jamais sur une réponse.';


-- ===========================================================================
-- H) TRIGGERS TECHNIQUES — updated_at (trg_90) et audit (trg_99).
--    Pas d'audit sur les tables filles purement dérivées (gliederung,
--    kennzahlen, gewichte) ni sur les journaux, qui SONT déjà l'audit.
-- ===========================================================================
do $$
declare t text;
begin
  foreach t in array array[
    'projekte', 'projekt_preise', 'projekt_soll_stunden', 'nachtraege',
    'kunden_katalog_preise', 'statistik_eigene_kosten', 'statistik_kosten_aufteilung',
    'statistik_kostenmodell', 'statistik_entscheidungen', 'statistik_wirtschaftsregeln',
    'dokumentation_schwellen', 'dokumentation_nummernkreise',
    'datencenter_dokument_overlay', 'datencenter_ansicht',
    'todo_unteraufgaben', 'ziele', 'berichte',
    'monatsabschluesse', 'wochen_abschluesse', 'distanz_matrix'
  ] loop
    execute format('drop trigger if exists trg_90_updated_at on public.%I', t);
    execute format(
      'create trigger trg_90_updated_at before update on public.%I '
      'for each row execute function public.setze_updated_at()', t);
  end loop;

  foreach t in array array[
    'projekte', 'nachtraege', 'kunden_katalog_preise', 'statistik_eigene_kosten',
    'statistik_kostenmodell', 'statistik_entscheidungen', 'statistik_wirtschaftsregeln',
    'dokumentationen', 'dokumentation_schwellen', 'datencenter_dokument_overlay',
    'ziele', 'berichte', 'monatsabschluesse', 'wochen_abschluesse',
    'bareme', 'distanz_matrix', 'steuerfall_antworten'
  ] loop
    execute format('drop trigger if exists trg_99_audit on public.%I', t);
    execute format(
      'create trigger trg_99_audit after insert or update or delete on public.%I '
      'for each row execute function public.audit_zeile()', t);
  end loop;
end $$;


-- ===========================================================================
-- I) LES PERMISSIONS. Les listes ne sont pas un arbitrage : elles sont la
--    MESURE de SCHREIB_BEREICHE (src/lib/roles.js), traduites par la table
--    drôle vers rolle (master → administrator, chefin → geschaeftsfuehrung,
--    lnb → ln_manager, material → materialwirtschaft). Personne ne gagne ni ne
--    perd un droit ce jour ; ce qui change, c'est que le droit devient
--    opposable côté serveur — la porte écran n'est pas la porte réseau (n°403).
-- ===========================================================================
insert into public.role_permissions (rolle, permission) values
  ('administrator', 'projekte.select'), ('geschaeftsfuehrung', 'projekte.select'),
  ('teamleiter', 'projekte.select'), ('projektmanager', 'projekte.select'),
  ('statistiker', 'projekte.select'), ('ln_manager', 'projekte.select'),
  ('lohn', 'projekte.select'), ('einsatzleiter', 'projekte.select'),
  ('administrator', 'projekte.write'), ('geschaeftsfuehrung', 'projekte.write'),
  ('projektmanager', 'projekte.write'),
  -- SCHREIB_BEREICHE.nachtrag : master, chefin, teamleiter, projektmanager.
  ('administrator', 'nachtrag.write'), ('geschaeftsfuehrung', 'nachtrag.write'),
  ('teamleiter', 'nachtrag.write'), ('projektmanager', 'nachtrag.write'),
  -- §9.3 : « nur die Geschäftsführung entscheidet über einen Nachtrag ».
  ('administrator', 'nachtrag.entscheiden'), ('geschaeftsfuehrung', 'nachtrag.entscheiden'),
  ('administrator', 'katalog.write'), ('geschaeftsfuehrung', 'katalog.write'),
  ('projektmanager', 'katalog.write'),
  ('administrator', 'statistik.select'), ('geschaeftsfuehrung', 'statistik.select'),
  ('statistiker', 'statistik.select'), ('teamleiter', 'statistik.select'),
  ('lohn', 'statistik.select'),
  ('administrator', 'statistik.write'), ('geschaeftsfuehrung', 'statistik.write'),
  ('statistiker', 'statistik.write'),
  ('administrator', 'statistik.regeln.write'), ('geschaeftsfuehrung', 'statistik.regeln.write'),
  -- SCHREIB_BEREICHE.dokumentation : les quatorze profils.
  ('administrator', 'dokumentation.write'), ('geschaeftsfuehrung', 'dokumentation.write'),
  ('teamleiter', 'dokumentation.write'), ('einsatzleiter', 'dokumentation.write'),
  ('unterkunft', 'dokumentation.write'), ('fahrgemeinschaft', 'dokumentation.write'),
  ('statistiker', 'dokumentation.write'), ('projektmanager', 'dokumentation.write'),
  ('lohn', 'dokumentation.write'), ('kraftstoff', 'dokumentation.write'),
  ('fuhrpark', 'dokumentation.write'), ('verwaltung', 'dokumentation.write'),
  ('materialwirtschaft', 'dokumentation.write'), ('ln_manager', 'dokumentation.write'),
  ('administrator', 'dokumentation.select'), ('geschaeftsfuehrung', 'dokumentation.select'),
  ('teamleiter', 'dokumentation.select'), ('einsatzleiter', 'dokumentation.select'),
  ('unterkunft', 'dokumentation.select'), ('fahrgemeinschaft', 'dokumentation.select'),
  ('statistiker', 'dokumentation.select'), ('projektmanager', 'dokumentation.select'),
  ('lohn', 'dokumentation.select'), ('kraftstoff', 'dokumentation.select'),
  ('fuhrpark', 'dokumentation.select'), ('verwaltung', 'dokumentation.select'),
  ('materialwirtschaft', 'dokumentation.select'), ('ln_manager', 'dokumentation.select'),
  ('administrator', 'dokumentation.regeln.write'), ('geschaeftsfuehrung', 'dokumentation.regeln.write'),
  -- SCHREIB_BEREICHE.dateien : la couche document du centre suit le Postfach.
  ('administrator', 'dateien.write'), ('geschaeftsfuehrung', 'dateien.write'),
  ('teamleiter', 'dateien.write'), ('einsatzleiter', 'dateien.write'),
  ('ln_manager', 'dateien.write'), ('kraftstoff', 'dateien.write'),
  ('fuhrpark', 'dateien.write'), ('verwaltung', 'dateien.write'), ('lohn', 'dateien.write'),
  -- SCHREIB_BEREICHE.berichte_lesen : master, chefin, teamleiter.
  ('administrator', 'ziele.write'), ('geschaeftsfuehrung', 'ziele.write'),
  ('teamleiter', 'ziele.write'),
  ('administrator', 'berichte.select'), ('geschaeftsfuehrung', 'berichte.select'),
  ('teamleiter', 'berichte.select'),
  -- SCHREIB_BEREICHE.abschluss : master, chefin, lohn.
  ('administrator', 'abschluss.write'), ('geschaeftsfuehrung', 'abschluss.write'),
  ('lohn', 'abschluss.write'),
  ('administrator', 'abschluss.select'), ('geschaeftsfuehrung', 'abschluss.select'),
  ('lohn', 'abschluss.select'), ('teamleiter', 'abschluss.select'),
  ('statistiker', 'abschluss.select'), ('einsatzleiter', 'abschluss.select'),
  ('ln_manager', 'abschluss.select'),
  ('administrator', 'einsatzsteuerung.select'), ('geschaeftsfuehrung', 'einsatzsteuerung.select'),
  ('teamleiter', 'einsatzsteuerung.select'), ('einsatzleiter', 'einsatzsteuerung.select'),
  ('einsatzplaner', 'einsatzsteuerung.select'), ('unterkunft', 'einsatzsteuerung.select'),
  ('fahrgemeinschaft', 'einsatzsteuerung.select'),
  ('administrator', 'distanz.write'), ('geschaeftsfuehrung', 'distanz.write'),
  ('einsatzleiter', 'distanz.write'), ('einsatzplaner', 'distanz.write'),
  ('administrator', 'barem.write'), ('geschaeftsfuehrung', 'barem.write')
on conflict do nothing;


-- ===========================================================================
-- J) RLS — deny by default sur les quarante tables, puis les policies.
-- ===========================================================================
alter table public.projekte                        enable row level security;
alter table public.projekt_anummern                enable row level security;
alter table public.projekt_baustellen              enable row level security;
alter table public.projekt_preise                  enable row level security;
alter table public.projekt_soll_stunden            enable row level security;
alter table public.projekt_soll_material           enable row level security;
alter table public.nachtraege                      enable row level security;
alter table public.nachtrag_verlauf                enable row level security;
alter table public.nachtrag_dateien                enable row level security;
alter table public.kunden_katalog_preise           enable row level security;
alter table public.statistik_eigene_kosten         enable row level security;
alter table public.statistik_kosten_aufteilung     enable row level security;
alter table public.statistik_kostenmodell          enable row level security;
alter table public.statistik_entscheidungen        enable row level security;
alter table public.statistik_entscheidung_verlauf  enable row level security;
alter table public.statistik_wirtschaftsregeln     enable row level security;
alter table public.dokumentationen                 enable row level security;
alter table public.dokumentation_gliederung        enable row level security;
alter table public.dokumentation_nummernkreise     enable row level security;
alter table public.dokumentation_schwellen         enable row level security;
alter table public.datencenter_dokument_overlay    enable row level security;
alter table public.datencenter_ansicht             enable row level security;
alter table public.todo_unteraufgaben              enable row level security;
alter table public.todo_mitwirkende                enable row level security;
alter table public.todo_dateien                    enable row level security;
alter table public.todo_nachrichten                enable row level security;
alter table public.todo_status_verlauf             enable row level security;
alter table public.ziele                           enable row level security;
alter table public.berichte                        enable row level security;
alter table public.bericht_anlagen                 enable row level security;
alter table public.bericht_kennzahlen              enable row level security;
alter table public.monatsabschluesse               enable row level security;
alter table public.monatsabschluss_verlauf         enable row level security;
alter table public.monatsabschluss_kennzahlen      enable row level security;
alter table public.wochen_abschluesse              enable row level security;
alter table public.wochen_abschluss_verlauf        enable row level security;
alter table public.bareme                          enable row level security;
alter table public.barem_gewichte                  enable row level security;
alter table public.distanz_matrix                  enable row level security;
alter table public.steuerfall_antworten            enable row level security;

-- --- J.1) Projekte, Nachträge, Katalog ------------------------------------
-- Les six tables du projet partagent la permission de leur tête : une ligne
-- fille sans son projet ne veut rien dire (règle du n°126).
do $$
declare t text;
begin
  foreach t in array array['projekte', 'projekt_anummern', 'projekt_baustellen',
                           'projekt_preise', 'projekt_soll_stunden', 'projekt_soll_material'] loop
    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format(
      'create policy %I on public.%I for select to authenticated '
      'using ((select public.authorize(''projekte.select'')))', t || '_select', t);
    execute format('drop policy if exists %I on public.%I', t || '_schreiben', t);
    execute format(
      'create policy %I on public.%I for all to authenticated '
      'using ((select public.authorize(''projekte.write''))) '
      'with check ((select public.authorize(''projekte.write'')))', t || '_schreiben', t);
  end loop;
end $$;

-- DÉPOSER est un droit, DÉCIDER en est un autre : §9.3 en policies.
drop policy if exists nachtraege_select on public.nachtraege;
create policy nachtraege_select on public.nachtraege
  for select to authenticated using ((select public.authorize('projekte.select')));
drop policy if exists nachtraege_insert on public.nachtraege;
create policy nachtraege_insert on public.nachtraege
  for insert to authenticated
  with check ((select public.authorize('nachtrag.write')) and status in ('erfasst', 'pruefung'));
drop policy if exists nachtraege_update_einreichen on public.nachtraege;
create policy nachtraege_update_einreichen on public.nachtraege
  for update to authenticated
  using ((select public.authorize('nachtrag.write')) and status in ('erfasst', 'pruefung', 'eingereicht'))
  with check ((select public.authorize('nachtrag.entscheiden'))
              or status in ('erfasst', 'pruefung', 'eingereicht'));
drop policy if exists nachtraege_update_entscheiden on public.nachtraege;
create policy nachtraege_update_entscheiden on public.nachtraege
  for update to authenticated
  using ((select public.authorize('nachtrag.entscheiden')))
  with check ((select public.authorize('nachtrag.entscheiden')));
drop policy if exists nachtraege_delete on public.nachtraege;
create policy nachtraege_delete on public.nachtraege
  for delete to authenticated using ((select public.authorize('projekte.write')));

do $$
declare t text;
begin
  foreach t in array array['nachtrag_verlauf', 'nachtrag_dateien'] loop
    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format(
      'create policy %I on public.%I for select to authenticated '
      'using ((select public.authorize(''projekte.select'')))', t || '_select', t);
    execute format('drop policy if exists %I on public.%I', t || '_schreiben', t);
    execute format(
      'create policy %I on public.%I for all to authenticated '
      'using ((select public.authorize(''nachtrag.write''))) '
      'with check ((select public.authorize(''nachtrag.write'')))', t || '_schreiben', t);
  end loop;
end $$;

drop policy if exists kunden_katalog_preise_select on public.kunden_katalog_preise;
create policy kunden_katalog_preise_select on public.kunden_katalog_preise
  for select to authenticated using ((select public.authorize('projekte.select')));
drop policy if exists kunden_katalog_preise_schreiben on public.kunden_katalog_preise;
create policy kunden_katalog_preise_schreiben on public.kunden_katalog_preise
  for all to authenticated
  using ((select public.authorize('katalog.write')))
  with check ((select public.authorize('katalog.write')));

-- --- J.2) Statistik -------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['statistik_eigene_kosten', 'statistik_kosten_aufteilung',
                           'statistik_kostenmodell', 'statistik_entscheidungen',
                           'statistik_entscheidung_verlauf'] loop
    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format(
      'create policy %I on public.%I for select to authenticated '
      'using ((select public.authorize(''statistik.select'')))', t || '_select', t);
    execute format('drop policy if exists %I on public.%I', t || '_schreiben', t);
    execute format(
      'create policy %I on public.%I for all to authenticated '
      'using ((select public.authorize(''statistik.write''))) '
      'with check ((select public.authorize(''statistik.write'')))', t || '_schreiben', t);
  end loop;
end $$;

-- Les seuils Grün/Orange/Rot : tout le monde les LIT (sans eux un écran ne
-- sait pas de quelle couleur peindre), la Geschäftsführung seule les règle.
drop policy if exists statistik_wirtschaftsregeln_select on public.statistik_wirtschaftsregeln;
create policy statistik_wirtschaftsregeln_select on public.statistik_wirtschaftsregeln
  for select to authenticated using (true);
drop policy if exists statistik_wirtschaftsregeln_schreiben on public.statistik_wirtschaftsregeln;
create policy statistik_wirtschaftsregeln_schreiben on public.statistik_wirtschaftsregeln
  for all to authenticated
  using ((select public.authorize('statistik.regeln.write')))
  with check ((select public.authorize('statistik.regeln.write')));

-- --- J.3) Dokumentation ---------------------------------------------------
-- Le catalogue « qui documente quelle Abteilung » reste dans le code
-- (logic.js#ABTEILUNGEN) : ce n'est pas un réglage, c'est la définition d'un
-- métier. La policy dit seulement « ce profil a-t-il encore le droit ».
do $$
declare t text;
begin
  foreach t in array array['dokumentationen', 'dokumentation_gliederung'] loop
    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format(
      'create policy %I on public.%I for select to authenticated '
      'using ((select public.authorize(''dokumentation.select'')))', t || '_select', t);
    execute format('drop policy if exists %I on public.%I', t || '_schreiben', t);
    execute format(
      'create policy %I on public.%I for all to authenticated '
      'using ((select public.authorize(''dokumentation.write''))) '
      'with check ((select public.authorize(''dokumentation.write'')))', t || '_schreiben', t);
  end loop;
end $$;

-- dokumentation_nummernkreise : AUCUNE policy, donc deny-all. Le compteur ne
-- s'atteint que par dokumentation_naechste_nummer() (security definer).

drop policy if exists dokumentation_schwellen_select on public.dokumentation_schwellen;
create policy dokumentation_schwellen_select on public.dokumentation_schwellen
  for select to authenticated using ((select public.authorize('dokumentation.select')));
drop policy if exists dokumentation_schwellen_schreiben on public.dokumentation_schwellen;
create policy dokumentation_schwellen_schreiben on public.dokumentation_schwellen
  for all to authenticated
  using ((select public.authorize('dokumentation.regeln.write')))
  with check ((select public.authorize('dokumentation.regeln.write')));

-- --- J.4) Datencenter -----------------------------------------------------
drop policy if exists datencenter_overlay_select on public.datencenter_dokument_overlay;
create policy datencenter_overlay_select on public.datencenter_dokument_overlay
  for select to authenticated using ((select public.authorize('dateien.select')));
drop policy if exists datencenter_overlay_schreiben on public.datencenter_dokument_overlay;
create policy datencenter_overlay_schreiben on public.datencenter_dokument_overlay
  for all to authenticated
  using ((select public.authorize('dateien.write')))
  with check ((select public.authorize('dateien.write')));

-- Le réglage d'affichage appartient à son porteur, et à personne d'autre.
drop policy if exists datencenter_ansicht_eigen on public.datencenter_ansicht;
create policy datencenter_ansicht_eigen on public.datencenter_ansicht
  for all to authenticated
  using (profil_id = (select auth.uid()))
  with check (profil_id = (select auth.uid()));

-- --- J.5) Koordination ----------------------------------------------------
-- Les cinq tables filles d'une tâche suivent EXACTEMENT le droit de la tâche.
do $$
declare t text;
begin
  foreach t in array array['todo_unteraufgaben', 'todo_mitwirkende', 'todo_dateien',
                           'todo_nachrichten', 'todo_status_verlauf'] loop
    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format(
      'create policy %I on public.%I for select to authenticated using (exists ('
      '  select 1 from public.todos t where t.id = %I.todo_id and ('
      '    t.besitzer_id = (select auth.uid())'
      '    or t.besitzer_rolle::text = (select public.jwt_rolle())'
      '    or (select public.authorize(''todos.uebersicht'')))))',
      t || '_select', t, t);
    execute format('drop policy if exists %I on public.%I', t || '_schreiben', t);
    execute format(
      'create policy %I on public.%I for all to authenticated using (exists ('
      '  select 1 from public.todos t where t.id = %I.todo_id and ('
      '    t.besitzer_id = (select auth.uid())'
      '    or t.besitzer_rolle::text = (select public.jwt_rolle())'
      '    or (select public.authorize(''todos.zuweisen''))'
      '    or (select public.authorize(''todos.uebersicht''))))) with check (exists ('
      '  select 1 from public.todos t where t.id = %I.todo_id and ('
      '    t.besitzer_id = (select auth.uid())'
      '    or t.besitzer_rolle::text = (select public.jwt_rolle())'
      '    or (select public.authorize(''todos.zuweisen''))'
      '    or (select public.authorize(''todos.uebersicht'')))))',
      t || '_schreiben', t, t, t);
  end loop;
end $$;

-- Ziele : l'Abteilung visée voit le sien et le REND ; le poseur voit tout et
-- juge. Un Ziel sans rôle (« alle ») se lit par tout compte connecté : c'est
-- un objectif de maison, le cacher n'aurait aucun sens.
drop policy if exists ziele_select on public.ziele;
create policy ziele_select on public.ziele
  for select to authenticated
  using (rolle is null
         or rolle::text = (select public.jwt_rolle())
         or (select public.authorize('ziele.write')));
drop policy if exists ziele_schreiben on public.ziele;
create policy ziele_schreiben on public.ziele
  for all to authenticated
  using ((select public.authorize('ziele.write')))
  with check ((select public.authorize('ziele.write')));
-- La Rückmeldung : l'Abteilung visée met à jour SA ligne, et rien d'autre. La
-- colonne exacte qu'elle a le droit de bouger reste tenue par la porte
-- applicative : une policy ne sait pas dire « seulement ces trois champs ».
drop policy if exists ziele_rueckmeldung on public.ziele;
create policy ziele_rueckmeldung on public.ziele
  for update to authenticated
  using (rolle::text = (select public.jwt_rolle()))
  with check (rolle::text = (select public.jwt_rolle()));

-- Berichte : CHAQUE Abteilung dépose le sien ; les LIRE est un droit à part,
-- parce que lire un Bericht écrit (le statut, le « gelesen von », l'accusé de
-- réception chez l'auteur).
drop policy if exists berichte_select on public.berichte;
create policy berichte_select on public.berichte
  for select to authenticated
  using ((select public.authorize('berichte.select'))
         or abteilung_rolle::text = (select public.jwt_rolle())
         or autor = (select auth.uid()));
drop policy if exists berichte_insert on public.berichte;
create policy berichte_insert on public.berichte
  for insert to authenticated
  with check (abteilung_rolle::text = (select public.jwt_rolle())
              or (select public.authorize('berichte.select')));
drop policy if exists berichte_update on public.berichte;
create policy berichte_update on public.berichte
  for update to authenticated
  using ((select public.authorize('berichte.select'))
         or autor = (select auth.uid())
         or abteilung_rolle::text = (select public.jwt_rolle()))
  with check ((select public.authorize('berichte.select'))
              or autor = (select auth.uid())
              or abteilung_rolle::text = (select public.jwt_rolle()));
drop policy if exists berichte_delete on public.berichte;
create policy berichte_delete on public.berichte
  for delete to authenticated using ((select public.authorize('berichte.select')));

do $$
declare t text;
begin
  foreach t in array array['bericht_anlagen', 'bericht_kennzahlen'] loop
    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format(
      'create policy %I on public.%I for select to authenticated using (exists ('
      '  select 1 from public.berichte b where b.id = %I.bericht_id and ('
      '    (select public.authorize(''berichte.select''))'
      '    or b.abteilung_rolle::text = (select public.jwt_rolle())'
      '    or b.autor = (select auth.uid()))))',
      t || '_select', t, t);
    execute format('drop policy if exists %I on public.%I', t || '_schreiben', t);
    execute format(
      'create policy %I on public.%I for all to authenticated using (exists ('
      '  select 1 from public.berichte b where b.id = %I.bericht_id and ('
      '    (select public.authorize(''berichte.select''))'
      '    or b.abteilung_rolle::text = (select public.jwt_rolle())'
      '    or b.autor = (select auth.uid())))) with check (exists ('
      '  select 1 from public.berichte b where b.id = %I.bericht_id and ('
      '    (select public.authorize(''berichte.select''))'
      '    or b.abteilung_rolle::text = (select public.jwt_rolle())'
      '    or b.autor = (select auth.uid()))))',
      t || '_schreiben', t, t, t);
  end loop;
end $$;

-- --- J.6) Abschluss -------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['monatsabschluesse', 'monatsabschluss_verlauf',
                           'monatsabschluss_kennzahlen', 'wochen_abschluesse',
                           'wochen_abschluss_verlauf'] loop
    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format(
      'create policy %I on public.%I for select to authenticated '
      'using ((select public.authorize(''abschluss.select'')))', t || '_select', t);
    execute format('drop policy if exists %I on public.%I', t || '_schreiben', t);
    execute format(
      'create policy %I on public.%I for all to authenticated '
      'using ((select public.authorize(''abschluss.write''))) '
      'with check ((select public.authorize(''abschluss.write'')))', t || '_schreiben', t);
  end loop;
end $$;
-- Un mois de paie ne se SUPPRIME pas : on le rouvre, avec son motif.
drop policy if exists monatsabschluesse_kein_loeschen on public.monatsabschluesse;
create policy monatsabschluesse_kein_loeschen on public.monatsabschluesse
  for delete to authenticated using (false);

-- --- J.7) Einsatzsteuerung ------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['bareme', 'barem_gewichte'] loop
    execute format('drop policy if exists %I on public.%I', t || '_select', t);
    execute format(
      'create policy %I on public.%I for select to authenticated '
      'using ((select public.authorize(''einsatzsteuerung.select'')))', t || '_select', t);
    execute format('drop policy if exists %I on public.%I', t || '_schreiben', t);
    execute format(
      'create policy %I on public.%I for insert to authenticated '
      'with check ((select public.authorize(''barem.write'')))', t || '_schreiben', t);
  end loop;
end $$;
-- Un barème passé ne se corrige pas : « écraser une valeur unique effacerait
-- le passé » (U7.2). On empile, on ne modifie pas, on ne supprime pas.
drop policy if exists bareme_unveraenderlich on public.bareme;
create policy bareme_unveraenderlich on public.bareme
  for update to authenticated using (false) with check (false);

drop policy if exists distanz_matrix_select on public.distanz_matrix;
create policy distanz_matrix_select on public.distanz_matrix
  for select to authenticated using ((select public.authorize('einsatzsteuerung.select')));
drop policy if exists distanz_matrix_schreiben on public.distanz_matrix;
create policy distanz_matrix_schreiben on public.distanz_matrix
  for all to authenticated
  using ((select public.authorize('distanz.write')))
  with check ((select public.authorize('distanz.write')));

-- « Une réponse peut venir d'ailleurs, on ne l'interdit pas, on le MONTRE »
-- (vom_zielbereich). Tout compte connecté peut donc répondre, sous son nom,
-- qui est obligatoire. Une réponse ne se corrige ni ne s'efface : c'est une
-- note au dossier, elle se relit six mois plus tard.
drop policy if exists steuerfall_antworten_select on public.steuerfall_antworten;
create policy steuerfall_antworten_select on public.steuerfall_antworten
  for select to authenticated
  using ((select public.authorize('einsatzsteuerung.select')) or wer_id = (select auth.uid()));
drop policy if exists steuerfall_antworten_insert on public.steuerfall_antworten;
create policy steuerfall_antworten_insert on public.steuerfall_antworten
  for insert to authenticated with check (true);


-- ===========================================================================
-- K) GRANTs. Depuis le 12.09, `alter default privileges` n'ouvre plus rien à
--    `authenticated` : une table neuve sans grant est muette (403 bruyant
--    plutôt qu'ouverture silencieuse). Chaque table écrit donc le sien.
--    `anon` : rien, jamais. dokumentation_nummernkreise n'est PAS dans le
--    grant client : elle ne s'atteint que par sa fonction.
-- ===========================================================================
grant select, insert, update, delete on
  public.projekte, public.projekt_anummern, public.projekt_baustellen,
  public.projekt_preise, public.projekt_soll_stunden, public.projekt_soll_material,
  public.nachtraege, public.nachtrag_verlauf, public.nachtrag_dateien,
  public.kunden_katalog_preise,
  public.statistik_eigene_kosten, public.statistik_kosten_aufteilung,
  public.statistik_kostenmodell, public.statistik_entscheidungen,
  public.statistik_entscheidung_verlauf, public.statistik_wirtschaftsregeln,
  public.dokumentationen, public.dokumentation_gliederung,
  public.dokumentation_schwellen,
  public.datencenter_dokument_overlay, public.datencenter_ansicht,
  public.todo_unteraufgaben, public.todo_mitwirkende, public.todo_dateien,
  public.todo_nachrichten, public.todo_status_verlauf,
  public.ziele, public.berichte, public.bericht_anlagen, public.bericht_kennzahlen,
  public.monatsabschluesse, public.monatsabschluss_verlauf,
  public.monatsabschluss_kennzahlen,
  public.wochen_abschluesse, public.wochen_abschluss_verlauf,
  public.bareme, public.barem_gewichte,
  public.distanz_matrix, public.steuerfall_antworten
to authenticated;

grant all on
  public.projekte, public.projekt_anummern, public.projekt_baustellen,
  public.projekt_preise, public.projekt_soll_stunden, public.projekt_soll_material,
  public.nachtraege, public.nachtrag_verlauf, public.nachtrag_dateien,
  public.kunden_katalog_preise,
  public.statistik_eigene_kosten, public.statistik_kosten_aufteilung,
  public.statistik_kostenmodell, public.statistik_entscheidungen,
  public.statistik_entscheidung_verlauf, public.statistik_wirtschaftsregeln,
  public.dokumentationen, public.dokumentation_gliederung,
  public.dokumentation_nummernkreise, public.dokumentation_schwellen,
  public.datencenter_dokument_overlay, public.datencenter_ansicht,
  public.todo_unteraufgaben, public.todo_mitwirkende, public.todo_dateien,
  public.todo_nachrichten, public.todo_status_verlauf,
  public.ziele, public.berichte, public.bericht_anlagen, public.bericht_kennzahlen,
  public.monatsabschluesse, public.monatsabschluss_verlauf,
  public.monatsabschluss_kennzahlen,
  public.wochen_abschluesse, public.wochen_abschluss_verlauf,
  public.bareme, public.barem_gewichte,
  public.distanz_matrix, public.steuerfall_antworten
to service_role;

revoke all on
  public.projekte, public.projekt_anummern, public.projekt_baustellen,
  public.projekt_preise, public.projekt_soll_stunden, public.projekt_soll_material,
  public.nachtraege, public.nachtrag_verlauf, public.nachtrag_dateien,
  public.kunden_katalog_preise,
  public.statistik_eigene_kosten, public.statistik_kosten_aufteilung,
  public.statistik_kostenmodell, public.statistik_entscheidungen,
  public.statistik_entscheidung_verlauf, public.statistik_wirtschaftsregeln,
  public.dokumentationen, public.dokumentation_gliederung,
  public.dokumentation_nummernkreise, public.dokumentation_schwellen,
  public.datencenter_dokument_overlay, public.datencenter_ansicht,
  public.todo_unteraufgaben, public.todo_mitwirkende, public.todo_dateien,
  public.todo_nachrichten, public.todo_status_verlauf,
  public.ziele, public.berichte, public.bericht_anlagen, public.bericht_kennzahlen,
  public.monatsabschluesse, public.monatsabschluss_verlauf,
  public.monatsabschluss_kennzahlen,
  public.wochen_abschluesse, public.wochen_abschluss_verlauf,
  public.bareme, public.barem_gewichte,
  public.distanz_matrix, public.steuerfall_antworten
from anon;


-- ===========================================================================
-- L) LA REPRISE — le contenu du magasin se déverse dans ces tables.
--
--    RÈGLE TENUE PARTOUT : on n'écrit QUE ce que la table n'a pas encore
--    (on conflict do nothing), on ne TOUCHE PAS au magasin, et l'ancre de
--    chaque ligne est `kv_id`, l'identifiant que le magasin porte déjà.
--    Rejouer la migration ne duplique rien et ne perd rien. Ce qui n'a pas
--    d'id dans le magasin (les cartes : prix, seuils, modèle, matrice,
--    compteurs) s'ancre sur sa clef naturelle, qui est la clef primaire.
--
--    CE QUE LA REPRISE NE FAIT PAS : elle ne pose AUCUNE clef étrangère vers
--    profiles ni vers baustellen. Le magasin ne contient pas ces uuid ; les
--    inventer par rapprochement de noms fabriquerait des liens faux, et c'est
--    la leçon n°152 (« un cas qui désigne Müller désigne peut-être deux
--    personnes »). Les colonnes `*_name` portent ce qui est vrai ; les
--    colonnes `*_id` se remplissent plus tard, à la main, ou jamais.
-- ===========================================================================

-- ---------------------------------------------------------------------------
-- L.0) UN JOUR LU SANS JAMAIS FAIRE ÉCHOUER LA REPRISE.
--      Le magasin écrit tantôt « 2026-09-12 », tantôt
--      « 2026-09-12T08:30:00.000Z ». Un `::date` nu sur la seconde forme casse,
--      et il casserait AU MILIEU d'un bloc en laissant la moitié du groupe
--      derrière lui. On lit les dix premiers caractères, et ce qui n'est pas un
--      jour vaut null : une date absente est un fait, une migration qui
--      s'arrête n'en est pas un.
-- ---------------------------------------------------------------------------
create or replace function public.kv_tag(p_text text)
returns date
language plpgsql immutable
as $$
begin
  return left(btrim(coalesce(p_text, '')), 10)::date;
exception when others then return null;
end $$;
revoke execute on function public.kv_tag(text) from public;
grant execute on function public.kv_tag(text) to service_role;

-- L.1) Projekte, leurs cinq listes, puis les Nachträge.
do $$
declare p jsonb; n jsonb; x jsonb; v jsonb; pid uuid; nid uuid; k text; e jsonb;
begin
  select value::jsonb into v from public.app_state where key = 'state:projekte';
  for p in select * from jsonb_array_elements(public.als_array(v)) loop
    if p->>'id' is null then continue; end if;
    insert into public.projekte (kv_id, titel, kunde, pnr, share_id, sap,
      zeitraum_von, zeitraum_bis, budget_gesamt, soll_personal, anforderungen,
      angelegt_am, angelegt_von_name)
    values (p->>'id', nullif(p->>'titel',''), nullif(p->>'kunde',''), nullif(p->>'pnr',''),
      nullif(p->>'shareId',''), nullif(p->>'sap',''),
      public.kv_tag(p->'zeitraum'->>'von'), public.kv_tag(p->'zeitraum'->>'bis'),
      coalesce((p->'budget'->>'gesamt')::numeric, 0),
      nullif(p->>'sollPersonal',''), nullif(p->>'anforderungen',''),
      nullif(p->>'angelegt','')::timestamptz, nullif(p->>'von_wem',''))
    on conflict do nothing;

    select id into pid from public.projekte where kv_id = p->>'id';
    if pid is null then continue; end if;

    for x in select * from jsonb_array_elements(public.als_array(p->'anrs')) loop
      if nullif(btrim(x #>> '{}'), '') is null then continue; end if;
      insert into public.projekt_anummern (projekt_id, anr)
      values (pid, x #>> '{}') on conflict do nothing;
    end loop;

    for x in select * from jsonb_array_elements(public.als_array(p->'baustellen')) loop
      if nullif(btrim(x #>> '{}'), '') is null then continue; end if;
      insert into public.projekt_baustellen (projekt_id, baustelle_name)
      values (pid, x #>> '{}') on conflict do nothing;
    end loop;

    for k, e in select * from jsonb_each(public.als_objekt(p->'preise')) loop
      if nullif(e #>> '{}', '') is null then continue; end if;
      insert into public.projekt_preise (projekt_id, code, preis)
      values (pid, k, (e #>> '{}')::numeric) on conflict do nothing;
    end loop;

    for k, e in select * from jsonb_each(public.als_objekt(p->'sollStunden')) loop
      if nullif(e #>> '{}', '') is null then continue; end if;
      insert into public.projekt_soll_stunden (projekt_id, code, stunden)
      values (pid, k, (e #>> '{}')::numeric) on conflict do nothing;
    end loop;

    for x in select * from jsonb_array_elements(public.als_array(p->'sollMaterial')) loop
      if nullif(x->>'name','') is null then continue; end if;
      insert into public.projekt_soll_material (projekt_id, name, menge, einheit)
      select pid, x->>'name', coalesce((x->>'menge')::numeric, 0), nullif(x->>'einheit','')
      where not exists (select 1 from public.projekt_soll_material sm
                        where sm.projekt_id = pid and sm.name = x->>'name');
    end loop;
  end loop;

  select value::jsonb into v from public.app_state where key = 'state:nachtraege';
  for n in select * from jsonb_array_elements(public.als_array(v)) loop
    if n->>'id' is null or n->>'projektId' is null then continue; end if;
    select id into pid from public.projekte where kv_id = n->>'projektId';
    -- Orphelin (n°126) : on ne l'invente pas, et on ne le perd pas non plus
    -- en silence — il reste dans le magasin, qui demeure la source.
    if pid is null then continue; end if;
    insert into public.nachtraege (kv_id, projekt_id, nr, ref, typ, betreff, menge,
      einheit, betrag, begruendung, status, erfasst_von_name, erfasst_am,
      pruefung_am, eingereicht_am, genehmigt_am, abgelehnt_am, abgerechnet_am)
    values (n->>'id', pid, coalesce(nullif(n->>'nr',''), 'N-?'), n->'ref',
      (case when n->>'typ' in ('stunden','funktion_fremd','material','zeitraum',
                               'ausfall','budget','frei') then n->>'typ'
            else 'frei' end)::public.nachtrag_typ,
      coalesce(nullif(n->>'betreff',''), '(ohne Betreff)'),
      coalesce((n->>'menge')::numeric, 0), nullif(n->>'einheit',''),
      coalesce((n->>'betrag')::numeric, 0), nullif(n->>'begruendung',''),
      (case when n->>'status' in ('erfasst','pruefung','eingereicht','genehmigt',
                                  'abgelehnt','abgerechnet') then n->>'status'
            else 'erfasst' end)::public.nachtrag_status,
      nullif(n->>'erfasstVon',''), coalesce(nullif(n->>'ts','')::timestamptz, now()),
      nullif(n->>'pruefungTs','')::timestamptz, nullif(n->>'eingereichtTs','')::timestamptz,
      nullif(n->>'genehmigtTs','')::timestamptz, nullif(n->>'abgelehntTs','')::timestamptz,
      nullif(n->>'abgerechnetTs','')::timestamptz)
    on conflict do nothing;

    select id into nid from public.nachtraege where kv_id = n->>'id';
    if nid is null then continue; end if;

    for x in select * from jsonb_array_elements(public.als_array(n->'verlauf')) loop
      insert into public.nachtrag_verlauf (nachtrag_id, von_status, nach_status,
        akteur_name, notiz, ts)
      select nid,
        (case when x->>'von' in ('erfasst','pruefung','eingereicht','genehmigt',
                                 'abgelehnt','abgerechnet') then x->>'von' end)::public.nachtrag_status,
        (case when x->>'nach' in ('erfasst','pruefung','eingereicht','genehmigt',
                                  'abgelehnt','abgerechnet') then x->>'nach'
              else 'erfasst' end)::public.nachtrag_status,
        nullif(x->>'akteur',''), nullif(x->>'notiz',''),
        coalesce(nullif(x->>'ts','')::timestamptz, now())
      where not exists (
        select 1 from public.nachtrag_verlauf w
        where w.nachtrag_id = nid and w.ts = nullif(x->>'ts','')::timestamptz
          and w.nach_status::text = x->>'nach');
    end loop;

    for x in select * from jsonb_array_elements(public.als_array(n->'dateien')) loop
      if nullif(x->>'dateiId','') is null then continue; end if;
      insert into public.nachtrag_dateien (nachtrag_id, datei_id, name)
      values (nid, x->>'dateiId', nullif(x->>'name','')) on conflict do nothing;
    end loop;
  end loop;
end $$;

-- L.2) Le catalogue de prix par Kunde : { kunde → { code → preis } }.
do $$
declare v jsonb; ku text; kat jsonb; c text; pr jsonb;
begin
  select value::jsonb into v from public.app_state where key = 'state:kundenkataloge';
  for ku, kat in select * from jsonb_each(public.als_objekt(v)) loop
    for c, pr in select * from jsonb_each(public.als_objekt(kat)) loop
      if nullif(pr #>> '{}', '') is null then continue; end if;
      insert into public.kunden_katalog_preise (kunde, code, preis)
      values (ku, c, (pr #>> '{}')::numeric) on conflict do nothing;
    end loop;
  end loop;
end $$;

-- L.3) Statistik : positions propres (+ répartition), modèle de coûts, et les
--      affectations vers kosten_zuordnungen par la clef économique §E.
do $$
declare v jsonb; x jsonb; kid uuid; k text; e jsonb;
begin
  select value::jsonb into v from public.app_state where key = 'state:statistik';

  for x in select * from jsonb_array_elements(public.als_array(v->'eigeneKosten')) loop
    if x->>'id' is null then continue; end if;
    insert into public.statistik_eigene_kosten (kv_id, kategorie, kategorie_frei,
      bezeichnung, betrag, datum, baustelle_name, verteilungsregel, rhythmus,
      gueltig_bis, zeitraum_von, zeitraum_bis, satz_modus, satz, einheit, erfasst_von_name)
    values (x->>'id', coalesce(nullif(x->>'kategorie',''), 'frei'),
      nullif(x->>'kategorieFrei',''), nullif(x->>'bezeichnung',''),
      coalesce((x->>'betrag')::numeric, 0),
      coalesce(public.kv_tag(x->>'datum'), current_date),
      nullif(x->>'baustelle',''),
      (case when x->>'verteilungsregel' in ('pauschal_tage','pauschal_umsatz',
             'pauschal_schichten','pauschal_gleich','direkt','aufteilen','nicht_umlegen')
            then x->>'verteilungsregel' else 'direkt' end)::public.kosten_wirkung,
      (case when x->>'rhythmus' in ('einmalig','monatlich','quartalsweise','jaehrlich')
            then x->>'rhythmus' else 'einmalig' end)::public.kosten_rhythmus,
      public.kv_tag(x->>'guelltigBis'), public.kv_tag(x->>'von'), public.kv_tag(x->>'bis'),
      coalesce(nullif(x->>'satzModus',''), 'betrag'), nullif(x->>'satz','')::numeric,
      nullif(x->>'einheit',''), nullif(x->>'zugeordnetVon',''))
    on conflict do nothing;

    select id into kid from public.statistik_eigene_kosten where kv_id = x->>'id';
    if kid is null then continue; end if;
    for e in select * from jsonb_array_elements(public.als_array(x->'aufteilung')) loop
      if nullif(e->>'baustelle','') is null then continue; end if;
      insert into public.statistik_kosten_aufteilung (kosten_id, baustelle_name, prozent)
      values (kid, e->>'baustelle', coalesce((e->>'prozent')::numeric, 0))
      on conflict do nothing;
    end loop;
  end loop;

  for k, e in select * from jsonb_each(public.als_objekt(v->'einstellungen'->'kostenmodell')) loop
    if (e #>> '{}') not in ('pauschal_tage','pauschal_umsatz','pauschal_schichten',
                            'pauschal_gleich','direkt','aufteilen','nicht_umlegen') then continue; end if;
    insert into public.statistik_kostenmodell (kategorie, wirkung)
    values (k, (e #>> '{}')::public.kosten_wirkung) on conflict do nothing;
  end loop;

  for k, e in select * from jsonb_each(public.als_objekt(v->'zuordnungen')) loop
    insert into public.kosten_zuordnungen (kosten_schluessel, status,
      ziel_baustelle_name, entschieden_von_name, entschieden_am)
    select k,
      (case when e->>'status' in ('vorschlag','bestaetigt','manuell','abgelehnt')
            then e->>'status' else 'vorschlag' end)::public.kosten_zuordnung_status,
      nullif(e->>'baustelle',''), nullif(e->>'zugeordnetVon',''),
      nullif(e->>'ts','')::timestamptz
    where not exists (select 1 from public.kosten_zuordnungen z where z.kosten_schluessel = k);
  end loop;

  -- La corbeille : la MÊME ligne, marquée. Pas une copie.
  for x in select * from jsonb_array_elements(public.als_array(v->'papierkorb')) loop
    if x->>'id' is null then continue; end if;
    insert into public.statistik_eigene_kosten (kv_id, kategorie, bezeichnung, betrag,
      datum, baustelle_name, geloescht_am, geloescht_von_name, geloescht_grund)
    values (x->>'id', coalesce(nullif(x->>'kategorie',''), 'frei'),
      nullif(x->>'bezeichnung',''), coalesce((x->>'betrag')::numeric, 0),
      coalesce(public.kv_tag(x->>'datum'), current_date), nullif(x->>'baustelle',''),
      coalesce(nullif(x->>'geloeschtAm','')::timestamptz, now()),
      nullif(x->>'geloeschtVon',''),
      coalesce(nullif(x->>'grund',''), 'aus dem Papierkorb übernommen (Migration)'))
    on conflict (kv_id) do update
      set geloescht_am    = coalesce(public.statistik_eigene_kosten.geloescht_am, excluded.geloescht_am),
          geloescht_grund = coalesce(public.statistik_eigene_kosten.geloescht_grund, excluded.geloescht_grund);
  end loop;
end $$;

-- L.4) Les décisions du Statistiker, et les seuils économiques.
do $$
declare v jsonb; x jsonb; e jsonb; eid uuid; k text; w jsonb;
begin
  select value::jsonb into v from public.app_state where key = 'state:statistik_entscheidungen';
  for x in select * from jsonb_array_elements(public.als_array(v->'entscheidungen')) loop
    if x->>'id' is null then continue; end if;
    insert into public.statistik_entscheidungen (kv_id, baustelle_name, problem,
      massnahme, verantwortlich, bereich, kosten_aktuell, potenzial_kosten,
      potenzial_erloes, frist, vertrauen, status, erreicht, wirkung)
    values (x->>'id', coalesce(nullif(x->>'baustelle',''), '(ohne Baustelle)'),
      coalesce(nullif(x->>'problem',''), '(ohne Angabe)'),
      coalesce(nullif(x->>'massnahme',''), '(ohne Angabe)'),
      coalesce(nullif(x->>'verantwortlich',''), '(ohne Angabe)'),
      coalesce(nullif(x->>'bereich',''), 'sonstiges'),
      coalesce((x->>'kostenAktuell')::numeric, 0),
      coalesce((x->>'potenzialKosten')::numeric, 0),
      coalesce((x->>'potenzialErloes')::numeric, 0),
      public.kv_tag(x->>'frist'),
      (case when x->>'vertrauen' in ('hoch','mittel','niedrig') then x->>'vertrauen' else 'mittel' end),
      (case when x->>'status' in ('Vorgeschlagen','In Prüfung','Entschieden','In Umsetzung',
            'Umgesetzt','Abgelehnt','Wirkung bestätigt','Ohne Wirkung')
            then x->>'status' else 'Vorgeschlagen' end),
      nullif(x->>'erreicht','')::numeric, x->'wirkung')
    on conflict do nothing;

    select id into eid from public.statistik_entscheidungen where kv_id = x->>'id';
    if eid is null then continue; end if;
    for e in select * from jsonb_array_elements(public.als_array(x->'verlauf')) loop
      insert into public.statistik_entscheidung_verlauf (entscheidung_id, status, von_name, notiz, ts)
      select eid, coalesce(nullif(e->>'status',''), '?'), nullif(e->>'von',''),
             nullif(e->>'notiz',''), coalesce(nullif(e->>'ts','')::timestamptz, now())
      where not exists (
        select 1 from public.statistik_entscheidung_verlauf z
        where z.entscheidung_id = eid and z.ts = nullif(e->>'ts','')::timestamptz
          and z.status = coalesce(nullif(e->>'status',''), '?'));
    end loop;
  end loop;

  select value::jsonb into v from public.app_state where key = 'state:statistik_wirtschaftregeln';
  for k, w in select * from jsonb_each(public.als_objekt(v)) loop
    insert into public.statistik_wirtschaftsregeln (schluessel, wert_zahl, wert_text)
    values (k,
      case when jsonb_typeof(w) = 'number' then (w #>> '{}')::numeric end,
      case when jsonb_typeof(w) = 'number' then null else w #>> '{}' end)
    on conflict do nothing;
  end loop;
end $$;

-- L.5) Dokumentation : l'archive des pièces, leur gliederung, les compteurs,
--      puis les seuils d'Auffälligkeit.
do $$
declare v jsonb; x jsonb; did uuid; k text; e jsonb; i integer;
begin
  select value::jsonb into v from public.app_state where key = 'state:dokumentationen';
  for x in select * from jsonb_array_elements(public.als_array(v->'eintraege')) loop
    if x->>'id' is null or x->>'nummer' is null then continue; end if;
    insert into public.dokumentationen (kv_id, nummer, version, schluessel_linie,
      abteilung_id, art, schluessel, fokus, variante, fingerprint, unterschied,
      titel, datei_name, datei_id, stand, erstellt_am, erstellt_von_name, erstellt_rolle)
    select x->>'id', x->>'nummer', coalesce((x->>'version')::int, 1),
      coalesce(nullif(x->>'schluesselLinie',''), x->>'nummer'),
      coalesce(nullif(x->>'abteilungId',''), '?'), coalesce(nullif(x->>'art',''), '?'),
      coalesce(nullif(x->>'schluessel',''), '?'), coalesce(x->>'fokus',''),
      coalesce(x->>'variante',''), coalesce(nullif(x->>'fingerprint',''), md5(x::text)),
      coalesce((select array_agg(u #>> '{}')
                from jsonb_array_elements(public.als_array(x->'unterschied')) u), '{}'),
      nullif(x->>'titel',''), nullif(x->>'dateiName',''), nullif(x->>'dateiId',''),
      (case when x->>'stand' = 'endgueltig' then 'endgueltig' else 'vorlaeufig' end),
      coalesce(nullif(x->>'erstelltAm','')::timestamptz, now()),
      nullif(x->>'von',''), nullif(x->>'rolle','')
    on conflict do nothing;

    select id into did from public.dokumentationen where kv_id = x->>'id';
    if did is null then continue; end if;
    i := 0;
    for k, e in select * from jsonb_each(public.als_objekt(x->'gliederung')) loop
      insert into public.dokumentation_gliederung (dokumentation_id, abschnitt, zeilen, position)
      values (did, k, coalesce((e #>> '{}')::int, 0), i) on conflict do nothing;
      i := i + 1;
    end loop;
  end loop;

  -- Les compteurs : « 2026|EL » → n. On prend le PLUS HAUT des deux : un
  -- compteur qui recule redonnerait un numéro déjà attribué.
  for k, e in select * from jsonb_each(public.als_objekt(v->'zaehler')) loop
    if position('|' in k) = 0 then continue; end if;
    insert into public.dokumentation_nummernkreise (jahr, kuerzel, stand)
    values (split_part(k, '|', 1)::int, split_part(k, '|', 2), coalesce((e #>> '{}')::int, 0))
    on conflict (jahr, kuerzel) do update
      set stand = greatest(public.dokumentation_nummernkreise.stand, excluded.stand);
  end loop;

  select value::jsonb into v from public.app_state where key = 'state:dokumentation_regeln';
  for k, e in select * from jsonb_each(public.als_objekt(v)) loop
    if jsonb_typeof(e) <> 'number' or (e #>> '{}')::numeric < 0 then continue; end if;
    insert into public.dokumentation_schwellen (schluessel, wert)
    values (k, (e #>> '{}')::numeric) on conflict do nothing;
  end loop;
end $$;

-- L.6) Datencenter : la couche document. Le TRI n'est PAS repris : il vivait
--      dans une clef de maison, il devient un réglage par personne, et
--      attribuer à quelqu'un un tri que tout le monde partageait serait
--      inventer une préférence que personne n'a exprimée.
do $$
declare v jsonb; i text; d jsonb;
begin
  select value::jsonb into v from public.app_state where key = 'state:datencenter';
  for i, d in select * from jsonb_each(public.als_objekt(v->'dokumente')) loop
    if nullif(d->>'name','') is null and nullif(d->>'kategorie','') is null
       and coalesce((d->>'geloescht')::boolean, false) = false then continue; end if;
    insert into public.datencenter_dokument_overlay (dokument_id, name, kategorie,
      geloescht, zugeordnet_von_name, zugeordnet_am)
    values (i, nullif(d->>'name',''), nullif(d->>'kategorie',''),
      coalesce((d->>'geloescht')::boolean, false), nullif(d->>'zugeordnetVon',''),
      coalesce(nullif(d->>'zugeordnetAm','')::timestamptz, now()))
    on conflict do nothing;
  end loop;
end $$;

-- L.7) Koordination : les tâches (et leurs cinq listes), les objectifs, les
--      rapports. Les tâches vont dans la table qui EXISTE, ancrées par kv_id.
do $$
declare v jsonb; t jsonb; z jsonb; b jsonb; x jsonb; tid uuid; bid uuid; k text; e jsonb; i integer;
begin
  select value::jsonb into v from public.app_state where key = 'state:koordination';

  for t in select * from jsonb_array_elements(public.als_array(v->'todos')) loop
    if t->>'id' is null then continue; end if;
    insert into public.todos (kv_id, besitzer_kv, besitzer_name, titel, beschreibung,
      prioritaet, deadline, quelle, organisation_deadline, ref_tabelle,
      gesetzt_von, vorschlag_key, nachbesserung, erledigt_am, created_at)
    select t->>'id',
      nullif(t->>'besitzerRolle', ''),
      -- Aucune tâche ne se perd faute de responsable : ce qui est inconnu est
      -- NOMMÉ inconnu, il n'est pas attribué à quelqu'un au jugé.
      coalesce(nullif(t->>'besitzerName',''),
               case when nullif(t->>'besitzerRolle','') is null
                    then '(ohne Zuständigen — Stand aus dem Speicher)' end),
      coalesce(nullif(t->>'titel',''), '(ohne Titel)'),
      nullif(t->>'beschreibung',''),
      (case when t->>'prioritaet' in ('info','wichtig','kritisch') then t->>'prioritaet'
            else 'wichtig' end)::public.notification_prioritaet,
      nullif(t->>'deadline','')::timestamptz,
      (case when t->>'quelle' in ('auto_vorschlag','zugewiesen','selbst') then t->>'quelle'
            else 'selbst' end)::public.todo_quelle,
      nullif(t->>'organisationDeadline','')::timestamptz, nullif(t->>'refTabelle',''),
      nullif(t->>'gesetztVon',''), nullif(t->>'vorschlagKey',''), nullif(t->>'nachbesserung',''),
      nullif(t->>'erledigtAm','')::timestamptz,
      coalesce(nullif(t->>'createdAt','')::timestamptz, now())
    where not exists (select 1 from public.todos w where w.kv_id = t->>'id');
    -- NOTE : `status` et `organisation_status` ne sont PAS repris ici. Cinq des
    -- neuf statuts viennent d'être ajoutés à l'enum, et PostgreSQL interdit de
    -- les employer dans la transaction qui les crée. La ligne naît donc en
    -- 'offen' ; le bloc L.7bis, à rejouer APRÈS, pose le vrai statut. Un statut
    -- faux qui se VOIT vaut mieux qu'une migration qui échoue au milieu et
    -- laisse la moitié du groupe derrière elle.

    select id into tid from public.todos where kv_id = t->>'id';
    if tid is null then continue; end if;

    i := 0;
    for x in select * from jsonb_array_elements(public.als_array(t->'unteraufgaben')) loop
      if nullif(x->>'titel','') is null then continue; end if;
      insert into public.todo_unteraufgaben (todo_id, kv_id, titel, erledigt, position)
      select tid, x->>'id', x->>'titel', coalesce((x->>'erledigt')::boolean, false), i
      where not exists (select 1 from public.todo_unteraufgaben u
                        where u.todo_id = tid and u.kv_id = x->>'id');
      i := i + 1;
    end loop;

    for x in select * from jsonb_array_elements(public.als_array(t->'mitwirkende')) loop
      if nullif(x #>> '{}', '') is null then continue; end if;
      insert into public.todo_mitwirkende (todo_id, wer) values (tid, x #>> '{}')
      on conflict do nothing;
    end loop;

    for x in select * from jsonb_array_elements(public.als_array(t->'dateien')) loop
      if nullif(x->>'dateiId','') is null then continue; end if;
      insert into public.todo_dateien (todo_id, datei_id, name)
      values (tid, x->>'dateiId', nullif(x->>'name','')) on conflict do nothing;
    end loop;

    for x in select * from jsonb_array_elements(public.als_array(t->'nachrichten')) loop
      if nullif(x->>'text','') is null then continue; end if;
      insert into public.todo_nachrichten (todo_id, kv_id, von_name, text, ts)
      select tid, x->>'id', nullif(x->>'von',''), x->>'text',
             coalesce(nullif(x->>'ts','')::timestamptz, now())
      where not exists (select 1 from public.todo_nachrichten m
                        where m.todo_id = tid and m.kv_id = x->>'id');
    end loop;

    for x in select * from jsonb_array_elements(public.als_array(t->'statusVerlauf')) loop
      insert into public.todo_status_verlauf (todo_id, von_status, nach_status, wer, ts)
      select tid, nullif(x->>'von',''), coalesce(nullif(x->>'nach',''), '?'),
             nullif(x->>'wer',''), coalesce(nullif(x->>'ts','')::timestamptz, now())
      where not exists (
        select 1 from public.todo_status_verlauf s
        where s.todo_id = tid and s.ts = nullif(x->>'ts','')::timestamptz
          and s.nach_status = coalesce(nullif(x->>'nach',''), '?'));
    end loop;
  end loop;

  for z in select * from jsonb_array_elements(public.als_array(v->'ziele')) loop
    if z->>'id' is null then continue; end if;
    insert into public.ziele (kv_id, periode, datum, titel, beschreibung, rolle_kv,
      status, gesetzt_von, gemeldet_am, gemeldet_von, gemeldet_notiz,
      geprueft_am, geprueft_von, urteil_notiz, created_at)
    values (z->>'id', nullif(z->>'periode',''), public.kv_tag(z->>'datum'),
      coalesce(nullif(z->>'titel',''), '(ohne Titel)'), nullif(z->>'beschreibung',''),
      nullif(z->>'rolle',''),
      (case when z->>'status' in ('offen','gemeldet','unzureichend','erreicht','verfehlt')
            then z->>'status' else 'offen' end)::public.ziel_status,
      nullif(z->>'gesetztVon',''), nullif(z->>'gemeldetAm','')::timestamptz,
      nullif(z->>'gemeldetVon',''), nullif(z->>'gemeldetNotiz',''),
      nullif(z->>'geprueftAm','')::timestamptz, nullif(z->>'geprueftVon',''),
      nullif(z->>'urteilNotiz',''), coalesce(nullif(z->>'createdAt','')::timestamptz, now()))
    on conflict do nothing;
  end loop;

  for b in select * from jsonb_array_elements(public.als_array(v->'berichte')) loop
    if b->>'id' is null then continue; end if;
    insert into public.berichte (kv_id, abteilung, titel, text, periode, datum,
      autor_name, status, archiviert, archiviert_am, archiviert_von, created_at)
    values (b->>'id', coalesce(nullif(b->>'abteilung',''), '?'),
      coalesce(nullif(b->>'titel',''), '(ohne Titel)'), nullif(b->>'text',''),
      coalesce(nullif(b->>'periode',''), 'woche'),
      coalesce(public.kv_tag(b->>'datum'), current_date), nullif(b->>'autor',''),
      -- « L'absence de champ EST la signature de leur ancienneté » : un rapport
      -- d'avant le 05.09 se lit gelesen, il ne redevient pas neuf.
      (case when b->>'status' in ('neu','gelesen','in_bearbeitung','erledigt')
            then b->>'status' else 'gelesen' end)::public.bericht_status,
      coalesce((b->>'archiviert')::boolean, false),
      nullif(b->>'archiviertAm','')::timestamptz, nullif(b->>'archiviertVon',''),
      coalesce(nullif(b->>'createdAt','')::timestamptz, now()))
    on conflict do nothing;

    select id into bid from public.berichte where kv_id = b->>'id';
    if bid is null then continue; end if;
    for x in select * from jsonb_array_elements(public.als_array(b->'anlagen')) loop
      if nullif(x->>'dateiId','') is null then continue; end if;
      insert into public.bericht_anlagen (bericht_id, datei_id, name, typ, groesse,
        von_name, ts, archiviert)
      values (bid, x->>'dateiId', nullif(x->>'name',''), nullif(x->>'typ',''),
        nullif(x->>'groesse','')::bigint, nullif(x->>'von',''),
        coalesce(nullif(x->>'ts','')::timestamptz, now()),
        coalesce((x->>'archiviert')::boolean, false))
      on conflict do nothing;
    end loop;
    i := 0;
    if jsonb_typeof(b->'kennzahlen') = 'object' then
      for k, e in select * from jsonb_each(public.als_objekt(b->'kennzahlen')) loop
        insert into public.bericht_kennzahlen (bericht_id, schluessel, wert_zahl, wert_text, position)
        values (bid, k,
          case when jsonb_typeof(e) = 'number' then (e #>> '{}')::numeric end,
          case when jsonb_typeof(e) = 'number' then null else e #>> '{}' end, i)
        on conflict do nothing;
        i := i + 1;
      end loop;
    end if;
  end loop;
end $$;

-- L.7bis) LE STATUT DES TÂCHES — À REJOUER APRÈS, dans une SECONDE exécution
--   (les cinq valeurs d'enum ajoutées au début ne sont utilisables qu'une fois
--   leur transaction validée). Idempotent, et ne touche que les lignes nées de
--   la reprise (celles qui portent un kv_id).
--
--   do $$
--   declare v jsonb; t jsonb;
--   begin
--     select value::jsonb into v from public.app_state where key = 'state:koordination';
--     for t in select * from jsonb_array_elements(public.als_array(v->'todos')) loop
--       if t->>'id' is null then continue; end if;
--       update public.todos set
--         status = (case when t->>'status' in ('offen','zugewiesen','in_arbeit','blockiert',
--                        'erledigt','unzureichend','geprueft','storniert','verworfen')
--                        then t->>'status' else 'offen' end)::public.todo_status,
--         organisation_status = (case when t->>'organisationStatus' in ('vorgeschlagen','akzeptiert')
--                        then t->>'organisationStatus' end)::public.todo_organisation_status
--       where kv_id = t->>'id';
--     end loop;
--   end $$;

-- L.8) Abschluss : les mois de paie (canal chantier) et les semaines facturées.
do $$
declare v jsonb; m text; a jsonb; x jsonb; k text; e jsonb;
begin
  select value::jsonb into v from public.app_state where key = 'state:monatsabschluss';
  for m, a in select * from jsonb_each(public.als_objekt(v)) loop
    if m !~ '^[0-9]{4}-(0[1-9]|1[0-2])$' then continue; end if;
    insert into public.monatsabschluesse (kanal, monat, status, erzwungen, notiz,
      geschlossen_von_name, geschlossen_am, wiedergeoeffnet_grund, wiedergeoeffnet_am)
    values ('baustelle', m,
      (case when a->>'status' = 'geschlossen' then 'geschlossen' else 'offen' end)::public.monat_status,
      coalesce((a->>'erzwungen')::boolean, false), nullif(a->>'notiz',''),
      nullif(a->>'geschlossenVon',''), nullif(a->>'geschlossenAm','')::timestamptz,
      nullif(a->>'wiedergeoeffnetGrund',''), nullif(a->>'wiedergeoeffnetAm','')::timestamptz)
    on conflict (kanal, monat) do nothing;

    for x in select * from jsonb_array_elements(public.als_array(a->'verlauf')) loop
      insert into public.monatsabschluss_verlauf (kanal, monat, aktion, akteur_name, erzwungen, ts)
      select 'baustelle', m,
        (case when x->>'aktion' = 'wiedergeoeffnet' then 'wiedergeoeffnet' else 'geschlossen' end),
        nullif(x->>'akteur',''), coalesce((x->>'erzwungen')::boolean, false),
        coalesce(nullif(x->>'ts','')::timestamptz, now())
      where not exists (
        select 1 from public.monatsabschluss_verlauf w
        where w.kanal = 'baustelle' and w.monat = m
          and w.ts = nullif(x->>'ts','')::timestamptz);
    end loop;

    -- La photo, chiffre par chiffre : deux niveaux (bereich puis schluessel).
    if jsonb_typeof(a->'schnappschuss') = 'object' then
      for k, e in select * from jsonb_each(public.als_objekt(a->'schnappschuss')) loop
        if jsonb_typeof(e) = 'object' then
          insert into public.monatsabschluss_kennzahlen (kanal, monat, bereich, schluessel, wert_zahl, wert_text)
          select 'baustelle', m, k, s.key,
            case when jsonb_typeof(s.value::jsonb) = 'number' then (s.value::jsonb #>> '{}')::numeric end,
            case when jsonb_typeof(s.value::jsonb) in ('number','object','array') then null else s.value::jsonb #>> '{}' end
          from jsonb_each(e) s
          on conflict do nothing;
        else
          insert into public.monatsabschluss_kennzahlen (kanal, monat, bereich, schluessel, wert_zahl, wert_text)
          values ('baustelle', m, 'allgemein', k,
            case when jsonb_typeof(e) = 'number' then (e #>> '{}')::numeric end,
            case when jsonb_typeof(e) in ('number','object','array') then null else e #>> '{}' end)
          on conflict do nothing;
        end if;
      end loop;
    end if;
  end loop;

  select value::jsonb into v from public.app_state where key = 'state:abschluss';
  for m, a in select * from jsonb_each(public.als_objekt(v)) loop
    insert into public.wochen_abschluesse (week_tag, abgerechnet, gesetzt_am, ruecksetz_grund)
    values (m, coalesce((a->>'abgerechnet')::boolean, false),
      coalesce(nullif(a->>'ts','')::timestamptz, now()), nullif(a->>'ruecksetzGrund',''))
    on conflict (week_tag) do nothing;
    -- Une reprise sans motif existe dans le magasin : elle est antérieure à la
    -- règle (1) du 04.09. On ne l'invente pas, on la NOMME pour ce qu'elle est.
    insert into public.wochen_abschluss_verlauf (week_tag, abgerechnet, grund, ts)
    select m, coalesce((a->>'abgerechnet')::boolean, false),
           coalesce(nullif(a->>'ruecksetzGrund',''),
                    case when coalesce((a->>'abgerechnet')::boolean, false) then null
                         else 'ohne Angabe (Stand vor der Regel vom 04.09.2026)' end),
           coalesce(nullif(a->>'ts','')::timestamptz, now())
    where not exists (select 1 from public.wochen_abschluss_verlauf w where w.week_tag = m);
  end loop;
end $$;

-- L.9) Einsatzsteuerung : barèmes, matrice, réponses aux cas.
do $$
declare v jsonb; x jsonb; bid uuid; k text; e jsonb; g jsonb; t text[]; vor jsonb;
begin
  select value::jsonb into v from public.app_state where key = 'state:bareme';
  vor := null;
  for x in select * from jsonb_array_elements(public.als_array(v->'historie')) loop
    if public.kv_tag(x->>'abIso') is null or nullif(x->>'wer','') is null then continue; end if;
    insert into public.bareme (barem_id, ab_tag, strategie, wer, ohne_wirkung)
    select coalesce(nullif(x->>'baremId',''), md5(x::text)), public.kv_tag(x->>'abIso'),
      (case when x->>'strategie' in ('ausgewogen','guenstig','wenigste_aenderungen','benutzerdefiniert')
            then x->>'strategie' else 'benutzerdefiniert' end)::public.barem_strategie,
      x->>'wer', coalesce((x->>'ohneWirkung')::boolean, false)
    on conflict (ab_tag, barem_id) do nothing;

    select id into bid from public.bareme
     where ab_tag = public.kv_tag(x->>'abIso')
       and barem_id = coalesce(nullif(x->>'baremId',''), md5(x::text));
    if bid is not null then
      -- `wert_vorher` vient de la version PRÉCÉDENTE du fil : la liste
      -- `geaendert` du magasin survit exactement, sans second registre.
      for k, e in select * from jsonb_each(public.als_objekt(x->'gewichte')) loop
        insert into public.barem_gewichte (barem_id_ref, schluessel, wert, wert_vorher)
        values (bid, k, coalesce((e #>> '{}')::numeric, 0), (vor->'gewichte'->>k)::numeric)
        on conflict do nothing;
      end loop;
    end if;
    vor := x;
  end loop;

  select value::jsonb into v from public.app_state where key = 'state:distanzmatrix';
  for k, e in select * from jsonb_each(public.als_objekt(v->'eintraege')) loop
    t := string_to_array(k, ':');
    if array_length(t, 1) <> 4 or t[1] <> 'dist' or t[2] not in ('ma_bau', 'bau_bau') then continue; end if;
    insert into public.distanz_matrix (art, von, nach, km, lage, quelle, gemessen_am, grund, endgueltig)
    values (t[2]::public.distanz_art, t[3], t[4], nullif(e->>'km','')::numeric,
      (case when e->>'lage' in ('gemessen','berechnet','geschaetzt','unbekannt')
            then e->>'lage' else 'unbekannt' end)::public.distanz_lage,
      nullif(e->>'quelle',''), nullif(e->>'am','')::timestamptz, nullif(e->>'grund',''),
      coalesce((e->>'endgueltig')::boolean, false))
    on conflict (art, von, nach) do nothing;
  end loop;

  select value::jsonb into v from public.app_state where key = 'state:steuerfaelle';
  for k, e in select * from jsonb_each(public.als_objekt(v->'faeden')) loop
    t := string_to_array(k, ':');
    if array_length(t, 1) <> 4 or t[1] <> 'fall' or public.kv_tag(t[4]) is null then continue; end if;
    for g in select * from jsonb_array_elements(public.als_array(e->'antwort')) loop
      if nullif(g->>'wer','') is null or nullif(g->>'text','') is null then continue; end if;
      insert into public.steuerfall_antworten (fall_schluessel, art, baustelle_norm,
        datum, bereich, wer, text, am, vom_zielbereich)
      select k, t[2], t[3], public.kv_tag(t[4]), nullif(g->>'bereich',''), g->>'wer', g->>'text',
             public.kv_tag(g->>'am'), coalesce((g->>'vomZielbereich')::boolean, false)
      where not exists (
        select 1 from public.steuerfall_antworten a
        where a.fall_schluessel = k and a.wer = g->>'wer' and a.text = g->>'text');
    end loop;
  end loop;
end $$;


-- ===========================================================================
-- M) LE RETOUR EN ARRIÈRE.
--
--    Cette migration n'a RIEN retiré du magasin : les quinze clefs app_state
--    sont intactes, l'app continue de les lire et de les écrire, et
--    `app_config.read_from` n'a pas bougé. Tant que ce drapeau dit « kv », les
--    tables ci-dessus sont un DOUBLE muet : personne ne les regarde.
--
--    POUR BASCULER un domaine, quand son repository saura lire la table :
--      update public.app_config
--         set value = coalesce(value, '{}'::jsonb) || '{"projekte":"tables"}'::jsonb,
--             geaendert_am = now()
--       where key = 'read_from';
--
--    POUR REVENIR, le même geste à l'envers, et c'est tout, parce que le KV
--    n'a jamais cessé d'être écrit :
--      update public.app_config
--         set value = coalesce(value, '{}'::jsonb) || '{"projekte":"kv"}'::jsonb,
--             geaendert_am = now()
--       where key = 'read_from';
--    Effet au prochain chargement de chaque navigateur (cache client 5 min).
--    Pour couper AUSSI les miroirs d'écriture sur un poste :
--      localStorage.setItem("v2:write_to", "kv")
--
--    ET SI L'ÉCRAN NE MONTRE PAS LA MÊME CHOSE : on remet « kv », on regarde à
--    l'écran, et on cherche l'écart entre la ligne et le blob. Aucune donnée
--    n'est en jeu, le magasin est resté la source. C'est la raison d'être de ce
--    drapeau depuis P9n : « le KV n'a jamais cessé d'être écrit, donc AUCUNE
--    donnée n'est perdue et rien n'est à reconstruire. »
--
--    POUR TOUT DÉFAIRE (les tables elles-mêmes), seulement si Wilfrid le
--    demande : drop table ... cascade sur les quarante, plus les deux ALTER de
--    B.1 et E.1 à annuler à la main. Le magasin n'en saura rien.
-- ===========================================================================