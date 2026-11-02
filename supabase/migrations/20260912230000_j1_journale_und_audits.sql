-- =============================================================================
-- 20260912140000_j1_journale_und_audits.sql — GROUPE « journaux et audits »
-- =============================================================================
-- ORDRE DE WILFRID : « tu dois faire les migration pour tout les processus..
-- n oublie aucun couloir » et « il faut que chaque prossessus a sa propre
-- table », « il ne doit plus avoir de probleme de collision ».
--
-- LES QUATORZE COULOIRS DE CE GROUPE, ET CE QU'ILS DEVIENNENT :
--
--   state:eventlog            → public.event_log          (EXISTE — ALTER)
--   state:eventlog_archiv     → public.event_log          (fondu : archiviert_am)
--   state:kaskade_journal     → public.kaskaden + public.kaskade_zweige
--   state:admin_reset_audit   → public.reset_protokolle
--   state:baustelle_delete_audit → public.baustellen_loeschlaeufe
--                                + public.baustellen_loeschungen
--   state:sentinelle          → public.sentinelle_konstate
--   state:brett               → public.anschlaege         (quelle='legacy_brett')
--   state:brettack            → public.anschlag_lesungen  (quelle='legacy_brett')
--   state:anschlaege          → public.anschlaege
--   state:anschlag_lesungen   → public.anschlag_lesungen
--   state:hinweise            → public.baustellen_hinweise
--   state:finanzen            → public.finanz_ausgaben, public.kostenmodell_saetze,
--                               public.rechnung_handzuordnungen,
--                               public.rechnungen (ALTER : anr, bezahlt),
--                               app_config 'marge_ziel'
--   state:dispoprofiles       → public.profiles           (EXISTE — ALTER)
--   backup:<nom>              → public.sicherungen + public.wiederherstellung_abbrueche
--
-- POURQUOI DEUX COULOIRS NE REÇOIVENT PAS DE TABLE NEUVE, ET C'EST DIT ICI
-- PLUTÔT QUE TU EN VOIES L'ABSENCE :
--
--  ① `state:eventlog_archiv` N'EST PAS UN PROCESSUS. Il n'existe que parce
--     qu'un tableau JSON ne se pagine pas : `logEreignis` garde 500 entrées
--     vives (EVENTLOG_MAX) et déverse le reste dans une SECONDE clef, puis
--     s'alerte lui-même au-delà de 4000 (ARCHIV_MAX). Le processus est
--     « journaliser un fait », une seule fois. Dans une table, la fenêtre vive
--     est un `order by am desc limit 500` — rien à déménager, donc rien à
--     perdre en déménageant. On garde `archiviert_am` pour que la reprise
--     puisse dire d'où vient chaque ligne, et on ne coupe plus jamais rien.
--
--  ② `state:brett` / `state:brettack` SONT DÉJÀ MORTS. `migriereBrett()`
--     (src/modules/anschlaege/logic.js:310) les verse dans `state:anschlaege`
--     à chaque démarrage, de façon idempotente, avec un id déduit du CONTENU.
--     Leur donner une table ressusciterait un legacy que la maison a déjà
--     absorbé. Ils entrent donc dans `anschlaege` / `anschlag_lesungen` avec
--     `quelle='legacy_brett'` : le couloir est fermé, pas oublié.
--
-- DEUX SERRURES, COMME PARTOUT : RLS sur chaque table neuve, et AUCUN grant
-- qui ne soit écrit ici. Depuis la migration 20260912070000, les privilèges
-- par défaut de `public` n'ouvrent plus rien à `authenticated` : une table qui
-- n'écrit pas son `grant` est muette. C'est voulu, et c'est pourquoi chaque
-- grant de ce fichier est explicite.
--
-- LES JOURNAUX NE S'ÉCRIVENT PAS DEPUIS LE CLIENT. event_log, sentinelle,
-- kaskaden, reset, loeschlaeufe et sicherungen n'ont AUCUNE policy d'écriture
-- et AUCUN grant d'écriture : on y entre par les fonctions SECURITY DEFINER de
-- la section 14, jamais par un INSERT client. Un journal qu'un client peut
-- réécrire n'est pas un journal.
--
-- APPLICATION : par Wilfrid, au tableau de bord. Le moteur écrit les
-- migrations, il ne les applique pas. Rien ne bascule à l'application : les
-- huit domaines de `app_config.read_from` restent en 'kv', et les cinq
-- domaines neufs y entrent en 'kv' eux aussi (section 15).
-- =============================================================================


-- ---------------------------------------------------------------------------
-- 1) Enums.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.kaskade_zweig_status as enum (
  'offen',        -- déclarée, pas encore faite
  'erledigt',     -- la branche a marqué son achèvement
  'gescheitert'   -- elle est tombée : la marque d'achèvement est RETIRÉE (③)
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.anschlag_quelle as enum (
  'app',           -- publié dans l'écran Schwarzes Brett
  'legacy_brett',  -- migré de state:brett (migriereBrett, id déduit du contenu)
  'demo'           -- semis de démonstration
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.sicherung_art as enum (
  'manuell',              -- backupHerunterladen (un humain a sauvegardé)
  'admin_reset',          -- filet avant dashboardsZuruecksetzen
  'werksreset',           -- filet avant la sortie d'usine
  'vor_wiederherstellung',-- l'état JUSTE AVANT une restauration (retour arrière)
  'vor_monat_oeffnen'     -- filet avant la réouverture d'un mois de paie clos (S13)
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.sentinelle_art as enum (
  'schreiben_beim_laden', -- S1 : une écriture partie avant le premier geste
  'alle_gesperrt',        -- S2 : la porte du planning bloque tout le monde
  'lohn_cent'             -- S3 : la somme des Lohnarten brutes diverge du Brutto
);
exception when duplicate_object then null; end $$;


-- ---------------------------------------------------------------------------
-- 2) event_log — LA TABLE EXISTE (20260717000003). CE QU'ELLE COUVRE, CE QUI
--    LUI MANQUE, ET LE ALTER QUI COMBLE.
--
--    CE QU'ELLE COUVRE DÉJÀ : id, am, typ, tabelle, ref_id, akteur (uuid),
--    rolle, payload, idempotenz_key, processed_at — le partitionnement mensuel,
--    le BRIN sur am, l'unicité globale par event_idempotenz, la policy
--    verlauf.select et le grant select à authenticated.
--
--    CE QUI LUI MANQUE, mesuré sur la forme canonique de `logEreignis`
--    (src/lib/verlauf.js:17-25) : la maison écrit huit champs que la table
--    ne sait pas ranger, et le cahier §1 les EXIGE tous —
--      · domaene / aktion  : le journal KV nomme le DOMAINE métier et le VERBE
--        séparément ; `typ` (« tabelle.op ») ne dit ni l'un ni l'autre pour un
--        acte qui n'est pas une écriture de table (une restauration, un refus) ;
--      · akteur_name       : `akteur` est un uuid. Le cahier demande
--        « l'utilisateur ayant effectué l'action », et `akteurPerson()` rend un
--        NOM. Le n°159 est né exactement là : le rôle écrit deux fois, la
--        personne zéro fois. Les deux colonnes coexistent désormais ;
--      · vorher / nachher  : « ancien et nouveau statut, lorsqu'il y a une
--        modification » — aujourd'hui noyés dans payload ;
--      · grund             : « motif, lorsqu'il est obligatoire » (n°... : un
--        refus exige son motif) ;
--      · datei_ids         : « documents ou justificatifs associés » ;
--      · ref_text          : `ref` du KV est une chaîne libre (un weekTag, un
--        nom de porte, une clef) — `ref_id` est un uuid et ne peut pas la tenir ;
--      · demo              : le monde d'où vient la ligne ;
--      · archiviert_am     : la fenêtre vive de 500 entrées se lit désormais
--        par un LIMIT, et ce qui en sortait dans `state:eventlog_archiv` reste
--        ICI. Le second couloir est fondu (voir l'en-tête ①).
-- ---------------------------------------------------------------------------
alter table public.event_log
  add column if not exists domaene       text,
  add column if not exists aktion        text,
  add column if not exists akteur_name   text,
  add column if not exists vorher        text,
  add column if not exists nachher       text,
  add column if not exists grund         text,
  add column if not exists datei_ids     uuid[],
  add column if not exists ref_text      text,
  add column if not exists demo          boolean not null default false,
  add column if not exists archiviert_am timestamptz,
  add column if not exists quelle_key    text;

comment on column public.event_log.domaene is
  'Domaine métier de l''acte (planung, lohn, anschlaege, system…). Vient de logEreignis({domaene}).';
comment on column public.event_log.aktion is
  'Le VERBE de l''acte (backup_wiederhergestellt, zugriff_verweigert…). Libellé dans verlauf/aktionen.js#AKTION_LABEL.';
comment on column public.event_log.akteur_name is
  'Le NOM de la personne (n°159 : un rôle n''est jamais un auteur). akteur = son uuid quand il est connu, rolle = sa colonne à lui.';
comment on column public.event_log.archiviert_am is
  'Posé quand la ligne sort de la fenêtre vive (500). NULL = vive. Remplace state:eventlog_archiv : rien ne déménage, rien ne se perd.';
comment on column public.event_log.quelle_key is
  'Clef KV d''origine lors de la reprise (state:eventlog ou state:eventlog_archiv). NULL pour une ligne née en base.';

-- Lecture par domaine et par verbe — les deux filtres de l'écran Verlauf.
create index if not exists event_log_domaene_idx on public.event_log (domaene, am desc);
create index if not exists event_log_aktion_idx  on public.event_log (aktion, am desc);
-- La fenêtre vive : « les 500 dernières non archivées », sans parcourir tout.
create index if not exists event_log_lebendig_idx on public.event_log (am desc) where archiviert_am is null;
-- « Qui a fait quoi », quand l'auteur n'est qu'un nom (le cas majoritaire).
create index if not exists event_log_akteur_name_idx on public.event_log (akteur_name, am desc);


-- ---------------------------------------------------------------------------
-- 3) sentinelle_konstate — state:sentinelle.
--    UNE LIGNE = UN CONSTAT du témoin : une écriture née du chargement, une
--    porte de planning qui bloque tout le monde un jour donné, la paie d'un
--    homme sur un mois qui diverge du centime.
--    Le journal KV était UN document `{konstate:[…]}` borné à 200, réécrit en
--    ENTIER à chaque constat — et le fichier le dit lui-même : « deux constats
--    simultanés faisaient une course lecture-écriture, le second effaçait le
--    premier » (src/lib/sentinelle.js:41-46). La chaîne de promesses répare la
--    course DANS un onglet ; deux onglets restent exposés. Une ligne par
--    constat supprime la course et la borne en même temps.
-- ---------------------------------------------------------------------------
create table if not exists public.sentinelle_konstate (
  id             uuid primary key default gen_random_uuid(),
  art            public.sentinelle_art not null,
  schluessel     text not null,              -- la clef de dédoublonnage du témoin (clef écrite, jour, mois|nom)
  am             timestamptz not null default now(),
  was            text,                       -- la phrase du constat, telle que le témoin la dit
  quelle         text,                       -- l'écran ou la porte qui a constaté
  -- S2 : le réglage qui prive tout le monde.
  gesperrt       int,
  gesamt         int,
  -- S3 : la paie au centime (Q6 — 2000/2001 hors somme).
  name           text,
  monat          text,
  brutto         numeric(12,2),
  summe_zeilen   numeric(12,2),
  diff           numeric(12,2),
  details        jsonb,
  demo           boolean not null default false,
  source_key     text unique,                -- idempotence de la reprise : art|schluessel|am
  created_at     timestamptz not null default now()
);
create index if not exists sentinelle_konstate_art_idx on public.sentinelle_konstate (art, am desc);
create index if not exists sentinelle_konstate_schluessel_idx on public.sentinelle_konstate (art, schluessel, am desc);

comment on table public.sentinelle_konstate is
  'Journal de la Sentinelle (concept 6.3). Un témoin, pas un acteur : rien d''autre que des constats. Une ligne = un fait constaté.';
comment on column public.sentinelle_konstate.schluessel is
  'Clef de dédoublonnage du témoin. La borne des 200 constats disparaît : une table n''a pas besoin d''oublier pour s''écrire.';


-- ---------------------------------------------------------------------------
-- 4) kaskaden + kaskade_zweige — state:kaskade_journal.
--    UNE LIGNE DE `kaskaden` = UNE INTENTION de cascade : ce geste-là, sur ces
--    cibles-là, par cette main-là. UNE LIGNE DE `kaskade_zweige` = UNE BRANCHE
--    de cette intention (chat, dateien, dateiindex, speicher, glocke).
--
--    LA COLLISION SUPPRIMÉE, et c'est la plus vicieuse du groupe : aujourd'hui
--    UNE clef porte TOUTES les intentions ouvertes ET toutes leurs marques de
--    branche. Deux cascades sans rapport — un homme qui part, un chantier qu'on
--    supprime — marquent leur achèvement dans le MÊME document. `sSeriell` les
--    met en file, donc chacune attend l'autre ; et une écriture perdue emporte
--    les marques des DEUX. Or ces marques sont précisément ce qui décide si
--    la reprise rejoue ou non. Le journal qui devait empêcher les demi-cascades
--    était lui-même à demi fiable.
--
--    L'INVARIANT QUE LE JS TENAIT À LA MAIN DEVIENT UNE CONTRAINTE : « une
--    intention ouverte portant le même identifiant n'est jamais doublée »
--    (absichtSchreiben) = index unique partiel sur (kaskade_id) where offen.
--    Rien, plus jamais, ne peut ouvrir deux fois la même cascade.
-- ---------------------------------------------------------------------------
create table if not exists public.kaskaden (
  id                 uuid primary key default gen_random_uuid(),
  kaskade_id         text not null,             -- l'identifiant DÉTERMINISTE : art:cible1+cible2 (kaskadeId)
  art                text,                      -- 'baustelle_geloescht', 'mitarbeiter_entfernt', …
  wer                text,                      -- le NOM de l'acteur
  wer_id             uuid references public.profiles (id),
  drole              text,                      -- le CODE de profil déclaré (null = non déclaré, jamais supposé)
  grund              text,
  ziele              text[] not null default '{}',
  offen              boolean not null default true,
  versuche           int not null default 1,
  begonnen_am        timestamptz not null default now(),
  letzter_versuch_am timestamptz not null default now(),
  beendet_am         timestamptz,
  details            jsonb,
  demo               boolean not null default false,
  source_key         text unique,               -- kaskade_id|begonnenAm, pour une reprise rejouable
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint kaskade_offen_ohne_ende check (not offen or beendet_am is null)
);
-- L'invariant : UNE SEULE intention ouverte par identifiant déterministe.
create unique index if not exists kaskaden_offen_unik on public.kaskaden (kaskade_id) where offen;
create index if not exists kaskaden_art_idx on public.kaskaden (art, begonnen_am desc);
create index if not exists kaskaden_offen_idx on public.kaskaden (art) where offen;

create table if not exists public.kaskade_zweige (
  id          uuid primary key default gen_random_uuid(),
  kaskade_id  uuid not null references public.kaskaden (id) on delete cascade,
  zweig       text not null,                    -- 'chat', 'dateien', 'dateiindex', 'speicher', 'glocke'
  status      public.kaskade_zweig_status not null default 'offen',
  am          timestamptz,                      -- quand la branche a marqué (achèvement OU chute)
  ergebnis    jsonb,                            -- ce que la branche a rendu
  grund       text,                             -- le motif de la chute, quand elle est tombée
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (kaskade_id, zweig)
);
create index if not exists kaskade_zweige_offen_idx on public.kaskade_zweige (kaskade_id) where status <> 'erledigt';

comment on table public.kaskaden is
  'Journal d''intentions (S33 bord 2). L''intention s''écrit AVANT la première branche et ne se ferme que si toutes ses branches sont là.';
comment on table public.kaskade_zweige is
  'Une branche d''une cascade. Une chute RETIRE l''achèvement (status=gescheitert) : un demi-succès d''une tentative précédente ne passe pas pour un succès.';
comment on index public.kaskaden_offen_unik is
  'L''idempotence de la reprise, tenue par la base : deux tentatives du même geste ne peuvent pas fabriquer deux intentions.';


-- ---------------------------------------------------------------------------
-- 5) reset_protokolle — state:admin_reset_audit.
--    UNE LIGNE = UNE REMISE À ZÉRO des tableaux opérationnels : qui, quand,
--    pourquoi, combien de magasins vidés, et vers quelle photo on revient.
--
--    LA COLLISION SUPPRIMÉE : la clef porte l'HISTORIQUE ENTIER dans un seul
--    tableau. Le geste doit donc lire l'audit AVANT de vider (`auditVorher`,
--    backup.js:679) puis le réécrire APRÈS — et l'AUDIT 24.07 a mesuré
--    exactement la faute que cette acrobatie invite : « l'entrée était
--    construite puis jetée par le vidage qui la suivait ». Avec une ligne par
--    reset, le vidage ne touche jamais cette table : il n'y a plus rien à
--    sauver du vidage, donc plus rien à oublier de sauver.
--
--    `grund` EST NOT NULL, parce que la porte l'exige déjà (« Grund ist
--    Pflicht », backup.js:671) : ce que le code refuse, la table le refuse.
-- ---------------------------------------------------------------------------
create table if not exists public.reset_protokolle (
  id              uuid primary key default gen_random_uuid(),
  aktion          text not null default 'dashboards_zurueckgesetzt',
  wer             text not null,
  wer_id          uuid references public.profiles (id),
  grund           text not null,
  am              timestamptz not null default now(),
  bereiche        int not null default 0,        -- combien de magasins ont été vidés
  backup_key      text,                          -- backup:admin_reset:latest
  backup_id       uuid,                          -- la ligne de public.sicherungen, quand elle existe
  backup_am       timestamptz,
  backup_behalten boolean not null default false,-- la photo précédente était plus lourde : on l'a gardée
  behaltene_keys  text[] not null default '{}',  -- ce qui se PARAMÈTRE reste (dispoprofiles, lohnkonfig, personalakte, qualis)
  demo            boolean not null default false,
  source_key      text unique,                   -- l'id KV : admin-reset-<ts>
  created_at      timestamptz not null default now(),
  constraint reset_grund_pflicht check (nullif(btrim(grund), '') is not null)
);
create index if not exists reset_protokolle_am_idx on public.reset_protokolle (am desc);

comment on table public.reset_protokolle is
  'Un acte de remise à zéro des tableaux. Jamais vidé par le geste qu''il enregistre — c''est toute sa raison d''être.';


-- ---------------------------------------------------------------------------
-- 6) baustellen_loeschlaeufe + baustellen_loeschungen — state:baustelle_delete_audit.
--
--    DEUX TABLES, PARCE QU'IL Y A DEUX UNITÉS DE MÉTIER, et l'audit KV les
--    confondait : un seul geste supprime SOUVENT PLUSIEURS chantiers (le champ
--    KV s'appelle `baustellen`, au pluriel, et `verwaisteBaustellendaten-
--    Bereinigen` en a pris 215 d'une pression). L'entrée d'audit était donc
--    opaque : on ne pouvait pas demander « quand FINALTEST-BAU-003 a-t-il été
--    supprimé, et par qui ». Désormais :
--      · `baustellen_loeschlaeufe` = UNE EXÉCUTION de la cascade (l'acte) ;
--      · `baustellen_loeschungen`  = UN CHANTIER emporté par cette exécution.
--
--    LA COLLISION SUPPRIMÉE : là encore une clef unique qui porte tout
--    l'historique et se réécrit en entier, y compris quand le lot vient de
--    tomber — c'est précisément le cas où elle fait foi (K-1690 : « l'écran ne
--    montrait qu'un toast, le disque rien »).
--
--    CE QUE LA TABLE REFUSE D'OUBLIER : `rolle_geprueft` (le droit a-t-il été
--    seulement DEMANDÉ), `journal_gefuehrt` (l'intention a-t-elle pu s'écrire)
--    et `vollstaendig`. Un audit qui laisse croire à un contrôle qui n'a pas eu
--    lieu vaut moins que pas d'audit.
-- ---------------------------------------------------------------------------
create table if not exists public.baustellen_loeschlaeufe (
  id               uuid primary key default gen_random_uuid(),
  wer              text,
  wer_id           uuid references public.profiles (id),
  drole            text,                         -- le profil DÉCLARÉ par l'appelant
  rolle_geprueft   boolean not null default false,-- false = l'appelant n'a pas déclaré son rôle
  grund            text,
  am               timestamptz not null default now(),
  kaesten          int not null default 0,       -- combien de Kästen du plan sont partis
  bereiche         int not null default 0,       -- combien de magasins ont été traversés
  geschrieben      int not null default 0,       -- combien sont réellement partis sur le réseau
  unveraendert     int not null default 0,       -- traversés mais IDENTIQUES, donc jamais envoyés
  dateien          int not null default 0,
  indexzeilen      int not null default 0,
  glocken          int not null default 0,
  archiviert       int not null default 0,       -- pièces passées 'archiviert' au Datencenter (S77)
  unvollstaendig   text[] not null default '{}', -- les clefs que le lot n'a PAS réussi à écrire
  vollstaendig     boolean not null default true,
  kaskade_key      text,                         -- l'identifiant déterministe de la cascade
  kaskade_ref      uuid references public.kaskaden (id) on delete set null,
  journal_gefuehrt boolean not null default false,
  kaskade_geschlossen boolean not null default false,
  wiederaufnahme   boolean not null default false,
  demo             boolean not null default false,
  source_key       text unique,                  -- l'id KV : bst-audit-<ts>
  created_at       timestamptz not null default now()
);
create index if not exists baustellen_loeschlaeufe_am_idx on public.baustellen_loeschlaeufe (am desc);
create index if not exists baustellen_loeschlaeufe_unvollstaendig_idx
  on public.baustellen_loeschlaeufe (am desc) where not vollstaendig;

create table if not exists public.baustellen_loeschungen (
  id            uuid primary key default gen_random_uuid(),
  lauf_id       uuid not null references public.baustellen_loeschlaeufe (id) on delete cascade,
  baustelle_name text not null,                  -- le NOM tel qu'il était : il survit à la ligne baustellen
  baustelle_id  uuid references public.baustellen (id) on delete set null,
  am            timestamptz not null default now(),
  created_at    timestamptz not null default now(),
  unique (lauf_id, baustelle_name)
);
create index if not exists baustellen_loeschungen_name_idx on public.baustellen_loeschungen (baustelle_name, am desc);

comment on table public.baustellen_loeschlaeufe is
  'Une exécution de la cascade de suppression d''un chantier. S''écrit MÊME quand le lot est tombé — c''est le cas où elle fait foi.';
comment on table public.baustellen_loeschungen is
  'Un chantier emporté par une exécution. Le nom est conservé en clair : le protocole doit survivre à la ligne qu''il enterre.';
comment on column public.baustellen_loeschlaeufe.rolle_geprueft is
  'false = l''appelant n''a pas déclaré son rôle. On le DIT au lieu de laisser croire à un contrôle qui n''a pas eu lieu (ronde ABC).';


-- ---------------------------------------------------------------------------
-- 7) anschlaege + anschlag_lesungen — state:anschlaege, state:anschlag_lesungen,
--    et les deux legacy state:brett / state:brettack.
--
--    UNE LIGNE DE `anschlaege` = UN AUSHANG du Schwarzes Brett.
--    UNE LIGNE DE `anschlag_lesungen` = UNE SIGNATURE « gelesen und verstanden »
--    d'UNE personne sur UN Aushang.
--
--    LES DEUX COLLISIONS SUPPRIMÉES, et ce sont les plus quotidiennes du groupe :
--     ① `state:anschlaege` est UN document `{items:[…]}` borné à 200. Publier
--        un avis réécrit les deux cents. Pire, la borne ÉVINÇAIT par la tête :
--        l'avis le plus ancien partait, et ses quittances restaient orphelines
--        sous un id qui ne désignait plus rien (R16 A10). Une clef étrangère
--        ON DELETE CASCADE fait ce ménage toute seule, et la borne disparaît.
--     ② `state:anschlag_lesungen` est UN document `{anschlagId:{leserId:iso}}`.
--        Soixante-neuf hommes qui signent le même avis le même matin écrivent
--        tous dans CE document : chacun attend les soixante-huit autres, et un
--        compare-and-swap perdu perd une signature — une signature dont
--        l'écran dira ensuite qu'elle manque, sans que personne ne sache
--        qu'elle a existé. Une ligne par signature met fin à cela.
--
--    LES DEUX POPULATIONS DE LECTEURS RESTENT DEUX (S62) : `ma:<id>` pour les
--    ouvriers, `dispo:<rôle>` pour les profils de bureau. `leser_id` garde la
--    forme exacte que l'app écrit ; `mitarbeiter_id` la résout quand elle est
--    résoluble. Jeter l'une des deux, c'est le défaut S62 à nouveau.
-- ---------------------------------------------------------------------------
create table if not exists public.anschlaege (
  id               uuid primary key default gen_random_uuid(),
  titel            text not null,
  text             text,
  zielgruppen      text[],                       -- NULL = 'alle' ; sinon 'mitarbeiter', 'sakra', 'dispo', ou un rôle nommé
  gueltig_bis      date,
  von              text not null default '—',    -- le NOM de l'auteur
  von_id           uuid references public.profiles (id),
  von_rolle        text,
  datei_id         uuid references public.dateien (id) on delete set null,
  datei_name       text,
  quelle           public.anschlag_quelle not null default 'app',
  geaendert_am     timestamptz,                  -- R7 : l'Aushang se corrige, et ses signatures restent
  geaendert_von    text,
  geaendert_grund  text,
  demo             boolean not null default false,
  source_key       text unique,                  -- l'id KV : an-… ou brett-… (déduit du contenu)
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  created_by       uuid references public.profiles (id),
  constraint anschlag_nicht_leer check (
    nullif(btrim(titel), '') is not null or nullif(btrim(coalesce(text, '')), '') is not null
  )
);
create index if not exists anschlaege_created_idx on public.anschlaege (created_at desc);
create index if not exists anschlaege_gueltig_idx on public.anschlaege (gueltig_bis);
create index if not exists anschlaege_zielgruppen_idx on public.anschlaege using gin (zielgruppen);

create table if not exists public.anschlag_lesungen (
  id             uuid primary key default gen_random_uuid(),
  anschlag_id    uuid not null references public.anschlaege (id) on delete cascade,
  leser_id       text not null,                  -- 'ma:<id>' ou 'dispo:<rôle>' — la forme exacte de l'app (S62)
  mitarbeiter_id uuid references public.mitarbeiter (id) on delete cascade,
  gelesen_am     timestamptz not null default now(),
  quelle         public.anschlag_quelle not null default 'app',
  created_at     timestamptz not null default now(),
  unique (anschlag_id, leser_id)
);
create index if not exists anschlag_lesungen_leser_idx on public.anschlag_lesungen (leser_id);
create index if not exists anschlag_lesungen_ma_idx on public.anschlag_lesungen (mitarbeiter_id);

comment on table public.anschlaege is
  'Un Aushang du Schwarzes Brett. Absorbe le legacy state:brett (quelle=legacy_brett) : le couloir est fermé, pas oublié.';
comment on table public.anschlag_lesungen is
  'Une signature « gelesen und verstanden », d''UNE personne sur UN Aushang. Immuable (trigger) : une quittance ne se corrige pas, elle date un fait.';
comment on column public.anschlaege.zielgruppen is
  'NULL = tout le monde (ZIELGRUPPE_ALLE). Sinon la liste écrite par l''auteur. La rétention des 200 entrées disparaît : plus d''éviction, donc plus d''orphelins.';


-- ---------------------------------------------------------------------------
-- 8) baustellen_hinweise — state:hinweise.
--    UNE LIGNE = UNE « besondere Anforderung » posée sur UN Kasten du planning
--    (Sehtest, Zufahrt Tor 3…) : une semaine, un bloc, un texte.
--
--    LA COLLISION SUPPRIMÉE, et elle est la plus silencieuse de tout le groupe :
--    `state:hinweise` est UN document `{ "<indexSemaine>_<indexBloc>": texte }`
--    pour TOUTE l'application, et il est écrit par `spiegelSchreiben`
--    (App.jsx:1214) — c'est-à-dire par `sSet` DIRECT, hors de tout repository et
--    HORS de `sSeriell`. Il n'y a donc même pas de file d'attente : deux
--    Einsatzleiter qui tapent une note sur deux chantiers différents à la même
--    seconde écrivent le même document, et le second efface la note du premier
--    sans un mot. Une ligne par Kasten met fin à cela.
--
--    LA SECONDE FRAGILITÉ, RÉPARÉE AU PASSAGE : la clef KV porte l'INDEX de la
--    semaine dans le tableau des semaines, pas son tag. Supprimer un bloc oblige
--    donc à RENUMÉROTER toutes les notes (`remapHinweise`, baustelleCascade.js
--    l.191). La table porte le `woche_tag` stable — le même que
--    `schichten.source_key` et `plan:week:<tag>` — et la renumérotation
--    disparaît avec l'index.
-- ---------------------------------------------------------------------------
create table if not exists public.baustellen_hinweise (
  id           uuid primary key default gen_random_uuid(),
  woche_tag    text not null,                   -- le tag STABLE de la semaine (plan:week:<tag>)
  block        int not null,                    -- l'index du Kasten dans la semaine
  baustelle_id uuid references public.baustellen (id) on delete cascade,
  baustelle_name text,                          -- le titre lu au moment de la saisie (le Kasten peut n'avoir aucune ligne baustellen)
  text         text not null,
  von          text,
  von_id       uuid references public.profiles (id),
  demo         boolean not null default false,
  source_key   text unique,                     -- hinweis:<woche_tag>:b<block>
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  created_by   uuid references public.profiles (id),
  unique (woche_tag, block),
  constraint hinweis_nicht_leer check (nullif(btrim(text), '') is not null)
);
create index if not exists baustellen_hinweise_woche_idx on public.baustellen_hinweise (woche_tag);
create index if not exists baustellen_hinweise_baustelle_idx on public.baustellen_hinweise (baustelle_id);

comment on table public.baustellen_hinweise is
  'Une exigence particulière sur un Kasten du planning. Clef métier (woche_tag, block) : la note suit la semaine, pas son rang dans un tableau.';


-- ---------------------------------------------------------------------------
-- 9) state:finanzen — UNE CLEF, CINQ CHOSES SANS RAPPORT. Elle se démonte.
--
--    `normFin` (src/lib/geld.js:14) le dit en une ligne :
--      { rechnungen[], ausgaben[], margeZiel, matpreise{}, kostenmodell[],
--        reglinks{}, regZeit{} }
--    Sept champs, sept rythmes d'écriture, UN document. Saisir une dépense de
--    12 € réécrit le modèle de coûts, les liens du registre et les périodes de
--    facturation. C'est la définition même de la collision que Wilfrid veut
--    voir disparaître, et c'est de l'ARGENT.
--
--    CE QUE CHAQUE CHAMP DEVIENT :
--      · ausgaben     → public.finanz_ausgaben       (une dépense = une ligne)
--      · kostenmodell → public.kostenmodell_saetze   (une Pauschale = une ligne)
--      · reglinks
--        + regZeit    → public.rechnung_handzuordnungen (une Rechnungs-Nr = une ligne)
--      · rechnungen   → public.rechnungen EXISTE (quelle='manuell') — ALTER ci-dessous
--      · margeZiel    → un RÉGLAGE, pas une table : app_config 'marge_ziel'
--      · matpreise    → RIEN. Le champ est MORT : plus aucune lecture dans le
--        code de production, et src/modules/material/logic.js:510 le dit en
--        toutes lettres (le prix vient de l'inventaire, « et non de la table
--        fin.matpreise »). Il ne survit que dans les valeurs par défaut du reset
--        et dans la démo. On ne fabrique pas une table pour un couloir qui ne
--        porte plus rien ; la reprise ne le déverse nulle part et le dit.
-- ---------------------------------------------------------------------------
create table if not exists public.finanz_ausgaben (
  id             uuid primary key default gen_random_uuid(),
  typ            text not null,                 -- AUSGABE_TYPEN : Schulung, Kraftstoff, Verpflegung, PSA, Unterkunft, …
  betrag         numeric(12,2) not null,
  datum          date not null,
  monatlich      boolean not null default false,-- dépense récurrente
  funktion       text,
  baustelle_name text,
  baustelle_id   uuid references public.baustellen (id) on delete set null,
  notiz          text,
  demo           boolean not null default false,
  source_key     text unique,                   -- l'id KV (uid())
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  created_by     uuid references public.profiles (id)
);
create index if not exists finanz_ausgaben_datum_idx on public.finanz_ausgaben (datum desc);
create index if not exists finanz_ausgaben_typ_idx on public.finanz_ausgaben (typ, datum desc);
create index if not exists finanz_ausgaben_baustelle_idx on public.finanz_ausgaben (baustelle_id);

create table if not exists public.kostenmodell_saetze (
  id          uuid primary key default gen_random_uuid(),
  kat         text not null,                    -- KM_KAT : Ausbildung, PSA, Schuhe, Verpflegung, Fahrzeug, …
  funktion    text,                             -- null = toutes fonctions
  betrag      numeric(12,2) not null,
  einheit     text not null default 'monat_ma', -- KM_EINHEIT : h, tag, monat_ma, jahr_ma, auto_tag
  demo        boolean not null default false,
  source_key  text unique,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  created_by  uuid references public.profiles (id)
);
create unique index if not exists kostenmodell_saetze_kat_funktion_unik
  on public.kostenmodell_saetze (kat, coalesce(funktion, ''), einheit);

create table if not exists public.rechnung_handzuordnungen (
  nummer       text primary key,                -- la Rechnungs-Nr du registre (Ausgangstabelle)
  baustelle_name text,                          -- reglinks[nr] : le chantier posé À LA MAIN
  baustelle_id uuid references public.baustellen (id) on delete set null,
  zeitraum_von date,                            -- regZeit[nr].von
  zeitraum_bis date,                            -- regZeit[nr].bis
  rechnung_id  uuid references public.rechnungen (id) on delete set null,
  wer          text,
  demo         boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  created_by   uuid references public.profiles (id),
  constraint handzuordnung_nicht_leer check (
    baustelle_name is not null or zeitraum_von is not null or zeitraum_bis is not null
  )
);
create index if not exists rechnung_handzuordnungen_baustelle_idx on public.rechnung_handzuordnungen (baustelle_id);

-- La saisie manuelle d'une facture (F.rechnungen) : la table EXISTE, il lui
-- manque deux colonnes que le KV porte — l'A-Nummer et le drapeau « payée ».
alter table public.rechnungen
  add column if not exists anr     text,
  add column if not exists bezahlt boolean not null default false;

comment on column public.rechnungen.anr is
  'A-Nummer portée par la facture. Une Sammelrechnung en porte plusieurs — la première ici, le reste par rechnung_zuordnungen.';
comment on column public.rechnungen.bezahlt is
  'Drapeau de la saisie manuelle (state:finanzen.rechnungen[].bezahlt). N''a jamais existé côté table avant ce jour.';

comment on table public.finanz_ausgaben is
  'Une dépense. Sortie de state:finanzen : saisir 12 € ne réécrit plus le modèle de coûts ni les liens du registre.';
comment on table public.kostenmodell_saetze is
  'Une Pauschale du modèle de coûts (catégorie, fonction, montant, unité).';
comment on table public.rechnung_handzuordnungen is
  'Ce qu''un humain a fixé À LA MAIN sur une Rechnungs-Nr du registre : le chantier (reglinks) et la période (regZeit).';

-- margeZiel : un RÉGLAGE. Il rejoint app_config, où vivent les réglages.
insert into public.app_config (key, value)
values ('marge_ziel', '20'::jsonb)
on conflict (key) do nothing;


-- ---------------------------------------------------------------------------
-- 10) state:dispoprofiles → public.profiles — LA TABLE EXISTE (baseline).
--
--     CE QU'ELLE COUVRE DÉJÀ : l'e-mail et le `drole`, c'est-à-dire la totalité
--     de ce que `dispoEintragFaellig` écrit ({email, drole}, roles.js:118).
--
--     CE QUI LUI MANQUE :
--      · l'AVATAR. `state:dispoprofiles` n'est pas seulement un annuaire : il
--        est l'INDEX de la seconde famille `foto:` — `foto:d:<email>`. La photo
--        de sauvegarde ne les retrouve que par lui (backup.js:562). Sans une
--        colonne ici, la bascule perdrait toutes les vignettes de la
--        Disposition sans qu'aucun message ne le dise (c'est le défaut R25,
--        mesuré une fois déjà).
--      · l'unicité par e-mail EN MINUSCULES. La clef KV est `emLow(email)` :
--        deux lignes profiles avec « A@x.de » et « a@x.de » sont aujourd'hui
--        possibles et deviendraient la MÊME entrée au déversement.
--      · la date de dernière présence, qui n'existait nulle part.
--
--     CE QUE CE FICHIER NE FAIT PAS, ET POURQUOI. Il ne touche NI la RLS NI les
--     policies de `profiles`. L'audit du 12.09 l'a écrit noir sur blanc : ses
--     policies naissent en production, dans un bloc gardé pour
--     `supabase_auth_admin`, et le banc hors ligne ne peut pas les voir. On ne
--     corrige pas à l'aveugle une serrure qu'on ne peut pas mesurer.
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column if not exists avatar_datei_id   uuid references public.dateien (id) on delete set null,
  add column if not exists avatar_key        text,
  add column if not exists zuletzt_gesehen_am timestamptz,
  add column if not exists dispo_seit        timestamptz;

create unique index if not exists profiles_email_lower_unik
  on public.profiles (lower(email)) where email is not null;

comment on column public.profiles.avatar_key is
  'La clef KV de la vignette Disposition : foto:d:<email en minuscules> (dpAvatarId). Index des avatars que state:dispoprofiles portait seul.';
comment on column public.profiles.dispo_seit is
  'Première inscription à la Disposition (dispoEintragFaellig, grund=neu).';


-- ---------------------------------------------------------------------------
-- 11) sicherungen + wiederherstellung_abbrueche — la famille backup:<nom>.
--
--     UNE LIGNE DE `sicherungen` = UNE PHOTO de la maison : manuelle, ou l'un
--     des quatre filets (avant reset, avant Werksreset, avant restauration,
--     avant réouverture d'un mois clos).
--
--     LA COLLISION SUPPRIMÉE, et elle a un nom dans le code : le suffixe
--     `:latest`. Il n'existe QU'UN SEUL emplacement par sorte de photo, donc
--     une seconde remise à zéro écrase le filet de la première. La maison s'en
--     défend par une ruse — `sicherungAblegen` refuse d'écraser une photo PLUS
--     LOURDE que la nouvelle (backup.js:655) —, ruse qui n'existe que parce
--     qu'il n'y a qu'une case. Avec une ligne par photo, « la dernière » est un
--     `order by erstellt_am desc limit 1`, on garde l'historique, et le poids
--     cesse d'être un arbitre.
--
--     UNE LIGNE DE `wiederherstellung_abbrueche` = UNE RESTAURATION COUPÉE
--     (S94). Ce n'est PAS une photo : c'est une mémoire d'échec, qui doit
--     survivre au F5 et rester hors de toute sauvegarde — elle a donc sa table,
--     et pas une colonne de l'autre.
--
--     LE POIDS. `inhalt` porte le monde entier (toutes les clefs). Postgres le
--     range en TOAST, compressé, hors ligne principale : un `select id, art,
--     erstellt_am from sicherungen` ne le lit jamais. Quand une photo devient
--     trop lourde pour l'API, `datei_id` prend le relais (Storage) et `inhalt`
--     reste null — les deux chemins coexistent, aucun ne ment sur l'autre.
-- ---------------------------------------------------------------------------
create table if not exists public.sicherungen (
  id              uuid primary key default gen_random_uuid(),
  art             public.sicherung_art not null,
  kv_key          text,                          -- backup:admin_reset:latest, …
  welt            text not null default 'real',  -- 'real' | 'demo' (Q43 : une photo dit de quel monde elle vient)
  version         int not null default 2,
  erstellt_am     timestamptz not null default now(),
  wer             text,
  wer_id          uuid references public.profiles (id),
  quelle          text,                          -- 'download', 'sammeln', 'admin_reset', …
  wochen          int not null default 0,
  schluessel      int not null default 0,        -- combien de clefs non vides la photo emporte
  gewicht_bytes   bigint,
  grund           text,
  monat           text,                          -- pour 'vor_monat_oeffnen' : DE QUOI cette photo est le retour
  inhalt          jsonb,                         -- la photo elle-même (TOASTée)
  datei_id        uuid references public.dateien (id) on delete set null,
  verwendet_am    timestamptz,                   -- posé quand on est REVENU par cette photo
  source_key      text unique,                   -- kv_key|erstelltAm
  created_at      timestamptz not null default now(),
  constraint sicherung_hat_inhalt check (inhalt is not null or datei_id is not null)
);
create index if not exists sicherungen_art_idx on public.sicherungen (art, erstellt_am desc);
create index if not exists sicherungen_welt_idx on public.sicherungen (welt, erstellt_am desc);

create table if not exists public.wiederherstellung_abbrueche (
  id              uuid primary key default gen_random_uuid(),
  am              timestamptz not null default now(),
  sicherung_id    uuid references public.sicherungen (id) on delete set null,
  etappe          text,                          -- la clef sur laquelle la restauration s'est arrêtée
  geschrieben     int not null default 0,        -- ce qui est DÉJÀ écrit
  offen           int not null default 0,        -- ce qui reste
  meldung         text,                          -- l'erreur qui NOMME l'étape atteinte
  quittiert_am    timestamptz,                   -- posé quand une restauration aboutit enfin
  quittiert_von   uuid references public.profiles (id),
  created_at      timestamptz not null default now()
);
create index if not exists wiederherstellung_abbrueche_offen_idx
  on public.wiederherstellung_abbrueche (am desc) where quittiert_am is null;

comment on table public.sicherungen is
  'Une photo de la maison. Le suffixe « :latest » disparaît : la dernière photo est une requête, plus une case unique qu''on écrase.';
comment on table public.wiederherstellung_abbrueche is
  'Une restauration coupée (S94). Une mémoire, pas une garde : elle ne refuse rien, elle empêche seulement l''écran d''être muet après le toast.';


-- ---------------------------------------------------------------------------
-- 12) Triggers techniques : updated_at, immuabilité des quittances, audit.
-- ---------------------------------------------------------------------------
drop trigger if exists trg_90_updated_at on public.kaskaden;
create trigger trg_90_updated_at before update on public.kaskaden
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.kaskade_zweige;
create trigger trg_90_updated_at before update on public.kaskade_zweige
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.anschlaege;
create trigger trg_90_updated_at before update on public.anschlaege
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.baustellen_hinweise;
create trigger trg_90_updated_at before update on public.baustellen_hinweise
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.finanz_ausgaben;
create trigger trg_90_updated_at before update on public.finanz_ausgaben
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.kostenmodell_saetze;
create trigger trg_90_updated_at before update on public.kostenmodell_saetze
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.rechnung_handzuordnungen;
create trigger trg_90_updated_at before update on public.rechnung_handzuordnungen
  for each row execute function public.setze_updated_at();

-- Une quittance « gelesen und verstanden » DATE UN FAIT : elle ne se corrige
-- pas. Même doctrine que ma_konto_bewegungen (P3). Une erreur se répare en
-- supprimant l'Aushang, jamais en retouchant une signature.
create or replace function public.anschlag_lesung_unveraenderlich()
returns trigger
language plpgsql
as $$
begin
  raise exception 'Eine Lesebestätigung ist unveränderlich — sie datiert eine Tatsache'
    using errcode = '42501';
end $$;

drop trigger if exists trg_00_unveraenderlich on public.anschlag_lesungen;
create trigger trg_00_unveraenderlich before update on public.anschlag_lesungen
  for each row execute function public.anschlag_lesung_unveraenderlich();

-- L'audit générique va sur ce qui se MODIFIE, jamais sur les journaux
-- eux-mêmes : journaliser un journal est une boucle, pas une trace.
drop trigger if exists trg_99_audit on public.anschlaege;
create trigger trg_99_audit after insert or update or delete on public.anschlaege
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.baustellen_hinweise;
create trigger trg_99_audit after insert or update or delete on public.baustellen_hinweise
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.finanz_ausgaben;
create trigger trg_99_audit after insert or update or delete on public.finanz_ausgaben
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.kostenmodell_saetze;
create trigger trg_99_audit after insert or update or delete on public.kostenmodell_saetze
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.rechnung_handzuordnungen;
create trigger trg_99_audit after insert or update or delete on public.rechnung_handzuordnungen
  for each row execute function public.audit_zeile();


-- ---------------------------------------------------------------------------
-- 13) Helpers de lignes « propres » — comme en P1/P3.
-- ---------------------------------------------------------------------------
-- L'identité de LECTEUR du compte connecté, dans la forme exacte que l'app
-- écrit : 'ma:<id>' pour un ouvrier, 'dispo:<rôle>' pour un profil de bureau
-- (S62 : les deux populations, jamais une seule).
create or replace function public.eigene_leser_id()
returns text
language sql stable
security definer set search_path = public, pg_temp
as $$
  select coalesce(
    (select 'ma:' || coalesce(m.source_key, m.id::text)
       from public.mitarbeiter m
      where m.id = public.eigene_mitarbeiter_id()),
    'dispo:' || coalesce(public.jwt_rolle(), '')
  )
$$;

-- Cet Aushang me vise-t-il ? NULL = tout le monde ; sinon la liste écrite par
-- l'auteur, confrontée au rôle du compte et aux funktionen du Mitarbeiter.
create or replace function public.sieht_anschlag(p_anschlag uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.anschlaege a
    left join public.mitarbeiter m on m.id = public.eigene_mitarbeiter_id()
    where a.id = p_anschlag
      and (
        a.zielgruppen is null
        or a.zielgruppen @> array['alle']
        or (m.id is not null and a.zielgruppen @> array['mitarbeiter'])
        or (m.id is not null and a.zielgruppen @> array['sakra'] and m.funktionen @> array['SAKRA'])
        or (m.id is null and a.zielgruppen @> array['dispo'])
        or a.zielgruppen @> array[public.jwt_rolle()]
      )
  )
$$;

grant execute on function public.eigene_leser_id()     to authenticated, service_role;
grant execute on function public.sieht_anschlag(uuid)  to authenticated, service_role;


-- ---------------------------------------------------------------------------
-- 14) LES PORTES D'ÉCRITURE DES JOURNAUX — SECURITY DEFINER, et elles seules.
--     Aucune policy d'écriture, aucun grant d'écriture sur les six journaux :
--     un client qui pourrait réécrire un journal le priverait de sa valeur.
--     Ces fonctions vivent ici parce que la Sentinelle, les cascades et les
--     resets s'exécutent DANS le navigateur : sans elles, la bascule serait
--     impossible sans ouvrir les tables.
-- ---------------------------------------------------------------------------

-- ① Le Verlauf. Écrit UNE entrée avec les champs du cahier §1.
create or replace function public.verlauf_schreiben(
  p_aktion      text,
  p_domaene     text default 'app',
  p_akteur_name text default null,
  p_rolle       text default null,
  p_ref         text default null,
  p_vorher      text default null,
  p_nachher     text default null,
  p_grund       text default null,
  p_datei_ids   uuid[] default null,
  p_details     jsonb default null,
  p_demo        boolean default false,
  p_idempotenz_key text default null
) returns bigint
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_id bigint;
begin
  if p_idempotenz_key is not null then
    insert into public.event_idempotenz (idempotenz_key)
    values (p_idempotenz_key)
    on conflict do nothing;
    if not found then return null; end if;
  end if;

  insert into public.event_log
    (typ, domaene, aktion, akteur, akteur_name, rolle, ref_text,
     vorher, nachher, grund, datei_ids, payload, demo, idempotenz_key)
  values
    (coalesce(p_domaene, 'app') || '.' || p_aktion, p_domaene, p_aktion,
     auth.uid(), p_akteur_name, coalesce(p_rolle, public.jwt_rolle()), p_ref,
     p_vorher, p_nachher, p_grund, p_datei_ids, p_details, coalesce(p_demo, false),
     p_idempotenz_key)
  returning id into v_id;
  return v_id;
end $$;

-- ② La Sentinelle. Le témoin écrit son constat, et rien d'autre.
create or replace function public.sentinelle_konstatieren(
  p_art        public.sentinelle_art,
  p_schluessel text,
  p_was        text default null,
  p_details    jsonb default null,
  p_quelle     text default null,
  p_demo       boolean default false
) returns uuid
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_id uuid;
begin
  insert into public.sentinelle_konstate
    (art, schluessel, was, quelle, details, demo,
     gesperrt, gesamt, name, monat, brutto, summe_zeilen, diff)
  values
    (p_art, p_schluessel, p_was, p_quelle, p_details, coalesce(p_demo, false),
     (p_details ->> 'gesperrt')::int,
     (p_details ->> 'gesamt')::int,
     p_details ->> 'name',
     p_details ->> 'monat',
     (p_details ->> 'brutto')::numeric,
     (p_details ->> 'summeZeilen')::numeric,
     (p_details ->> 'diff')::numeric)
  returning id into v_id;
  return v_id;
end $$;

-- ③ Le journal de cascade : l'intention, puis les marques de branche.
create or replace function public.kaskade_absicht(
  p_kaskade_id text,
  p_art        text default null,
  p_wer        text default null,
  p_drole      text default null,
  p_grund      text default null,
  p_ziele      text[] default '{}',
  p_zweige     text[] default '{}',
  p_details    jsonb default null,
  p_demo       boolean default false
) returns uuid
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_id uuid;
  v_z  text;
begin
  select id into v_id from public.kaskaden where kaskade_id = p_kaskade_id and offen;
  if v_id is null then
    insert into public.kaskaden (kaskade_id, art, wer, wer_id, drole, grund, ziele, details, demo)
    values (p_kaskade_id, p_art, p_wer, auth.uid(), p_drole, p_grund,
            coalesce(p_ziele, '{}'), p_details, coalesce(p_demo, false))
    returning id into v_id;
  else
    update public.kaskaden
       set versuche = versuche + 1,
           letzter_versuch_am = now(),
           ziele = (select array(select distinct unnest(ziele || coalesce(p_ziele, '{}')))),
           wer   = coalesce(p_wer, wer),
           drole = coalesce(p_drole, drole),
           grund = coalesce(p_grund, grund)
     where id = v_id;
  end if;

  foreach v_z in array coalesce(p_zweige, '{}') loop
    insert into public.kaskade_zweige (kaskade_id, zweig)
    values (v_id, v_z)
    on conflict (kaskade_id, zweig) do nothing;
  end loop;

  return v_id;
end $$;

create or replace function public.kaskade_zweig_markieren(
  p_kaskade_id text,
  p_zweig      text,
  p_status     public.kaskade_zweig_status,
  p_ergebnis   jsonb default null,
  p_grund      text default null
) returns boolean
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_id uuid;
begin
  select id into v_id from public.kaskaden where kaskade_id = p_kaskade_id and offen;
  if v_id is null then return false; end if;
  insert into public.kaskade_zweige (kaskade_id, zweig, status, am, ergebnis, grund)
  values (v_id, p_zweig, p_status, now(), p_ergebnis, p_grund)
  on conflict (kaskade_id, zweig) do update
    set status   = excluded.status,
        am       = excluded.am,
        -- ③ une chute RETIRE l'achèvement précédent, elle ne le recouvre pas
        ergebnis = case when excluded.status = 'erledigt' then excluded.ergebnis else null end,
        grund    = case when excluded.status = 'gescheitert' then excluded.grund else null end;
  return true;
end $$;

-- ④ L'intention se ferme, et SEULEMENT si toutes ses branches sont là.
--    « erzwingen » n'existe pas ici non plus : une cascade partielle qu'on
--    fermerait de force serait le mensonge que ce journal répare.
create or replace function public.kaskade_schliessen(p_kaskade_id text)
returns boolean
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_id uuid; v_offen int; v_alle int;
begin
  select id into v_id from public.kaskaden where kaskade_id = p_kaskade_id and offen;
  if v_id is null then return false; end if;
  select count(*) filter (where status <> 'erledigt'), count(*)
    into v_offen, v_alle
    from public.kaskade_zweige where kaskade_id = v_id;
  if v_alle = 0 or v_offen > 0 then return false; end if;
  update public.kaskaden set offen = false, beendet_am = now() where id = v_id;
  return true;
end $$;

-- ⑤ Les trois protocoles d'acte : reset, suppression de chantier, photo.
create or replace function public.reset_protokoll_schreiben(
  p_wer text, p_grund text, p_bereiche int,
  p_backup_key text default null, p_backup_am timestamptz default null,
  p_backup_behalten boolean default false, p_behaltene_keys text[] default '{}',
  p_source_key text default null, p_demo boolean default false
) returns uuid
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_id uuid;
begin
  if nullif(btrim(coalesce(p_grund, '')), '') is null then
    raise exception 'Grund ist Pflicht' using errcode = '23514';
  end if;
  insert into public.reset_protokolle
    (wer, wer_id, grund, bereiche, backup_key, backup_am, backup_behalten,
     behaltene_keys, source_key, demo)
  values
    (coalesce(p_wer, 'Administrator'), auth.uid(), p_grund, coalesce(p_bereiche, 0),
     p_backup_key, p_backup_am, coalesce(p_backup_behalten, false),
     coalesce(p_behaltene_keys, '{}'), p_source_key, coalesce(p_demo, false))
  on conflict (source_key) do nothing
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.baustellen_loeschlauf_schreiben(
  p_wer text, p_drole text, p_rolle_geprueft boolean, p_grund text,
  p_baustellen text[], p_zahlen jsonb default '{}'::jsonb,
  p_unvollstaendig text[] default '{}', p_kaskade_key text default null,
  p_journal_gefuehrt boolean default false, p_kaskade_geschlossen boolean default false,
  p_wiederaufnahme boolean default false, p_source_key text default null,
  p_demo boolean default false
) returns uuid
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_id uuid; v_name text;
begin
  insert into public.baustellen_loeschlaeufe
    (wer, wer_id, drole, rolle_geprueft, grund, kaesten, bereiche, geschrieben,
     unveraendert, dateien, indexzeilen, glocken, archiviert,
     unvollstaendig, vollstaendig, kaskade_key,
     kaskade_ref, journal_gefuehrt, kaskade_geschlossen, wiederaufnahme, source_key, demo)
  values
    (p_wer, auth.uid(), p_drole, coalesce(p_rolle_geprueft, false), p_grund,
     coalesce((p_zahlen ->> 'kaesten')::int, 0),
     coalesce((p_zahlen ->> 'bereiche')::int, 0),
     coalesce((p_zahlen ->> 'geschrieben')::int, 0),
     coalesce((p_zahlen ->> 'unveraendert')::int, 0),
     coalesce((p_zahlen ->> 'dateien')::int, 0),
     coalesce((p_zahlen ->> 'indexzeilen')::int, 0),
     coalesce((p_zahlen ->> 'glocken')::int, 0),
     coalesce((p_zahlen ->> 'archiviert')::int, 0),
     coalesce(p_unvollstaendig, '{}'),
     coalesce(array_length(p_unvollstaendig, 1), 0) = 0,
     p_kaskade_key,
     (select id from public.kaskaden where kaskade_id = p_kaskade_key order by begonnen_am desc limit 1),
     coalesce(p_journal_gefuehrt, false), coalesce(p_kaskade_geschlossen, false),
     coalesce(p_wiederaufnahme, false), p_source_key, coalesce(p_demo, false))
  on conflict (source_key) do nothing
  returning id into v_id;

  if v_id is null then return null; end if;

  foreach v_name in array coalesce(p_baustellen, '{}') loop
    insert into public.baustellen_loeschungen (lauf_id, baustelle_name, baustelle_id)
    values (v_id, v_name, (select b.id from public.baustellen b where b.name = v_name limit 1))
    on conflict (lauf_id, baustelle_name) do nothing;
  end loop;

  return v_id;
end $$;

create or replace function public.sicherung_ablegen(
  p_art public.sicherung_art, p_inhalt jsonb, p_welt text default 'real',
  p_wer text default null, p_quelle text default null, p_grund text default null,
  p_monat text default null, p_kv_key text default null,
  p_wochen int default 0, p_schluessel int default 0,
  p_source_key text default null
) returns uuid
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_id uuid;
begin
  if not (select public.authorize('config.write')) then
    raise exception 'Diese Rolle darf keine Sicherung ablegen' using errcode = '42501';
  end if;
  insert into public.sicherungen
    (art, kv_key, welt, erstellt_am, wer, wer_id, quelle, wochen, schluessel,
     gewicht_bytes, grund, monat, inhalt, source_key)
  values
    (p_art, p_kv_key, coalesce(p_welt, 'real'), now(), p_wer, auth.uid(), p_quelle,
     coalesce(p_wochen, 0), coalesce(p_schluessel, 0),
     octet_length(p_inhalt::text), p_grund, p_monat, p_inhalt, p_source_key)
  on conflict (source_key) do nothing
  returning id into v_id;
  return v_id;
end $$;

revoke execute on function public.verlauf_schreiben(text, text, text, text, text, text, text, text, uuid[], jsonb, boolean, text) from public;
revoke execute on function public.sentinelle_konstatieren(public.sentinelle_art, text, text, jsonb, text, boolean) from public;
revoke execute on function public.kaskade_absicht(text, text, text, text, text, text[], text[], jsonb, boolean) from public;
revoke execute on function public.kaskade_zweig_markieren(text, text, public.kaskade_zweig_status, jsonb, text) from public;
revoke execute on function public.kaskade_schliessen(text) from public;
revoke execute on function public.reset_protokoll_schreiben(text, text, int, text, timestamptz, boolean, text[], text, boolean) from public;
revoke execute on function public.baustellen_loeschlauf_schreiben(text, text, boolean, text, text[], jsonb, text[], text, boolean, boolean, boolean, text, boolean) from public;
revoke execute on function public.sicherung_ablegen(public.sicherung_art, jsonb, text, text, text, text, text, text, int, int, text) from public;

grant execute on function public.verlauf_schreiben(text, text, text, text, text, text, text, text, uuid[], jsonb, boolean, text) to authenticated, service_role;
grant execute on function public.sentinelle_konstatieren(public.sentinelle_art, text, text, jsonb, text, boolean) to authenticated, service_role;
grant execute on function public.kaskade_absicht(text, text, text, text, text, text[], text[], jsonb, boolean) to authenticated, service_role;
grant execute on function public.kaskade_zweig_markieren(text, text, public.kaskade_zweig_status, jsonb, text) to authenticated, service_role;
grant execute on function public.kaskade_schliessen(text) to authenticated, service_role;
grant execute on function public.reset_protokoll_schreiben(text, text, int, text, timestamptz, boolean, text[], text, boolean) to authenticated, service_role;
grant execute on function public.baustellen_loeschlauf_schreiben(text, text, boolean, text, text[], jsonb, text[], text, boolean, boolean, boolean, text, boolean) to authenticated, service_role;
grant execute on function public.sicherung_ablegen(public.sicherung_art, jsonb, text, text, text, text, text, text, int, int, text) to authenticated, service_role;


-- ---------------------------------------------------------------------------
-- 15) ROW LEVEL SECURITY — toutes les tables neuves, sans exception.
-- ---------------------------------------------------------------------------
alter table public.sentinelle_konstate          enable row level security;
alter table public.kaskaden                     enable row level security;
alter table public.kaskade_zweige               enable row level security;
alter table public.reset_protokolle             enable row level security;
alter table public.baustellen_loeschlaeufe      enable row level security;
alter table public.baustellen_loeschungen       enable row level security;
alter table public.anschlaege                   enable row level security;
alter table public.anschlag_lesungen            enable row level security;
alter table public.baustellen_hinweise          enable row level security;
alter table public.finanz_ausgaben              enable row level security;
alter table public.kostenmodell_saetze          enable row level security;
alter table public.rechnung_handzuordnungen     enable row level security;
alter table public.sicherungen                  enable row level security;
alter table public.wiederherstellung_abbrueche  enable row level security;

-- ---- Les journaux : LECTURE seule, et sous verlauf.select (§2.9). ----------
drop policy if exists sentinelle_konstate_select on public.sentinelle_konstate;
create policy sentinelle_konstate_select on public.sentinelle_konstate
  for select to authenticated using ((select public.authorize('verlauf.select')));

drop policy if exists kaskaden_select on public.kaskaden;
create policy kaskaden_select on public.kaskaden
  for select to authenticated using ((select public.authorize('verlauf.select')));

drop policy if exists kaskade_zweige_select on public.kaskade_zweige;
create policy kaskade_zweige_select on public.kaskade_zweige
  for select to authenticated using ((select public.authorize('verlauf.select')));

drop policy if exists reset_protokolle_select on public.reset_protokolle;
create policy reset_protokolle_select on public.reset_protokolle
  for select to authenticated using ((select public.authorize('verlauf.select')));

drop policy if exists baustellen_loeschlaeufe_select on public.baustellen_loeschlaeufe;
create policy baustellen_loeschlaeufe_select on public.baustellen_loeschlaeufe
  for select to authenticated using ((select public.authorize('verlauf.select')));

drop policy if exists baustellen_loeschungen_select on public.baustellen_loeschungen;
create policy baustellen_loeschungen_select on public.baustellen_loeschungen
  for select to authenticated using ((select public.authorize('verlauf.select')));

-- Les photos portent TOUTE la maison — la paie, les papiers, le médical.
-- Elles se lisent sous config.write (administrator, geschaeftsfuehrung) et
-- sous rien d'autre. Le CONTENU (`inhalt`) n'est jamais servi à un client :
-- voir le revoke de colonne en section 16.
drop policy if exists sicherungen_select on public.sicherungen;
create policy sicherungen_select on public.sicherungen
  for select to authenticated using ((select public.authorize('config.write')));

drop policy if exists wiederherstellung_abbrueche_select on public.wiederherstellung_abbrueche;
create policy wiederherstellung_abbrueche_select on public.wiederherstellung_abbrueche
  for select to authenticated using ((select public.authorize('config.write')));

-- ---- Le Schwarzes Brett : chacun voit ce qui LE vise, et signe pour LUI. ---
drop policy if exists anschlaege_select on public.anschlaege;
create policy anschlaege_select on public.anschlaege
  for select to authenticated
  using (
    (select public.authorize('anschlaege.select'))
    or public.sieht_anschlag(id)
  );

drop policy if exists anschlaege_insert on public.anschlaege;
create policy anschlaege_insert on public.anschlaege
  for insert to authenticated
  with check ((select public.authorize('anschlaege.write')));

drop policy if exists anschlaege_update on public.anschlaege;
create policy anschlaege_update on public.anschlaege
  for update to authenticated
  using ((select public.authorize('anschlaege.write')))
  with check ((select public.authorize('anschlaege.write')));

drop policy if exists anschlaege_delete on public.anschlaege;
create policy anschlaege_delete on public.anschlaege
  for delete to authenticated
  using ((select public.authorize('anschlaege.write')));

drop policy if exists anschlag_lesungen_select on public.anschlag_lesungen;
create policy anschlag_lesungen_select on public.anschlag_lesungen
  for select to authenticated
  using (
    (select public.authorize('anschlaege.select'))
    or leser_id = (select public.eigene_leser_id())
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );

-- On ne signe QUE pour soi. Aucune policy d'UPDATE ni de DELETE : une
-- quittance est immuable, et le trigger le redit en allemand à qui essaie.
drop policy if exists anschlag_lesungen_insert on public.anschlag_lesungen;
create policy anschlag_lesungen_insert on public.anschlag_lesungen
  for insert to authenticated
  with check (
    leser_id = (select public.eigene_leser_id())
    and public.sieht_anschlag(anschlag_id)
  );

-- ---- Les notes de Kasten : le planning les lit, le planning les écrit. ----
drop policy if exists baustellen_hinweise_select on public.baustellen_hinweise;
create policy baustellen_hinweise_select on public.baustellen_hinweise
  for select to authenticated using ((select public.authorize('plan.select')));

drop policy if exists baustellen_hinweise_insert on public.baustellen_hinweise;
create policy baustellen_hinweise_insert on public.baustellen_hinweise
  for insert to authenticated with check ((select public.authorize('plan.write')));

drop policy if exists baustellen_hinweise_update on public.baustellen_hinweise;
create policy baustellen_hinweise_update on public.baustellen_hinweise
  for update to authenticated
  using ((select public.authorize('plan.write')))
  with check ((select public.authorize('plan.write')));

drop policy if exists baustellen_hinweise_delete on public.baustellen_hinweise;
create policy baustellen_hinweise_delete on public.baustellen_hinweise
  for delete to authenticated using ((select public.authorize('plan.write')));

-- ---- L'argent : kosten.select / kosten.write, comme kosten_positionen. ----
drop policy if exists finanz_ausgaben_select on public.finanz_ausgaben;
create policy finanz_ausgaben_select on public.finanz_ausgaben
  for select to authenticated using ((select public.authorize('kosten.select')));
drop policy if exists finanz_ausgaben_insert on public.finanz_ausgaben;
create policy finanz_ausgaben_insert on public.finanz_ausgaben
  for insert to authenticated with check ((select public.authorize('kosten.write')));
drop policy if exists finanz_ausgaben_update on public.finanz_ausgaben;
create policy finanz_ausgaben_update on public.finanz_ausgaben
  for update to authenticated
  using ((select public.authorize('kosten.write')))
  with check ((select public.authorize('kosten.write')));
drop policy if exists finanz_ausgaben_delete on public.finanz_ausgaben;
create policy finanz_ausgaben_delete on public.finanz_ausgaben
  for delete to authenticated using ((select public.authorize('kosten.write')));

drop policy if exists kostenmodell_saetze_select on public.kostenmodell_saetze;
create policy kostenmodell_saetze_select on public.kostenmodell_saetze
  for select to authenticated using ((select public.authorize('kosten.select')));
drop policy if exists kostenmodell_saetze_insert on public.kostenmodell_saetze;
create policy kostenmodell_saetze_insert on public.kostenmodell_saetze
  for insert to authenticated with check ((select public.authorize('kosten.write')));
drop policy if exists kostenmodell_saetze_update on public.kostenmodell_saetze;
create policy kostenmodell_saetze_update on public.kostenmodell_saetze
  for update to authenticated
  using ((select public.authorize('kosten.write')))
  with check ((select public.authorize('kosten.write')));
drop policy if exists kostenmodell_saetze_delete on public.kostenmodell_saetze;
create policy kostenmodell_saetze_delete on public.kostenmodell_saetze
  for delete to authenticated using ((select public.authorize('kosten.write')));

-- La main posée sur une Rechnungs-Nr est un acte du LN-Management.
drop policy if exists rechnung_handzuordnungen_select on public.rechnung_handzuordnungen;
create policy rechnung_handzuordnungen_select on public.rechnung_handzuordnungen
  for select to authenticated using ((select public.authorize('ln.select')));
drop policy if exists rechnung_handzuordnungen_insert on public.rechnung_handzuordnungen;
create policy rechnung_handzuordnungen_insert on public.rechnung_handzuordnungen
  for insert to authenticated with check ((select public.authorize('ln.bearbeiten')));
drop policy if exists rechnung_handzuordnungen_update on public.rechnung_handzuordnungen;
create policy rechnung_handzuordnungen_update on public.rechnung_handzuordnungen
  for update to authenticated
  using ((select public.authorize('ln.bearbeiten')))
  with check ((select public.authorize('ln.bearbeiten')));
drop policy if exists rechnung_handzuordnungen_delete on public.rechnung_handzuordnungen;
create policy rechnung_handzuordnungen_delete on public.rechnung_handzuordnungen
  for delete to authenticated using ((select public.authorize('ln.bearbeiten')));


-- ---------------------------------------------------------------------------
-- 16) GRANTS — la seconde serrure. Depuis le 12.09, rien n'est hérité : une
--     table dont le grant n'est pas écrit ici est muette, et c'est voulu.
--     L'absence de grant d'écriture rend toute écriture client impossible
--     MÊME si une policy était ajoutée par erreur demain.
-- ---------------------------------------------------------------------------
-- Les six journaux : LECTURE seule. Les écritures passent par la section 14.
grant select on
  public.sentinelle_konstate,
  public.kaskaden,
  public.kaskade_zweige,
  public.reset_protokolle,
  public.baustellen_loeschlaeufe,
  public.baustellen_loeschungen,
  public.wiederherstellung_abbrueche
to authenticated;

-- Les photos : on lit leur FICHE, jamais leur CONTENU. Le blob ne sort de la
-- base que par une fonction (la restauration), jamais par un select client —
-- il porte la paie, les papiers et le médical de toute la maison.
grant select (id, art, kv_key, welt, version, erstellt_am, wer, wer_id, quelle,
              wochen, schluessel, gewicht_bytes, grund, monat, datei_id,
              verwendet_am, created_at)
  on public.sicherungen to authenticated;

-- Le Schwarzes Brett, les notes de Kasten et l'argent : lecture + écriture,
-- bornées par les policies ci-dessus.
grant select, insert, update, delete on
  public.anschlaege,
  public.baustellen_hinweise,
  public.finanz_ausgaben,
  public.kostenmodell_saetze,
  public.rechnung_handzuordnungen
to authenticated;

-- Une quittance s'ajoute et se lit. Elle ne se modifie pas, elle ne s'efface
-- pas : pas de grant, pas de policy, et un trigger pour le dire.
grant select, insert on public.anschlag_lesungen to authenticated;

grant all on
  public.sentinelle_konstate,
  public.kaskaden,
  public.kaskade_zweige,
  public.reset_protokolle,
  public.baustellen_loeschlaeufe,
  public.baustellen_loeschungen,
  public.anschlaege,
  public.anschlag_lesungen,
  public.baustellen_hinweise,
  public.finanz_ausgaben,
  public.kostenmodell_saetze,
  public.rechnung_handzuordnungen,
  public.sicherungen,
  public.wiederherstellung_abbrueche
to service_role;

revoke all on
  public.sentinelle_konstate,
  public.kaskaden,
  public.kaskade_zweige,
  public.reset_protokolle,
  public.baustellen_loeschlaeufe,
  public.baustellen_loeschungen,
  public.anschlaege,
  public.anschlag_lesungen,
  public.baustellen_hinweise,
  public.finanz_ausgaben,
  public.kostenmodell_saetze,
  public.rechnung_handzuordnungen,
  public.sicherungen,
  public.wiederherstellung_abbrueche
from anon;


-- ---------------------------------------------------------------------------
-- 17) La matrice des droits — deux permissions neuves, et elles seules.
--     Le reste réutilise ce qui existe : verlauf.select, config.write,
--     plan.select/plan.write, kosten.select/kosten.write, ln.select/
--     ln.bearbeiten. Ajouter un mot là où un mot existe déjà, c'est fabriquer
--     la prochaine divergence.
--
--     QUI PUBLIE UN AUSHANG : le tableau des Schreibrechte de l'app
--     (roles.js#SCHREIB_BEREICHE.anschlaege) est réglable par la
--     Geschäftsführung. Le standard écrit ici est le socle ; les surcharges
--     vivent dans l'app, et la porte lit les deux (S72).
-- ---------------------------------------------------------------------------
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'anschlaege.select'),
  ('geschaeftsfuehrung', 'anschlaege.select'),
  ('teamleiter',         'anschlaege.select'),
  ('einsatzplaner',      'anschlaege.select'),
  ('einsatzleiter',      'anschlaege.select'),
  ('verwaltung',         'anschlaege.select')
on conflict do nothing;

insert into public.role_permissions (rolle, permission) values
  ('administrator',      'anschlaege.write'),
  ('geschaeftsfuehrung', 'anschlaege.write'),
  ('teamleiter',         'anschlaege.write'),
  ('einsatzplaner',      'anschlaege.write'),
  ('einsatzleiter',      'anschlaege.write'),
  ('verwaltung',         'anschlaege.write')
on conflict do nothing;


-- ---------------------------------------------------------------------------
-- 18) LE DRAPEAU — et il reste à 'kv'. RIEN NE BASCULE AUJOURD'HUI.
--     Les huit domaines existants ne bougent pas d'un mot. Les cinq domaines
--     de ce groupe ENTRENT dans la clef, en 'kv' : ils y entrent pour que le
--     retour arrière existe AVANT la bascule, jamais après. Un interrupteur
--     qu'on installe le jour où on en a besoin est un interrupteur qu'on
--     installe trop tard.
-- ---------------------------------------------------------------------------
insert into public.app_config (key, value)
values ('read_from', '{"verlauf":"kv","anschlaege":"kv","finanzen":"kv","sicherung":"kv","kaskade":"kv"}'::jsonb)
on conflict (key) do update
  set value = coalesce(public.app_config.value, '{}'::jsonb)
            || '{"verlauf":"kv","anschlaege":"kv","finanzen":"kv","sicherung":"kv","kaskade":"kv"}'::jsonb
            -- les cinq n'écrasent que ce qui n'existait pas : un domaine déjà
            -- réglé garde sa valeur (jsonb || ne remplace que les clefs citées).
  , geaendert_am = now();
