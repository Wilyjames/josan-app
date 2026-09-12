-- =============================================================================
-- 20260912140000_m1_planung_schichten_eigene_tabellen.sql
-- M1 — Le groupe « planung-schichten » quitte le magasin de clefs.
-- =============================================================================
-- Ordre de Wilfrid : « il faut que chaque prossessus a sa propre table » et
-- « il ne doit plus avoir de probleme de collision ».
--
-- LES SEPT COULOIRS DU GROUPE, ET CE QU'ILS SONT AUJOURD'HUI :
--   plan:index            une ligne du magasin porte LA LISTE DE TOUTES LES
--                         SEMAINES, ordre de navigation compris.
--   plan:week:<semaine>   une ligne porte UNE SEMAINE ENTIERE : ses Kästen,
--                         ses sept jours, ses lignes d'hommes, son matériel.
--                         C'est le couloir le plus exposé de l'application :
--                         deux gestes sans aucun rapport — une heure changée
--                         le lundi sur le Kasten A, un nom saisi le vendredi
--                         sur le Kasten C — écrivent la MEME ligne, et le
--                         perdant ne le sait pas.
--   state:conf            une ligne porte TOUTES les confirmations de semaine
--                         de TOUS les hommes, sous « <semaine>_<nom> ».
--   state:conf2           une ligne porte TOUTES les réponses par Schicht de
--                         TOUS les hommes, de TOUTES les semaines.
--   state:erinner         une ligne porte TOUTES les relances, en tableaux
--                         d'horodatages ; l'escalade Teamleiter se calcule sur
--                         la longueur du tableau.
--   state:warueck         une ligne porte TOUS les retours WhatsApp saisis, de
--                         toute l'histoire, décision comprise.
--   state:planungsfaelle  une ligne porte TOUS les conflits de planification.
--
-- CE QUI EXISTE DEJA, ET CE QUI LUI MANQUE :
--   · public.schichten porte déjà la bonne UNITE — une Schicht = un jour d'un
--     Kasten — et sa colonne source_key « plan:<semaine>:b<bloc>:t<jour> » est
--     déjà la clef d'idempotence qu'écrivent planung.js (weekToRows) et cinq
--     modules (planung, bestaetigung, chat, kraftstoff, ln). ELLE NE PORTE PAS
--     TOUT : tout ce que la v1 met dans la cellule (Kunde, Auftrags-Nr, LN,
--     Lohn-Nr, Rechnungs-Nr, Treffpunkt, Ansprechpartner, Projekt-Nr, Share-ID,
--     SAP-Nr, le libellé d'heure, le statut v1 en clair), toutes les LIGNES
--     D'HOMMES du jour et tout le MATERIEL du jour voyagent empilés dans UNE
--     chaîne JSON de la colonne `notiz` (le sidecar « v2kv »). La collision de
--     la semaine a donc été déménagée dans la journée : elle n'a pas disparu.
--   · public.zuweisungen porte l'affectation (Schicht × Mitarbeiter) mais ne
--     sait pas représenter la LIGNE du Kasten : sa place (l'ordre pi), son
--     couple « gemeldet als » / « abgerechnet als » (deux personnes possibles
--     sur une seule ligne), ni une ligne dont le nom n'est pas encore une fiche.
--   · public.material_bewegungen ignore l'unité, l'article, le destinataire et
--     le jour de la mosaïque.
--   · public.planungs_faelle existe mais n'a ni semaine, ni nom, ni Schicht :
--     le miroir state:planungsfaelle ne peut pas y atterrir tel quel.
--
-- CE FICHIER NE BASCULE RIEN. app_config.read_from.planung reste « kv » :
-- l'application continue de lire le magasin. Le déversement et la bascule sont
-- deux gestes séparés, et le second se défait d'une ligne (voir §12).
--
-- Idempotente de bout en bout : create table if not exists, add column if not
-- exists, create or replace, on conflict.
-- =============================================================================


-- ---------------------------------------------------------------------------
-- 1) Enums manquants.
--    Les réponses réutilisent public.zuweisung_status (offen/bestaetigt/
--    pendeln/abgelehnt) et public.bestaetigung_quelle (app/whatsapp) : deux
--    vocabulaires pour la même chose, c'est déjà une collision.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.rueckmeldung_status as enum (
  'offen',        -- saisi par l'Einsatzplaner, RIEN n'est appliqué
  'validiert',    -- décidé par l'Einsatzleiter, appliqué
  'verworfen'     -- décidé par l'Einsatzleiter, rejeté (motif obligatoire)
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.rueckmeldung_umfang as enum (
  'woche',
  'schicht'
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.planungs_fall_quelle as enum (
  'abwesenheit',  -- Zuweisung verte × absence accordée (abwesenheitAbgleichen)
  'whatsapp',
  'konflikt',
  'manuell'
);
exception when duplicate_object then null; end $$;


-- ---------------------------------------------------------------------------
-- 2) Deux helpers d'identité.
--    namens_schluessel reproduit EXACTEMENT src/lib/format.js:81
--    (`clean(x).toLowerCase()` : espaces repliés, bords coupés, minuscules) —
--    c'est la loi du n°345 : « Hans Müller » et « hans  müller » sont le MEME
--    homme, partout. plan_slug reproduit src/lib/format.js:232 (`slug`), pour
--    retrouver la Baustelle sous la clef que l'application écrit déjà.
-- ---------------------------------------------------------------------------
create or replace function public.namens_schluessel(p_name text)
returns text
language sql immutable
as $$
  select lower(btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')))
$$;
grant execute on function public.namens_schluessel(text) to authenticated, service_role;

create or replace function public.plan_slug(p_text text)
returns text
language sql immutable
as $$
  select btrim(
           regexp_replace(
             translate(
               lower(btrim(regexp_replace(coalesce(p_text, ''), '\s+', ' ', 'g'))),
               'àáâãåäèéêëìíîïòóôõöùúûüçñ',
               'aaaaaaeeeeiiiiooooo' || 'uuuucn'),
             '[^a-z0-9]+', '-', 'g'),
           '-')
$$;
grant execute on function public.plan_slug(text) to authenticated, service_role;

-- « Quel est mon nom, tel que le Kasten l'écrit ? » — le pendant de
-- eigene_mitarbeiter_id() pour les tables qui indexent par nom (c'est ce que
-- fait le magasin, et la reprise ne doit pas inventer une identité qu'il n'a
-- jamais eue).
create or replace function public.eigener_namens_schluessel()
returns text
language sql stable
security definer set search_path = public, pg_temp
as $$
  select public.namens_schluessel(m.name)
  from public.mitarbeiter m
  where m.id = public.eigene_mitarbeiter_id()
$$;
grant execute on function public.eigener_namens_schluessel() to authenticated, service_role;


-- ---------------------------------------------------------------------------
-- 3) plan_wochen — remplace plan:index.
--    UNE LIGNE = UNE SEMAINE du planning (son étiquette, son lundi, son rang
--    de navigation). Collision supprimée : créer la semaine 40 et renommer la
--    semaine 12 n'écrivent plus la même ligne. Et une semaine VIDE (créée, pas
--    encore planifiée) existe ici — les Schichten, elles, ne savent pas la
--    représenter, ce qui obligeait listWeeks() à lire les deux mondes.
-- ---------------------------------------------------------------------------
create table if not exists public.plan_wochen (
  id         uuid primary key default gen_random_uuid(),
  tag        text not null unique,        -- « 17.08-23.08.26 » : l'étiquette v1
  monday     date,
  rang       int,                         -- position dans plan:index (ordre voulu)
  source_key text unique,                 -- « plan:week:<tag> »
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.profiles (id),
  deleted_at timestamptz
);
create index if not exists plan_wochen_monday_idx on public.plan_wochen (monday);
create index if not exists plan_wochen_rang_idx on public.plan_wochen (rang);
comment on table public.plan_wochen is
  'Une ligne = une semaine du planning. Remplace plan:index, qui portait la liste entière dans une seule valeur.';


-- ---------------------------------------------------------------------------
-- 4) plan_bloecke — le Kasten.
--    UNE LIGNE = UN KASTEN D'UNE SEMAINE (son adresse, sa Rechnungs-Nr, sa
--    place). Aujourd'hui ces trois champs sont RECOPIES dans le sidecar de
--    CHACUN des sept jours : sept copies d'une même vérité, qu'aucune
--    contrainte ne tient ensemble.
-- ---------------------------------------------------------------------------
create table if not exists public.plan_bloecke (
  id           uuid primary key default gen_random_uuid(),
  woche_id     uuid not null references public.plan_wochen (id) on delete cascade,
  block_index  int not null,
  baustelle_id uuid references public.baustellen (id),
  adresse      text,
  rechnung_nr  text,
  source_key   text unique,               -- « plan:<tag>:b<bi> »
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  created_by   uuid references public.profiles (id),
  unique (woche_id, block_index)
);
create index if not exists plan_bloecke_woche_idx on public.plan_bloecke (woche_id);
create index if not exists plan_bloecke_baustelle_idx on public.plan_bloecke (baustelle_id);


-- ---------------------------------------------------------------------------
-- 5) schichten — la table existe, on lui donne ce qui lui manque.
--    Elle porte déjà l'unité (un jour d'un Kasten) et sa clef source_key. Ce
--    qu'on ajoute, ce sont les CASES DE LA CELLULE, qui vivaient toutes dans
--    la chaîne JSON de `notiz` — donc sans type, sans index, sans droit de
--    colonne, et réécrites en entier par le premier qui touche n'importe
--    laquelle d'entre elles.
--    `notiz` N'EST PAS TOUCHEE : le sidecar reste le filet tant que
--    src/data/repositories/planung.js lit encore `v2kv` (voir §12, REPRISE).
-- ---------------------------------------------------------------------------
alter table public.schichten
  add column if not exists woche_id        uuid references public.plan_wochen (id) on delete cascade,
  add column if not exists block_id        uuid references public.plan_bloecke (id) on delete cascade,
  add column if not exists block_index     int,
  add column if not exists wochentag       int,      -- 0 = lundi … 6 = dimanche
  add column if not exists uhrzeit_text    text,     -- « 07:00 - 15:00 », tel que saisi
  add column if not exists kunde           text,
  add column if not exists auftrag_nr      text,     -- la case « anr » du jour
  add column if not exists ln_nr           text,
  add column if not exists lohn_nr         text,
  add column if not exists rechnung_nr     text,
  add column if not exists treffpunkt      text,
  add column if not exists ansprechpartner text,
  add column if not exists projekt_nr      text,
  add column if not exists share_id        text,
  add column if not exists sap_nr          text,
  add column if not exists status_v1       text,     -- « Erfolgreich », « Problem »… en clair
  add column if not exists kritisch_v1     text;

do $$ begin
  alter table public.schichten
    add constraint schichten_wochentag_bereich check (wochentag is null or wochentag between 0 and 6);
exception when duplicate_object then null; end $$;

create index if not exists schichten_woche_idx on public.schichten (woche_id);
create index if not exists schichten_block_idx on public.schichten (block_id);
create unique index if not exists schichten_woche_block_tag_idx
  on public.schichten (woche_id, block_index, wochentag);

comment on column public.schichten.notiz is
  'Sidecar v1 « v2kv » — CONSERVE tant que planung.js le relit. Les colonnes nommées (kunde, ln_nr, …) et les tables schicht_zeilen / material_bewegungen sont désormais la vérité ; la chaîne JSON est le filet du retour arrière.';
comment on column public.schichten.wochentag is
  '0 = lundi … 6 = dimanche. Avec woche_id et block_index, c''est l''identité métier que source_key écrivait en texte.';


-- ---------------------------------------------------------------------------
-- 6) schicht_zeilen — la ligne d'Einsatz.
--    UNE LIGNE = UN HOMME SUR UN JOUR D'UN KASTEN, à sa place dans le Kasten.
--    Ce que zuweisungen ne sait pas porter, et pourquoi cette table existe à
--    côté d'elle plutôt qu'à sa place :
--      · la PLACE (zeilen_index) : la v1 range les hommes dans un ordre qui
--        est lu à l'écran, et deux lignes du même homme sont légales ;
--      · le COUPLE « gemeldet als » / « abgerechnet als » : deux personnes
--        différentes sur une seule ligne (déclaré au client / payé) —
--        zuweisungen n'a qu'un mitarbeiter_id ;
--      · un nom SANS fiche (saisie libre) : zuweisungen exige une fiche.
--    zuweisung_id relie la ligne à l'affectation v2 quand elle existe ;
--    l'affectation reste la porte des Bestätigungen serveur.
--    Collision supprimée : deux planificateurs qui saisissent deux hommes sur
--    le même jour écrivent deux lignes, plus la même.
-- ---------------------------------------------------------------------------
create table if not exists public.schicht_zeilen (
  id                         uuid primary key default gen_random_uuid(),
  schicht_id                 uuid not null references public.schichten (id) on delete cascade,
  zeilen_index               int not null,
  funktion                   text,
  gemeldet_name              text,
  abgerechnet_name           text,
  gemeldet_mitarbeiter_id    uuid references public.mitarbeiter (id),
  abgerechnet_mitarbeiter_id uuid references public.mitarbeiter (id),
  gemeldet_kv_id             text,   -- « maId » de la v1 : gardé tel quel, jamais deviné
  abgerechnet_kv_id          text,   -- « abMaId »
  mit_auto                   boolean not null default false,
  zuweisung_id               uuid references public.zuweisungen (id) on delete set null,
  source_key                 text unique,   -- « plan:<tag>:b<bi>:t<d>:p<pi> »
  created_at                 timestamptz not null default now(),
  updated_at                 timestamptz not null default now(),
  created_by                 uuid references public.profiles (id),
  unique (schicht_id, zeilen_index)
);
create index if not exists schicht_zeilen_schicht_idx on public.schicht_zeilen (schicht_id);
create index if not exists schicht_zeilen_gemeldet_idx on public.schicht_zeilen (gemeldet_mitarbeiter_id);
create index if not exists schicht_zeilen_abgerechnet_idx on public.schicht_zeilen (abgerechnet_mitarbeiter_id);
create index if not exists schicht_zeilen_gemeldet_name_idx
  on public.schicht_zeilen (public.namens_schluessel(gemeldet_name));
create index if not exists schicht_zeilen_abgerechnet_name_idx
  on public.schicht_zeilen (public.namens_schluessel(abgerechnet_name));
comment on table public.schicht_zeilen is
  'Une ligne = un homme sur un jour d''un Kasten, à sa place. Remplace le tableau « p » du sidecar v2kv, où toutes les lignes du jour vivaient dans une seule chaîne JSON.';


-- ---------------------------------------------------------------------------
-- 7) material_bewegungen — la table existe, il lui manque la mosaïque.
--    Une ligne y est déjà un mouvement ; ce qu'elle perdait, c'est l'unité,
--    l'article, le destinataire, le jour et la place — restés dans le sidecar.
-- ---------------------------------------------------------------------------
alter table public.material_bewegungen
  add column if not exists wochentag       int,
  add column if not exists zeilen_index    int,
  add column if not exists einheit         text,
  add column if not exists artikel_id      text,
  add column if not exists empfaenger_id   text,
  add column if not exists empfaenger_name text,
  add column if not exists source_key      text;
create unique index if not exists material_bewegungen_source_key_idx
  on public.material_bewegungen (source_key);


-- ---------------------------------------------------------------------------
-- 8) schicht_bestaetigungen — remplace state:conf2.
--    UNE LIGNE = LA REPONSE D'UN HOMME SUR UNE SCHICHT, à un instant, avec sa
--    source, son motif, et la VERSION qu'il a confirmée (la règle verte).
--    Collision supprimée, et elle était double : aujourd'hui, la réponse de
--    Hans sur le lundi et celle de Piotr sur le vendredi de la semaine 33
--    réécrivent la MEME valeur que la réponse de n'importe qui sur n'importe
--    quelle semaine — l'application relit l'objet entier, y pose sa case et
--    le repose. Le repository a dû se sérialiser lui-même (seriellesRepository)
--    pour que cinq enregistrements simultanés n'en laissent pas un seul : ce
--    verrou-là devient inutile, la base tient la ligne.
-- ---------------------------------------------------------------------------
create table if not exists public.schicht_bestaetigungen (
  id                uuid primary key default gen_random_uuid(),
  schicht_id        uuid references public.schichten (id) on delete cascade,
  schicht_zeile_id  uuid references public.schicht_zeilen (id) on delete set null,
  zuweisung_id      uuid references public.zuweisungen (id) on delete set null,
  woche_id          uuid references public.plan_wochen (id) on delete cascade,
  woche_tag         text not null,
  namens_schluessel text not null,
  name              text,
  mitarbeiter_id    uuid references public.mitarbeiter (id),
  schicht_key       text not null,        -- « b0:t2:p1 » — l'identité de la cellule
  status            public.zuweisung_status not null default 'offen',
  entschieden_am    timestamptz not null default now(),
  quelle            public.bestaetigung_quelle not null default 'app',
  grund             text,
  fingerprint       text,                 -- « v » : version confirmée (règle verte KV)
  schnappschuss     jsonb,                -- « snap » {d,u,b,t,f}
  stellvertretend   boolean not null default false,
  erfasst_von       text,                 -- qui a signé à la place de qui
  source_key        text unique,          -- « conf2:<tag>_<nom>|<schicht_key> »
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  created_by        uuid references public.profiles (id),
  unique (woche_tag, namens_schluessel, schicht_key)
);
create index if not exists schicht_bestaetigungen_schicht_idx on public.schicht_bestaetigungen (schicht_id);
create index if not exists schicht_bestaetigungen_ma_idx on public.schicht_bestaetigungen (mitarbeiter_id);
create index if not exists schicht_bestaetigungen_woche_idx on public.schicht_bestaetigungen (woche_tag, namens_schluessel);
create index if not exists schicht_bestaetigungen_status_idx on public.schicht_bestaetigungen (status);

-- « Un refus exige son motif » (décision du 09.08). NOT VALID : la règle tient
-- sur tout ce qui s'écrit à partir d'ici, et l'histoire déjà saisie — des
-- refus antérieurs à la règle — se déverse sans être réécrite ni inventée.
do $$ begin
  alter table public.schicht_bestaetigungen
    add constraint schicht_bestaetigung_ablehnung_grund
    check (status <> 'abgelehnt' or nullif(btrim(grund), '') is not null) not valid;
exception when duplicate_object then null; end $$;

comment on table public.schicht_bestaetigungen is
  'Une ligne = la réponse d''un homme sur une Schicht. Remplace state:conf2, qui portait toutes les réponses de tous les hommes de toutes les semaines dans une seule valeur.';


-- ---------------------------------------------------------------------------
-- 9) wochen_bestaetigungen — remplace state:conf (v1) et le « gedeckt » de conf2.
--    UNE LIGNE = LA SEMAINE SIGNEE PAR UN HOMME : quand, par quel canal, et
--    CE QUE LE CLIC A COUVERT (§3.4 : « toute la semaine » ne signe pas pour
--    ce que la Disposition ajoutera demain).
-- ---------------------------------------------------------------------------
create table if not exists public.wochen_bestaetigungen (
  id                  uuid primary key default gen_random_uuid(),
  woche_id            uuid references public.plan_wochen (id) on delete cascade,
  woche_tag           text not null,
  namens_schluessel   text not null,
  name                text,
  mitarbeiter_id      uuid references public.mitarbeiter (id),
  bestaetigt_am       timestamptz,
  quelle              public.bestaetigung_quelle not null default 'app',
  gedeckt_am          timestamptz,
  gedeckte_schluessel text[] not null default '{}',
  source_key          text unique,        -- « conf:<tag>_<nom> »
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  created_by          uuid references public.profiles (id),
  unique (woche_tag, namens_schluessel)
);
create index if not exists wochen_bestaetigungen_ma_idx on public.wochen_bestaetigungen (mitarbeiter_id);
create index if not exists wochen_bestaetigungen_woche_idx on public.wochen_bestaetigungen (woche_id);


-- ---------------------------------------------------------------------------
-- 10) bestaetigung_erinnerungen — remplace state:erinner.
--     UNE LIGNE = UNE RELANCE : une semaine, un homme, un instant.
--     La v1 empile des horodatages dans un tableau et calcule l'escalade sur
--     sa LONGUEUR — c'est ce qui faisait sauter un double-clic de la stufe 1 à
--     la stufe 3 (escalade Teamleiter) pour un homme relancé une seule fois.
--     Le remède vivait dans le code ; ici, c'est une CONTRAINTE UNIQUE :
--     deux relances du même instant ne peuvent plus compter pour deux.
-- ---------------------------------------------------------------------------
create table if not exists public.bestaetigung_erinnerungen (
  id                uuid primary key default gen_random_uuid(),
  woche_id          uuid references public.plan_wochen (id) on delete cascade,
  woche_tag         text not null,
  namens_schluessel text not null,
  name              text,
  mitarbeiter_id    uuid references public.mitarbeiter (id),
  erinnert_am       timestamptz not null,
  erinnert_von      uuid references public.profiles (id),
  kanal             text,
  created_at        timestamptz not null default now(),
  unique (woche_tag, namens_schluessel, erinnert_am)
);
create index if not exists bestaetigung_erinnerungen_woche_idx
  on public.bestaetigung_erinnerungen (woche_tag, namens_schluessel);

-- L'escalade, une seule fois et au même endroit que les données (src/modules/
-- bestaetigung/rueck.js : stufeFuer = min(3, 1 + nombre de relances)).
create or replace function public.bestaetigung_stufe(p_tag text, p_name text)
returns int
language sql stable
security definer set search_path = public, pg_temp
as $$
  select least(3, 1 + count(*))::int
  from public.bestaetigung_erinnerungen e
  where e.woche_tag = p_tag
    and e.namens_schluessel = public.namens_schluessel(p_name)
$$;
grant execute on function public.bestaetigung_stufe(text, text) to authenticated, service_role;


-- ---------------------------------------------------------------------------
-- 11) whatsapp_rueckmeldungen — remplace state:warueck.
--     UNE LIGNE = UN RETOUR SAISI PAR L'EINSATZPLANER, et sa décision.
--     Collision supprimée : deux saisies simultanées ne se recouvrent plus, et
--     la DECISION cesse d'être une simple écriture de clef — elle passe par
--     une permission (voir le trigger ci-dessous), comme le cahier §19 le dit
--     depuis le début : « PRÜFUNG et validation par l'Einsatzleiter ».
-- ---------------------------------------------------------------------------
-- 12.09.2026 — UNE TABLE DE CE NOM EXISTE DEJA, ET SON DESSIN EST AUTRE.
--  Celle du 17.07 porte (zuweisung_id, antwort::whatsapp_antwort, zeitpunkt,
--  notiz, erfasst_von::uuid, validiert_von, validiert_am, angewendet::bool).
--  Le dessin d'ici en attend d'autres, et de types incompatibles : `antwort`
--  y est un `zuweisung_status`, `angewendet` un `jsonb`, `erfasst_von` un
--  texte. Aucun ALTER ne reconcilie cela.
--  MESURE FAITE AVANT D'ECRIRE CES LIGNES : la table porte ZERO ligne, et
--  aucun fichier de src/ ne la nomme. Elle a ete posee pour le monde des
--  `zuweisungen` et n'a jamais servi.
--  ON NE DETRUIT RIEN POUR AUTANT : elle est mise de cote sous son nom
--  d'origine et sa date. Si quelqu'un la reclame, elle est la, intacte.
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'whatsapp_rueckmeldungen'
               and column_name = 'zuweisung_id')
     and not exists (select 1 from information_schema.tables
             where table_schema = 'public' and table_name = 'whatsapp_rueckmeldungen_17_07') then
    alter table public.whatsapp_rueckmeldungen rename to whatsapp_rueckmeldungen_17_07;
  end if;
end $$;

create table if not exists public.whatsapp_rueckmeldungen (
  id                uuid primary key default gen_random_uuid(),
  kv_id             text unique,          -- « wr-… » de la v1 : idempotence de la reprise
  woche_id          uuid references public.plan_wochen (id) on delete set null,
  woche_tag         text not null,
  namens_schluessel text not null,
  name              text,
  mitarbeiter_id    uuid references public.mitarbeiter (id),
  umfang            public.rueckmeldung_umfang not null default 'woche',
  schicht_key       text,
  schicht_id        uuid references public.schichten (id) on delete set null,
  antwort           public.zuweisung_status not null,
  grund             text,
  quelle            public.bestaetigung_quelle not null default 'whatsapp',
  empfangen_am      timestamptz not null,   -- l'instant où le MA l'a dite (last-write-wins)
  erfasst_von       text,
  erfasst_am        timestamptz not null default now(),
  status            public.rueckmeldung_status not null default 'offen',
  entschieden_von   text,
  entschieden_am    timestamptz,
  entscheid_grund   text,
  angewendet        jsonb not null default '[]'::jsonb,
  uebersprungen     jsonb not null default '[]'::jsonb,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  created_by        uuid references public.profiles (id),
  constraint rueckmeldung_antwort_zweiwertig
    check (antwort in ('bestaetigt', 'abgelehnt')),
  constraint rueckmeldung_umfang_schicht
    check (umfang = 'woche' or nullif(btrim(schicht_key), '') is not null)
);
create index if not exists whatsapp_rueckmeldungen_woche_idx
  on public.whatsapp_rueckmeldungen (woche_tag, namens_schluessel);
create index if not exists whatsapp_rueckmeldungen_status_idx
  on public.whatsapp_rueckmeldungen (status);
create index if not exists whatsapp_rueckmeldungen_ma_idx
  on public.whatsapp_rueckmeldungen (mitarbeiter_id);

-- Même règle que le refus : jeter la parole d'un Mitarbeiter se motive.
do $$ begin
  alter table public.whatsapp_rueckmeldungen
    add constraint rueckmeldung_verwerfen_grund
    check (status <> 'verworfen' or nullif(btrim(entscheid_grund), '') is not null) not valid;
exception when duplicate_object then null; end $$;


-- ---------------------------------------------------------------------------
-- 11 bis) planungs_faelle — la table existe, il lui manque le dossier.
--     Ce qu'on ajoute est exactement ce que le miroir KV portait et qu'elle ne
--     savait pas recevoir : la semaine, l'homme, la Schicht, le jour, la
--     source. L'INDEX PARTIEL en fin de bloc met en base la déduplication que
--     abwesenheitAbgleichen fait aujourd'hui à la main (un cas OUVERT par
--     semaine × homme × Schicht) : deux passages simultanés ne peuvent plus
--     ouvrir deux fois le même dossier.
-- ---------------------------------------------------------------------------
alter table public.planungs_faelle
  add column if not exists kv_id             text,
  add column if not exists woche_id          uuid references public.plan_wochen (id) on delete set null,
  add column if not exists woche_tag         text,
  add column if not exists namens_schluessel text,
  add column if not exists name              text,
  add column if not exists mitarbeiter_id    uuid references public.mitarbeiter (id),
  add column if not exists schicht_key       text,
  add column if not exists schicht_id        uuid references public.schichten (id) on delete set null,
  add column if not exists wochentag         int,
  add column if not exists quelle            public.planungs_fall_quelle not null default 'manuell',
  add column if not exists created_by        uuid references public.profiles (id);

create unique index if not exists planungs_faelle_kv_id_idx on public.planungs_faelle (kv_id);
create index if not exists planungs_faelle_woche_idx on public.planungs_faelle (woche_tag, namens_schluessel);
create unique index if not exists planungs_faelle_offen_abwesenheit_idx
  on public.planungs_faelle (woche_tag, namens_schluessel, schicht_key)
  where status = 'offen' and quelle = 'abwesenheit';


-- ---------------------------------------------------------------------------
-- 12) Droits de colonne — les nouvelles cases entrent dans les familles.
--     La grande fonction pruefe_spalten_rechte() n'est PAS réécrite (elle a
--     trois tables et vingt contrôles ; la réécrire pour ajouter des cases,
--     c'est risquer les vingt). Un second trigger, additif, porte les
--     nouvelles colonnes — et les techniques (woche_id, block_id, source_key)
--     restent fermées aux clients, comme version et created_by.
-- ---------------------------------------------------------------------------
create or replace function public.pruefe_spalten_rechte_plan_zusatz()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_rolle text := public.jwt_rolle();
begin
  if coalesce(current_setting('josan.intern', true), '') = 'on' then
    return new;
  end if;
  if v_rolle is null then
    return new;
  end if;

  if new.woche_id is distinct from old.woche_id
     or new.block_id is distinct from old.block_id then
    raise exception 'Technische Spalten von »schichten« sind für Clients gesperrt'
      using errcode = '42501';
  end if;

  -- La colonne dédiée du LN-Manager (roles.js, 19.07) : ln/lo et re, et rien
  -- d'autre. C'est la règle que le repository applique déjà à la frontière ;
  -- ici elle tient aussi pour une écriture REST directe.
  perform public.spalte_pruefen(v_rolle, 'ln', new.ln_nr   is distinct from old.ln_nr);
  perform public.spalte_pruefen(v_rolle, 'ln', new.lohn_nr is distinct from old.lohn_nr);
  perform public.spalte_pruefen(v_rolle, 're', new.rechnung_nr is distinct from old.rechnung_nr);

  perform public.spalte_pruefen(v_rolle, 'kunde', new.kunde           is distinct from old.kunde);
  perform public.spalte_pruefen(v_rolle, 'kunde', new.auftrag_nr      is distinct from old.auftrag_nr);
  perform public.spalte_pruefen(v_rolle, 'kunde', new.treffpunkt      is distinct from old.treffpunkt);
  perform public.spalte_pruefen(v_rolle, 'kunde', new.ansprechpartner is distinct from old.ansprechpartner);

  perform public.spalte_pruefen(v_rolle, 'nummern', new.projekt_nr is distinct from old.projekt_nr);
  perform public.spalte_pruefen(v_rolle, 'nummern', new.share_id   is distinct from old.share_id);
  perform public.spalte_pruefen(v_rolle, 'nummern', new.sap_nr     is distinct from old.sap_nr);

  perform public.spalte_pruefen(v_rolle, 'kasten',   new.block_index  is distinct from old.block_index);
  perform public.spalte_pruefen(v_rolle, 'kasten',   new.wochentag    is distinct from old.wochentag);
  perform public.spalte_pruefen(v_rolle, 'uhrzeit',  new.uhrzeit_text is distinct from old.uhrzeit_text);
  perform public.spalte_pruefen(v_rolle, 'status',   new.status_v1    is distinct from old.status_v1);
  perform public.spalte_pruefen(v_rolle, 'kritisch', new.kritisch_v1  is distinct from old.kritisch_v1);

  return new;
end $$;

drop trigger if exists trg_01_spalten_check_zusatz on public.schichten;
create trigger trg_01_spalten_check_zusatz before update on public.schichten
  for each row execute function public.pruefe_spalten_rechte_plan_zusatz();

-- Les trois familles neuves vont aux mêmes rôles que les cases voisines.
insert into public.plan_spalten_rechte (rolle, spalte, darf_schreiben)
select r.rolle, s.spalte, true
from (values
  ('administrator'::public.rolle),
  ('geschaeftsfuehrung'::public.rolle),
  ('teamleiter'::public.rolle),
  ('einsatzplaner'::public.rolle),
  ('einsatzleiter'::public.rolle)
) as r (rolle)
cross join (values ('kunde'), ('nummern'), ('kasten')) as s (spalte)
on conflict do nothing;

-- Décider d'un retour WhatsApp est un acte de l'Einsatzleitung, pas une
-- écriture de plus.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'rueckmeldung.entscheiden'),
  ('geschaeftsfuehrung', 'rueckmeldung.entscheiden'),
  ('einsatzleiter',      'rueckmeldung.entscheiden')
on conflict do nothing;

create or replace function public.rueckmeldung_entscheid_schutz()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if coalesce(current_setting('josan.intern', true), '') = 'on' then
    return new;
  end if;
  if public.jwt_rolle() is null then
    return new;
  end if;
  if new.status is distinct from old.status and not public.authorize('rueckmeldung.entscheiden') then
    raise exception 'Über eine WhatsApp-Rückmeldung entscheidet die Einsatzleitung'
      using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists trg_00_entscheid_schutz on public.whatsapp_rueckmeldungen;
create trigger trg_00_entscheid_schutz before update on public.whatsapp_rueckmeldungen
  for each row execute function public.rueckmeldung_entscheid_schutz();


-- ---------------------------------------------------------------------------
-- 13) Triggers techniques : created_by, updated_at, audit.
--     Chaque table neuve laisse sa ligne au registre, comme les tables P1/P3.
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'plan_wochen', 'plan_bloecke', 'schicht_zeilen', 'schicht_bestaetigungen',
    'wochen_bestaetigungen', 'whatsapp_rueckmeldungen'
  ] loop
    execute format('drop trigger if exists trg_04_created_by on public.%I', t);
    execute format('create trigger trg_04_created_by before insert on public.%I
                      for each row execute function public.erzwinge_created_by()', t);
    execute format('drop trigger if exists trg_90_updated_at on public.%I', t);
    execute format('create trigger trg_90_updated_at before update on public.%I
                      for each row execute function public.setze_updated_at()', t);
  end loop;

  foreach t in array array[
    'plan_wochen', 'plan_bloecke', 'schicht_zeilen', 'schicht_bestaetigungen',
    'wochen_bestaetigungen', 'bestaetigung_erinnerungen', 'whatsapp_rueckmeldungen'
  ] loop
    execute format('drop trigger if exists trg_99_audit on public.%I', t);
    execute format('create trigger trg_99_audit after insert or update or delete on public.%I
                      for each row execute function public.audit_zeile()', t);
  end loop;
end $$;


-- ---------------------------------------------------------------------------
-- 14) RLS — deny by default, puis les mêmes juges que le planning existant.
--     plan.select / plan.write / plan.anlegen pour la Disposition ;
--     le Mitarbeiter voit et répond pour LUI, jamais pour un autre.
-- ---------------------------------------------------------------------------
alter table public.plan_wochen               enable row level security;
alter table public.plan_bloecke              enable row level security;
alter table public.schicht_zeilen            enable row level security;
alter table public.schicht_bestaetigungen    enable row level security;
alter table public.wochen_bestaetigungen     enable row level security;
alter table public.bestaetigung_erinnerungen enable row level security;
alter table public.whatsapp_rueckmeldungen   enable row level security;

-- « Cette ligne est-elle la mienne ? » — une seule définition, six policies.
create or replace function public.ist_eigener_name(p_namens_schluessel text, p_mitarbeiter uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select (p_mitarbeiter is not null and p_mitarbeiter = public.eigene_mitarbeiter_id())
      or (p_namens_schluessel is not null and p_namens_schluessel = public.eigener_namens_schluessel())
$$;
grant execute on function public.ist_eigener_name(text, uuid) to authenticated, service_role;

-- plan_wochen : la navigation est commune à qui voit le planning.
drop policy if exists plan_wochen_select on public.plan_wochen;
create policy plan_wochen_select on public.plan_wochen
  for select to authenticated
  using ((select public.authorize('plan.select')));
drop policy if exists plan_wochen_insert on public.plan_wochen;
create policy plan_wochen_insert on public.plan_wochen
  for insert to authenticated
  with check ((select public.authorize('plan.anlegen')));
drop policy if exists plan_wochen_update on public.plan_wochen;
create policy plan_wochen_update on public.plan_wochen
  for update to authenticated
  using ((select public.authorize('plan.write')))
  with check ((select public.authorize('plan.write')));
drop policy if exists plan_wochen_delete on public.plan_wochen;
create policy plan_wochen_delete on public.plan_wochen
  for delete to authenticated
  using ((select public.authorize('plan.anlegen')));

-- plan_bloecke : même juge que les Baustellen du planning.
drop policy if exists plan_bloecke_select on public.plan_bloecke;
create policy plan_bloecke_select on public.plan_bloecke
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or public.hat_zuweisung_auf_baustelle(baustelle_id)
  );
drop policy if exists plan_bloecke_insert on public.plan_bloecke;
create policy plan_bloecke_insert on public.plan_bloecke
  for insert to authenticated
  with check ((select public.authorize('plan.anlegen')));
drop policy if exists plan_bloecke_update on public.plan_bloecke;
create policy plan_bloecke_update on public.plan_bloecke
  for update to authenticated
  using ((select public.authorize('plan.write')))
  with check ((select public.authorize('plan.write')));
drop policy if exists plan_bloecke_delete on public.plan_bloecke;
create policy plan_bloecke_delete on public.plan_bloecke
  for delete to authenticated
  using ((select public.authorize('plan.anlegen')));

-- schicht_zeilen : la Disposition, l'homme nommé dessus, et l'équipe du jour.
drop policy if exists schicht_zeilen_select on public.schicht_zeilen;
create policy schicht_zeilen_select on public.schicht_zeilen
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or gemeldet_mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    or abgerechnet_mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    or public.namens_schluessel(gemeldet_name) = (select public.eigener_namens_schluessel())
    or public.namens_schluessel(abgerechnet_name) = (select public.eigener_namens_schluessel())
    or public.ist_im_gleichen_schicht(schicht_id)
  );
drop policy if exists schicht_zeilen_insert on public.schicht_zeilen;
create policy schicht_zeilen_insert on public.schicht_zeilen
  for insert to authenticated
  with check ((select public.authorize('plan.anlegen')));
drop policy if exists schicht_zeilen_update on public.schicht_zeilen;
create policy schicht_zeilen_update on public.schicht_zeilen
  for update to authenticated
  using ((select public.authorize('plan.write')))
  with check ((select public.authorize('plan.write')));
drop policy if exists schicht_zeilen_delete on public.schicht_zeilen;
create policy schicht_zeilen_delete on public.schicht_zeilen
  for delete to authenticated
  using ((select public.authorize('plan.anlegen')));

-- schicht_bestaetigungen : l'homme répond POUR LUI ; la Disposition
-- stellvertretend. C'est la frontière que le repository pose déjà en JS —
-- posée ici, elle tient aussi pour un appel REST direct.
drop policy if exists schicht_bestaetigungen_select on public.schicht_bestaetigungen;
create policy schicht_bestaetigungen_select on public.schicht_bestaetigungen
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or public.ist_eigener_name(namens_schluessel, mitarbeiter_id)
  );
drop policy if exists schicht_bestaetigungen_insert on public.schicht_bestaetigungen;
create policy schicht_bestaetigungen_insert on public.schicht_bestaetigungen
  for insert to authenticated
  with check (
    (select public.authorize('plan.write'))
    or (public.ist_eigener_name(namens_schluessel, mitarbeiter_id) and not stellvertretend)
  );
drop policy if exists schicht_bestaetigungen_update on public.schicht_bestaetigungen;
create policy schicht_bestaetigungen_update on public.schicht_bestaetigungen
  for update to authenticated
  using (
    (select public.authorize('plan.write'))
    or public.ist_eigener_name(namens_schluessel, mitarbeiter_id)
  )
  with check (
    (select public.authorize('plan.write'))
    or (public.ist_eigener_name(namens_schluessel, mitarbeiter_id) and not stellvertretend)
  );
drop policy if exists schicht_bestaetigungen_delete on public.schicht_bestaetigungen;
create policy schicht_bestaetigungen_delete on public.schicht_bestaetigungen
  for delete to authenticated
  using ((select public.authorize('plan.anlegen')));

-- wochen_bestaetigungen : même règle.
drop policy if exists wochen_bestaetigungen_select on public.wochen_bestaetigungen;
create policy wochen_bestaetigungen_select on public.wochen_bestaetigungen
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or public.ist_eigener_name(namens_schluessel, mitarbeiter_id)
  );
drop policy if exists wochen_bestaetigungen_schreiben on public.wochen_bestaetigungen;
create policy wochen_bestaetigungen_schreiben on public.wochen_bestaetigungen
  for all to authenticated
  using (
    (select public.authorize('plan.write'))
    or public.ist_eigener_name(namens_schluessel, mitarbeiter_id)
  )
  with check (
    (select public.authorize('plan.write'))
    or public.ist_eigener_name(namens_schluessel, mitarbeiter_id)
  );

-- bestaetigung_erinnerungen : l'homme LIT qu'on l'a relancé (c'est de lui
-- qu'il s'agit) ; il ne se relance pas lui-même.
drop policy if exists bestaetigung_erinnerungen_select on public.bestaetigung_erinnerungen;
create policy bestaetigung_erinnerungen_select on public.bestaetigung_erinnerungen
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or public.ist_eigener_name(namens_schluessel, mitarbeiter_id)
  );
drop policy if exists bestaetigung_erinnerungen_schreiben on public.bestaetigung_erinnerungen;
create policy bestaetigung_erinnerungen_schreiben on public.bestaetigung_erinnerungen
  for all to authenticated
  using ((select public.authorize('plan.write')))
  with check ((select public.authorize('plan.write')));

-- whatsapp_rueckmeldungen : la Disposition saisit, l'homme voit ce qu'on a
-- écrit en son nom, l'Einsatzleitung seule décide (trigger trg_00).
drop policy if exists whatsapp_rueckmeldungen_select on public.whatsapp_rueckmeldungen;
create policy whatsapp_rueckmeldungen_select on public.whatsapp_rueckmeldungen
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or public.ist_eigener_name(namens_schluessel, mitarbeiter_id)
  );
drop policy if exists whatsapp_rueckmeldungen_insert on public.whatsapp_rueckmeldungen;
create policy whatsapp_rueckmeldungen_insert on public.whatsapp_rueckmeldungen
  for insert to authenticated
  with check ((select public.authorize('plan.write')));
drop policy if exists whatsapp_rueckmeldungen_update on public.whatsapp_rueckmeldungen;
create policy whatsapp_rueckmeldungen_update on public.whatsapp_rueckmeldungen
  for update to authenticated
  using ((select public.authorize('plan.write')))
  with check ((select public.authorize('plan.write')));
drop policy if exists whatsapp_rueckmeldungen_delete on public.whatsapp_rueckmeldungen;
create policy whatsapp_rueckmeldungen_delete on public.whatsapp_rueckmeldungen
  for delete to authenticated
  using ((select public.authorize('plan.anlegen')));


-- ---------------------------------------------------------------------------
-- 15) GRANTs — comme sur le reste du socle : les privilèges SQL restent larges
--     pour authenticated, c'est la RLS qui fait autorité. anon : rien.
-- ---------------------------------------------------------------------------
grant select, insert, update, delete on
  public.plan_wochen,
  public.plan_bloecke,
  public.schicht_zeilen,
  public.schicht_bestaetigungen,
  public.wochen_bestaetigungen,
  public.bestaetigung_erinnerungen,
  public.whatsapp_rueckmeldungen
to authenticated;

grant all on
  public.plan_wochen,
  public.plan_bloecke,
  public.schicht_zeilen,
  public.schicht_bestaetigungen,
  public.wochen_bestaetigungen,
  public.bestaetigung_erinnerungen,
  public.whatsapp_rueckmeldungen
to service_role;

revoke all on
  public.plan_wochen,
  public.plan_bloecke,
  public.schicht_zeilen,
  public.schicht_bestaetigungen,
  public.wochen_bestaetigungen,
  public.bestaetigung_erinnerungen,
  public.whatsapp_rueckmeldungen
from anon;


-- =============================================================================
-- 16) LA REPRISE — le contenu des sept clefs se déverse dans les tables.
--     Tout est là, dans la même base : app_state.value est du JSON en texte.
--     Les fonctions sont IDEMPOTENTES (on conflict do update / do nothing) :
--     on peut les rejouer autant qu'on veut, y compris pendant que
--     l'application continue d'écrire le magasin.
--     Elles ne sont exécutables QUE par service_role : la reprise n'est pas
--     un geste d'écran.
-- =============================================================================
create or replace function public.kv_json(p_key text)
returns jsonb
language sql stable
security definer set search_path = public, pg_temp
as $$
  select case when nullif(btrim(a.value), '') is null then null
              else a.value::jsonb end
  from public.app_state a where a.key = p_key
$$;
revoke execute on function public.kv_json(text) from public;
grant execute on function public.kv_json(text) to service_role;

-- 16.1) plan:index → plan_wochen (l'ordre de navigation devient le rang).
create or replace function public.uebernahme_plan_index()
returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_idx jsonb; v_n int := 0;
begin
  perform set_config('josan.intern', 'on', true);
  v_idx := public.kv_json('plan:index');
  if v_idx is null or jsonb_typeof(v_idx) <> 'array' then
    perform set_config('josan.intern', '', true);
    return 0;
  end if;
  insert into public.plan_wochen as w (tag, rang, source_key)
  select btrim(e.value::jsonb #>> '{}'), (e.ordinality - 1)::int,
         'plan:week:' || btrim(e.value::jsonb #>> '{}')
  from jsonb_array_elements(v_idx) with ordinality as e (value, ordinality)
  where jsonb_typeof(e.value::jsonb) = 'string'
    and nullif(btrim(e.value::jsonb #>> '{}'), '') is not null
  on conflict (tag) do update
    set rang = excluded.rang,
        source_key = coalesce(w.source_key, excluded.source_key),
        updated_at = now();
  get diagnostics v_n = row_count;
  perform set_config('josan.intern', '', true);
  return v_n;
end $$;

-- 16.2) plan:week:<tag> → plan_wochen + plan_bloecke + schichten (colonnes
--       nommées) + schicht_zeilen + material_bewegungen.
--       Les formes lues sont celles de packWeek (src/lib/woche.js:206) :
--         blocks[].a  adresse · .rn Rechnungs-Nr · .t[7] titres
--         blocks[].d[jour] = [uhrzeit,kunde,anr,ln,lo,re,status,kritisch,
--                             tp,ap,pnr,shareId,sap]
--         blocks[].p[ligne][jour] = [funktion,gemeldet,abgerechnet,auto,
--                                    maId,abMaId]
--         blocks[].m[] = [tag,name,menge,status,standort,
--                         artikelId,empfaengerId,empfaenger,einheit]
create or replace function public.uebernahme_plan_woche(p_tag text)
returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_w      jsonb;
  v_woche  uuid;
  v_monday date;
  v_bi     int;
  v_blk    jsonb;
  v_block  uuid;
  v_bst    uuid;
  v_bstkey text;
  v_titel  text;
  v_d      int;
  v_tagj   jsonb;
  v_tagtit text;
  v_uhr    text;
  v_hm     text[];
  v_von    time;
  v_bis    time;
  v_belegt boolean;
  v_sid    uuid;
  v_pi     int;
  v_pz     jsonb;
  v_mi     int;
  v_mat    jsonb;
  v_kat    uuid;
  v_n      int := 0;
begin
  perform set_config('josan.intern', 'on', true);
  v_w := public.kv_json('plan:week:' || p_tag);
  if v_w is null or jsonb_typeof(v_w) <> 'object' then
    perform set_config('josan.intern', '', true);
    return 0;
  end if;

  begin
    v_monday := (nullif(v_w ->> 'monday', ''))::timestamptz::date;
  exception when others then v_monday := null;
  end;

  insert into public.plan_wochen as w (tag, monday, source_key)
  values (p_tag, v_monday, 'plan:week:' || p_tag)
  on conflict (tag) do update
    set monday = coalesce(excluded.monday, w.monday), updated_at = now()
  returning w.id into v_woche;

  -- Sans lundi, la semaine n'a pas de dates : weekToRows la refuse déjà. On
  -- garde la semaine (elle existe dans la navigation) et on s'arrête là.
  if v_monday is null then
    perform set_config('josan.intern', '', true);
    return 0;
  end if;

  for v_bi, v_blk in
    select (o.ordinality - 1)::int, o.value
    from jsonb_array_elements(public.als_array(v_w -> 'blocks')) with ordinality as o (value, ordinality)
  loop
    if jsonb_typeof(v_blk) <> 'object' then continue; end if;

    select btrim(t.value::jsonb #>> '{}') into v_titel
    from jsonb_array_elements(public.als_array(v_blk -> 't')) as t
    where jsonb_typeof(t.value::jsonb) = 'string'
      and nullif(btrim(t.value::jsonb #>> '{}'), '') is not null
    limit 1;

    -- 12.09.2026 — UN CHANTIER EST SON NOM, PAS SON ADRESSE (migration
    --  20260912300000). Cette ligne prenait l'adresse d'abord ; or l'adresse
    --  est facultative dans le plan. Le meme chantier planifie deux fois, une
    --  avec adresse et une sans, devenait DEUX chantiers, et les trente-trois
    --  tables qui pointent ici se partageaient entre les deux. Mesure faite
    --  avant correction : cinq lignes pour quatre chantiers.
    v_bstkey := public.baustelle_schluessel(v_titel, v_blk ->> 'a');
    if v_bstkey = 'bst:ohne-namen' then
      v_bstkey := 'bst:woche-' || p_tag || '-b' || v_bi;
    end if;

    insert into public.baustellen as b (source_key, name, adresse, auftrag_nr)
    values (v_bstkey,
            coalesce(nullif(v_titel, ''), nullif(btrim(coalesce(v_blk ->> 'a', '')), ''),
                     'Baustelle ' || p_tag || ' #' || (v_bi + 1)),
            nullif(btrim(coalesce(v_blk ->> 'a', '')), ''),
            nullif(btrim(coalesce(v_blk ->> 'rn', '')), ''))
    on conflict (source_key) do update set updated_at = now()
    returning b.id into v_bst;

    insert into public.plan_bloecke as pb (woche_id, block_index, baustelle_id, adresse, rechnung_nr, source_key)
    values (v_woche, v_bi, v_bst,
            nullif(btrim(coalesce(v_blk ->> 'a', '')), ''),
            nullif(btrim(coalesce(v_blk ->> 'rn', '')), ''),
            'plan:' || p_tag || ':b' || v_bi)
    on conflict (source_key) do update
      set woche_id = excluded.woche_id, block_index = excluded.block_index,
          baustelle_id = excluded.baustelle_id, adresse = excluded.adresse,
          rechnung_nr = excluded.rechnung_nr, updated_at = now()
    returning pb.id into v_block;

    for v_d in 0..6 loop
      v_tagj   := coalesce((v_blk -> 'd') -> v_d, 'null'::jsonb);
      v_tagtit := btrim(coalesce((v_blk -> 't') ->> v_d, ''));
      v_uhr    := btrim(coalesce(v_tagj ->> 0, ''));

      v_belegt := nullif(v_uhr, '') is not null
        or nullif(btrim(coalesce(v_tagj ->> 1, '')), '') is not null
        or nullif(btrim(coalesce(v_tagj ->> 2, '')), '') is not null
        or nullif(v_tagtit, '') is not null
        or exists (
          select 1 from jsonb_array_elements(public.als_array(v_blk -> 'p')) as pp
          where jsonb_typeof(pp.value::jsonb -> v_d) = 'array'
            and (nullif(btrim(coalesce(pp.value::jsonb -> v_d ->> 0, '')), '') is not null
              or nullif(btrim(coalesce(pp.value::jsonb -> v_d ->> 1, '')), '') is not null
              or nullif(btrim(coalesce(pp.value::jsonb -> v_d ->> 2, '')), '') is not null
              or nullif(btrim(coalesce(pp.value::jsonb -> v_d ->> 3, '')), '') is not null))
        or exists (
          select 1 from jsonb_array_elements(public.als_array(v_blk -> 'm')) as mm
          where coalesce(mm.value::jsonb ->> 0, '') ~ '^[0-9]+$'
            and (mm.value::jsonb ->> 0)::int = v_d);

      if not v_belegt then continue; end if;

      v_hm  := array(select m[1] from regexp_matches(v_uhr, '([0-9]{1,2}:[0-9]{2})', 'g') as m);
      v_von := case when coalesce(array_length(v_hm, 1), 0) >= 1 then v_hm[1]::time else null end;
      v_bis := case when coalesce(array_length(v_hm, 1), 0) >= 2 then v_hm[2]::time else null end;

      insert into public.schichten as s (
        source_key, baustelle_id, datum, von, bis, typ, status, kritisch,
        woche_id, block_id, block_index, wochentag, uhrzeit_text,
        kunde, auftrag_nr, ln_nr, lohn_nr, rechnung_nr,
        treffpunkt, ansprechpartner, projekt_nr, share_id, sap_nr,
        status_v1, kritisch_v1)
      values (
        'plan:' || p_tag || ':b' || v_bi || ':t' || v_d,
        v_bst, v_monday + v_d, v_von, v_bis, nullif(v_tagtit, ''),
        (case btrim(coalesce(v_tagj ->> 6, ''))
           when 'Erfolgreich'                then 'abgeschlossen'
           when 'Ausfallschicht bezahlt'     then 'ausfall_bezahlt'
           when 'Ausfallschicht unbezahlt'   then 'ausfall_unbezahlt'
           when 'Storniert'                  then 'storniert'
           else 'geplant' end)::public.schicht_status,
        upper(btrim(coalesce(v_tagj ->> 7, ''))) = 'JA',
        v_woche, v_block, v_bi, v_d, nullif(v_uhr, ''),
        nullif(btrim(coalesce(v_tagj ->> 1, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 2, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 3, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 4, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 5, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 8, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 9, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 10, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 11, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 12, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 6, '')), ''),
        nullif(btrim(coalesce(v_tagj ->> 7, '')), ''))
      on conflict (source_key) do update set
        baustelle_id = excluded.baustelle_id, datum = excluded.datum,
        von = excluded.von, bis = excluded.bis, typ = excluded.typ,
        status = excluded.status, kritisch = excluded.kritisch,
        woche_id = excluded.woche_id, block_id = excluded.block_id,
        block_index = excluded.block_index, wochentag = excluded.wochentag,
        uhrzeit_text = excluded.uhrzeit_text, kunde = excluded.kunde,
        auftrag_nr = excluded.auftrag_nr, ln_nr = excluded.ln_nr,
        lohn_nr = excluded.lohn_nr, rechnung_nr = excluded.rechnung_nr,
        treffpunkt = excluded.treffpunkt, ansprechpartner = excluded.ansprechpartner,
        projekt_nr = excluded.projekt_nr, share_id = excluded.share_id,
        sap_nr = excluded.sap_nr, status_v1 = excluded.status_v1,
        kritisch_v1 = excluded.kritisch_v1, updated_at = now()
        -- notiz N'EST PAS TOUCHEE : le sidecar v2kv reste le filet du retour
        -- arrière tant que planung.js le relit (readWeekTables/rowsToWeek).
      returning s.id into v_sid;
      v_n := v_n + 1;

      for v_pi, v_pz in
        select (o.ordinality - 1)::int, o.value::jsonb -> v_d
        from jsonb_array_elements(public.als_array(v_blk -> 'p')) with ordinality as o (value, ordinality)
      loop
        if jsonb_typeof(v_pz) <> 'array' then continue; end if;
        if nullif(btrim(coalesce(v_pz ->> 0, '')), '') is null
           and nullif(btrim(coalesce(v_pz ->> 1, '')), '') is null
           and nullif(btrim(coalesce(v_pz ->> 2, '')), '') is null
           and nullif(btrim(coalesce(v_pz ->> 3, '')), '') is null then
          continue;
        end if;

        insert into public.schicht_zeilen as z (
          schicht_id, zeilen_index, funktion, gemeldet_name, abgerechnet_name,
          gemeldet_mitarbeiter_id, abgerechnet_mitarbeiter_id,
          gemeldet_kv_id, abgerechnet_kv_id, mit_auto, source_key)
        values (
          v_sid, v_pi,
          nullif(btrim(coalesce(v_pz ->> 0, '')), ''),
          nullif(btrim(coalesce(v_pz ->> 1, '')), ''),
          nullif(btrim(coalesce(v_pz ->> 2, '')), ''),
          (select m.id from public.mitarbeiter m
            where public.namens_schluessel(m.name) = public.namens_schluessel(v_pz ->> 1)
              and m.deleted_at is null limit 1),
          (select m.id from public.mitarbeiter m
            where public.namens_schluessel(m.name) = public.namens_schluessel(v_pz ->> 2)
              and m.deleted_at is null limit 1),
          nullif(btrim(coalesce(v_pz ->> 4, '')), ''),
          nullif(btrim(coalesce(v_pz ->> 5, '')), ''),
          upper(btrim(coalesce(v_pz ->> 3, ''))) in ('X', 'JA', 'TRUE', '1'),
          'plan:' || p_tag || ':b' || v_bi || ':t' || v_d || ':p' || v_pi)
        on conflict (source_key) do update set
          schicht_id = excluded.schicht_id, zeilen_index = excluded.zeilen_index,
          funktion = excluded.funktion, gemeldet_name = excluded.gemeldet_name,
          abgerechnet_name = excluded.abgerechnet_name,
          gemeldet_mitarbeiter_id = excluded.gemeldet_mitarbeiter_id,
          abgerechnet_mitarbeiter_id = excluded.abgerechnet_mitarbeiter_id,
          gemeldet_kv_id = excluded.gemeldet_kv_id,
          abgerechnet_kv_id = excluded.abgerechnet_kv_id,
          mit_auto = excluded.mit_auto, updated_at = now();
      end loop;

      for v_mi, v_mat in
        select (o.ordinality - 1)::int, o.value
        from jsonb_array_elements(public.als_array(v_blk -> 'm')) with ordinality as o (value, ordinality)
      loop
        if jsonb_typeof(v_mat) <> 'array' then continue; end if;
        if not (coalesce(v_mat ->> 0, '') ~ '^[0-9]+$') then continue; end if;
        if (v_mat ->> 0)::int <> v_d then continue; end if;
        if nullif(btrim(coalesce(v_mat ->> 1, '')), '') is null then continue; end if;

        insert into public.material_katalog as k (name)
        values (btrim(v_mat ->> 1))
        on conflict (name) do update set updated_at = now()
        returning k.id into v_kat;

        insert into public.material_bewegungen as mb (
          material_id, schicht_id, baustelle_id, richtung, menge, status, standort,
          wochentag, zeilen_index, einheit, artikel_id, empfaenger_id, empfaenger_name,
          source_key)
        values (
          v_kat, v_sid, v_bst, 'hin',
          case when btrim(coalesce(v_mat ->> 2, '')) ~ '^[0-9]+([.,][0-9]+)?$'
               then replace(btrim(v_mat ->> 2), ',', '.')::numeric else 1 end,
          (case btrim(coalesce(v_mat ->> 3, ''))
             when 'auf Baustelle'    then 'auf_baustelle'
             when 'bei Mitarbeiter'  then 'bei_mitarbeiter'
             when 'im Lager'         then 'im_lager'
             when 'in Rückgabe'      then 'in_rueckgabe'
             when 'defekt'           then 'defekt'
             else 'geplant' end)::public.material_status,
          nullif(btrim(coalesce(v_mat ->> 4, '')), ''),
          v_d, v_mi,
          nullif(btrim(coalesce(v_mat ->> 8, '')), ''),
          nullif(btrim(coalesce(v_mat ->> 5, '')), ''),
          nullif(btrim(coalesce(v_mat ->> 6, '')), ''),
          nullif(btrim(coalesce(v_mat ->> 7, '')), ''),
          'plan:' || p_tag || ':b' || v_bi || ':t' || v_d || ':m' || v_mi)
        on conflict (source_key) do update set
          material_id = excluded.material_id, schicht_id = excluded.schicht_id,
          baustelle_id = excluded.baustelle_id, menge = excluded.menge,
          status = excluded.status, standort = excluded.standort,
          wochentag = excluded.wochentag, zeilen_index = excluded.zeilen_index,
          einheit = excluded.einheit, artikel_id = excluded.artikel_id,
          empfaenger_id = excluded.empfaenger_id, empfaenger_name = excluded.empfaenger_name,
          updated_at = now();
      end loop;
    end loop;
  end loop;

  perform set_config('josan.intern', '', true);
  return v_n;
end $$;

-- 16.3) state:conf + state:conf2 → wochen_bestaetigungen + schicht_bestaetigungen.
create or replace function public.uebernahme_bestaetigungen()
returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_conf  jsonb;
  v_conf2 jsonb;
  v_k     text;
  v_v     jsonb;
  v_tag   text;
  v_nk    text;
  v_sk    text;
  v_e     jsonb;
  v_n     int := 0;
begin
  perform set_config('josan.intern', 'on', true);
  v_conf  := coalesce(public.kv_json('state:conf'),  '{}'::jsonb);
  v_conf2 := coalesce(public.kv_json('state:conf2'), '{}'::jsonb);

  -- La confirmation de SEMAINE v1 : « iso » ou « iso|whatsapp ».
  for v_k, v_v in select key, value from jsonb_each(v_conf) loop
    if jsonb_typeof(v_v) <> 'string' then continue; end if;
    v_tag := split_part(v_k, '_', 1);
    v_nk  := public.namens_schluessel(substring(v_k from length(v_tag) + 2));
    if nullif(v_tag, '') is null or nullif(v_nk, '') is null then continue; end if;
    insert into public.wochen_bestaetigungen as w (
      woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id,
      bestaetigt_am, quelle, source_key)
    values (
      (select p.id from public.plan_wochen p where p.tag = v_tag),
      v_tag, v_nk, substring(v_k from length(v_tag) + 2),
      (select m.id from public.mitarbeiter m
        where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
      nullif(split_part(v_v #>> '{}', '|', 1), '')::timestamptz,
      (case when split_part(v_v #>> '{}', '|', 2) = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle,
      'conf:' || v_k)
    on conflict (woche_tag, namens_schluessel) do update set
      bestaetigt_am = coalesce(excluded.bestaetigt_am, w.bestaetigt_am),
      quelle = excluded.quelle, updated_at = now();
    v_n := v_n + 1;
  end loop;

  -- L'extension tri-état : la couverture du clic, puis chaque réponse.
  for v_k, v_v in select key, value from jsonb_each(v_conf2) loop
    if jsonb_typeof(v_v) <> 'object' then continue; end if;
    v_tag := split_part(v_k, '_', 1);
    v_nk  := public.namens_schluessel(substring(v_k from length(v_tag) + 2));
    if nullif(v_tag, '') is null or nullif(v_nk, '') is null then continue; end if;

    insert into public.wochen_bestaetigungen as w (
      woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id,
      gedeckt_am, gedeckte_schluessel, source_key)
    values (
      (select p.id from public.plan_wochen p where p.tag = v_tag),
      v_tag, v_nk, substring(v_k from length(v_tag) + 2),
      (select m.id from public.mitarbeiter m
        where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
      nullif(v_v #>> '{gedeckt,am}', '')::timestamptz,
      coalesce((select array_agg(s.value::jsonb #>> '{}')
                from jsonb_array_elements(public.als_array(v_v #> '{gedeckt,schluessel}')) as s), '{}'),
      'conf:' || v_k)
    on conflict (woche_tag, namens_schluessel) do update set
      gedeckt_am = coalesce(excluded.gedeckt_am, w.gedeckt_am),
      gedeckte_schluessel = case
        when array_length(excluded.gedeckte_schluessel, 1) is null then w.gedeckte_schluessel
        else excluded.gedeckte_schluessel end,
      updated_at = now();

    for v_sk, v_e in select key, value from jsonb_each(public.als_objekt(v_v -> 'schichten')) loop
      if jsonb_typeof(v_e) <> 'object' then continue; end if;
      insert into public.schicht_bestaetigungen as b (
        schicht_id, schicht_zeile_id, woche_id, woche_tag, namens_schluessel, name,
        mitarbeiter_id, schicht_key, status, entschieden_am, quelle, grund,
        fingerprint, schnappschuss, stellvertretend, erfasst_von, source_key)
      values (
        (select s.id from public.schichten s
          where s.source_key = 'plan:' || v_tag || ':' || split_part(v_sk, ':', 1) || ':' || split_part(v_sk, ':', 2)),
        (select z.id from public.schicht_zeilen z
          where z.source_key = 'plan:' || v_tag || ':' || split_part(v_sk, ':', 1) || ':'
                               || split_part(v_sk, ':', 2) || ':' || split_part(v_sk, ':', 3)),
        (select p.id from public.plan_wochen p where p.tag = v_tag),
        v_tag, v_nk, substring(v_k from length(v_tag) + 2),
        (select m.id from public.mitarbeiter m
          where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
        v_sk,
        (case when coalesce(v_e ->> 'st', '') in ('bestaetigt', 'abgelehnt', 'pendeln', 'offen')
              then v_e ->> 'st' else 'offen' end)::public.zuweisung_status,
        coalesce(nullif(v_e ->> 'ts', '')::timestamptz, now()),
        (case when coalesce(v_e ->> 'quelle', '') = 'whatsapp' then 'whatsapp' else 'app' end)::public.bestaetigung_quelle,
        nullif(btrim(coalesce(v_e ->> 'grund', '')), ''),
        nullif(v_e ->> 'v', ''),
        v_e -> 'snap',
        coalesce((v_e ->> 'stellvertretend')::boolean, false),
        nullif(btrim(coalesce(v_e ->> 'erfasst_von', '')), ''),
        'conf2:' || v_k || '|' || v_sk)
      on conflict (woche_tag, namens_schluessel, schicht_key) do update set
        schicht_id = coalesce(excluded.schicht_id, b.schicht_id),
        schicht_zeile_id = coalesce(excluded.schicht_zeile_id, b.schicht_zeile_id),
        woche_id = coalesce(excluded.woche_id, b.woche_id),
        mitarbeiter_id = coalesce(excluded.mitarbeiter_id, b.mitarbeiter_id),
        status = excluded.status, entschieden_am = excluded.entschieden_am,
        quelle = excluded.quelle, grund = excluded.grund,
        fingerprint = excluded.fingerprint, schnappschuss = excluded.schnappschuss,
        stellvertretend = excluded.stellvertretend, erfasst_von = excluded.erfasst_von,
        updated_at = now();
      v_n := v_n + 1;
    end loop;
  end loop;

  perform set_config('josan.intern', '', true);
  return v_n;
end $$;

-- 16.4) state:erinner → bestaetigung_erinnerungen (un horodatage = une ligne).
create or replace function public.uebernahme_erinnerungen()
returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_e jsonb; v_k text; v_v jsonb; v_tag text; v_nk text; v_n int := 0; v_c int;
begin
  perform set_config('josan.intern', 'on', true);
  v_e := coalesce(public.kv_json('state:erinner'), '{}'::jsonb);
  for v_k, v_v in select key, value from jsonb_each(v_e) loop
    if jsonb_typeof(v_v) <> 'array' then continue; end if;
    v_tag := split_part(v_k, '_', 1);
    v_nk  := public.namens_schluessel(substring(v_k from length(v_tag) + 2));
    if nullif(v_tag, '') is null or nullif(v_nk, '') is null then continue; end if;
    insert into public.bestaetigung_erinnerungen (
      woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id, erinnert_am)
    select
      (select p.id from public.plan_wochen p where p.tag = v_tag),
      v_tag, v_nk, substring(v_k from length(v_tag) + 2),
      (select m.id from public.mitarbeiter m
        where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
      (t.value::jsonb #>> '{}')::timestamptz
    from jsonb_array_elements(v_v) as t
    where jsonb_typeof(t.value::jsonb) = 'string'
      and nullif(btrim(t.value::jsonb #>> '{}'), '') is not null
    on conflict (woche_tag, namens_schluessel, erinnert_am) do nothing;
    get diagnostics v_c = row_count;
    v_n := v_n + v_c;
  end loop;
  perform set_config('josan.intern', '', true);
  return v_n;
end $$;

-- 16.5) state:warueck → whatsapp_rueckmeldungen (un retour = une ligne).
create or replace function public.uebernahme_rueckmeldungen()
returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_a jsonb; v_r jsonb; v_tag text; v_nk text; v_n int := 0;
begin
  perform set_config('josan.intern', 'on', true);
  v_a := coalesce(public.kv_json('state:warueck'), '[]'::jsonb);
  if jsonb_typeof(v_a) <> 'array' then
    perform set_config('josan.intern', '', true);
    return 0;
  end if;
  for v_r in select o.value from jsonb_array_elements(v_a) as o (value) loop
    if jsonb_typeof(v_r) <> 'object' then continue; end if;
    v_tag := coalesce(v_r ->> 'tag', '');
    v_nk  := public.namens_schluessel(coalesce(v_r ->> 'name', ''));
    if nullif(v_tag, '') is null then continue; end if;
    insert into public.whatsapp_rueckmeldungen as r (
      kv_id, woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id,
      umfang, schicht_key, schicht_id, antwort, grund, quelle,
      empfangen_am, erfasst_von, erfasst_am, status,
      entschieden_von, entschieden_am, entscheid_grund, angewendet, uebersprungen)
    values (
      nullif(v_r ->> 'id', ''),
      (select p.id from public.plan_wochen p where p.tag = v_tag),
      v_tag, v_nk, nullif(v_r ->> 'name', ''),
      (select m.id from public.mitarbeiter m
        where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
      (case when coalesce(v_r ->> 'umfang', '') = 'schicht' then 'schicht' else 'woche' end)::public.rueckmeldung_umfang,
      nullif(v_r ->> 'schichtKey', ''),
      (select s.id from public.schichten s
        where s.source_key = 'plan:' || v_tag || ':'
              || split_part(coalesce(v_r ->> 'schichtKey', ''), ':', 1) || ':'
              || split_part(coalesce(v_r ->> 'schichtKey', ''), ':', 2)
          and coalesce(v_r ->> 'schichtKey', '') <> ''),
      (case when coalesce(v_r ->> 'antwort', '') = 'abgelehnt' then 'abgelehnt' else 'bestaetigt' end)::public.zuweisung_status,
      nullif(btrim(coalesce(v_r ->> 'grund', '')), ''),
      (case when coalesce(v_r ->> 'quelle', '') = 'app' then 'app' else 'whatsapp' end)::public.bestaetigung_quelle,
      coalesce(nullif(v_r ->> 'empfangen_am', '')::timestamptz,
               nullif(v_r ->> 'erfasst_am', '')::timestamptz, now()),
      nullif(v_r ->> 'erfasst_von', ''),
      coalesce(nullif(v_r ->> 'erfasst_am', '')::timestamptz, now()),
      (case when coalesce(v_r ->> 'st', '') in ('validiert', 'verworfen') then v_r ->> 'st' else 'offen' end)::public.rueckmeldung_status,
      nullif(v_r ->> 'entschieden_von', ''),
      nullif(v_r ->> 'entschieden_am', '')::timestamptz,
      nullif(btrim(coalesce(v_r ->> 'entscheid_grund', '')), ''),
      coalesce(v_r -> 'angewendet', '[]'::jsonb),
      coalesce(v_r -> 'uebersprungen', '[]'::jsonb))
    on conflict (kv_id) do update set
      woche_id = coalesce(excluded.woche_id, r.woche_id),
      schicht_id = coalesce(excluded.schicht_id, r.schicht_id),
      mitarbeiter_id = coalesce(excluded.mitarbeiter_id, r.mitarbeiter_id),
      status = excluded.status, entschieden_von = excluded.entschieden_von,
      entschieden_am = excluded.entschieden_am, entscheid_grund = excluded.entscheid_grund,
      angewendet = excluded.angewendet, uebersprungen = excluded.uebersprungen,
      updated_at = now();
    v_n := v_n + 1;
  end loop;
  perform set_config('josan.intern', '', true);
  return v_n;
end $$;

-- 16.6) state:planungsfaelle → planungs_faelle (un conflit = une ligne).
create or replace function public.uebernahme_planungsfaelle()
returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_a jsonb; v_f jsonb; v_tag text; v_nk text; v_n int := 0;
begin
  perform set_config('josan.intern', 'on', true);
  v_a := coalesce(public.kv_json('state:planungsfaelle'), '[]'::jsonb);
  if jsonb_typeof(v_a) <> 'array' then
    perform set_config('josan.intern', '', true);
    return 0;
  end if;
  for v_f in select o.value from jsonb_array_elements(v_a) as o (value) loop
    if jsonb_typeof(v_f) <> 'object' then continue; end if;
    if nullif(v_f ->> 'id', '') is null then continue; end if;
    v_tag := coalesce(v_f ->> 'tag', '');
    v_nk  := public.namens_schluessel(coalesce(v_f ->> 'name', ''));
    insert into public.planungs_faelle as f (
      kv_id, woche_id, woche_tag, namens_schluessel, name, mitarbeiter_id,
      schicht_key, schicht_id, wochentag, quelle, beschreibung, status,
      entschieden_von, entschieden_am, created_at)
    values (
      v_f ->> 'id',
      (select p.id from public.plan_wochen p where p.tag = v_tag),
      nullif(v_tag, ''), nullif(v_nk, ''), nullif(v_f ->> 'name', ''),
      (select m.id from public.mitarbeiter m
        where public.namens_schluessel(m.name) = v_nk and m.deleted_at is null limit 1),
      nullif(v_f ->> 'schichtKey', ''),
      (select s.id from public.schichten s
        where s.source_key = 'plan:' || v_tag || ':'
              || split_part(coalesce(v_f ->> 'schichtKey', ''), ':', 1) || ':'
              || split_part(coalesce(v_f ->> 'schichtKey', ''), ':', 2)
          and coalesce(v_f ->> 'schichtKey', '') <> ''),
      case when coalesce(v_f ->> 'day', '') ~ '^[0-9]+$' then (v_f ->> 'day')::int else null end,
      (case when coalesce(v_f ->> 'quelle', '') in ('abwesenheit', 'whatsapp', 'konflikt', 'manuell')
            then v_f ->> 'quelle' else 'manuell' end)::public.planungs_fall_quelle,
      nullif(v_f ->> 'beschreibung', ''),
      (case when coalesce(v_f ->> 'status', '') = 'entschieden' then 'entschieden' else 'offen' end)::public.planungs_fall_status,
      (select p.id from public.profiles p where p.name = v_f ->> 'entschieden_von' limit 1),
      nullif(v_f ->> 'entschieden_am', '')::timestamptz,
      coalesce(nullif(v_f ->> 'created_at', '')::timestamptz, now()))
    on conflict (kv_id) do update set
      woche_id = coalesce(excluded.woche_id, f.woche_id),
      schicht_id = coalesce(excluded.schicht_id, f.schicht_id),
      mitarbeiter_id = coalesce(excluded.mitarbeiter_id, f.mitarbeiter_id),
      status = excluded.status, beschreibung = excluded.beschreibung,
      entschieden_von = coalesce(excluded.entschieden_von, f.entschieden_von),
      entschieden_am = excluded.entschieden_am, updated_at = now();
    v_n := v_n + 1;
  end loop;
  perform set_config('josan.intern', '', true);
  return v_n;
end $$;

-- 16.7) Le geste unique : l'index, TOUTES les semaines du magasin (y compris
--       celles que l'index ne connaît pas — une clef plan:week: orpheline est
--       exactement le genre de couloir que personne n'a listé), puis les cinq
--       sidecars. Rend le compte de chaque couloir, pour qu'on puisse le lire.
create or replace function public.uebernahme_planung_schichten()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_tag text; v_wochen int := 0; v_schichten int := 0; v_out jsonb;
begin
  v_wochen := public.uebernahme_plan_index();
  for v_tag in
    select distinct substring(a.key from 11)
    from public.app_state a
    where a.key like 'plan:week:%'
      and nullif(btrim(substring(a.key from 11)), '') is not null
  loop
    v_schichten := v_schichten + public.uebernahme_plan_woche(v_tag);
  end loop;
  v_out := jsonb_build_object(
    'plan_index_wochen',    v_wochen,
    'schichten',            v_schichten,
    'bestaetigungen',       public.uebernahme_bestaetigungen(),
    'erinnerungen',         public.uebernahme_erinnerungen(),
    'rueckmeldungen',       public.uebernahme_rueckmeldungen(),
    'planungsfaelle',       public.uebernahme_planungsfaelle());
  return v_out;
end $$;

revoke execute on function public.uebernahme_plan_index()              from public;
revoke execute on function public.uebernahme_plan_woche(text)          from public;
revoke execute on function public.uebernahme_bestaetigungen()          from public;
revoke execute on function public.uebernahme_erinnerungen()            from public;
revoke execute on function public.uebernahme_rueckmeldungen()          from public;
revoke execute on function public.uebernahme_planungsfaelle()          from public;
revoke execute on function public.uebernahme_planung_schichten()       from public;
grant execute on function public.uebernahme_plan_index()               to service_role;
grant execute on function public.uebernahme_plan_woche(text)           to service_role;
grant execute on function public.uebernahme_bestaetigungen()           to service_role;
grant execute on function public.uebernahme_erinnerungen()             to service_role;
grant execute on function public.uebernahme_rueckmeldungen()           to service_role;
grant execute on function public.uebernahme_planungsfaelle()           to service_role;
grant execute on function public.uebernahme_planung_schichten()        to service_role;


-- ---------------------------------------------------------------------------
-- 17) L'interrupteur de lecture, et le retour arrière.
--     Une seule fonction pour les deux sens : c'est le drapeau que lit
--     src/data/repositories/planung.js (app_config.read_from.planung).
--     Ce fichier NE L'APPELLE PAS : il laisse le drapeau où il est (« kv »).
-- ---------------------------------------------------------------------------
create or replace function public.planung_lesequelle(p_wert text)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_neu jsonb;
begin
  if p_wert not in ('kv', 'dual', 'tables') then
    raise exception 'Lesequelle muss kv, dual oder tables sein (bekommen: %)', p_wert
      using errcode = '22023';
  end if;
  insert into public.app_config as c (key, value)
  values ('read_from', jsonb_build_object('planung', p_wert))
  on conflict (key) do update
    set value = coalesce(c.value::jsonb, '{}'::jsonb) || jsonb_build_object('planung', p_wert),
        geaendert_am = now()
  returning c.value into v_neu;
  return v_neu;
end $$;
revoke execute on function public.planung_lesequelle(text) from public;
grant execute on function public.planung_lesequelle(text) to service_role;

comment on function public.planung_lesequelle(text) is
  'Bascule et retour arrière de la lecture du domaine planung. « kv » = le magasin (état actuel et refuge), « dual » = magasin + miroir tables, « tables » = les tables. Le magasin n''est JAMAIS effacé : le retour arrière est cet appel, rien d''autre.';
