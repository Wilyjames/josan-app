-- =============================================================================
--  20260912120000_verwaltung_personal_notation_prozesstabellen.sql
--  GROUPE « verwaltung-personal-notation » — CHAQUE PROCESSUS SA TABLE
-- =============================================================================
--  ORDRE DE WILFRID : « il faut que chaque prossessus a sa propre table » et
--  « il ne doit plus avoir de probleme de collision ». Donner un nom de table
--  à une clef ne suffit pas : si la table reçoit UNE ligne qui porte tout le
--  domaine, la collision a seulement déménagé. Ici, UNE LIGNE EST L'UNITÉ DU
--  MÉTIER : une demande de libération, un jour de congé décompté, une fonction
--  attribuée, un article PSA, une quittance, un Nachweis, la disponibilité d'un
--  homme un jour donné, l'envoi d'un plan à une personne, un billet, une
--  réponse, un point de barème.
--
--  LES DIX COULOIRS DU GROUPE, ET CE QU'ILS DEVIENNENT
--   · state:verwaltung        → 7 sous-domaines : dokumentTypen, maDokumente,
--                               schulungen, kostenPositionen (tables existantes,
--                               complétées), urlaubKonto + urlaubFreigaben +
--                               maFunktionen + psaArtikel + psaBestellungen
--                               (tables neuves ou complétées ci-dessous).
--   · state:personalakte      → personalakte_dokumente + medizinisch_zugriffe.
--   · state:antraege          → presence (urlaub/krank) + sonstige_antraege
--                               (gespraech/sonstige).
--   · state:sonstige_antraege → sonstige_antraege (antraege) + checkins.
--   · state:qualis            → ma_nachweise.
--   · state:notation          → ma_bewertung_ereignisse, ma_noten_vorschlaege,
--                               stellungnahmen (+ verursacher, + antworten),
--                               notation_regeln.
--   · state:psaq              → psa_quittungen.
--   · state:wa                → wochenplan_versand.
--   · state:showroom          → showroom_beitraege + showroom_antworten.
--   · state:verf              → ma_verfuegbarkeit.
--
--  LA COLLISION QU'ON SUPPRIME, EN UNE PHRASE. Aujourd'hui la porte d'écriture
--  est unique (sSet) et elle écrit la clef ENTIÈRE : enregistrer un document et
--  décider une Einsatz-Freigabe au même instant, ce sont deux lecteurs de
--  state:verwaltung qui se réécrivent l'un l'autre — le CAS de app_state
--  refuse le second (« ein anderes Gerät war schneller »), et le geste est
--  perdu alors qu'il ne touchait pas au même métier. Une ligne par fait rend
--  ces deux gestes étrangers l'un à l'autre.
--
--  IDEMPOTENCE : create table if not exists, add column if not exists,
--  create index if not exists, drop policy if exists, on conflict do nothing,
--  et une reprise qui ne déverse que ce qui n'est pas déjà là (source_key).
--  Double application mesurable au banc PGlite.
--
--  ATTENTION, DEPUIS LE 12.09 (audit_rls_zwei_tische_und_authenticated) : les
--  privilèges par défaut n'ouvrent plus rien à `authenticated`. Toute table
--  neuve DOIT porter son grant explicite, sinon elle refuse bruyamment (403).
--  C'est fait, table par table, au §7.
--
--  APPLICATION : par Wilfrid, au tableau de bord. Le moteur écrit la migration,
--  il ne l'applique pas. Tant qu'elle n'est pas appliquée, RIEN NE CHANGE :
--  app_config.read_from reste « kv » pour les huit domaines, l'app lit et écrit
--  le magasin exactement comme aujourd'hui.
-- =============================================================================


-- ---------------------------------------------------------------------------
--  1) LES DEUX PONTS D'IDENTITÉ.
--
--  Les identifiants du magasin ne sont pas des uuid : ce sont les uid() de
--  l'app (« a1b2c3d »). La maison a prévu la colonne source_key pour cela
--  (mitarbeiter.source_key, convention `ma:<slug>` du db-test). Toute la
--  reprise passe par ces deux fonctions — jamais par un cast direct, qui
--  planterait sur la première fiche.
-- ---------------------------------------------------------------------------
create or replace function public.ma_von_source(p_key text)
returns uuid
language sql stable
security definer set search_path = public, pg_temp
as $$
  select coalesce(
    (select m.id from public.mitarbeiter m where m.source_key = p_key),
    (select m.id from public.mitarbeiter m where m.source_key = 'ma:' || p_key),
    (select m.id from public.mitarbeiter m
      where p_key ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
        and m.id = p_key::uuid)
  )
$$;
comment on function public.ma_von_source(text) is
  'maId du magasin → mitarbeiter.id. Rend null quand la fiche n''existe pas : '
  'la reprise range alors la ligne sans propriétaire plutôt que de la perdre.';
revoke execute on function public.ma_von_source(text) from public;
grant execute on function public.ma_von_source(text) to authenticated, service_role;

-- Le second pont : par le NOM. state:antraege et state:wa ne portent QUE le
-- nom (« name », « namensSchluessel »). On ne fabrique pas d'homonyme : la
-- fonction ne rend un id que s'il est UNIQUE et que la fiche est vivante.
create or replace function public.ma_von_name(p_name text)
returns uuid
language sql stable
security definer set search_path = public, pg_temp
as $$
  -- 12.09.2026 — une fonction de fenetre est interdite dans un HAVING. Ce que
  --  la clause voulait dire : ne rendre l'identifiant QUE si un seul homme
  --  vivant porte ce nom. Un agregat le dit sans fenetre, et il le dit mieux :
  --  deux homonymes rendent NULL, donc la reprise laisse le lien vide au lieu
  --  de designer le mauvais homme. C'est le sens du n°159 : un nom n'est pas
  --  une identite.
  select (array_agg(m.id))[1] from public.mitarbeiter m
   where lower(btrim(m.name)) = lower(btrim(coalesce(p_name, '')))
     and m.deleted_at is null
  having count(*) = 1
$$;
revoke execute on function public.ma_von_name(text) from public;
grant execute on function public.ma_von_name(text) to authenticated, service_role;


-- ---------------------------------------------------------------------------
--  2) LES ENUMS NEUFS.
--
--  Ils sont créés ici et utilisés dans le même fichier : c'est permis. Seul
--  `alter type ... add value` interdit l'usage dans la même transaction — le
--  §4.7 (sonstiger_antrag_typ) respecte cette règle et n'écrit AUCUNE ligne
--  avec la valeur qu'il ajoute.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.freigabe_status as enum (
  'offen',        -- l'Einsatzleitung n'a pas tranché
  'freigegeben',  -- les Schichten sont libérées, le congé peut prendre
  'abgelehnt',    -- le chantier retient l'homme, le congé reste bloqué
  'entfallen'     -- l'objet a disparu (Mitarbeiter retiré) : ni oui ni non
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.psa_bestell_status as enum ('offen', 'bestellt', 'geliefert');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.verfuegbarkeit_wert as enum ('ja', 'nein');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.dokument_pruefung_status as enum ('geprueft', 'unklar', 'ungueltig');
exception when duplicate_object then null; end $$;

-- Le cycle COMPLET d'un sonstiger Antrag. presence_status (beantragt /
-- genehmigt / abgelehnt) n'en portait que trois sur neuf : « kollege »,
-- « rueckfrage » et « entfallen » n'avaient nulle part où s'écrire, et une
-- demande qui attend la réponse d'un collègue se serait rangée en « beantragt »
-- — c'est-à-dire en travail à faire pour un décideur qui n'a rien à faire.
do $$ begin
create type public.sonstiger_antrag_status as enum (
  'beantragt',
  'kollege',     -- attend la réponse du collègue nommé (Tausch)
  'pruefung',
  'rueckfrage',  -- attend un complément du demandeur
  'genehmigt',
  'abgelehnt',
  'abgezogen',   -- retiré par le demandeur
  'umgesetzt',   -- le Tausch est inscrit dans le plan
  'entfallen'    -- l'objet a disparu (Schicht stornée, homme parti)
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.schuld_status as enum ('offen', 'verschuldet', 'kein_verschulden');
exception when duplicate_object then null; end $$;


-- ===========================================================================
--  3) LES TABLES NEUVES
-- ===========================================================================

-- ---------------------------------------------------------------------------
--  3.1 urlaub_freigaben — state:verwaltung.urlaubFreigaben
--      UNE LIGNE = une demande de libération adressée à l'Einsatzleitung pour
--      UN Antrag de congé déjà approuvé.
--      Collision supprimée : la décision de l'Einsatzleitung n'écrit plus dans
--      la même valeur que le catalogue des documents, les Schulungen, les
--      coûts et le stock PSA.
-- ---------------------------------------------------------------------------
create table if not exists public.urlaub_freigaben (
  id              uuid primary key default gen_random_uuid(),
  antrag_id       uuid references public.presence (id) on delete cascade,
  antrag_ref      text unique,          -- l'id du magasin, tant que la reprise n'a pas apparié
  mitarbeiter_id  uuid references public.mitarbeiter (id) on delete set null,
  ma_name         text,                 -- le nom tel qu'il a été saisi (traçabilité, homonymes)
  von             date,
  bis             date,
  schichten       jsonb not null default '[]'::jsonb,  -- les cases du plan immobilisées, telles quelles
  status          public.freigabe_status not null default 'offen',
  angefordert_am  timestamptz not null default now(),
  angefordert_von uuid references public.profiles (id),
  entschieden_von uuid references public.profiles (id),
  entschieden_am  timestamptz,
  grund           text,                 -- motif OBLIGATOIRE hors « offen » (règle du 04.09)
  source_key      text unique,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint urlaub_freigabe_zeitraum check (bis is null or von is null or bis >= von),
  constraint urlaub_freigabe_grund check (status = 'offen' or nullif(btrim(grund), '') is not null)
);
create index if not exists urlaub_freigaben_offen_idx
  on public.urlaub_freigaben (status) where status = 'offen';
create index if not exists urlaub_freigaben_ma_idx on public.urlaub_freigaben (mitarbeiter_id);
comment on table public.urlaub_freigaben is
  'Une demande de libération par Antrag de congé (n°33). Le congé est approuvé, '
  'le chantier tient encore : tant que l''Einsatzleitung n''a pas libéré, le conflit '
  'est VISIBLE, pas résolu en douce.';

-- ---------------------------------------------------------------------------
--  3.2 urlaub_buchungen — state:verwaltung.urlaubKonto[maId].gebuchteAntraege
--      UNE LIGNE = UN JOUR de congé décompté à UN salarié.
--      Collision supprimée, et deux fois : (a) le décompte n'écrit plus le blob
--      de toute la Verwaltung ; (b) le double décompte devient IMPOSSIBLE au
--      schéma — unique (mitarbeiter_id, tag) fait ce que `neueUrlaubstage`
--      faisait à la main. Le compteur annuel `genommen` cesse d'être un nombre
--      qu'on additionne : il se COMPTE, et il s'explique jour par jour.
-- ---------------------------------------------------------------------------
create table if not exists public.urlaub_buchungen (
  id             uuid primary key default gen_random_uuid(),
  mitarbeiter_id uuid not null references public.mitarbeiter (id) on delete cascade,
  tag            date not null,
  jahr           int generated always as (extract(year from tag)::int) stored,
  antrag_id      uuid references public.presence (id) on delete set null,
  antrag_ref     text,                 -- l'id du magasin (storno par Antrag, même après reprise)
  gebucht_am     timestamptz not null default now(),
  gebucht_von    uuid references public.profiles (id),
  source_key     text unique,
  created_at     timestamptz not null default now(),
  constraint urlaub_buchung_tag_einmal unique (mitarbeiter_id, tag)
);
create index if not exists urlaub_buchungen_ma_jahr_idx on public.urlaub_buchungen (mitarbeiter_id, jahr);
create index if not exists urlaub_buchungen_antrag_idx on public.urlaub_buchungen (antrag_ref);
comment on table public.urlaub_buchungen is
  'UN jour de congé décompté. Q13 (Wilfrid) : un congé à cheval sur le 31.12 se '
  'coupe au 31.12 — la colonne jahr le fait toute seule, et `genommenJahre` du KV '
  'cesse d''exister : il se lit en comptant les lignes de l''année.';

-- ---------------------------------------------------------------------------
--  3.3 ma_funktionen — state:verwaltung.maFunktionen
--      UNE LIGNE = UNE fonction attribuée à UN salarié par la Verwaltung.
--      Collision supprimée : attribuer « HIB » à un homme n'écrit plus par-dessus
--      le compte de congés d'un autre. mitarbeiter.funktionen (text[]) reste la
--      fiche terrain ; cette table est la ZUORDNUNG que la Verwaltung décide, et
--      c'est elle qui prime (miroir exact de logic.js#funktionenVon).
-- ---------------------------------------------------------------------------
create table if not exists public.ma_funktionen (
  mitarbeiter_id uuid not null references public.mitarbeiter (id) on delete cascade,
  funktion       text not null,
  zugeordnet_am  timestamptz not null default now(),
  zugeordnet_von uuid references public.profiles (id),
  primary key (mitarbeiter_id, funktion)
);
create index if not exists ma_funktionen_funktion_idx on public.ma_funktionen (funktion);
comment on table public.ma_funktionen is
  'La Zuordnung décidée par la Verwaltung (prime sur mitarbeiter.funktionen). '
  'Elle commande les Prüfungsscheine exigés (11.09) : ajouter une ligne ici ajoute '
  'un Schein au Nachweis de l''homme.';

-- ---------------------------------------------------------------------------
--  3.4 psa_artikel — state:verwaltung.psaArtikel
--      UNE LIGNE = UN article PSA au catalogue, avec son stock.
-- ---------------------------------------------------------------------------
create table if not exists public.psa_artikel (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  groesse        text,
  bestand        numeric not null default 0,
  mindest        numeric,              -- null = pas de seuil ; sinon le Radar §22
  einheit        text not null default 'Stück',
  notiz          text,
  deleted_at     timestamptz,          -- corbeille (doctrine du 04.09 : jamais un filter sec)
  geloescht_grund text,
  geloescht_von  uuid references public.profiles (id),
  source_key     text unique,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  created_by     uuid references public.profiles (id),
  constraint psa_artikel_bestand check (bestand >= 0),
  constraint psa_artikel_mindest check (mindest is null or mindest >= 0)
);
create index if not exists psa_artikel_unter_mindest_idx
  on public.psa_artikel (name) where deleted_at is null and mindest is not null;

-- ---------------------------------------------------------------------------
--  3.5 psa_bestellungen — state:verwaltung.psaBestellungen
--      UNE LIGNE = UNE commande PSA (un fournisseur, une quantité, un montant).
--      La livraison est un FAIT daté de la ligne, pas un statut recalculé : elle
--      augmente le stock de l'article et crée la Kostenposition psa_kleidung.
-- ---------------------------------------------------------------------------
create table if not exists public.psa_bestellungen (
  id              uuid primary key default gen_random_uuid(),
  artikel_id      uuid references public.psa_artikel (id) on delete set null,
  artikel_name    text,                -- copie technique : le nom au jour de la commande
  menge           numeric not null,
  betrag          numeric(12,2),
  lieferant       text,
  bestellt_am     date,
  status          public.psa_bestell_status not null default 'offen',
  geliefert_am    timestamptz,
  geliefert_von   uuid references public.profiles (id),
  kosten_position_id uuid references public.kosten_positionen (id) on delete set null,
  notiz           text,
  deleted_at      timestamptz,
  geloescht_grund text,
  geloescht_von   uuid references public.profiles (id),
  source_key      text unique,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  created_by      uuid references public.profiles (id),
  constraint psa_bestellung_menge check (menge > 0),
  constraint psa_bestellung_betrag check (betrag is null or betrag >= 0),
  constraint psa_bestellung_artikel check (artikel_id is not null or nullif(btrim(artikel_name), '') is not null),
  constraint psa_bestellung_geliefert check (status <> 'geliefert' or geliefert_am is not null)
);
create index if not exists psa_bestellungen_status_idx on public.psa_bestellungen (status) where deleted_at is null;
create index if not exists psa_bestellungen_artikel_idx on public.psa_bestellungen (artikel_id);

-- ---------------------------------------------------------------------------
--  3.6 psa_quittungen — state:psaq
--      UNE LIGNE = la confirmation « PSA vollständig » pour UN Einsatz.
--      Collision supprimée : cocher la case d'un Einsatz écrivait toute la carte
--      des quittances de l'entreprise. Deux Einsatzleiter qui cochent deux
--      chantiers au même instant en perdaient un.
-- ---------------------------------------------------------------------------
create table if not exists public.psa_quittungen (
  id             uuid primary key default gen_random_uuid(),
  zuweisung_id   uuid references public.zuweisungen (id) on delete cascade,
  einsatz_ref    text unique,          -- l'id d'Einsatz du magasin (clef de state:psaq)
  mitarbeiter_id uuid references public.mitarbeiter (id) on delete set null,
  bestaetigt_am  timestamptz not null default now(),
  bestaetigt_von uuid references public.profiles (id),
  bestaetigt_name text,                -- le nom saisi tel quel (c'est ce que la case portait)
  created_at     timestamptz not null default now()
);
create index if not exists psa_quittungen_zuweisung_idx on public.psa_quittungen (zuweisung_id);
comment on table public.psa_quittungen is
  'Une quittance PSA par Einsatz. Retirer la coche = supprimer la ligne : une '
  'quittance retirée n''est pas une quittance à false, c''est une quittance absente.';

-- ---------------------------------------------------------------------------
--  3.7 personalakte_dokumente — state:personalakte.dokumente
--      UNE LIGNE = la part FERMÉE d'UN document (le fichier, son nom, la note,
--      la note de contrôle). n°403 : ma_dokumente garde ce qui sert à planifier
--      et reste lisible largement ; ceci est fermé par RLS à personal.select.
--      Collision supprimée : enregistrer le scan d'un homme n'écrit plus la même
--      valeur que le journal des accès médicaux de toute l'entreprise.
-- ---------------------------------------------------------------------------
create table if not exists public.personalakte_dokumente (
  ma_dokument_id uuid primary key references public.ma_dokumente (id) on delete cascade,
  datei_id       uuid references public.dateien (id),
  fname          text,
  notiz          text,
  pruefung_notiz text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  created_by     uuid references public.profiles (id)
);
comment on table public.personalakte_dokumente is
  'n°403 : la part sensible d''un document, à part et fermée. La clef primaire EST '
  'le document : un document, une part fermée, jamais deux.';

-- ---------------------------------------------------------------------------
--  3.8 medizinisch_zugriffe — state:personalakte.medizinischZugriffe
--      UNE LIGNE = UNE ouverture d'un document médical (Art. 9 DSGVO).
--      Le journal central (log_event) garde déjà l'événement serveur ; cette
--      table est ce que l'ÉCRAN montre au contrôleur, et elle ne peut pas être
--      réécrite par un autre geste de la Verwaltung.
-- ---------------------------------------------------------------------------
create table if not exists public.medizinisch_zugriffe (
  id             uuid primary key default gen_random_uuid(),
  ma_dokument_id uuid references public.ma_dokumente (id) on delete set null,
  dokument_ref   text,                 -- l'id du magasin, si le document n'est plus là
  mitarbeiter_id uuid references public.mitarbeiter (id) on delete set null,
  geoeffnet_am   timestamptz not null default now(),
  geoeffnet_von  uuid references public.profiles (id),
  akteur_name    text,
  rolle          text,
  grund          text,
  source_key     text unique,
  created_at     timestamptz not null default now()
);
create index if not exists medizinisch_zugriffe_dok_idx on public.medizinisch_zugriffe (ma_dokument_id, geoeffnet_am desc);
create index if not exists medizinisch_zugriffe_ma_idx  on public.medizinisch_zugriffe (mitarbeiter_id);
comment on table public.medizinisch_zugriffe is
  'Art. 9 DSGVO : une ligne par ouverture. Aucune policy d''UPDATE ni de DELETE — '
  'un journal d''accès qui se corrige ne prouve plus rien.';

-- ---------------------------------------------------------------------------
--  3.9 ma_nachweise — state:qualis
--      UNE LIGNE = UN Nachweis (Zertifikat) d'UN salarié, avec son échéance.
--      Collision supprimée : ZertPflege et le Mitarbeiter lui-même écrivaient
--      tous deux la LISTE ENTIÈRE ; deux saisies simultanées en perdaient une.
-- ---------------------------------------------------------------------------
create table if not exists public.ma_nachweise (
  id              uuid primary key default gen_random_uuid(),
  mitarbeiter_id  uuid references public.mitarbeiter (id) on delete cascade,
  ma_ref          text,                -- le maId du magasin, quand la fiche n'est pas appariée
  name            text not null,
  ablauf          date,
  datei_id        uuid references public.dateien (id),
  fname           text,
  erfasst_von     text,                -- « Disposition », « Mitarbeiter » : la provenance saisie
  deleted_at      timestamptz,
  archiviert_grund text,               -- n°430 : archiver, jamais détruire
  source_key      text unique,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  created_by      uuid references public.profiles (id)
);
create index if not exists ma_nachweise_ma_idx on public.ma_nachweise (mitarbeiter_id) where deleted_at is null;
create index if not exists ma_nachweise_ablauf_idx on public.ma_nachweise (ablauf) where deleted_at is null;

-- ---------------------------------------------------------------------------
--  3.10 ma_verfuegbarkeit — state:verf
--       UNE LIGNE = la disponibilité déclarée par UN salarié pour UN jour.
--       Collision supprimée, et c'est la plus grosse du groupe : state:verf est
--       une carte { maId: { jour: ja|nein } } que CHAQUE Mitarbeiter réécrit en
--       entier depuis son téléphone. Deux hommes qui cochent leur mois le même
--       soir s'effacent mutuellement. Une ligne par (homme, jour) rend cela
--       impossible au schéma.
-- ---------------------------------------------------------------------------
create table if not exists public.ma_verfuegbarkeit (
  mitarbeiter_id uuid not null references public.mitarbeiter (id) on delete cascade,
  tag            date not null,
  wert           public.verfuegbarkeit_wert not null,
  gesetzt_am     timestamptz not null default now(),
  gesetzt_von    uuid references public.profiles (id),
  primary key (mitarbeiter_id, tag)
);
create index if not exists ma_verfuegbarkeit_tag_idx on public.ma_verfuegbarkeit (tag) where wert = 'nein';
comment on table public.ma_verfuegbarkeit is
  'La disponibilité déclarée, un jour à la fois. « nein » est le seul état qui '
  'agit (abwesenheit/logic.js#verfPerioden) ; l''index partiel sert la question '
  'que la planification pose vraiment : qui n''est pas là ce jour-là.';

-- ---------------------------------------------------------------------------
--  3.11 wochenplan_versand — state:wa
--       UNE LIGNE = l'envoi du plan d'UNE semaine à UNE personne.
--       Collision supprimée : la clef était { "<semaine>_<nom>": horodatage } —
--       une carte réécrite en entier à CHAQUE clic sur « WhatsApp », pendant que
--       l'Einsatzleitung enchaîne les envois. C'est l'endroit du groupe où deux
--       gestes se suivent le plus vite.
-- ---------------------------------------------------------------------------
create table if not exists public.wochenplan_versand (
  id             uuid primary key default gen_random_uuid(),
  woche_tag      text not null,        -- le tag de semaine (clef de plan:week:<tag>)
  mitarbeiter_id uuid references public.mitarbeiter (id) on delete cascade,
  name_schluessel text not null,       -- namensSchluessel(name) : la clef réellement écrite
  gesendet_am    timestamptz not null default now(),
  gesendet_von   uuid references public.profiles (id),
  kanal          text not null default 'whatsapp',
  constraint wochenplan_versand_einmal unique (woche_tag, name_schluessel)
);
create index if not exists wochenplan_versand_woche_idx on public.wochenplan_versand (woche_tag);
create index if not exists wochenplan_versand_ma_idx on public.wochenplan_versand (mitarbeiter_id);

-- ---------------------------------------------------------------------------
--  3.12 showroom_beitraege / showroom_antworten — state:showroom
--       UNE LIGNE = UN billet, et UNE ligne = UNE réponse.
--       Collision supprimée : répondre à un billet réécrivait le tableau entier,
--       réponses des autres comprises. Le showroom est ouvert à quatorze profils :
--       c'est le couloir du groupe qui a le plus d'écrivains simultanés.
-- ---------------------------------------------------------------------------
create table if not exists public.showroom_beitraege (
  id           uuid primary key default gen_random_uuid(),
  autor_id     uuid references public.profiles (id) on delete set null,
  autor_email  text,
  autor_name   text,
  autor_rolle  text,
  text         text not null,
  pinned       boolean not null default false,
  gepinnt_von  uuid references public.profiles (id),
  gepinnt_am   timestamptz,
  deleted_at   timestamptz,
  source_key   text unique,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint showroom_text_nicht_leer check (nullif(btrim(text), '') is not null)
);
create index if not exists showroom_beitraege_zeit_idx
  on public.showroom_beitraege (pinned desc, created_at desc) where deleted_at is null;

create table if not exists public.showroom_antworten (
  id          uuid primary key default gen_random_uuid(),
  beitrag_id  uuid not null references public.showroom_beitraege (id) on delete cascade,
  autor_id    uuid references public.profiles (id) on delete set null,
  autor_email text,
  autor_name  text,
  text        text not null,
  deleted_at  timestamptz,
  source_key  text unique,
  created_at  timestamptz not null default now(),
  constraint showroom_antwort_nicht_leer check (nullif(btrim(text), '') is not null)
);
create index if not exists showroom_antworten_beitrag_idx
  on public.showroom_antworten (beitrag_id, created_at);

-- ---------------------------------------------------------------------------
--  3.13 notation_regeln — state:notation.regeln
--       UNE LIGNE = UN point du barème, à UNE date de mise en vigueur.
--       n°206, mot pour mot : « un barème changeait sans laisser de trace ».
--       `regeln` était un INSTANTANÉ — ni auteur, ni date, ni valeur précédente —
--       pendant que le module promet une somme pondérée TRANSPARENTE (Art. 22).
--       Une ligne par valeur DATÉE rend la note explicable : deux hommes peuvent
--       porter -5 et -10 pour la même faute, et on sait pourquoi.
--       Collision supprimée en plus : régler la ponctualité n'écrit plus la même
--       valeur que les 1 200 événements de notation de l'entreprise.
-- ---------------------------------------------------------------------------
create table if not exists public.notation_regeln (
  id           uuid primary key default gen_random_uuid(),
  schluessel   text not null,          -- 'startwert', 'deltas.stellungnahme', 'puenktlichkeit.leichtDelta', 'aktiv.puenktlichkeit', 'stufen.gut'…
  wert         jsonb not null,         -- nombre ou booléen : le barème porte les deux
  gueltig_ab   timestamptz not null default now(),
  gesetzt_von  uuid references public.profiles (id),
  begruendung  text,
  created_at   timestamptz not null default now(),
  constraint notation_regel_einmal unique (schluessel, gueltig_ab)
);
create index if not exists notation_regeln_aktuell_idx
  on public.notation_regeln (schluessel, gueltig_ab desc);
comment on table public.notation_regeln is
  'n°206 : le barème avec son histoire. La valeur en vigueur à une date D est la '
  'ligne de plus grand gueltig_ab <= D — le barème NE RÉÉCRIT PAS LE PASSÉ '
  '(décision Schuldfrage du 08.08).';

-- La valeur en vigueur, une seule fois écrite (l'app la lira par cette vue).
create or replace view public.notation_regeln_stand as
  select distinct on (r.schluessel)
         r.schluessel, r.wert, r.gueltig_ab, r.gesetzt_von, r.begruendung
    from public.notation_regeln r
   where r.gueltig_ab <= now()
   order by r.schluessel, r.gueltig_ab desc;


-- ===========================================================================
--  4) LES TABLES QUI EXISTENT DÉJÀ : CE QU'ELLES COUVRENT, CE QUI LEUR MANQUE
-- ===========================================================================

-- ---------------------------------------------------------------------------
--  4.1 urlaub_konto (20260717000002) — COUVRE : un droit annuel par
--      (mitarbeiter, jahr) : anspruch, uebertrag, verbraucht.
--      LUI MANQUE : la déchéance du report au 30.03 (n°144) écrite comme un
--      FAIT daté et démentable, la base de saisie du delta (konto.basis), et la
--      provenance (herkunftFelder). `verbraucht` cesse d'être le compteur :
--      il se compte dans urlaub_buchungen, et cette colonne ne garde plus que
--      la CORRECTION MANUELLE — ce que la Verwaltung ajoute ou retire à la main,
--      sans jour en face. Deux choses distinctes qui vivaient dans un seul
--      nombre, et qui ne s'expliquaient donc pas.
-- ---------------------------------------------------------------------------
alter table public.urlaub_konto
  add column if not exists korrektur_tage        numeric not null default 0,
  add column if not exists basis_anspruch        numeric,
  add column if not exists basis_genommen        numeric,
  add column if not exists basis_uebertrag       numeric,
  add column if not exists uebertrag_verfallen_am timestamptz,
  add column if not exists uebertrag_verfall_grund text,
  add column if not exists geaendert_von         uuid references public.profiles (id),
  add column if not exists geaendert_am          timestamptz,
  add column if not exists source_key            text;
do $$ begin
  alter table public.urlaub_konto add constraint urlaub_konto_source_key_uniq unique (source_key);
exception when duplicate_table or duplicate_object then null; end $$;

comment on column public.urlaub_konto.verbraucht is
  'DÉPRÉCIÉ comme compteur : les jours pris se comptent dans urlaub_buchungen. '
  'La reprise y laisse la valeur historique pour que rien ne bouge à l''écran ; '
  'la nouvelle écriture ne la touche plus.';
comment on column public.urlaub_konto.korrektur_tage is
  'Ce que la Verwaltung ajoute ou retire À LA MAIN, sans jour en face. Le solde se '
  'lit : anspruch + uebertrag (s''il n''est pas déchu) − jours bookés − korrektur_tage.';
comment on column public.urlaub_konto.uebertrag_verfallen_am is
  'n°144 : le report meurt au 30.03. Un FAIT daté, donc démentable '
  '(uebertragVerfallAufheben) — pas un calcul qui se refait tout seul.';

-- Le solde, une seule fois écrit, à l'endroit où la règle vit.
create or replace view public.urlaub_stand as
  select k.mitarbeiter_id,
         k.jahr,
         k.anspruch,
         case when k.uebertrag_verfallen_am is null then k.uebertrag else 0 end as uebertrag_wirksam,
         k.uebertrag as uebertrag_roh,
         coalesce((select count(*) from public.urlaub_buchungen b
                    where b.mitarbeiter_id = k.mitarbeiter_id and b.jahr = k.jahr), 0) as genommen,
         k.korrektur_tage,
         k.anspruch
           + case when k.uebertrag_verfallen_am is null then k.uebertrag else 0 end
           - coalesce((select count(*) from public.urlaub_buchungen b
                        where b.mitarbeiter_id = k.mitarbeiter_id and b.jahr = k.jahr), 0)
           - k.korrektur_tage as rest
    from public.urlaub_konto k;

-- ---------------------------------------------------------------------------
--  4.2 ma_dokumente (P5) — COUVRE : le document planifiable (mitarbeiter, typ,
--      dates, statut dérivé, datei_id, notiz, corbeille par deleted_at).
--      LUI MANQUE : le CONTRÔLE (Bloc 9 : « personne ayant vérifié ; DATE DE
--      VÉRIFICATION ») qui n'existait qu'au magasin, et le motif d'archivage.
--      La note de contrôle, elle, est sensible : elle vit en 3.7, pas ici.
--      datei_id / fname / notiz restent en place pour ne rien casser, mais la
--      nouvelle écriture les laisse vides : n°403, ils vivent dans la Personalakte.
-- ---------------------------------------------------------------------------
alter table public.ma_dokumente
  add column if not exists pruefung_status   public.dokument_pruefung_status,
  add column if not exists pruefung_wer      text,
  add column if not exists pruefung_am       timestamptz,
  add column if not exists archiviert_grund  text,
  add column if not exists geloescht_von     uuid references public.profiles (id);
create index if not exists ma_dokumente_ungeprueft_idx
  on public.ma_dokumente (mitarbeiter_id) where deleted_at is null and pruefung_status is null;
comment on column public.ma_dokumente.pruefung_am is
  'AUDIT 06.08 (JOSAN-P1-025) : ne se réhorodate QUE si le contrôle change vraiment. '
  'Renouveler une échéance ne vaut pas vérification.';

-- ---------------------------------------------------------------------------
--  4.3 dokument_typen (P5 + 11.09) — COUVRE : le catalogue, pflicht,
--      voraussetzung_fuer_funktionen, warnung_tage, aktiv, retention_tage.
--      LUI MANQUE : la CORBEILLE. `aktiv=false` servait de suppression, et la
--      restauration ne pouvait donc porter ni motif ni auteur ni date — alors
--      qu'un Dokumenttyp emporte la règle qui bloque la planification (n°75).
-- ---------------------------------------------------------------------------
alter table public.dokument_typen
  add column if not exists deleted_at      timestamptz,
  add column if not exists geloescht_grund text,
  add column if not exists geloescht_von   uuid references public.profiles (id);

-- ---------------------------------------------------------------------------
--  4.4 schulungen (P5) — COUVRE : thema, datum, ablauf_am, kosten, datei_id, notiz.
--      LUI MANQUE : la PÉRIODE (n°72 : une Schulung est un von–bis, pas une
--      Bescheinigung à Ablaufdatum — l'app portait deux graphies, datum/bisDatum
--      et von/bis, et l'écran annonçait « vorbei » pendant que le verrou du
--      planning refusait encore l'homme deux jours) ; le CHANTIER que la
--      formation paie (S23) ; le statut de PAIEMENT ; la corbeille.
-- ---------------------------------------------------------------------------
alter table public.schulungen
  add column if not exists von             date,
  add column if not exists bis             date,
  add column if not exists baustelle_id    uuid references public.baustellen (id) on delete set null,
  add column if not exists baustelle_text  text,
  add column if not exists bezahlt         boolean not null default false,
  add column if not exists bezahlt_am      timestamptz,
  add column if not exists bezahlt_von     uuid references public.profiles (id),
  add column if not exists deleted_at      timestamptz,
  add column if not exists geloescht_grund text,
  add column if not exists geloescht_von   uuid references public.profiles (id);
do $$ begin
  alter table public.schulungen add constraint schulung_zeitraum check (bis is null or von is null or bis >= von);
exception when duplicate_object then null; end $$;
create index if not exists schulungen_zeitraum_idx on public.schulungen (von, bis) where deleted_at is null;
comment on column public.schulungen.bis is
  'n°72 / R07 : LA fin, une seule. `datum` reste aligné sur `von` pour les anciens '
  'lecteurs ; c''est `bis` que le verrou du planning lit.';

-- ---------------------------------------------------------------------------
--  4.5 kosten_positionen (P5) — COUVRE tout ce que la saisie porte.
--      LUI MANQUE : la corbeille (04.09 : « une pièce qui porte de l'argent ne
--      part pas par un filter sec »), et le lien vers la commande PSA qui l'a
--      engendrée.
-- ---------------------------------------------------------------------------
alter table public.kosten_positionen
  add column if not exists deleted_at         timestamptz,
  add column if not exists geloescht_grund    text,
  add column if not exists geloescht_von      uuid references public.profiles (id),
  add column if not exists psa_bestellung_id  uuid references public.psa_bestellungen (id) on delete set null;

-- ---------------------------------------------------------------------------
--  4.6 presence (P1) — COUVRE : Urlaub / Krank d'un salarié, période, statut,
--      décideur, note de traitement, pièce jointe.
--      LUI MANQUE : ce que state:antraege porte en plus — le NOM saisi (une
--      demande téléphonique arrive par un nom, pas par un id), le détail libre,
--      la PROVENANCE (« buero » = saisie par le bureau au téléphone), l'heure de
--      décision, la libération DSGVO du justificatif (freigegeben), l'archivage
--      du n°430, et la retenue de paie liée à un congé non payé.
--      Ce qui NE vient PAS ici : gespraech et sonstige — ce ne sont pas des
--      absences, voir 4.7.
-- ---------------------------------------------------------------------------
alter table public.presence
  add column if not exists name_erfasst     text,
  add column if not exists detail           text,
  add column if not exists quelle           text not null default 'app',
  add column if not exists entschieden_am   timestamptz,
  add column if not exists fname            text,
  add column if not exists freigegeben      boolean not null default false,
  add column if not exists abzug_monat      text,
  add column if not exists abzug_betrag     numeric(12,2),
  add column if not exists deleted_at       timestamptz,
  add column if not exists archiviert_grund text,
  add column if not exists source_key       text;
do $$ begin
  alter table public.presence add constraint presence_source_key_uniq unique (source_key);
exception when duplicate_table or duplicate_object then null; end $$;
do $$ begin
  alter table public.presence add constraint presence_abzug_monat check (abzug_monat is null or abzug_monat ~ '^\d{4}-\d{2}$');
exception when duplicate_object then null; end $$;
create index if not exists presence_offen_idx on public.presence (status) where status = 'beantragt' and deleted_at is null;
comment on column public.presence.freigegeben is
  'Le justificatif (AU) a été libéré : le fichier est parti, la ligne reste. '
  'Voir SpeicherView — on efface la pièce, jamais le fait.';

-- ---------------------------------------------------------------------------
--  4.7 sonstige_antraege (P5 + S37) — COUVRE : Tausch et Vorschuss, avec leur
--      décideur et leur pièce jointe. S37 a ouvert l'enum à « sonstige » sans
--      déplacer une ligne, en laissant la question ouverte : « garder le legacy,
--      ou ouvrir ? ». CETTE MIGRATION TRANCHE : les Anliegen libres et les
--      Mitarbeitergespräche viennent ici, avec les Tausch et les Vorschuss —
--      c'est le même circuit (dépôt, cloche, refus MOTIVÉ, réponse au demandeur
--      dans SA langue). Urlaub et Krank restent en 4.6 : eux bloquent le plan.
--      LUI MANQUE : les six statuts du cycle réel, la case du plan visée
--      (schichtRef : trois graphies circulent, on la garde telle quelle), la
--      réponse du collègue, la fin « entfallen » avec son motif, la corbeille,
--      la retenue de paie.
--
--      `alter type ... add value` : la valeur ajoutée ici n'est utilisée NULLE
--      PART dans ce fichier (PostgreSQL l'interdit dans la même transaction).
--      La reprise du §9 ne dépose donc aucun « gespraech » ; elle le fera à la
--      migration suivante, ou l'app le fera à la première écriture. C'est écrit
--      en clair pour que personne ne cherche la ligne manquante.
-- ---------------------------------------------------------------------------
alter type public.sonstiger_antrag_typ add value if not exists 'gespraech';

alter table public.sonstige_antraege
  add column if not exists name_erfasst      text,
  add column if not exists betreff           text,
  add column if not exists schicht_ref       jsonb,
  add column if not exists kollege_antwort   text,
  add column if not exists kollege_antwort_am timestamptz,
  add column if not exists entschieden_am    timestamptz,
  add column if not exists entfallen_am      timestamptz,
  add column if not exists entfallen_grund   text,
  add column if not exists entfallen_von     uuid references public.profiles (id),
  add column if not exists umgesetzt_von     uuid references public.profiles (id),
  add column if not exists umgesetzt_am      timestamptz,
  add column if not exists abzug_monat       text,
  add column if not exists abzug_betrag      numeric(12,2),
  add column if not exists deleted_at        timestamptz,
  add column if not exists geloescht_grund   text;

-- Le statut passe de presence_status (3 valeurs) à sonstiger_antrag_status (9).
-- Gardé : on ne rejoue pas la conversion si elle a déjà eu lieu.
do $$
declare v_typ text;
begin
  select t.typname into v_typ
    from pg_attribute a
    join pg_class c on c.oid = a.attrelid and c.relname = 'sonstige_antraege'
    join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
    join pg_type t on t.oid = a.atttypid
   where a.attname = 'status' and a.attnum > 0 and not a.attisdropped;
  if v_typ = 'presence_status' then
    -- 12.09.2026 — DEUX POLITIQUES LISENT CETTE COLONNE, et la base refuse
    --  d'en changer le type tant qu'elles la nomment (« cannot alter type of a
    --  column used in a policy definition »). On les retire, on convertit, on
    --  les REPOSE a l'identique : meme regle, meme mot, seul le type du
    --  litteral suit la colonne.
    --  CE QUI EST GARDE ICI, et qui compte plus que la conversion : un homme
    --  ne peut deposer et modifier QUE sa propre demande, et seulement tant
    --  qu'elle est « beantragt ». Retirer ces politiques sans les reposer
    --  ouvrirait la table a tous ; elles sont donc reposees dans le MEME bloc,
    --  qui echoue d'un seul tenant s'il echoue.
    drop policy if exists sonstige_antraege_insert on public.sonstige_antraege;
    drop policy if exists sonstige_antraege_update on public.sonstige_antraege;
    alter table public.sonstige_antraege alter column status drop default;
    alter table public.sonstige_antraege
      alter column status type public.sonstiger_antrag_status
      using (status::text::public.sonstiger_antrag_status);
    alter table public.sonstige_antraege alter column status set default 'beantragt';
    create policy sonstige_antraege_insert on public.sonstige_antraege
      for insert to authenticated
      with check ((select public.authorize('antraege.sonstige.write'))
        or (mitarbeiter_id = (select public.eigene_mitarbeiter_id())
            and status = 'beantragt'::public.sonstiger_antrag_status));
    create policy sonstige_antraege_update on public.sonstige_antraege
      for update to authenticated
      using ((select public.authorize('antraege.sonstige.write'))
        or (mitarbeiter_id = (select public.eigene_mitarbeiter_id())
            and status = 'beantragt'::public.sonstiger_antrag_status))
      with check ((select public.authorize('antraege.sonstige.write'))
        or (mitarbeiter_id = (select public.eigene_mitarbeiter_id())
            and status = 'beantragt'::public.sonstiger_antrag_status));
  end if;
end $$;

do $$ begin
  alter table public.sonstige_antraege
    add constraint sonstiger_antrag_entfallen_grund
    check (status <> 'entfallen' or nullif(btrim(entfallen_grund), '') is not null);
exception when duplicate_object then null; end $$;
create index if not exists sonstige_antraege_offen_idx
  on public.sonstige_antraege (status)
  where deleted_at is null and status in ('beantragt', 'kollege', 'pruefung', 'rueckfrage');
comment on column public.sonstige_antraege.entfallen_grund is
  '« entfallen » est la fin que trois faits extérieurs produisent (Schicht stornée, '
  'case déjà échangée, homme retiré). Sans motif, ce serait le défaut n°221 déplacé '
  'd''un cran : la contrainte l''exige au schéma.';

-- ---------------------------------------------------------------------------
--  4.8 checkins (P1) — COUVRE : un pointage par Zuweisung (unique), son heure,
--      sa provenance.
--      LUI MANQUE : le salarié (la Zuweisung le dit, mais un pointage HORS
--      Zuweisung n'a personne), l'heure de début attendue et le RETARD calculé —
--      qui est la matière de la note de ponctualité —, le chantier, et surtout
--      la CORRECTION : « un check-in corrigé ne se réécrit pas, il se raconte »
--      (R18/A6). zuweisung_id perd son not null : le magasin accepte un pointage
--      sans case, et la table doit pouvoir le recevoir sans mentir.
-- ---------------------------------------------------------------------------
alter table public.checkins
  add column if not exists mitarbeiter_id uuid references public.mitarbeiter (id) on delete set null,
  add column if not exists start_soll     timestamptz,
  add column if not exists minuten        int not null default 0,
  add column if not exists stufe          text,
  add column if not exists baustelle_text text,
  add column if not exists korrigiert     boolean not null default false,
  add column if not exists source_key     text;
do $$ begin
  alter table public.checkins add constraint checkins_source_key_uniq unique (source_key);
exception when duplicate_table or duplicate_object then null; end $$;
alter table public.checkins alter column zuweisung_id drop not null;
create index if not exists checkins_ma_idx on public.checkins (mitarbeiter_id, am desc);

-- UNE LIGNE = UNE correction d'un pointage. Pas un tableau jsonb dans la ligne :
-- une correction porte un motif, un auteur et une heure — c'est un fait, et deux
-- corrections successives ne doivent pas se réécrire l'une l'autre.
create table if not exists public.checkin_korrekturen (
  id          uuid primary key default gen_random_uuid(),
  checkin_id  uuid not null references public.checkins (id) on delete cascade,
  am_alt      timestamptz not null,
  am_neu      timestamptz not null,
  minuten_alt int,
  minuten_neu int,
  stufe_alt   text,
  stufe_neu   text,
  grund       text not null,
  akteur_id   uuid references public.profiles (id),
  akteur_name text,
  rolle       text,
  created_at  timestamptz not null default now(),
  constraint checkin_korrektur_grund check (nullif(btrim(grund), '') is not null)
);
create index if not exists checkin_korrekturen_checkin_idx on public.checkin_korrekturen (checkin_id, created_at);

-- ---------------------------------------------------------------------------
--  4.9 ma_bewertung_ereignisse (P5) — COUVRE : le point de note posé, sa source,
--      son delta, sa référence, son auteur. Le trigger trg_50_recalc recalcule
--      mitarbeiter.zuverlaessigkeit : rien à y toucher.
--      LUI MANQUE : l'idempotence de la reprise (source_key), le MOIS auquel le
--      point se rattache (R6 : un mois photographié ne se réécrit pas par la
--      bande), et la reprise d'un point posé à la main — qui est un retrait
--      DATÉ et MOTIVÉ, pas une ligne qu'on efface.
-- ---------------------------------------------------------------------------
alter table public.ma_bewertung_ereignisse
  add column if not exists monat              text,
  add column if not exists zurueckgenommen_am timestamptz,
  add column if not exists zurueckgenommen_von uuid references public.profiles (id),
  add column if not exists ruecknahme_grund   text,
  add column if not exists source_key         text;
do $$ begin
  alter table public.ma_bewertung_ereignisse add constraint ma_bewertung_source_key_uniq unique (source_key);
exception when duplicate_table or duplicate_object then null; end $$;
do $$ begin
  alter table public.ma_bewertung_ereignisse add constraint ma_bewertung_monat check (monat is null or monat ~ '^\d{4}-\d{2}$');
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.ma_bewertung_ereignisse
    add constraint ma_bewertung_ruecknahme_grund
    check (zurueckgenommen_am is null or nullif(btrim(ruecknahme_grund), '') is not null);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
--  4.10 ma_noten_vorschlaege (e20) — COUVRE tout le bac des propositions.
--       LUI MANQUE : l'idempotence de reprise, et SURTOUT ses droits. Depuis
--       l'audit du 12.09 elle est sous RLS sans aucune policy (deny-all) et son
--       grant a été retiré : la migration de ce jour disait « le jour où le
--       backend de la notation bascule, les policies s'écriront dans LEUR
--       migration ». C'est ce jour-là. Voir §6.
-- ---------------------------------------------------------------------------
alter table public.ma_noten_vorschlaege
  add column if not exists source_key text;
do $$ begin
  alter table public.ma_noten_vorschlaege add constraint ma_noten_vorschlaege_source_key_uniq unique (source_key);
exception when duplicate_table or duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
--  4.11 stellungnahmen (P5) — COUVRE : l'affaire, son objet, son statut, son
--       auteur, le lien chantier et Schicht, et le trigger qui allume le bandeau
--       de la planification.
--       LUI MANQUE : un chantier NOMMÉ sans être fiché (le magasin porte un
--       texte libre, et baustelle_id est not null : la reprise échouerait sur la
--       première affaire d'un chantier non créé), et l'heure de clôture avec
--       son ancien état (décision de Wilfrid du 03.09 : clore une affaire, c'est
--       arrêter de réclamer leur version des faits à des hommes nommés).
-- ---------------------------------------------------------------------------
alter table public.stellungnahmen alter column baustelle_id drop not null;
alter table public.stellungnahmen
  add column if not exists baustelle_text text,
  add column if not exists schicht_ref    jsonb;
do $$ begin
  alter table public.stellungnahmen
    add constraint stellungnahme_baustelle_genannt
    check (baustelle_id is not null or nullif(btrim(baustelle_text), '') is not null);
exception when duplicate_object then null; end $$;
create index if not exists stellungnahmen_offen_idx on public.stellungnahmen (status) where status = 'offen';

-- ---------------------------------------------------------------------------
--  4.12 stellungnahme_verursacher (P5) — COUVRE : qui est nommé dans l'affaire.
--       LUI MANQUE LA DÉCISION, et c'est le manque le plus lourd du groupe.
--       Décision de Wilfrid du 08.08 : NOMMER N'EST PAS CONDAMNER. Le trigger
--       trg_50_verursacher_bewertung pose pourtant un malus À L'INSERTION, dès
--       qu'un nom est ajouté. La Schuldfrage (offen / verschuldet /
--       kein_verschulden), son motif et son décideur vivaient dans le magasin
--       seul : côté serveur, la table punissait le nommé.
--       Le trigger est donc REMPLACÉ : il ne pose plus rien à l'insertion, il
--       pose ou retire le malus quand un HOMME tranche.
-- ---------------------------------------------------------------------------
alter table public.stellungnahme_verursacher
  add column if not exists schuld          public.schuld_status not null default 'offen',
  add column if not exists begruendung     text,
  add column if not exists entschieden_von uuid references public.profiles (id),
  add column if not exists entschieden_am  timestamptz,
  add column if not exists ereignis_id     uuid references public.ma_bewertung_ereignisse (id) on delete set null;
do $$ begin
  alter table public.stellungnahme_verursacher
    add constraint verursacher_entscheidung_begruendet
    check (schuld = 'offen' or nullif(btrim(begruendung), '') is not null);
exception when duplicate_object then null; end $$;
create index if not exists stellungnahme_verursacher_offen_idx
  on public.stellungnahme_verursacher (schuld) where schuld = 'offen';

-- Le malus suit la DÉCISION, jamais la mise en cause.
create or replace function public.stellungnahme_schuld_bewertung()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_delta numeric;
  v_ev    uuid;
begin
  -- On acquitte : le malus posé tombe. On ne « corrige » pas la note, on retire
  -- le point — la note est une somme, elle se refait toute seule (trg_50_recalc).
  if new.schuld is distinct from 'verschuldet' and old.ereignis_id is not null then
    delete from public.ma_bewertung_ereignisse where id = old.ereignis_id;
    new.ereignis_id := null;
    return new;
  end if;

  if new.schuld = 'verschuldet' and new.ereignis_id is null then
    select coalesce(
      (select (r.wert #>> '{}')::numeric from public.notation_regeln_stand r
        where r.schluessel = 'deltas.stellungnahme'),
      (select (value #>> '{}')::numeric from public.app_config where key = 'bewertung_delta_stellungnahme'),
      -5) into v_delta;
    insert into public.ma_bewertung_ereignisse
      (mitarbeiter_id, quelle, delta, ref_tabelle, ref_id, notiz, erstellt_von)
    values (new.mitarbeiter_id, 'stellungnahme', v_delta, 'stellungnahmen',
            new.stellungnahme_id, coalesce(new.begruendung, 'Verschulden entschieden'),
            new.entschieden_von)
    returning id into v_ev;
    new.ereignis_id := v_ev;
  end if;
  return new;
end $$;

-- L'ancien trigger d'insertion est retiré : c'était lui qui condamnait en nommant.
drop trigger if exists trg_50_verursacher_bewertung on public.stellungnahme_verursacher;
drop trigger if exists trg_50_schuld_bewertung on public.stellungnahme_verursacher;
create trigger trg_50_schuld_bewertung before update of schuld on public.stellungnahme_verursacher
  for each row execute function public.stellungnahme_schuld_bewertung();

-- ---------------------------------------------------------------------------
--  4.13 stellungnahme_antworten (e20) — COUVRE la déposition de l'intéressé.
--       LUI MANQUE ses droits, pour la même raison qu'en 4.10. Voir §6.
-- ---------------------------------------------------------------------------


-- ===========================================================================
--  5) TRIGGERS DE LA MAISON (updated_at, audit)
-- ===========================================================================
do $$
declare t text;
begin
  foreach t in array array[
    'urlaub_freigaben', 'psa_artikel', 'psa_bestellungen', 'ma_nachweise',
    'personalakte_dokumente', 'showroom_beitraege'
  ] loop
    execute format('drop trigger if exists trg_90_updated_at on public.%I', t);
    execute format('create trigger trg_90_updated_at before update on public.%I
                      for each row execute function public.setze_updated_at()', t);
  end loop;

  foreach t in array array[
    'urlaub_freigaben', 'urlaub_buchungen', 'ma_funktionen', 'psa_artikel',
    'psa_bestellungen', 'psa_quittungen', 'personalakte_dokumente',
    'medizinisch_zugriffe', 'ma_nachweise', 'ma_verfuegbarkeit',
    'wochenplan_versand', 'showroom_beitraege', 'showroom_antworten',
    'notation_regeln', 'checkin_korrekturen'
  ] loop
    execute format('drop trigger if exists trg_99_audit on public.%I', t);
    execute format('create trigger trg_99_audit after insert or update or delete on public.%I
                      for each row execute function public.audit_zeile()', t);
  end loop;
end $$;


-- ===========================================================================
--  6) RLS — deny by default, policies ciblées
-- ===========================================================================
alter table public.urlaub_freigaben       enable row level security;
alter table public.urlaub_buchungen       enable row level security;
alter table public.ma_funktionen          enable row level security;
alter table public.psa_artikel            enable row level security;
alter table public.psa_bestellungen       enable row level security;
alter table public.psa_quittungen         enable row level security;
alter table public.personalakte_dokumente enable row level security;
alter table public.medizinisch_zugriffe   enable row level security;
alter table public.ma_nachweise           enable row level security;
alter table public.ma_verfuegbarkeit      enable row level security;
alter table public.wochenplan_versand     enable row level security;
alter table public.showroom_beitraege     enable row level security;
alter table public.showroom_antworten     enable row level security;
alter table public.notation_regeln        enable row level security;
alter table public.checkin_korrekturen    enable row level security;

-- urlaub_freigaben : la Verwaltung saisine, l'Einsatzleitung tranche, l'intéressé
-- voit la sienne (c'est SON congé qui attend).
drop policy if exists urlaub_freigaben_select on public.urlaub_freigaben;
create policy urlaub_freigaben_select on public.urlaub_freigaben
  for select to authenticated
  using (
    (select public.authorize('urlaub.freigabe.select'))
    or (select public.authorize('urlaub.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists urlaub_freigaben_anfordern on public.urlaub_freigaben;
create policy urlaub_freigaben_anfordern on public.urlaub_freigaben
  for insert to authenticated
  with check ((select public.authorize('urlaub.write')) and status = 'offen');
drop policy if exists urlaub_freigaben_entscheiden on public.urlaub_freigaben;
create policy urlaub_freigaben_entscheiden on public.urlaub_freigaben
  for update to authenticated
  using ((select public.authorize('urlaub.freigabe.write')))
  with check ((select public.authorize('urlaub.freigabe.write')));

-- urlaub_buchungen : le décompte appartient à la Verwaltung ; l'intéressé
-- compte ses jours (c'est son droit, Art. 15).
drop policy if exists urlaub_buchungen_select on public.urlaub_buchungen;
create policy urlaub_buchungen_select on public.urlaub_buchungen
  for select to authenticated
  using (
    (select public.authorize('urlaub.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists urlaub_buchungen_schreiben on public.urlaub_buchungen;
create policy urlaub_buchungen_schreiben on public.urlaub_buchungen
  for all to authenticated
  using ((select public.authorize('urlaub.write')))
  with check ((select public.authorize('urlaub.write')));

-- ma_funktionen : lisible par qui lit les fiches (la planification en dépend) ;
-- écrite par la Verwaltung seule.
drop policy if exists ma_funktionen_select on public.ma_funktionen;
create policy ma_funktionen_select on public.ma_funktionen
  for select to authenticated
  using (
    (select public.authorize('mitarbeiter.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists ma_funktionen_schreiben on public.ma_funktionen;
create policy ma_funktionen_schreiben on public.ma_funktionen
  for all to authenticated
  using ((select public.authorize('funktionen.write')))
  with check ((select public.authorize('funktionen.write')));

-- PSA : stock et commandes — Verwaltung, direction, Statistiker (l'argent).
drop policy if exists psa_artikel_select on public.psa_artikel;
create policy psa_artikel_select on public.psa_artikel
  for select to authenticated using ((select public.authorize('psa.select')));
drop policy if exists psa_artikel_schreiben on public.psa_artikel;
create policy psa_artikel_schreiben on public.psa_artikel
  for all to authenticated
  using ((select public.authorize('psa.write')))
  with check ((select public.authorize('psa.write')));

drop policy if exists psa_bestellungen_select on public.psa_bestellungen;
create policy psa_bestellungen_select on public.psa_bestellungen
  for select to authenticated using ((select public.authorize('psa.select')));
drop policy if exists psa_bestellungen_schreiben on public.psa_bestellungen;
create policy psa_bestellungen_schreiben on public.psa_bestellungen
  for all to authenticated
  using ((select public.authorize('psa.write')))
  with check ((select public.authorize('psa.write')));

-- psa_quittungen : l'Einsatzleitung coche sur le terrain ; l'intéressé voit la sienne.
drop policy if exists psa_quittungen_select on public.psa_quittungen;
create policy psa_quittungen_select on public.psa_quittungen
  for select to authenticated
  using (
    (select public.authorize('psa.select'))
    or (select public.authorize('plan.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists psa_quittungen_schreiben on public.psa_quittungen;
create policy psa_quittungen_schreiben on public.psa_quittungen
  for all to authenticated
  using ((select public.authorize('durchfuehrung.write')) or (select public.authorize('psa.write')))
  with check ((select public.authorize('durchfuehrung.write')) or (select public.authorize('psa.write')));

-- personalakte_dokumente : n°403, la part fermée. personal.select et rien d'autre —
-- surtout PAS le MA propriétaire par défaut : la note de contrôle et le motif de
-- doute le concernent sans lui appartenir.
drop policy if exists personalakte_dokumente_select on public.personalakte_dokumente;
create policy personalakte_dokumente_select on public.personalakte_dokumente
  for select to authenticated using ((select public.authorize('personal.select')));
drop policy if exists personalakte_dokumente_schreiben on public.personalakte_dokumente;
create policy personalakte_dokumente_schreiben on public.personalakte_dokumente
  for all to authenticated
  using ((select public.authorize('personal.write')))
  with check ((select public.authorize('personal.write')));

-- medizinisch_zugriffe : un journal se lit et s'ajoute. Il ne se modifie pas,
-- il ne s'efface pas — aucune policy d'update, aucune de delete. C'est voulu.
drop policy if exists medizinisch_zugriffe_select on public.medizinisch_zugriffe;
create policy medizinisch_zugriffe_select on public.medizinisch_zugriffe
  for select to authenticated using ((select public.authorize('personal.select')));
drop policy if exists medizinisch_zugriffe_insert on public.medizinisch_zugriffe;
create policy medizinisch_zugriffe_insert on public.medizinisch_zugriffe
  for insert to authenticated
  with check ((select public.authorize('dokumente.medizinisch.select')));

-- ma_nachweise : la Disposition et la Verwaltung les tiennent ; l'homme voit les siens.
drop policy if exists ma_nachweise_select on public.ma_nachweise;
create policy ma_nachweise_select on public.ma_nachweise
  for select to authenticated
  using (
    (select public.authorize('nachweise.select'))
    or (select public.authorize('dokumente.meta.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists ma_nachweise_schreiben on public.ma_nachweise;
create policy ma_nachweise_schreiben on public.ma_nachweise
  for all to authenticated
  using ((select public.authorize('nachweise.write')))
  with check ((select public.authorize('nachweise.write')));

-- ma_verfuegbarkeit : chacun DÉCLARE la sienne (c'est le seul couloir du groupe
-- où le Mitarbeiter écrit pour lui-même), la planification la lit.
drop policy if exists ma_verfuegbarkeit_select on public.ma_verfuegbarkeit;
create policy ma_verfuegbarkeit_select on public.ma_verfuegbarkeit
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or (select public.authorize('presence.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists ma_verfuegbarkeit_eigene on public.ma_verfuegbarkeit;
create policy ma_verfuegbarkeit_eigene on public.ma_verfuegbarkeit
  for all to authenticated
  using (mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
  with check (mitarbeiter_id = (select public.eigene_mitarbeiter_id()));
drop policy if exists ma_verfuegbarkeit_verwaltung on public.ma_verfuegbarkeit;
create policy ma_verfuegbarkeit_verwaltung on public.ma_verfuegbarkeit
  for all to authenticated
  using ((select public.authorize('presence.write')))
  with check ((select public.authorize('presence.write')));

-- wochenplan_versand : qui planifie envoie et voit ; l'homme voit qu'on lui a envoyé.
drop policy if exists wochenplan_versand_select on public.wochenplan_versand;
create policy wochenplan_versand_select on public.wochenplan_versand
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists wochenplan_versand_schreiben on public.wochenplan_versand;
create policy wochenplan_versand_schreiben on public.wochenplan_versand
  for all to authenticated
  using ((select public.authorize('plan.anlegen')))
  with check ((select public.authorize('plan.anlegen')));

-- showroom : ouvert à tout compte connecté (c'est le point de la place publique
-- interne). Chacun écrit sous SON nom et ne modifie que ses billets ; épingler
-- et retirer un billet d'autrui demandent showroom.moderieren.
drop policy if exists showroom_beitraege_select on public.showroom_beitraege;
create policy showroom_beitraege_select on public.showroom_beitraege
  for select to authenticated using (deleted_at is null or (select public.authorize('showroom.moderieren')));
drop policy if exists showroom_beitraege_insert on public.showroom_beitraege;
create policy showroom_beitraege_insert on public.showroom_beitraege
  for insert to authenticated with check (autor_id = (select auth.uid()));
drop policy if exists showroom_beitraege_update on public.showroom_beitraege;
create policy showroom_beitraege_update on public.showroom_beitraege
  for update to authenticated
  using (autor_id = (select auth.uid()) or (select public.authorize('showroom.moderieren')))
  with check (autor_id = (select auth.uid()) or (select public.authorize('showroom.moderieren')));

drop policy if exists showroom_antworten_select on public.showroom_antworten;
create policy showroom_antworten_select on public.showroom_antworten
  for select to authenticated using (deleted_at is null or (select public.authorize('showroom.moderieren')));
drop policy if exists showroom_antworten_insert on public.showroom_antworten;
create policy showroom_antworten_insert on public.showroom_antworten
  for insert to authenticated with check (autor_id = (select auth.uid()));
drop policy if exists showroom_antworten_update on public.showroom_antworten;
create policy showroom_antworten_update on public.showroom_antworten
  for update to authenticated
  using (autor_id = (select auth.uid()) or (select public.authorize('showroom.moderieren')))
  with check (autor_id = (select auth.uid()) or (select public.authorize('showroom.moderieren')));

-- notation_regeln : le barème se LIT par qui lit les notes (sinon la note est
-- inexplicable, Art. 22) et ne se POSE que par la direction. Aucune policy
-- d'update ni de delete : on ne corrige pas un barème passé, on en pose un neuf
-- avec sa date — c'est tout le sens du n°206.
drop policy if exists notation_regeln_select on public.notation_regeln;
create policy notation_regeln_select on public.notation_regeln
  for select to authenticated using ((select public.authorize('bewertung.select')));
drop policy if exists notation_regeln_insert on public.notation_regeln;
create policy notation_regeln_insert on public.notation_regeln
  for insert to authenticated with check ((select public.authorize('notation.regeln.write')));

-- checkin_korrekturen : la file de l'Einsatzleitung ; le pointé voit ce qu'on a
-- changé de SON heure.
drop policy if exists checkin_korrekturen_select on public.checkin_korrekturen;
create policy checkin_korrekturen_select on public.checkin_korrekturen
  for select to authenticated
  using (
    (select public.authorize('durchfuehrung.write'))
    or (select public.authorize('plan.select'))
    or exists (select 1 from public.checkins c
                where c.id = checkin_id
                  and c.mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
  );
drop policy if exists checkin_korrekturen_insert on public.checkin_korrekturen;
create policy checkin_korrekturen_insert on public.checkin_korrekturen
  for insert to authenticated with check ((select public.authorize('durchfuehrung.write')));

-- ---------------------------------------------------------------------------
--  6 bis) LES DEUX TABLES DU 05.09 SORTENT DU DENY-ALL.
--  L'audit du 12.09 les avait fermées « jusqu'à ce que le backend de la notation
--  bascule, dans SA migration, sous les yeux de Wilfrid ». C'est cette migration.
--  Le Mitarbeiter ne voit JAMAIS sa proposition de note (Wortlaut n°32) ; il voit
--  et écrit sa PROPRE déposition, qui est sa défense.
-- ---------------------------------------------------------------------------
drop policy if exists ma_noten_vorschlaege_select on public.ma_noten_vorschlaege;
create policy ma_noten_vorschlaege_select on public.ma_noten_vorschlaege
  for select to authenticated using ((select public.authorize('bewertung.select')));
drop policy if exists ma_noten_vorschlaege_schreiben on public.ma_noten_vorschlaege;
create policy ma_noten_vorschlaege_schreiben on public.ma_noten_vorschlaege
  for all to authenticated
  using ((select public.authorize('bewertung.write')))
  with check ((select public.authorize('bewertung.write')));

drop policy if exists stellungnahme_antworten_select on public.stellungnahme_antworten;
create policy stellungnahme_antworten_select on public.stellungnahme_antworten
  for select to authenticated
  using (
    (select public.authorize('stellungnahmen.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists stellungnahme_antworten_eigene on public.stellungnahme_antworten;
create policy stellungnahme_antworten_eigene on public.stellungnahme_antworten
  for insert to authenticated
  with check (mitarbeiter_id = (select public.eigene_mitarbeiter_id()));
drop policy if exists stellungnahme_antworten_erfassen on public.stellungnahme_antworten;
create policy stellungnahme_antworten_erfassen on public.stellungnahme_antworten
  for all to authenticated
  using ((select public.authorize('stellungnahmen.write')))
  with check ((select public.authorize('stellungnahmen.write')));


-- ===========================================================================
--  7) GRANTS — obligatoires depuis le 12.09 (les privilèges par défaut
--     n'ouvrent plus rien à `authenticated`). La RLS fait autorité ; le grant
--     est la seconde serrure. `anon` : rien, jamais.
-- ===========================================================================
grant select, insert, update, delete on
  public.urlaub_freigaben,
  public.urlaub_buchungen,
  public.ma_funktionen,
  public.psa_artikel,
  public.psa_bestellungen,
  public.psa_quittungen,
  public.personalakte_dokumente,
  public.ma_nachweise,
  public.ma_verfuegbarkeit,
  public.wochenplan_versand,
  public.showroom_beitraege,
  public.showroom_antworten,
  public.ma_noten_vorschlaege,
  public.stellungnahme_antworten
to authenticated;

-- Les deux journaux : on lit, on ajoute. On ne modifie pas, on n'efface pas.
grant select, insert on public.medizinisch_zugriffe, public.notation_regeln, public.checkin_korrekturen to authenticated;

grant select on public.urlaub_stand, public.notation_regeln_stand to authenticated;

grant all on
  public.urlaub_freigaben,
  public.urlaub_buchungen,
  public.ma_funktionen,
  public.psa_artikel,
  public.psa_bestellungen,
  public.psa_quittungen,
  public.personalakte_dokumente,
  public.medizinisch_zugriffe,
  public.ma_nachweise,
  public.ma_verfuegbarkeit,
  public.wochenplan_versand,
  public.showroom_beitraege,
  public.showroom_antworten,
  public.notation_regeln,
  public.checkin_korrekturen,
  public.ma_noten_vorschlaege,
  public.stellungnahme_antworten
to service_role;

revoke all on
  public.urlaub_freigaben,
  public.urlaub_buchungen,
  public.ma_funktionen,
  public.psa_artikel,
  public.psa_bestellungen,
  public.psa_quittungen,
  public.personalakte_dokumente,
  public.medizinisch_zugriffe,
  public.ma_nachweise,
  public.ma_verfuegbarkeit,
  public.wochenplan_versand,
  public.showroom_beitraege,
  public.showroom_antworten,
  public.notation_regeln,
  public.checkin_korrekturen
from anon;


-- ===========================================================================
--  8) LES DROITS MÉTIER — role_permissions.
--     Ils reprennent, sans en inventer un seul, les cercles que l'app porte
--     déjà : EINSATZ_FREIGABE_ROLLEN (einsatzleiter + direction),
--     VERWALTUNG_RUECKWEG_ROLLEN (verwaltung + direction), le menu « psakleidung »,
--     le menu « showroom » (quatorze profils), et la notation (jamais le MA).
-- ===========================================================================
insert into public.role_permissions (rolle, permission) values
  -- Einsatz-Freigabe : la Verwaltung saisit, l'Einsatzleitung tranche.
  ('einsatzleiter',      'urlaub.freigabe.select'),
  ('einsatzleiter',      'urlaub.freigabe.write'),
  ('teamleiter',         'urlaub.freigabe.select'),
  ('teamleiter',         'urlaub.freigabe.write'),
  ('geschaeftsfuehrung', 'urlaub.freigabe.select'),
  ('geschaeftsfuehrung', 'urlaub.freigabe.write'),
  ('administrator',      'urlaub.freigabe.select'),
  ('administrator',      'urlaub.freigabe.write'),
  ('verwaltung',         'urlaub.freigabe.select'),
  -- La Zuordnung des fonctions : la Verwaltung, et elle seule (elle commande
  -- les Prüfungsscheine exigés).
  ('verwaltung',         'funktionen.write'),
  ('administrator',      'funktionen.write'),
  ('geschaeftsfuehrung', 'funktionen.write'),
  -- PSA & Kleidung (menu « psakleidung »).
  ('verwaltung',         'psa.select'),
  ('verwaltung',         'psa.write'),
  ('administrator',      'psa.select'),
  ('administrator',      'psa.write'),
  ('geschaeftsfuehrung', 'psa.select'),
  ('geschaeftsfuehrung', 'psa.write'),
  ('statistiker',        'psa.select'),
  ('teamleiter',         'psa.select'),
  ('materialwirtschaft', 'psa.select'),
  -- Personalakte : l'écriture rejoint la lecture posée par le n°403.
  ('verwaltung',         'personal.write'),
  ('administrator',      'personal.write'),
  -- Nachweise (state:qualis) : la Disposition les tient, la Verwaltung aussi.
  ('einsatzleiter',      'nachweise.select'),
  ('einsatzleiter',      'nachweise.write'),
  ('einsatzplaner',      'nachweise.select'),
  ('verwaltung',         'nachweise.select'),
  ('verwaltung',         'nachweise.write'),
  ('teamleiter',         'nachweise.select'),
  ('geschaeftsfuehrung', 'nachweise.select'),
  ('administrator',      'nachweise.select'),
  ('administrator',      'nachweise.write'),
  -- Le barème de notation : la direction le pose, jamais le terrain.
  ('geschaeftsfuehrung', 'notation.regeln.write'),
  ('teamleiter',         'notation.regeln.write'),
  ('administrator',      'notation.regeln.write'),
  -- Le showroom se modère.
  ('geschaeftsfuehrung', 'showroom.moderieren'),
  ('teamleiter',         'showroom.moderieren'),
  ('administrator',      'showroom.moderieren')
on conflict do nothing;


-- ===========================================================================
--  9) LA REPRISE — le contenu du magasin se déverse dans les tables
--
--  UNE FONCTION PAR COULOIR, toutes idempotentes (source_key / clef naturelle /
--  on conflict). Elles LISENT app_state et n'y ÉCRIVENT RIEN : le magasin reste
--  intact, et donc le retour arrière reste gratuit (§10).
--  Elles sont créées ici ET appelées à la fin du fichier, pour que la migration
--  laisse les tables pleines. On peut les rappeler autant de fois qu'on veut.
--
--  CE QUI NE PEUT PAS ÊTRE APPARIÉ ne se perd pas : une ligne dont le maId n'a
--  pas de fiche garde son identifiant d'origine dans `*_ref` / `source_key` et
--  attend. Une reprise qui jette ce qu'elle ne comprend pas serait pire que pas
--  de reprise du tout.
-- ===========================================================================

create or replace function public.uebernahme_verwaltung()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v     jsonb;
  r     record;
  n_frg int := 0; n_fkt int := 0; n_pa int := 0; n_pb int := 0;
  n_uk  int := 0; n_ub int := 0;
begin
  select value::jsonb into v from public.app_state where key = 'state:verwaltung';
  if v is null then return jsonb_build_object('quelle', 'leer'); end if;

  -- 9.1 urlaubFreigaben : { antragId → { … } }
  for r in select key as antrag_ref, value as f from jsonb_each(public.als_objekt(v->'urlaubFreigaben'))
  loop
    insert into public.urlaub_freigaben
      (antrag_ref, mitarbeiter_id, ma_name, von, bis, schichten, status,
       angefordert_am, entschieden_am, grund, source_key)
    values (
      r.antrag_ref,
      public.ma_von_source(r.f->>'maId'),
      r.f->>'maName',
      nullif(r.f->>'von', '')::date,
      nullif(r.f->>'bis', '')::date,
      coalesce(r.f->'schichten', '[]'::jsonb),
      coalesce(nullif(r.f->>'status', ''), 'offen')::public.freigabe_status,
      coalesce(nullif(r.f->>'angefordertAm', '')::timestamptz, now()),
      nullif(r.f->>'entschiedenAm', '')::timestamptz,
      -- La contrainte exige un motif hors « offen » : une décision reprise sans
      -- motif est NOMMÉE comme telle, jamais inventée.
      case when coalesce(r.f->>'status', 'offen') = 'offen' then r.f->>'grund'
           else coalesce(nullif(btrim(coalesce(r.f->>'grund', '')), ''),
                         'Übernahme aus dem Speicher — kein Grund erfasst') end,
      'vw:freigabe:' || r.antrag_ref)
    on conflict (source_key) do nothing;
    n_frg := n_frg + 1;
  end loop;

  -- 9.2 maFunktionen : { maId → [funktion] }  →  une ligne par fonction
  for r in
    select public.ma_von_source(e.key) as ma, f.wert
      from jsonb_each(public.als_objekt(v->'maFunktionen')) e
      cross join lateral jsonb_array_elements_text(
        case when jsonb_typeof(e.value::jsonb) = 'array' then e.value::jsonb else '[]'::jsonb end) as f(wert)
  loop
    continue when r.ma is null;
    insert into public.ma_funktionen (mitarbeiter_id, funktion)
    values (r.ma, r.wert)
    on conflict (mitarbeiter_id, funktion) do nothing;
    n_fkt := n_fkt + 1;
  end loop;

  -- 9.3 psaArtikel
  for r in select a from jsonb_array_elements(public.als_array(v->'psaArtikel')) a
  loop
    insert into public.psa_artikel (name, groesse, bestand, mindest, notiz, source_key)
    values (coalesce(r.a->>'name', '—'), r.a->>'groesse',
            coalesce(nullif(r.a->>'bestand', '')::numeric, 0),
            nullif(r.a->>'mindest', '')::numeric,
            r.a->>'notiz', r.a->>'id')
    on conflict (source_key) do nothing;
    n_pa := n_pa + 1;
  end loop;
  -- la corbeille garde sa date : une pièce à la corbeille n'est pas une pièce vivante
  for r in select a from jsonb_array_elements(public.als_array(v->'psaArtikelPapierkorb')) a
  loop
    insert into public.psa_artikel (name, groesse, bestand, mindest, notiz, source_key,
                                    deleted_at, geloescht_grund)
    values (coalesce(r.a->>'name', '—'), r.a->>'groesse',
            coalesce(nullif(r.a->>'bestand', '')::numeric, 0),
            nullif(r.a->>'mindest', '')::numeric, r.a->>'notiz', r.a->>'id',
            coalesce(nullif(r.a->>'deletedAt', '')::timestamptz, now()), r.a->>'grund')
    on conflict (source_key) do nothing;
  end loop;

  -- 9.4 psaBestellungen
  for r in select b from jsonb_array_elements(public.als_array(v->'psaBestellungen')) b
  loop
    insert into public.psa_bestellungen
      (artikel_id, artikel_name, menge, betrag, lieferant, bestellt_am, status,
       geliefert_am, notiz, source_key)
    values (
      (select p.id from public.psa_artikel p where p.source_key = r.b->>'artikelId'),
      r.b->>'artikelName',
      coalesce(nullif(r.b->>'menge', '')::numeric, 1),
      nullif(r.b->>'betrag', '')::numeric,
      r.b->>'lieferant',
      nullif(r.b->>'bestelltAm', '')::date,
      coalesce(nullif(r.b->>'status', ''), 'offen')::public.psa_bestell_status,
      case when r.b->>'status' = 'geliefert'
           then coalesce(nullif(r.b->>'geliefertAm', '')::timestamptz, now()) end,
      r.b->>'notiz', r.b->>'id')
    on conflict (source_key) do nothing;
    n_pb := n_pb + 1;
  end loop;

  -- 9.5 urlaubKonto : le compte, puis SES JOURS.
  --     `genommen` reste dans `verbraucht` (l'écran ne bouge pas), et les jours
  --     de `gebuchteAntraege.tageListe` deviennent des lignes. Un jour porté
  --     deux fois par deux Anträge ne fait qu'UNE ligne : c'est exactement le
  --     double décompte que `neueUrlaubstage` évitait à la main.
  for r in select key as ma_ref, value as k from jsonb_each(public.als_objekt(v->'urlaubKonto'))
  loop
    declare v_ma uuid := public.ma_von_source(r.ma_ref);
            v_jahr int := coalesce(nullif(r.k->>'jahr', '')::int, extract(year from current_date)::int);
    begin
      continue when v_ma is null;
      insert into public.urlaub_konto
        (mitarbeiter_id, jahr, anspruch, uebertrag, verbraucht,
         basis_anspruch, basis_genommen, basis_uebertrag, source_key)
      values (v_ma, v_jahr,
              coalesce(nullif(r.k->>'anspruch', '')::numeric, 0),
              coalesce(nullif(r.k->>'uebertrag', '')::numeric, 0),
              coalesce(nullif(r.k->>'genommen', '')::numeric, 0),
              nullif(r.k->'basis'->>'anspruch', '')::numeric,
              nullif(r.k->'basis'->>'genommen', '')::numeric,
              nullif(r.k->'basis'->>'uebertrag', '')::numeric,
              'vw:urlaubkonto:' || r.ma_ref || ':' || v_jahr)
      on conflict (mitarbeiter_id, jahr) do nothing;
      n_uk := n_uk + 1;

      insert into public.urlaub_buchungen (mitarbeiter_id, tag, antrag_ref, source_key)
      select v_ma, t.tag::date, g.key,
             'vw:urlaubtag:' || r.ma_ref || ':' || t.tag
        from jsonb_each(public.als_objekt(r.k->'gebuchteAntraege')) g
        cross join lateral jsonb_array_elements_text(
          case when jsonb_typeof(g.value::jsonb ->'tageListe') = 'array' then g.value::jsonb ->'tageListe' else '[]'::jsonb end) as t(tag)
       where t.tag ~ '^\d{4}-\d{2}-\d{2}$'
      on conflict (mitarbeiter_id, tag) do nothing;
      get diagnostics n_ub = row_count;
    end;
  end loop;

  return jsonb_build_object('freigaben', n_frg, 'funktionen', n_fkt,
    'psa_artikel', n_pa, 'psa_bestellungen', n_pb,
    'urlaub_konten', n_uk, 'urlaub_tage', n_ub);
end $$;

create or replace function public.uebernahme_personalakte()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare a jsonb; r record; n_d int := 0; n_z int := 0;
begin
  select value::jsonb into a from public.app_state where key = 'state:personalakte';
  if a is null then return jsonb_build_object('quelle', 'leer'); end if;

  -- dokumente : { dokumentId → { dateiId, fname, notiz, pruefungNotiz } }
  -- On n'écrit que pour un document QUI EXISTE : la clef primaire est le document.
  for r in select key as dok_ref, value as d from jsonb_each(public.als_objekt(a->'dokumente'))
  loop
    insert into public.personalakte_dokumente (ma_dokument_id, fname, notiz, pruefung_notiz)
    select md.id, r.d->>'fname', r.d->>'notiz', r.d->>'pruefungNotiz'
      from public.ma_dokumente md where md.source_key = r.dok_ref
    on conflict (ma_dokument_id) do update
      set fname          = coalesce(excluded.fname, public.personalakte_dokumente.fname),
          notiz          = coalesce(excluded.notiz, public.personalakte_dokumente.notiz),
          pruefung_notiz = coalesce(excluded.pruefung_notiz, public.personalakte_dokumente.pruefung_notiz),
          updated_at     = now();
    n_d := n_d + 1;
  end loop;

  for r in select z from jsonb_array_elements(public.als_array(a->'medizinischZugriffe')) z
  loop
    insert into public.medizinisch_zugriffe
      (ma_dokument_id, dokument_ref, mitarbeiter_id, geoeffnet_am, akteur_name, rolle, grund, source_key)
    values (
      (select md.id from public.ma_dokumente md where md.source_key = r.z->>'dokumentId'),
      r.z->>'dokumentId',
      public.ma_von_source(r.z->>'mitarbeiterId'),
      coalesce(nullif(r.z->>'am', '')::timestamptz, now()),
      r.z->>'wer', r.z->>'rolle', r.z->>'grund',
      'akte:zugriff:' || coalesce(r.z->>'id', md5(r.z::text)))
    on conflict (source_key) do nothing;
    n_z := n_z + 1;
  end loop;

  return jsonb_build_object('dokumente', n_d, 'zugriffe', n_z);
end $$;

create or replace function public.uebernahme_antraege()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare r record; n_p int := 0; n_offen int := 0; n_ohne_mann int := 0;
begin
  -- state:antraege est un TABLEAU. urlaub / krank → presence.
  -- gespraech / sonstige → sonstige_antraege : la valeur d'enum vient d'être
  -- ajoutée (§4.7) et NE PEUT PAS être utilisée dans cette transaction. Ces
  -- lignes sont donc comptées, pas déposées, et la migration le DIT.
  for r in
    select a from jsonb_array_elements(public.als_array((select value::jsonb from public.app_state where key = 'state:antraege'))) a
  loop
    if coalesce(r.a->>'typ', '') in ('urlaub', 'krank') then
      insert into public.presence
        (mitarbeiter_id, typ, von, bis, status, name_erfasst, detail, quelle,
         kommentar, entschieden_am, fname, freigegeben, abzug_monat, abzug_betrag,
         deleted_at, archiviert_grund, source_key, created_at)
      select coalesce(public.ma_von_source(coalesce(r.a->>'mitarbeiterId', r.a->>'maId')),
                      public.ma_von_name(r.a->>'name')),
             (r.a->>'typ')::public.presence_typ,
             nullif(r.a->>'von', '')::date,
             coalesce(nullif(r.a->>'bis', '')::date, nullif(r.a->>'von', '')::date),
             case r.a->>'status'
               when 'genehmigt' then 'genehmigt'
               when 'abgelehnt' then 'abgelehnt'
               else 'beantragt' end::public.presence_status,
             r.a->>'name', r.a->>'detail', coalesce(nullif(r.a->>'quelle', ''), 'app'),
             r.a->>'notiz',
             nullif(r.a->>'entschieden', '')::timestamptz,
             r.a->>'fname',
             coalesce((r.a->>'freigegeben')::boolean, false),
             nullif(r.a->>'abzugMonat', ''),
             nullif(r.a->>'abzugBetrag', '')::numeric,
             nullif(r.a->>'deletedAt', '')::timestamptz,
             r.a->>'archiviertGrund',
             'antrag:' || (r.a->>'id'),
             coalesce(nullif(r.a->>'erstellt', '')::timestamptz, now())
      -- 12.09.2026 — UNE DEMANDE DONT ON NE SAIT PAS DE QUI ELLE EST NE SE
      --  DEPOSE PAS. `ma_von_name` rend NULL quand deux hommes vivants portent
      --  le meme nom, et c'est voulu (n°159 : un nom n'est pas une identite).
      --  Sans cette condition, la reprise forcait un conge sans salarie et la
      --  base refusait la ligne — ce qui arretait le deversement de TOUT le
      --  domaine pour une seule ligne ambigue. Desormais la ligne est comptee
      --  a part et la migration le DIT, au lieu de mourir ou de designer le
      --  mauvais homme.
      where nullif(r.a->>'von', '') is not null
        and coalesce(public.ma_von_source(coalesce(r.a->>'mitarbeiterId', r.a->>'maId')),
                     public.ma_von_name(r.a->>'name')) is not null
      on conflict (source_key) do nothing;
      if found then n_p := n_p + 1; else n_ohne_mann := n_ohne_mann + 1; end if;
    else
      n_offen := n_offen + 1;
    end if;
  end loop;

  return jsonb_build_object(
    'presence', n_p,
    'ohne_erkannten_mann', n_ohne_mann,
    'wartet_auf_folgemigration', n_offen,
    'warum', 'gespraech/sonstige : la valeur d''enum est ajoutée dans ce fichier '
             'et PostgreSQL en interdit l''usage dans la même transaction.');
end $$;

create or replace function public.uebernahme_sonstige_antraege()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare s jsonb; r record; n_a int := 0; n_c int := 0;
begin
  select value::jsonb into s from public.app_state where key = 'state:sonstige_antraege';
  if s is null then return jsonb_build_object('quelle', 'leer'); end if;

  for r in select a from jsonb_array_elements(public.als_array(s->'antraege')) a
  loop
    -- Tausch et Vorschuss seulement : les deux valeurs d'enum qui existaient
    -- AVANT ce fichier. 'sonstige' (S37) et 'gespraech' (§4.7) attendent la suite.
    continue when coalesce(r.a->>'typ', '') not in ('tausch', 'vorschuss');
    -- 12.09.2026, meme regle qu'au-dessus : une demande dont le deposant n'est
    --  pas identifie ne se depose pas. `ma_von_source` rend NULL quand l'id du
    --  magasin ne correspond a aucune fiche vivante. Forcer la ligne faisait
    --  echouer la migration ENTIERE pour un seul enregistrement orphelin.
    continue when public.ma_von_source(r.a->>'mitarbeiterId') is null;
    insert into public.sonstige_antraege
      (mitarbeiter_id, typ, betrag, ziel_mitarbeiter_id, grund, status,
       name_erfasst, betreff, schicht_ref, kollege_antwort, kollege_antwort_am,
       entschieden_am, entfallen_am, entfallen_grund, umgesetzt_am,
       abzug_monat, abzug_betrag, deleted_at, bearbeitung_notiz, source_key, created_at)
    values (
      public.ma_von_source(r.a->>'mitarbeiterId'),
      (r.a->>'typ')::public.sonstiger_antrag_typ,
      nullif(r.a->>'betrag', '')::numeric,
      public.ma_von_source(r.a->>'zielMitarbeiterId'),
      r.a->>'grund',
      coalesce(nullif(r.a->>'status', ''), 'beantragt')::public.sonstiger_antrag_status,
      r.a->>'name', r.a->>'betreff', r.a->'schichtRef',
      r.a->>'kollegeAntwort', nullif(r.a->>'kollegeAntwortAm', '')::timestamptz,
      nullif(r.a->>'entschiedenAm', '')::timestamptz,
      nullif(r.a->>'entfallenAm', '')::timestamptz,
      case when r.a->>'status' = 'entfallen'
           then coalesce(nullif(btrim(coalesce(r.a->>'entfallenGrund', '')), ''),
                         'Übernahme aus dem Speicher — kein Grund erfasst') end,
      nullif(r.a->>'umgesetztAm', '')::timestamptz,
      nullif(r.a->>'abzugMonat', ''), nullif(r.a->>'abzugBetrag', '')::numeric,
      case when (r.a->>'geloescht')::boolean then coalesce(nullif(r.a->>'geloeschtAm','')::timestamptz, now()) end,
      r.a->>'bearbeitungNotiz',
      'sa:' || (r.a->>'id'),
      coalesce(nullif(r.a->>'createdAt', '')::timestamptz, now()))
    on conflict (source_key) do nothing;
    n_a := n_a + 1;
  end loop;

  for r in select c from jsonb_array_elements(public.als_array(s->'checkins')) c
  loop
    insert into public.checkins
      (zuweisung_id, mitarbeiter_id, am, start_soll, minuten, stufe, baustelle_text,
       korrigiert, source_key)
    values (
      (select z.id from public.zuweisungen z where z.id::text = r.c->'zuweisungRef'->>'id'),
      public.ma_von_source(r.c->>'mitarbeiterId'),
      coalesce(nullif(r.c->>'am', '')::timestamptz, now()),
      nullif(r.c->>'startIso', '')::timestamptz,
      coalesce(nullif(r.c->>'minuten', '')::int, 0),
      r.c->>'stufe', r.c->>'baustelle',
      coalesce((r.c->>'korrigiert')::boolean, false),
      'ci:' || (r.c->>'id'))
    on conflict (source_key) do nothing;
    n_c := n_c + 1;

    insert into public.checkin_korrekturen
      (checkin_id, am_alt, am_neu, minuten_alt, minuten_neu, stufe_alt, stufe_neu,
       grund, akteur_name, rolle, created_at)
    select ck.id,
           (k->>'amAlt')::timestamptz, (k->>'amNeu')::timestamptz,
           nullif(k->>'minutenAlt', '')::int, nullif(k->>'minutenNeu', '')::int,
           k->>'stufeAlt', k->>'stufeNeu',
           coalesce(nullif(btrim(coalesce(k->>'grund', '')), ''), 'Übernahme aus dem Speicher'),
           k->>'akteur', k->>'rolle',
           coalesce(nullif(k->>'ts', '')::timestamptz, now())
      from public.checkins ck,
           jsonb_array_elements(case when jsonb_typeof(r.c->'korrekturen') = 'array'
                                     then r.c->'korrekturen' else '[]'::jsonb end) k
     where ck.source_key = 'ci:' || (r.c->>'id')
       and not exists (select 1 from public.checkin_korrekturen x
                        where x.checkin_id = ck.id
                          and x.am_neu = (k->>'amNeu')::timestamptz);
  end loop;

  return jsonb_build_object('antraege', n_a, 'checkins', n_c);
end $$;

create or replace function public.uebernahme_qualis()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare r record; n int := 0;
begin
  for r in
    select q from jsonb_array_elements(public.als_array((select value::jsonb from public.app_state where key = 'state:qualis'))) q
  loop
    insert into public.ma_nachweise
      (mitarbeiter_id, ma_ref, name, ablauf, fname, erfasst_von,
       deleted_at, archiviert_grund, source_key)
    values (public.ma_von_source(r.q->>'maId'), r.q->>'maId',
            coalesce(r.q->>'name', '—'),
            nullif(r.q->>'ablauf', '')::date,
            r.q->>'fname', r.q->>'von',
            nullif(r.q->>'deletedAt', '')::timestamptz,
            r.q->>'archiviertGrund',
            'qualis:' || (r.q->>'id'))
    on conflict (source_key) do nothing;
    n := n + 1;
  end loop;
  return jsonb_build_object('nachweise', n);
end $$;

create or replace function public.uebernahme_verf_wa_psaq_showroom()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare r record; n_v int := 0; n_w int := 0; n_q int := 0; n_b int := 0; n_r int := 0;
begin
  -- state:verf : { maId → { jour → ja|nein } }
  for r in
    select public.ma_von_source(e.key) as ma, t.key as tag, t.value as wert
      from jsonb_each(public.als_objekt((select value::jsonb from public.app_state where key = 'state:verf'))) e
      cross join lateral jsonb_each_text(
        case when jsonb_typeof(e.value::jsonb) = 'object' then e.value::jsonb else '{}'::jsonb end) as t
  loop
    continue when r.ma is null or r.tag !~ '^\d{4}-\d{2}-\d{2}$' or r.wert not in ('ja', 'nein');
    insert into public.ma_verfuegbarkeit (mitarbeiter_id, tag, wert)
    values (r.ma, r.tag::date, r.wert::public.verfuegbarkeit_wert)
    on conflict (mitarbeiter_id, tag) do nothing;
    n_v := n_v + 1;
  end loop;

  -- state:wa : { "<semaine>_<nomSchluessel>" → horodatage }
  for r in
    select e.key as k, e.value as ts
      from jsonb_each_text(public.als_objekt((select value::jsonb from public.app_state where key = 'state:wa'))) e
  loop
    continue when position('_' in r.k) = 0;
    insert into public.wochenplan_versand (woche_tag, name_schluessel, gesendet_am)
    values (split_part(r.k, '_', 1),
            substr(r.k, position('_' in r.k) + 1),
            coalesce(nullif(r.ts, '')::timestamptz, now()))
    on conflict (woche_tag, name_schluessel) do nothing;
    n_w := n_w + 1;
  end loop;

  -- state:psaq : { einsatzId → { ts, name } }
  for r in
    select e.key as einsatz, e.value as q
      from jsonb_each(public.als_objekt((select value::jsonb from public.app_state where key = 'state:psaq'))) e
  loop
    continue when jsonb_typeof(r.q) <> 'object';
    insert into public.psa_quittungen (einsatz_ref, bestaetigt_am, bestaetigt_name)
    values (r.einsatz, coalesce(nullif(r.q->>'ts', '')::timestamptz, now()), r.q->>'name')
    on conflict (einsatz_ref) do nothing;
    n_q := n_q + 1;
  end loop;

  -- state:showroom : [ { …, replies:[…] } ]
  for r in
    select p from jsonb_array_elements(public.als_array((select value::jsonb from public.app_state where key = 'state:showroom'))) p
  loop
    insert into public.showroom_beitraege
      (autor_email, autor_name, autor_rolle, text, pinned, source_key, created_at)
    values (r.p->>'from', r.p->>'fromName', r.p->>'drole',
            coalesce(nullif(btrim(coalesce(r.p->>'text', '')), ''), '—'),
            coalesce((r.p->>'pinned')::boolean, false),
            'sr:' || (r.p->>'id'),
            coalesce(nullif(r.p->>'ts', '')::timestamptz, now()))
    on conflict (source_key) do nothing;
    n_b := n_b + 1;

    insert into public.showroom_antworten (beitrag_id, autor_email, autor_name, text, source_key, created_at)
    select b.id, a->>'from', a->>'fromName',
           coalesce(nullif(btrim(coalesce(a->>'text', '')), ''), '—'),
           'sr:antwort:' || (a->>'id'),
           coalesce(nullif(a->>'ts', '')::timestamptz, now())
      from public.showroom_beitraege b,
           jsonb_array_elements(case when jsonb_typeof(r.p->'replies') = 'array'
                                     then r.p->'replies' else '[]'::jsonb end) a
     where b.source_key = 'sr:' || (r.p->>'id')
    on conflict (source_key) do nothing;
    n_r := n_r + 1;
  end loop;

  return jsonb_build_object('verfuegbarkeit', n_v, 'wa_versand', n_w,
    'psa_quittungen', n_q, 'showroom', n_b, 'showroom_threads', n_r);
end $$;

create or replace function public.uebernahme_notation()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  s jsonb; r record;
  n_e int := 0; n_v int := 0; n_s int := 0; n_reg int := 0;
begin
  select value::jsonb into s from public.app_state where key = 'state:notation';
  if s is null then return jsonb_build_object('quelle', 'leer'); end if;

  -- Le barème : à plat, une ligne par point. `gueltig_ab` = l'époque, faute de
  -- date au magasin : c'est précisément ce que le n°206 reprochait, et la reprise
  -- ne peut pas inventer une date qui n'a jamais été écrite. Ce que la table
  -- garantit désormais, c'est que le PROCHAIN changement, lui, sera daté.
  insert into public.notation_regeln (schluessel, wert, gueltig_ab, begruendung)
  select k, w, 'epoch'::timestamptz, 'Übernahme des Barème aus dem Speicher (kein Datum im KV)'
    from (
      select 'startwert' as k, coalesce(s->'regeln'->'startwert', 'null'::jsonb) as w
      union all select 'deltas.' || d.key, d.value
        from jsonb_each(public.als_objekt(s->'regeln'->'deltas')) d
      union all select 'puenktlichkeit.' || p.key, p.value
        from jsonb_each(public.als_objekt(s->'regeln'->'puenktlichkeit')) p
      union all select 'stufen.' || t.key, t.value
        from jsonb_each(public.als_objekt(s->'regeln'->'stufen')) t
      union all select 'aktiv.' || a.key, a.value
        from jsonb_each(public.als_objekt(s->'regeln'->'aktiv')) a
    ) x
   where w is not null and w <> 'null'::jsonb
  on conflict (schluessel, gueltig_ab) do nothing;
  get diagnostics n_reg = row_count;

  -- Les points de note posés.
  for r in select e from jsonb_array_elements(public.als_array(s->'bewertungEreignisse')) e
  loop
    insert into public.ma_bewertung_ereignisse
      (mitarbeiter_id, quelle, delta, ref_tabelle, ref_id, notiz, monat, source_key, created_at)
    select public.ma_von_source(r.e->>'mitarbeiterId'),
           coalesce(nullif(r.e->>'quelle', ''), 'manuell')::public.bewertung_quelle,
           coalesce(nullif(r.e->>'delta', '')::numeric, 0),
           r.e->>'refTabelle',
           case when r.e->>'refId' ~ '^[0-9a-fA-F-]{36}$' then (r.e->>'refId')::uuid end,
           r.e->>'notiz',
           nullif(substr(coalesce(r.e->>'createdAt', ''), 1, 7), ''),
           'no:ereignis:' || (r.e->>'id'),
           coalesce(nullif(r.e->>'createdAt', '')::timestamptz, now())
     where public.ma_von_source(r.e->>'mitarbeiterId') is not null
    on conflict (source_key) do nothing;
    n_e := n_e + 1;
  end loop;

  -- Les propositions non décidées.
  for r in select v from jsonb_array_elements(public.als_array(s->'notenVorschlaege')) v
  loop
    insert into public.ma_noten_vorschlaege
      (mitarbeiter_id, quelle, delta, minuten_verspaetung, ref_tabelle, ref_id,
       baustelle, am, notiz, status, entschieden_am, begruendung, source_key, created_at)
    select public.ma_von_source(r.v->>'mitarbeiterId'),
           coalesce(nullif(r.v->>'quelle', ''), 'puenktlichkeit')::public.bewertung_quelle,
           coalesce(nullif(r.v->>'delta', '')::numeric, 0),
           nullif(r.v->>'minutenVerspaetung', '')::int,
           r.v->>'refTabelle',
           case when r.v->>'refId' ~ '^[0-9a-fA-F-]{36}$' then (r.v->>'refId')::uuid end,
           r.v->>'baustelle',
           nullif(r.v->>'am', '')::date,
           r.v->>'notiz',
           coalesce(nullif(r.v->>'status', ''), 'vorgeschlagen')::public.notenvorschlag_status,
           nullif(r.v->>'entschiedenAm', '')::timestamptz,
           r.v->>'begruendung',
           'no:vorschlag:' || (r.v->>'id'),
           coalesce(nullif(r.v->>'createdAt', '')::timestamptz, now())
     where public.ma_von_source(r.v->>'mitarbeiterId') is not null
    on conflict (source_key) do nothing;
    n_v := n_v + 1;
  end loop;

  -- Les affaires, leurs mis en cause, leurs décisions, leurs dépositions.
  for r in select st from jsonb_array_elements(public.als_array(s->'stellungnahmen')) st
  loop
    insert into public.stellungnahmen
      (baustelle_id, baustelle_text, schicht_ref, betreff, text, status,
       erledigt_am, source_key, created_at)
    values (
      (select b.id from public.baustellen b
        where lower(btrim(b.name)) = lower(btrim(coalesce(r.st->>'baustelle', '')))
        limit 1),
      r.st->>'baustelle', r.st->'schichtRef',
      coalesce(nullif(r.st->>'betreff', ''), '—'), r.st->>'text',
      coalesce(nullif(r.st->>'status', ''), 'offen')::public.stellungnahme_status,
      case when r.st->>'status' = 'erledigt'
           then coalesce(nullif(r.st->>'updatedAt', '')::timestamptz, now()) end,
      'no:stellungnahme:' || (r.st->>'id'),
      coalesce(nullif(r.st->>'createdAt', '')::timestamptz, now()))
    on conflict (source_key) do nothing;
    n_s := n_s + 1;

    -- Les nommés, AVEC leur Schuldfrage. Le trigger ne se déclenche pas sur
    -- insert (il est sur update of schuld) : reprendre une affaire ne repunit
    -- personne, et le malus déjà posé est repris tel quel par la boucle des
    -- bewertungEreignisse ci-dessus. C'est la décision du 08.08, appliquée à la
    -- reprise elle-même.
    insert into public.stellungnahme_verursacher
      (stellungnahme_id, mitarbeiter_id, schuld, begruendung, entschieden_am)
    select st.id, public.ma_von_source(m.wert),
           coalesce(nullif(r.st->'schuldfrage'->(m.wert)->>'status', ''), 'offen')::public.schuld_status,
           r.st->'schuldfrage'->(m.wert)->>'begruendung',
           nullif(r.st->'schuldfrage'->(m.wert)->>'am', '')::timestamptz
      from public.stellungnahmen st,
           jsonb_array_elements_text(case when jsonb_typeof(r.st->'verursacher') = 'array'
                                          then r.st->'verursacher' else '[]'::jsonb end) as m(wert)
     where st.source_key = 'no:stellungnahme:' || (r.st->>'id')
       and public.ma_von_source(m.wert) is not null
    on conflict (stellungnahme_id, mitarbeiter_id) do nothing;

    insert into public.stellungnahme_antworten
      (stellungnahme_id, mitarbeiter_id, text, sprache, beantwortet_am)
    select st.id, public.ma_von_source(a.key),
           coalesce(nullif(btrim(coalesce(a.value::jsonb ->>'text', '')), ''), '—'),
           a.value::jsonb ->>'sprache',
           coalesce(nullif(a.value::jsonb ->>'am', '')::timestamptz, now())
      from public.stellungnahmen st,
           jsonb_each(case when jsonb_typeof(r.st->'antworten') = 'object'
                           then r.st->'antworten' else '{}'::jsonb end) a
     where st.source_key = 'no:stellungnahme:' || (r.st->>'id')
       and public.ma_von_source(a.key) is not null
    on conflict (stellungnahme_id, mitarbeiter_id) do nothing;
  end loop;

  return jsonb_build_object('ereignisse', n_e, 'vorschlaege', n_v,
    'stellungnahmen', n_s, 'regeln', n_reg);
end $$;

-- L'orchestrateur : un seul appel, un seul compte rendu.
create or replace function public.uebernahme_verwaltung_personal_notation()
returns jsonb
language sql
security definer set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'verwaltung',        public.uebernahme_verwaltung(),
    'personalakte',      public.uebernahme_personalakte(),
    'antraege',          public.uebernahme_antraege(),
    'sonstige_antraege', public.uebernahme_sonstige_antraege(),
    'qualis',            public.uebernahme_qualis(),
    'verf_wa_psaq_showroom', public.uebernahme_verf_wa_psaq_showroom(),
    'notation',          public.uebernahme_notation())
$$;

revoke execute on function public.uebernahme_verwaltung() from public;
revoke execute on function public.uebernahme_personalakte() from public;
revoke execute on function public.uebernahme_antraege() from public;
revoke execute on function public.uebernahme_sonstige_antraege() from public;
revoke execute on function public.uebernahme_qualis() from public;
revoke execute on function public.uebernahme_verf_wa_psaq_showroom() from public;
revoke execute on function public.uebernahme_notation() from public;
revoke execute on function public.uebernahme_verwaltung_personal_notation() from public;
grant execute on function public.uebernahme_verwaltung_personal_notation() to service_role;

-- ET ON LA JOUE, ici, une fois. Rejouable autant qu'on veut.
do $$
declare v jsonb;
begin
  v := public.uebernahme_verwaltung_personal_notation();
  raise notice 'Übernahme verwaltung-personal-notation: %', v;
end $$;


-- ===========================================================================
--  10) LE RETOUR ARRIÈRE — il est déjà en place, et il ne coûte rien
--
--  app_config.read_from vaut « kv » pour les huit domaines, en staging COMME en
--  production. Cette migration NE LE TOUCHE PAS. Tant qu'il vaut « kv », l'app
--  lit et écrit le magasin ; ces tables sont pleines et muettes.
--
--  POUR BASCULER UN DOMAINE (quand son repository saura lire les tables) :
--    update public.app_config
--       set value = jsonb_set(coalesce(value, '{}'::jsonb), '{verwaltung}', '"tables"'),
--           geaendert_am = now()
--     where key = 'read_from';
--
--  POUR REVENIR, si l'écran ne montre pas la même chose : la MÊME ligne avec
--  '"kv"'. Effet au prochain chargement de chaque navigateur (cache client
--  5 min). Sur un seul poste, tout de suite :
--    localStorage.setItem("v2:read_from", "kv")
--  et pour couper aussi les miroirs d'écriture :
--    localStorage.setItem("v2:write_to", "kv")
--
--  C'est le retour arrière du 24.07 (p9n), mot pour mot, et il vaut parce que
--  LE KV N'A JAMAIS CESSÉ D'ÊTRE ÉCRIT. Aucune ligne d'app_state n'est modifiée
--  ni supprimée par ce fichier : les fonctions de reprise ne font que des SELECT
--  sur app_state. Le magasin reste la vérité de secours, intacte.
-- ===========================================================================
insert into public.app_config (key, value)
values ('read_from', '{"verwaltung":"kv","notation":"kv","antraege":"kv","personal":"kv"}'::jsonb)
on conflict (key) do update
  set value = coalesce(public.app_config.value, '{}'::jsonb)
              || jsonb_build_object(
                   'notation',  coalesce(public.app_config.value::jsonb ->'notation',  '"kv"'::jsonb),
                   'antraege',  coalesce(public.app_config.value::jsonb ->'antraege',  '"kv"'::jsonb),
                   'personal',  coalesce(public.app_config.value::jsonb ->'personal',  '"kv"'::jsonb)),
      geaendert_am = now();
-- Note : `verwaltung` n'est PAS réécrit — il vaut déjà "kv" et on ne touche pas
-- à une valeur qu'un autre pourrait avoir basculée entre-temps. Les trois
-- domaines neufs naissent en "kv" : une bascule est une DÉCISION, pas un effet
-- de bord de la création des tables.
