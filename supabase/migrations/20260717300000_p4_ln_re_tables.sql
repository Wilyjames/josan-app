-- =============================================================================
-- 20260717300000_p4_ln_re_tables.sql — P4 : Leistungsnachweise, motifs de rejet,
-- Rechnungen + Zuordnungen (PLAN-V2.md §2.4, cahier §12/§13/§14)
-- =============================================================================
-- Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md) :
--   « a chaque schicht le Leistungsnachweis sera demander au Sakra dans son
--     profil.. et lorsquil est envoyer le LN bearbeiter le prüfen et peut
--     rejetter en ecrivant une note specifiant pourquoi il rejette et la le
--     meme mitarbeter sera sommé de corriger et re-envoyer le LN. »
--   « c est lorsqu il accepte le LN associer a un schicht precis que le Ln se
--     coche sur le dit chantier. »
--   « le LN peut etre juste mais mal zugeornen par le sakra dans ce cas le LN
--     management doit pouvoir juste bien le zuordnen au bon chantier. »
--   « Le Rechnung sera detecter automatiquement dans le tableau de
--     Ausgangsrechnung .. mais sera soumis a une approuvance de LN manager. »
--   « on doit avoir un verlauf .. qui a fait quoi » → audit_zeile sur chaque table.
--
--   1. schichten.ln_status : coche 'X' posée par ln_pruefen à l'acceptation.
--   2. leistungsnachweise : cycle angefordert→eingereicht→abgelehnt/akzeptiert,
--      version, anzahl_ablehnungen (escalade Teamleiter à ≥ app_config seuil).
--   3. ln_ablehnungsgruende : catalogue standardisé (seedé) ; ln_ablehnungen :
--      motif + note par rejet (stats qualité par Sakra, impact note P5).
--   4. rechnungen (nummer unique, quelle import/manuell, storno, status) +
--      rechnung_zuordnungen (auto_vorschlag/manuell — la confirmation par le
--      LN-Manager est OBLIGATOIRE pour qu'un Vorschlag devienne définitif).
--   5. RLS : le Sakra voit SES LN ; ln_manager rw (via RPC) sur
--      leistungsnachweise/rechnungen/zuordnungen ; chefin/admin/teamleiter/
--      statistiker ro. Colonnes techniques verrouillées : écriture par RPC.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Enums.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.ln_status as enum (
  'angefordert',   -- demandé au Sakra (déclenché à la planification, §2.4)
  'eingereicht',   -- LN uploadé par le Sakra, en attente de Prüfung
  'abgelehnt',     -- rejeté avec motif — le Sakra doit corriger & renvoyer
  'akzeptiert'     -- accepté par le LN-Manager → coche 'X' sur le Schicht
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.rechnung_quelle as enum (
  'import',        -- détecté dans le tableau Ausgangsrechnung (Vorschlag auto)
  'manuell'        -- saisie manuelle (multi-chantiers/Storno/avoirs)
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.rechnung_status as enum (
  'offen',         -- pas encore rapprochée d'une Baustelle
  'zugeordnet',    -- au moins une Zuordnung confirmée par le LN-Manager
  'abgeschlossen'  -- clôturée (réservé aux phases aval : paiement, etc.)
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.rechnung_zuordnung_typ as enum (
  'auto_vorschlag',-- proposée par le rapprochement 1:1 — à CONFIRMER
  'manuell'        -- posée à la main par le LN-Manager (confirmée d'emblée)
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 2) schichten.ln_status — coche 'X' du LN sur le chantier (Wortlaut : « le Ln
--    se coche sur le dit chantier » à l'acceptation). Posée EXCLUSIVEMENT par
--    ln_pruefen (security definer, sous josan.intern) ; le contrôle colonne
--    par colonne de P1/P2 ne la connaît pas (aucun rôle applicatif ne l'écrit).
-- ---------------------------------------------------------------------------
alter table public.schichten add column if not exists ln_status text;
comment on column public.schichten.ln_status is
  'Coche du Leistungsnachweis (''X'' = LN akzeptiert) — posée par ln_pruefen (§2.4).';

-- ---------------------------------------------------------------------------
-- 3) leistungsnachweise — un LN par Schicht (unique). Déclenché par le trigger
--    à la création d'une Zuweisung de fonction Sakra (fichier 300002).
-- ---------------------------------------------------------------------------
create table if not exists public.leistungsnachweise (
  id                  uuid primary key default gen_random_uuid(),
  baustelle_id        uuid not null references public.baustellen (id),
  schicht_id          uuid not null unique references public.schichten (id) on delete cascade,
  sakra_mitarbeiter_id uuid references public.mitarbeiter (id),  -- le Sakra sommé de fournir le LN
  datei_id            uuid references public.dateien (id),       -- le fichier LN uploadé
  status              public.ln_status not null default 'angefordert',
  version             int not null default 1,                    -- +1 à chaque nouvelle demande de correction
  anzahl_ablehnungen  int not null default 0,                    -- escalade Teamleiter à ≥ seuil (app_config)
  angefordert_am      timestamptz not null default now(),
  eingereicht_am      timestamptz,
  geprueft_am         timestamptz,
  geprueft_von        uuid references public.profiles (id),
  client_request_id   text unique,                               -- idempotence de l'einreichen
  source_key          text unique,                               -- idempotence migration state:ln (§6)
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  created_by          uuid references public.profiles (id)
);
create index if not exists leistungsnachweise_baustelle_idx on public.leistungsnachweise (baustelle_id);
create index if not exists leistungsnachweise_sakra_idx on public.leistungsnachweise (sakra_mitarbeiter_id);
create index if not exists leistungsnachweise_status_idx on public.leistungsnachweise (status);
comment on table public.leistungsnachweise is
  'Cycle LN (§2.4) : angefordert (auto à la planif Sakra) → eingereicht → abgelehnt (motivé) / akzeptiert (coche le Schicht).';

-- ---------------------------------------------------------------------------
-- 4) ln_ablehnungsgruende — catalogue standardisé (seedé ci-dessous) :
--    motifs de rejet réutilisables → stats qualité par Sakra, impact note (P5).
-- ---------------------------------------------------------------------------
create table if not exists public.ln_ablehnungsgruende (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,      -- clé stable (seed idempotent)
  bezeichnung text not null,             -- libellé DE affiché
  sortierung  int not null default 0,
  aktiv       boolean not null default true,
  created_at  timestamptz not null default now()
);

insert into public.ln_ablehnungsgruende (code, bezeichnung, sortierung) values
  ('unleserlich',          'Unleserlich',           10),
  ('unvollstaendig',       'Unvollständig',         20),
  ('falsche_baustelle',    'Falsche Baustelle',     30),
  ('fehlende_unterschrift','Fehlende Unterschrift', 40),
  ('falsches_datum',       'Falsches Datum',        50),
  ('sonstiges',            'Sonstiges',             99)
on conflict (code) do nothing;

-- ---------------------------------------------------------------------------
-- 5) ln_ablehnungen — un enregistrement par rejet (grund + note libre).
-- ---------------------------------------------------------------------------
create table if not exists public.ln_ablehnungen (
  id          uuid primary key default gen_random_uuid(),
  ln_id       uuid not null references public.leistungsnachweise (id) on delete cascade,
  grund_id    uuid references public.ln_ablehnungsgruende (id),
  note        text,                       -- la note « specifiant pourquoi il rejette » (Wortlaut)
  erstellt_von uuid references public.profiles (id),
  erstellt_am timestamptz not null default now()
);
create index if not exists ln_ablehnungen_ln_idx on public.ln_ablehnungen (ln_id);

-- ---------------------------------------------------------------------------
-- 6) rechnungen — détectées dans l'Ausgangsrechnung (import) ou saisies à la
--    main (manuell) ; toujours soumises à l'approbation du LN-Manager.
-- ---------------------------------------------------------------------------
create table if not exists public.rechnungen (
  id                uuid primary key default gen_random_uuid(),
  nummer            text not null unique,
  betrag            numeric(12,2),
  datum             date,
  kunde             text,
  quelle            public.rechnung_quelle not null default 'import',
  storno            boolean not null default false,
  status            public.rechnung_status not null default 'offen',
  source_key        text unique,          -- idempotence migration state:rechnreg (§6)
  client_request_id text unique,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  created_by        uuid references public.profiles (id)
);
create index if not exists rechnungen_kunde_idx on public.rechnungen (kunde);
create index if not exists rechnungen_status_idx on public.rechnungen (status);

-- ---------------------------------------------------------------------------
-- 7) rechnung_zuordnungen — rapprochement Rechnung ↔ Baustelle. Un
--    auto_vorschlag n'est DÉFINITIF qu'une fois bestaetigt_von/am posés par le
--    LN-Manager (Wortlaut : « soumis a une approuvance de LN manager »). Une
--    Zuordnung manuelle est confirmée d'emblée (posée par le LN-Manager).
-- ---------------------------------------------------------------------------
create table if not exists public.rechnung_zuordnungen (
  id            uuid primary key default gen_random_uuid(),
  rechnung_id   uuid not null references public.rechnungen (id) on delete cascade,
  baustelle_id  uuid not null references public.baustellen (id),
  typ           public.rechnung_zuordnung_typ not null default 'auto_vorschlag',
  betrag_anteil numeric(12,2),            -- part imputée à cette Baustelle (multi-chantiers)
  bestaetigt_von uuid references public.profiles (id),
  bestaetigt_am timestamptz,             -- null tant que le Vorschlag n'est pas confirmé
  created_at    timestamptz not null default now(),
  created_by    uuid references public.profiles (id)
);
create index if not exists rechnung_zuordnungen_rechnung_idx on public.rechnung_zuordnungen (rechnung_id);
create index if not exists rechnung_zuordnungen_baustelle_idx on public.rechnung_zuordnungen (baustelle_id);
create index if not exists rechnung_zuordnungen_offen_idx on public.rechnung_zuordnungen (created_at) where bestaetigt_am is null;
comment on column public.rechnung_zuordnungen.bestaetigt_am is
  'null = Vorschlag en attente ; posé = confirmé par le LN-Manager (devient définitif, §2.4).';

-- ---------------------------------------------------------------------------
-- 8) Triggers techniques : updated_at + audit (« verlauf : qui a fait quoi »).
--    created_by forcé à auth.uid() pour les clients JWT (rechnungen manuelles).
-- ---------------------------------------------------------------------------
drop trigger if exists trg_90_updated_at on public.leistungsnachweise;
create trigger trg_90_updated_at before update on public.leistungsnachweise
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.rechnungen;
create trigger trg_90_updated_at before update on public.rechnungen
  for each row execute function public.setze_updated_at();

drop trigger if exists trg_04_created_by on public.rechnungen;
create trigger trg_04_created_by before insert on public.rechnungen
  for each row execute function public.erzwinge_created_by();

drop trigger if exists trg_99_audit on public.leistungsnachweise;
create trigger trg_99_audit after insert or update or delete on public.leistungsnachweise
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.ln_ablehnungen;
create trigger trg_99_audit after insert or update or delete on public.ln_ablehnungen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.rechnungen;
create trigger trg_99_audit after insert or update or delete on public.rechnungen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.rechnung_zuordnungen;
create trigger trg_99_audit after insert or update or delete on public.rechnung_zuordnungen
  for each row execute function public.audit_zeile();
-- ln_ablehnungsgruende : catalogue quasi statique, pas d'audit.

-- ---------------------------------------------------------------------------
-- 9) RLS — deny by default. Écriture des LN/rechnungen/zuordnungen par les RPC
--    security definer (fichier 300001) : aucune policy d'écriture cliente sur
--    leistungsnachweise / rechnung_zuordnungen, et pas de GRANT d'écriture
--    (verrouillage plus fort que colonne par colonne, comme en P3 Kraftstoff).
-- ---------------------------------------------------------------------------
alter table public.leistungsnachweise    enable row level security;
alter table public.ln_ablehnungsgruende  enable row level security;
alter table public.ln_ablehnungen        enable row level security;
alter table public.rechnungen            enable row level security;
alter table public.rechnung_zuordnungen  enable row level security;

-- leistungsnachweise : le Sakra voit SES LN ; ln.select = ln_manager (rw via
-- RPC) + GF/teamleiter/statistiker/admin (ro).
drop policy if exists leistungsnachweise_select on public.leistungsnachweise;
create policy leistungsnachweise_select on public.leistungsnachweise
  for select to authenticated
  using (
    (select public.authorize('ln.select'))
    or sakra_mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );

-- Catalogue de motifs : lisible par tout compte connecté (affiché au Sakra
-- dans le motif du rejet reçu) ; maintenance réservée au LN-Manager/Admin.
drop policy if exists ln_ablehnungsgruende_select on public.ln_ablehnungsgruende;
create policy ln_ablehnungsgruende_select on public.ln_ablehnungsgruende
  for select to authenticated using (true);
drop policy if exists ln_ablehnungsgruende_schreiben on public.ln_ablehnungsgruende;
create policy ln_ablehnungsgruende_schreiben on public.ln_ablehnungsgruende
  for all to authenticated
  using ((select public.authorize('ln.bearbeiten')))
  with check ((select public.authorize('ln.bearbeiten')));

-- ln_ablehnungen : le Sakra voit les rejets de SES LN (le motif qui le somme
-- de corriger) ; ln.select voit tout. Écriture par RPC uniquement.
drop policy if exists ln_ablehnungen_select on public.ln_ablehnungen;
create policy ln_ablehnungen_select on public.ln_ablehnungen
  for select to authenticated
  using (
    (select public.authorize('ln.select'))
    or exists (
      select 1 from public.leistungsnachweise l
      where l.id = ln_id
        and l.sakra_mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    )
  );

-- rechnungen : lecture ln.select ; création manuelle par le LN-Manager
-- (ln.bearbeiten) — les imports arrivent par service_role (bypass RLS). Le
-- changement de statut passe par les RPC (aucune policy UPDATE cliente).
drop policy if exists rechnungen_select on public.rechnungen;
create policy rechnungen_select on public.rechnungen
  for select to authenticated
  using ((select public.authorize('ln.select')));
drop policy if exists rechnungen_insert on public.rechnungen;
create policy rechnungen_insert on public.rechnungen
  for insert to authenticated
  with check ((select public.authorize('ln.bearbeiten')) and quelle = 'manuell');

-- rechnung_zuordnungen : lecture ln.select ; écriture par RPC uniquement.
drop policy if exists rechnung_zuordnungen_select on public.rechnung_zuordnungen;
create policy rechnung_zuordnungen_select on public.rechnung_zuordnungen
  for select to authenticated
  using ((select public.authorize('ln.select')));

-- ---------------------------------------------------------------------------
-- 10) GRANTs — SELECT (+ INSERT rechnungen manuelles) ; l'écriture du cycle
--     passe par les RPC. service_role : tout (imports, Edge Functions).
-- ---------------------------------------------------------------------------
grant select on
  public.leistungsnachweise,
  public.ln_ablehnungsgruende,
  public.ln_ablehnungen,
  public.rechnung_zuordnungen
to authenticated;
grant select, insert on public.rechnungen to authenticated;
grant insert, update, delete on public.ln_ablehnungsgruende to authenticated;

grant all on public.leistungsnachweise, public.ln_ablehnungsgruende,
             public.ln_ablehnungen, public.rechnungen,
             public.rechnung_zuordnungen to service_role;
