-- =============================================================================
-- 20260718400000_p5_dokumente_kosten_notation_todos.sql — P5 : socle données
-- Verwaltung / Teamleiter / Fuhrpark + gate DSGVO
-- =============================================================================
-- PLAN-V2.md §2.5 (registre documentaire, coûts manuels), §2.6 (notation,
-- Stellungnahme), §2.7 (todos), §3.4/§3.5 (DSGVO : note invisible au MA, docs
-- médicaux à accès loggé, export Art. 15) et Wortlaut (décisions 18.07 : les 3
-- nouveaux profils = Teamleiter/Verwaltung/Fuhrpark ; la Verwaltung saisit les
-- coûts qui remontent au Statistiker ; todos 3 sources + Organisation
-- vorgeschlagen + retour demandeur + überwachung ; blocage planbar J-30/J-7).
--
-- Convention (mêmes que P1) : id uuid pk gen_random_uuid(), created_at/updated_at
-- (trigger trg_90), created_by → profiles, audit trg_99, RLS deny by default,
-- écritures métier sensibles via RPC security definer, event_log dans la même
-- transaction. PGlite (CI) : pas de pg_cron/pg_net — les scans sont des RPC
-- appelées par le test (et par pg_cron au staging).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 0) Enums métier (§2.5–§2.7).
-- ---------------------------------------------------------------------------
do $$ begin
create type public.dokument_kategorie as enum (
  'schein',        -- Führungs-/Sachkundeschein
  'pruefung',      -- Prüfungsnachweis
  'medizinisch',   -- Art. 9 DSGVO — accès restreint + loggé
  'vertrag',
  'aufenthalt_arbeit', -- Aufenthaltstitel und Arbeitserlaubnis
  'psa_quittung',  -- quittance PSA (migration state:psaq)
  'sonstiges'
);
exception when duplicate_object then null; end $$;

-- Statut dérivé d'un ma_dokument (snapshot posé par trigger + rafraîchi par le
-- scan dokumente_ablauf_pruefen ; recalcul live via dokument_status_wert()).
do $$ begin
create type public.dokument_status as enum (
  'unbefristet',   -- pas d'ablauf_am
  'gueltig',
  'laeuft_ab',     -- dans la fenêtre d'alerte (warnung_tage, def. {30,7})
  'abgelaufen'
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.kosten_kategorie as enum (
  'steuern',       -- Kfz-Steuer & co
  'psa_kleidung',
  'verpflegung',
  'ausbildung',
  'leasing',
  'frei'           -- catégorie libre (kategorie_frei renseigne le libellé)
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.kosten_verteilung as enum (
  'direkt',        -- imputé à la baustelle_id (ou global si null)
  'pro_kopf_tag',  -- pauschalisé/redistribué (clé par défaut, §2.9)
  'umsatzanteil'
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.bewertung_quelle as enum (
  'stellungnahme',
  'ln_ablehnung',
  'bestaetigungs_quote',
  'puenktlichkeit',  -- alimentée par checkins (§2.6)
  'manuell'          -- note manuelle de la direction
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.stellungnahme_status as enum ('offen', 'erledigt');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.todo_status as enum ('offen', 'in_arbeit', 'erledigt', 'verworfen');
exception when duplicate_object then null; end $$;

-- 3 sources d'une tâche (Wortlaut 18.07) : recensée par le système, assignée par
-- GF/Teamleiter, ajoutée par le profil lui-même.
do $$ begin
create type public.todo_quelle as enum ('auto_vorschlag', 'zugewiesen', 'selbst');
exception when duplicate_object then null; end $$;

-- Cycle « Organisation » d'une tâche assignée : le profil propose une
-- organisation (deadline) que le demandeur (GF/Teamleiter) suit et accepte.
do $$ begin
create type public.todo_organisation_status as enum ('vorgeschlagen', 'akzeptiert');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.sonstiger_antrag_typ as enum ('tausch', 'vorschuss');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 1) dokument_typen — catalogue des types de documents (§2.5).
--    voraussetzung_fuer_funktionen : un type dont le tableau chevauche les
--    funktionen d'un MA est une VORAUSSETZUNG pour lui (expiré → non planbar).
--    warnung_tage : jours d'alerte avant expiration (J-30/J-7 par défaut).
--    retention_tage : rétention DSGVO après austritt (purge cron staging).
-- ---------------------------------------------------------------------------
create table if not exists public.dokument_typen (
  id                          uuid primary key default gen_random_uuid(),
  name                        text not null,
  kategorie                   public.dokument_kategorie not null default 'sonstiges',
  voraussetzung_fuer_funktionen text[] not null default '{}',
  warnung_tage                int[]  not null default '{30,7}',
  retention_tage              int,                 -- null = pas de purge automatique
  aktiv                       boolean not null default true,
  source_key                  text unique,
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now(),
  created_by                  uuid references public.profiles (id)
);
comment on table public.dokument_typen is
  'Types de documents MA (§2.5). Un type Voraussetzung expiré rend le MA non planbar. warnung_tage = alertes J-30/J-7.';

-- ---------------------------------------------------------------------------
-- 2) ma_dokumente — documents d'un Mitarbeiter (§2.5). status = snapshot dérivé
--    de ablauf_am (trigger trg_05 + scan). medizinisch : RLS restreinte + accès
--    fichier via RPC loggé (§3.5, Art. 9 DSGVO).
-- ---------------------------------------------------------------------------
create table if not exists public.ma_dokumente (
  id             uuid primary key default gen_random_uuid(),
  mitarbeiter_id uuid not null references public.mitarbeiter (id) on delete cascade,
  typ_id         uuid not null references public.dokument_typen (id),
  datei_id       uuid references public.dateien (id),   -- le fichier lui-même
  ausgestellt_am date,
  ablauf_am      date,                                  -- null = unbefristet
  status         public.dokument_status not null default 'unbefristet',
  notiz          text,
  source_key     text unique,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  created_by     uuid references public.profiles (id),
  deleted_at     timestamptz
);
create index if not exists ma_dokumente_ma_idx  on public.ma_dokumente (mitarbeiter_id);
create index if not exists ma_dokumente_typ_idx on public.ma_dokumente (typ_id);
create index if not exists ma_dokumente_ablauf_idx on public.ma_dokumente (ablauf_am) where deleted_at is null;
comment on table public.ma_dokumente is
  'Documents administratifs d''un MA (§2.5). status dérivé de ablauf_am. Kategorie medizinisch : accès loggé via dokument_medizinisch_oeffnen (DSGVO).';

-- Statut live d'un document depuis son ablauf_am + la fenêtre d'alerte.
create or replace function public.dokument_status_wert(p_ablauf date, p_warnung int[])
returns public.dokument_status
language plpgsql stable
as $$
declare
  v_tage int;
  v_max  int;
begin
  if p_ablauf is null then
    return 'unbefristet';
  end if;
  v_tage := p_ablauf - current_date;
  if v_tage < 0 then
    return 'abgelaufen';
  end if;
  select coalesce(max(w), 0) into v_max from unnest(coalesce(p_warnung, '{}'::int[])) as w;
  if v_tage <= v_max then
    return 'laeuft_ab';
  end if;
  return 'gueltig';
end $$;
grant execute on function public.dokument_status_wert(date, int[]) to authenticated, service_role;

-- Un document est-il de catégorie medizinisch ? (helper des policies RLS.)
create or replace function public.dokument_ist_medizinisch(p_typ uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.dokument_typen t
    where t.id = p_typ and t.kategorie = 'medizinisch'
  )
$$;
grant execute on function public.dokument_ist_medizinisch(uuid) to authenticated, service_role;

-- trg_05 : pose le status dérivé à l'écriture (snapshot).
create or replace function public.ma_dokument_status_setzen()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_warnung int[];
begin
  select warnung_tage into v_warnung from public.dokument_typen where id = new.typ_id;
  new.status := public.dokument_status_wert(new.ablauf_am, v_warnung);
  return new;
end $$;

drop trigger if exists trg_05_status on public.ma_dokumente;
create trigger trg_05_status before insert or update on public.ma_dokumente
  for each row execute function public.ma_dokument_status_setzen();

-- ---------------------------------------------------------------------------
-- 3) planbar : un document Voraussetzung EXPIRÉ rend le MA non planbar
--    (Wortlaut §5). mitarbeiter_planbar_setzen recalcule et, au passage
--    planbar true→false, notifie Einsatzleiter + Verwaltung + pose un todo auto.
-- ---------------------------------------------------------------------------
create or replace function public.mitarbeiter_planbar_setzen(p_ma uuid)
returns boolean
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_alt boolean;
  v_neu boolean;
begin
  select planbar into v_alt from public.mitarbeiter where id = p_ma;
  if v_alt is null then
    return null;  -- MA inconnu
  end if;

  -- Bloquant = au moins un document Voraussetzung (type dont les funktionen
  -- chevauchent celles du MA) dont l'ablauf_am est passé.
  select not exists (
    select 1
    from public.ma_dokumente d
    join public.dokument_typen t on t.id = d.typ_id
    join public.mitarbeiter m    on m.id = d.mitarbeiter_id
    where d.mitarbeiter_id = p_ma
      and d.deleted_at is null
      and array_length(t.voraussetzung_fuer_funktionen, 1) is not null
      and t.voraussetzung_fuer_funktionen && m.funktionen
      and d.ablauf_am is not null
      and d.ablauf_am < current_date
  ) into v_neu;

  if v_neu is distinct from v_alt then
    update public.mitarbeiter set planbar = v_neu where id = p_ma;
    if not v_neu then
      perform public.benachrichtige_rolle('einsatzleiter', 'dokument_planbar', 'kritisch',
        'Mitarbeiter nicht planbar', 'Ein Voraussetzungs-Dokument ist abgelaufen — vor Planung erneuern.',
        'mitarbeiter', p_ma);
      perform public.benachrichtige_rolle('verwaltung', 'dokument_planbar', 'wichtig',
        'Dokument abgelaufen — Mitarbeiter gesperrt', 'Bitte Voraussetzungs-Dokument aktualisieren.',
        'mitarbeiter', p_ma);
      insert into public.todos (besitzer_rolle, titel, beschreibung, quelle, ref_tabelle, ref_id, prioritaet)
      values ('verwaltung', 'Voraussetzungs-Dokument erneuern',
              'Mitarbeiter ist gesperrt (planbar=false) bis das Dokument erneuert ist.',
              'auto_vorschlag', 'mitarbeiter', p_ma, 'kritisch');
      perform public.log_event('mitarbeiter.planbar_gesperrt', 'mitarbeiter', p_ma,
        jsonb_build_object('grund', 'voraussetzung_abgelaufen'));
    else
      perform public.log_event('mitarbeiter.planbar_frei', 'mitarbeiter', p_ma, '{}'::jsonb);
    end if;
  end if;
  return v_neu;
end $$;
revoke execute on function public.mitarbeiter_planbar_setzen(uuid) from public;
grant execute on function public.mitarbeiter_planbar_setzen(uuid) to service_role;

-- Trigger : toute écriture d'un ma_dokument réévalue le planbar du MA concerné.
create or replace function public.ma_dokument_planbar_sync()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if tg_op = 'DELETE' then
    perform public.mitarbeiter_planbar_setzen(old.mitarbeiter_id);
    return old;
  end if;
  perform public.mitarbeiter_planbar_setzen(new.mitarbeiter_id);
  if tg_op = 'UPDATE' and new.mitarbeiter_id is distinct from old.mitarbeiter_id then
    perform public.mitarbeiter_planbar_setzen(old.mitarbeiter_id);
  end if;
  return new;
end $$;

drop trigger if exists trg_60_planbar on public.ma_dokumente;
create trigger trg_60_planbar after insert or update or delete on public.ma_dokumente
  for each row execute function public.ma_dokument_planbar_sync();

-- ---------------------------------------------------------------------------
-- 4) schulungen — formations (§2.5). Les kosten remontent au Statistiker.
-- ---------------------------------------------------------------------------
create table if not exists public.schulungen (
  id             uuid primary key default gen_random_uuid(),
  mitarbeiter_id uuid references public.mitarbeiter (id) on delete set null,
  thema          text not null,
  datum          date,
  ablauf_am      date,
  kosten         numeric not null default 0,
  datei_id       uuid references public.dateien (id),
  notiz          text,
  source_key     text unique,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  created_by     uuid references public.profiles (id)
);
create index if not exists schulungen_ma_idx on public.schulungen (mitarbeiter_id);

-- ---------------------------------------------------------------------------
-- 5) kosten_positionen — coûts manuels (§2.5, correction N2 : la Verwaltung
--    saisit les catégories standard, le Statistiker consolide et peut aussi en
--    erfassen — il reste flexible avec des catégories libres). Source de la
--    colonne « sonstige » d'agg_kosten_baustelle (P7).
-- ---------------------------------------------------------------------------
create table if not exists public.kosten_positionen (
  id               uuid primary key default gen_random_uuid(),
  kategorie        public.kosten_kategorie not null,
  kategorie_frei   text,                    -- obligatoire ssi kategorie='frei'
  bezeichnung      text,
  betrag           numeric not null,
  datum            date not null default current_date,
  baustelle_id     uuid references public.baustellen (id) on delete set null,   -- null = global
  mitarbeiter_id   uuid references public.mitarbeiter (id) on delete set null,
  verteilungsregel public.kosten_verteilung not null default 'direkt',
  datei_id         uuid references public.dateien (id),
  ma_dokument_id   uuid references public.ma_dokumente (id) on delete set null, -- quittance PSA migrée
  erstellt_von     uuid references public.profiles (id),
  erstellt_rolle   text,                    -- claim user_role au moment de la saisie
  source_key       text unique,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint kosten_frei_label check (kategorie <> 'frei' or (kategorie_frei is not null and kategorie_frei <> ''))
);
create index if not exists kosten_positionen_baustelle_idx on public.kosten_positionen (baustelle_id);
create index if not exists kosten_positionen_datum_idx on public.kosten_positionen (datum);
comment on table public.kosten_positionen is
  'Coûts manuels (§2.5). Verwaltung saisit steuern/psa_kleidung/verpflegung/ausbildung/leasing ; Statistiker consolide + catégories libres (frei).';

-- Renseigne erstellt_von / erstellt_rolle côté serveur (traçabilité N2).
create or replace function public.kosten_position_basis()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if public.jwt_rolle() is not null then
    new.erstellt_von   := coalesce(new.erstellt_von, auth.uid());
    new.erstellt_rolle := coalesce(new.erstellt_rolle, public.jwt_rolle());
  end if;
  return new;
end $$;

drop trigger if exists trg_05_basis on public.kosten_positionen;
create trigger trg_05_basis before insert on public.kosten_positionen
  for each row execute function public.kosten_position_basis();

-- ---------------------------------------------------------------------------
-- 6) ma_bewertung_ereignisse + recalcul de mitarbeiter.zuverlaessigkeit (§2.6).
--    Note = somme pondérée simple (transparence Art. 22 DSGVO) : Startwert
--    (app_config zuverlaessigkeit_start, def. 100) + Σ delta, borné [0,100].
-- ---------------------------------------------------------------------------
create table if not exists public.ma_bewertung_ereignisse (
  id             uuid primary key default gen_random_uuid(),
  mitarbeiter_id uuid not null references public.mitarbeiter (id) on delete cascade,
  quelle         public.bewertung_quelle not null,
  delta          numeric not null default 0,
  ref_tabelle    text,
  ref_id         uuid,
  notiz          text,
  erstellt_von   uuid references public.profiles (id),
  created_at     timestamptz not null default now()
);
create index if not exists ma_bewertung_ma_idx on public.ma_bewertung_ereignisse (mitarbeiter_id);

create or replace function public.zuverlaessigkeit_neu(p_ma uuid)
returns void
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_start numeric;
  v_wert  numeric;
begin
  select coalesce((select (value #>> '{}')::numeric from public.app_config where key = 'zuverlaessigkeit_start'), 100)
    into v_start;
  select v_start + coalesce(sum(delta), 0) into v_wert
    from public.ma_bewertung_ereignisse where mitarbeiter_id = p_ma;
  v_wert := greatest(0, least(100, v_wert));
  update public.mitarbeiter set zuverlaessigkeit = v_wert where id = p_ma;
end $$;
revoke execute on function public.zuverlaessigkeit_neu(uuid) from public;
grant execute on function public.zuverlaessigkeit_neu(uuid) to service_role;

create or replace function public.ma_bewertung_recalc()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if tg_op = 'DELETE' then
    perform public.zuverlaessigkeit_neu(old.mitarbeiter_id);
    return old;
  end if;
  perform public.zuverlaessigkeit_neu(new.mitarbeiter_id);
  if tg_op = 'UPDATE' and new.mitarbeiter_id is distinct from old.mitarbeiter_id then
    perform public.zuverlaessigkeit_neu(old.mitarbeiter_id);
  end if;
  return new;
end $$;

drop trigger if exists trg_50_recalc on public.ma_bewertung_ereignisse;
create trigger trg_50_recalc after insert or update or delete on public.ma_bewertung_ereignisse
  for each row execute function public.ma_bewertung_recalc();

-- ---------------------------------------------------------------------------
-- 7) stellungnahmen + verursacher (§2.6). Le trigger stellungnahme_aktiv tient
--    baustellen.stellungnahme_aktiv à jour (bandeau à la planification). Ajouter
--    un verursacher crée automatiquement un ma_bewertung_ereignis négatif.
-- ---------------------------------------------------------------------------
create table if not exists public.stellungnahmen (
  id            uuid primary key default gen_random_uuid(),
  baustelle_id  uuid not null references public.baustellen (id) on delete cascade,
  schicht_id    uuid references public.schichten (id) on delete set null,
  betreff       text not null,
  text          text,
  status        public.stellungnahme_status not null default 'offen',
  erstellt_von  uuid references public.profiles (id),
  erledigt_von  uuid references public.profiles (id),
  erledigt_am   timestamptz,
  source_key    text unique,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists stellungnahmen_baustelle_idx on public.stellungnahmen (baustelle_id);

create table if not exists public.stellungnahme_verursacher (
  stellungnahme_id uuid not null references public.stellungnahmen (id) on delete cascade,
  mitarbeiter_id   uuid not null references public.mitarbeiter (id) on delete cascade,
  created_at       timestamptz not null default now(),
  primary key (stellungnahme_id, mitarbeiter_id)
);

-- baustellen.stellungnahme_aktiv = true ssi il reste une Stellungnahme 'offen'.
create or replace function public.stellungnahme_aktiv_sync()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_bs uuid;
begin
  v_bs := coalesce(new.baustelle_id, old.baustelle_id);
  update public.baustellen b
    set stellungnahme_aktiv = exists (
      select 1 from public.stellungnahmen s
      where s.baustelle_id = v_bs and s.status = 'offen'
    )
  where b.id = v_bs;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;

drop trigger if exists trg_60_stell_aktiv on public.stellungnahmen;
create trigger trg_60_stell_aktiv after insert or update or delete on public.stellungnahmen
  for each row execute function public.stellungnahme_aktiv_sync();

-- Ajout d'un verursacher → ma_bewertung_ereignis (quelle stellungnahme, delta
-- négatif configurable) qui abaisse la note du MA fautif (§2.6).
create or replace function public.stellungnahme_verursacher_bewertung()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_delta numeric;
begin
  select coalesce((select (value #>> '{}')::numeric from public.app_config where key = 'bewertung_delta_stellungnahme'), -5)
    into v_delta;
  insert into public.ma_bewertung_ereignisse (mitarbeiter_id, quelle, delta, ref_tabelle, ref_id, notiz)
  values (new.mitarbeiter_id, 'stellungnahme', v_delta, 'stellungnahmen', new.stellungnahme_id, 'Verursacher einer Stellungnahme');
  return new;
end $$;

drop trigger if exists trg_50_verursacher_bewertung on public.stellungnahme_verursacher;
create trigger trg_50_verursacher_bewertung after insert on public.stellungnahme_verursacher
  for each row execute function public.stellungnahme_verursacher_bewertung();

-- ---------------------------------------------------------------------------
-- 8) todos (§2.7, Wortlaut 18.07). 3 sources ; besitzer_id (compte) OU
--    besitzer_rolle (todo auto proposé à un rôle) — CHECK au moins un des deux.
--    Cycle Organisation : le propriétaire propose (organisation_status
--    'vorgeschlagen' + deadline) → retour au demandeur (trigger) → 'akzeptiert'.
-- ---------------------------------------------------------------------------
create table if not exists public.todos (
  id                   uuid primary key default gen_random_uuid(),
  besitzer_id          uuid references public.profiles (id) on delete cascade,
  besitzer_rolle       public.rolle,                 -- todo auto/role-ciblé non encore repris
  titel                text not null,
  beschreibung         text,
  prioritaet           public.notification_prioritaet not null default 'wichtig',
  deadline             timestamptz,
  status               public.todo_status not null default 'offen',
  quelle               public.todo_quelle not null default 'selbst',
  zugewiesen_von       uuid references public.profiles (id),
  organisation_status  public.todo_organisation_status,
  organisation_deadline timestamptz,
  ref_tabelle          text,
  ref_id               uuid,
  erledigt_am          timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  constraint todo_besitzer_min check (besitzer_id is not null or besitzer_rolle is not null)
);
create index if not exists todos_besitzer_idx on public.todos (besitzer_id) where besitzer_id is not null;
create index if not exists todos_besitzer_rolle_idx on public.todos (besitzer_rolle) where besitzer_rolle is not null;
comment on table public.todos is
  'Tâches (§2.7). quelle auto_vorschlag (système) / zugewiesen (GF/Teamleiter) / selbst. Überwachung : todos.uebersicht (GF/Teamleiter/Admin).';

-- Retour au demandeur : le propriétaire propose une organisation OU clôt la
-- tâche → notifie le zugewiesen_von (überwachung de l'avancée, Wortlaut 18.07).
create or replace function public.todo_rueckmeldung()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if new.zugewiesen_von is null then
    return new;
  end if;
  if new.organisation_status = 'vorgeschlagen'
     and old.organisation_status is distinct from 'vorgeschlagen' then
    perform public.benachrichtige_profil(new.zugewiesen_von, 'todo_organisation', 'info',
      'Organisation vorgeschlagen', new.titel, 'todos', new.id);
    perform public.log_event('todo.organisation_vorgeschlagen', 'todos', new.id,
      jsonb_build_object('organisation_deadline', new.organisation_deadline));
  end if;
  if new.status = 'erledigt' and old.status is distinct from 'erledigt' then
    perform public.benachrichtige_profil(new.zugewiesen_von, 'todo_erledigt', 'info',
      'Aufgabe erledigt', new.titel, 'todos', new.id);
    perform public.log_event('todo.erledigt', 'todos', new.id, '{}'::jsonb);
  end if;
  return new;
end $$;

drop trigger if exists trg_60_rueckmeldung on public.todos;
create trigger trg_60_rueckmeldung after update on public.todos
  for each row execute function public.todo_rueckmeldung();

-- Notification à la personne assignée quand une tâche lui est confiée.
create or replace function public.todo_zuweisung_melden()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if new.quelle = 'zugewiesen' and new.besitzer_id is not null then
    perform public.benachrichtige_profil(new.besitzer_id, 'todo_zugewiesen', 'wichtig',
      'Neue Aufgabe zugewiesen', new.titel, 'todos', new.id);
  end if;
  return new;
end $$;

drop trigger if exists trg_60_zuweisung on public.todos;
create trigger trg_60_zuweisung after insert on public.todos
  for each row execute function public.todo_zuweisung_melden();

-- ---------------------------------------------------------------------------
-- 9) sonstige_antraege — Tausch / Vorschuss (§7 menus MA). Réutilise
--    presence_status (beantragt/genehmigt/abgelehnt). Upload universel datei_id.
-- ---------------------------------------------------------------------------
create table if not exists public.sonstige_antraege (
  id                 uuid primary key default gen_random_uuid(),
  mitarbeiter_id     uuid not null references public.mitarbeiter (id) on delete cascade,
  typ                public.sonstiger_antrag_typ not null,
  betrag             numeric,                 -- Vorschuss : montant demandé
  schicht_id         uuid references public.schichten (id) on delete set null,   -- Tausch : Schicht concerné
  ziel_mitarbeiter_id uuid references public.mitarbeiter (id) on delete set null, -- Tausch : partenaire
  grund              text,
  status             public.presence_status not null default 'beantragt',
  bearbeitet_von     uuid references public.profiles (id),
  bearbeitung_notiz  text,                    -- documentation à l'acceptation (§11)
  datei_id           uuid references public.dateien (id),
  source_key         text unique,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint sonstiger_vorschuss_betrag check (typ <> 'vorschuss' or betrag is not null)
);
create index if not exists sonstige_antraege_ma_idx on public.sonstige_antraege (mitarbeiter_id);

-- ---------------------------------------------------------------------------
-- 10) Scan périodique : dokumente_ablauf_pruefen (pg_cron au staging, appel
--     manuel/test ici). Rafraîchit le status de tous les documents, réévalue le
--     planbar, et émet les alertes J-30/J-7 (idempotentes par doc + palier).
-- ---------------------------------------------------------------------------
create or replace function public.dokumente_ablauf_pruefen()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r        record;
  v_tage   int;
  w        int;
  v_alerts int := 0;
  v_ev     bigint;
begin
  for r in
    select d.id, d.mitarbeiter_id, d.ablauf_am, d.typ_id, t.warnung_tage, t.name as typ_name
    from public.ma_dokumente d
    join public.dokument_typen t on t.id = d.typ_id
    where d.deleted_at is null
  loop
    -- 1) Rafraîchir le snapshot du status (le temps a pu passer).
    update public.ma_dokumente
      set status = public.dokument_status_wert(r.ablauf_am, r.warnung_tage)
      where id = r.id
        and status is distinct from public.dokument_status_wert(r.ablauf_am, r.warnung_tage);

    if r.ablauf_am is null then
      continue;
    end if;
    v_tage := r.ablauf_am - current_date;

    -- 2) Alertes J-30 / J-7 (chaque palier une seule fois par document).
    for w in select unnest(r.warnung_tage) loop
      if v_tage = w then
        v_ev := public.log_event('dokument.ablauf_warnung', 'ma_dokumente', r.id,
          jsonb_build_object('tage', w, 'ablauf_am', r.ablauf_am),
          'dokument_warnung:' || r.id::text || ':' || w::text);
        if v_ev is not null then   -- pas déjà émis
          insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle)
          values ('dokument_ablauf', 'ma_dokumente', r.id, r.ablauf_am::timestamptz,
                  case when w >= 30 then 1 else 2 end, 'teamleiter');
          perform public.benachrichtige_rolle('verwaltung', 'dokument_ablauf', 'wichtig',
            'Dokument läuft ab', r.typ_name || ' läuft in ' || w || ' Tagen ab.',
            'ma_dokumente', r.id);
          perform public.benachrichtige_rolle('einsatzleiter', 'dokument_ablauf', 'wichtig',
            'Dokument läuft ab', r.typ_name || ' läuft in ' || w || ' Tagen ab.',
            'ma_dokumente', r.id);
          v_alerts := v_alerts + 1;
        end if;
      end if;
    end loop;

    -- 3) Réévaluer le planbar (couvre le cas « expiré par écoulement du temps »).
    perform public.mitarbeiter_planbar_setzen(r.mitarbeiter_id);
  end loop;

  return jsonb_build_object('alerts', v_alerts);
end $$;
revoke execute on function public.dokumente_ablauf_pruefen() from public;
grant execute on function public.dokumente_ablauf_pruefen() to service_role;

-- pg_cron : scan quotidien — activé au staging (PGlite n'a pas pg_cron).
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('dokumente-ablauf', '0 6 * * *',
      $job$ select public.dokumente_ablauf_pruefen() $job$);
  else
    raise notice 'pg_cron absent — job "dokumente-ablauf" à activer au staging/prod.';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 11) DSGVO (§3.5). (a) La note (zuverlaessigkeit) devient INVISIBLE au MA et
--     aux profils non habilités : on retire le SELECT au niveau colonne pour
--     authenticated (le grant table-level de P1 est remplacé par un grant
--     colonne par colonne, zuverlaessigkeit exclue) et on l'expose uniquement
--     via la vue mitarbeiter_bewertung (authorize('bewertung.select')).
-- ---------------------------------------------------------------------------
revoke select on public.mitarbeiter from authenticated;
grant select (
  id, name, tel, email, start_adresse, geo, funktionen, eintritt, austritt,
  aktiv, planbar, quelle, migration_status, source_key, created_at, updated_at,
  created_by, deleted_at
) on public.mitarbeiter to authenticated;

-- Vue note : réservée à einsatzleiter/teamleiter/GF/admin (§3.4). Vue « definer »
-- (owner postgres) : lit zuverlaessigkeit malgré le revoke ; le WHERE authorize
-- fait autorité (0 ligne pour les autres, dont le MA et la Verwaltung).
create or replace view public.mitarbeiter_bewertung
with (security_barrier = true) as
select m.id, m.name, m.zuverlaessigkeit, m.funktionen, m.aktiv
from public.mitarbeiter m
where m.deleted_at is null
  and public.authorize('bewertung.select');
grant select on public.mitarbeiter_bewertung to authenticated;

-- Vue métadonnées documents (ablauf_am/status/kategorie) SANS le fichier —
-- pour le suivi planbar & les alertes J-30/J-7 (§3.4 : Einsatzleiter métadonnées).
create or replace view public.ma_dokumente_meta
with (security_barrier = true) as
select d.id, d.mitarbeiter_id, d.typ_id, t.name as typ_name, t.kategorie,
       d.ablauf_am, d.status
from public.ma_dokumente d
join public.dokument_typen t on t.id = d.typ_id
where d.deleted_at is null
  and public.authorize('dokumente.meta.select');
grant select on public.ma_dokumente_meta to authenticated;

-- (b) Ouverture d'un document MÉDICAL : accès loggé (Art. 9 DSGVO). Chaque appel
--     journalise l'accès (pas d'idempotence : toute lecture est tracée) et
--     retourne le fichier. Réservé à dokumente.medizinisch.select.
create or replace function public.dokument_medizinisch_oeffnen(p_dokument_id uuid)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_datei uuid;
  v_pfad  text;
  v_ma    uuid;
  v_med   boolean;
begin
  if not public.authorize('dokumente.medizinisch.select') then
    raise exception 'Keine Berechtigung (dokumente.medizinisch.select)' using errcode = '42501';
  end if;

  select d.datei_id, d.mitarbeiter_id, (t.kategorie = 'medizinisch')
    into v_datei, v_ma, v_med
    from public.ma_dokumente d
    join public.dokument_typen t on t.id = d.typ_id
    where d.id = p_dokument_id and d.deleted_at is null;

  if v_ma is null then
    raise exception 'Dokument % nicht gefunden', p_dokument_id;
  end if;
  if not v_med then
    raise exception 'Dokument % ist nicht medizinisch — normaler Zugriff', p_dokument_id using errcode = '22023';
  end if;

  select pfad into v_pfad from public.dateien where id = v_datei;

  -- Zugriff journalisieren (Art. 9 DSGVO — traçabilité obligatoire).
  perform public.log_event('dokument.medizinisch_geoeffnet', 'ma_dokumente', p_dokument_id,
    jsonb_build_object('mitarbeiter_id', v_ma, 'datei_id', v_datei));

  return jsonb_build_object('dokument_id', p_dokument_id, 'mitarbeiter_id', v_ma,
                            'datei_id', v_datei, 'pfad', v_pfad);
end $$;
grant execute on function public.dokument_medizinisch_oeffnen(uuid) to authenticated, service_role;

-- (c) Export Art. 15 DSGVO : dossier complet d'un MA (note & événements inclus),
--     réservé à dsgvo.export (Verwaltung/GF/Admin), l'export est journalisé.
create or replace function public.dsgvo_export(p_mitarbeiter_id uuid)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_out jsonb;
begin
  if not public.authorize('dsgvo.export') then
    raise exception 'Keine Berechtigung (dsgvo.export)' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'mitarbeiter',   (select to_jsonb(m) from public.mitarbeiter m where m.id = p_mitarbeiter_id),
    'dokumente',     (select coalesce(jsonb_agg(to_jsonb(d)), '[]'::jsonb) from public.ma_dokumente d where d.mitarbeiter_id = p_mitarbeiter_id),
    'schulungen',    (select coalesce(jsonb_agg(to_jsonb(s)), '[]'::jsonb) from public.schulungen s where s.mitarbeiter_id = p_mitarbeiter_id),
    'bewertung',     (select coalesce(jsonb_agg(to_jsonb(e)), '[]'::jsonb) from public.ma_bewertung_ereignisse e where e.mitarbeiter_id = p_mitarbeiter_id),
    'stellungnahmen',(select coalesce(jsonb_agg(to_jsonb(v)), '[]'::jsonb) from public.stellungnahme_verursacher v where v.mitarbeiter_id = p_mitarbeiter_id),
    'presence',      (select coalesce(jsonb_agg(to_jsonb(p)), '[]'::jsonb) from public.presence p where p.mitarbeiter_id = p_mitarbeiter_id),
    'urlaub_konto',  (select coalesce(jsonb_agg(to_jsonb(u)), '[]'::jsonb) from public.urlaub_konto u where u.mitarbeiter_id = p_mitarbeiter_id),
    'sonstige_antraege', (select coalesce(jsonb_agg(to_jsonb(a)), '[]'::jsonb) from public.sonstige_antraege a where a.mitarbeiter_id = p_mitarbeiter_id)
  ) into v_out;

  perform public.log_event('dsgvo.export', 'mitarbeiter', p_mitarbeiter_id,
    jsonb_build_object('umfang', 'art15'));

  return v_out;
end $$;
grant execute on function public.dsgvo_export(uuid) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 12) Triggers techniques : updated_at + audit.
-- ---------------------------------------------------------------------------
drop trigger if exists trg_90_updated_at on public.dokument_typen;
create trigger trg_90_updated_at before update on public.dokument_typen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.ma_dokumente;
create trigger trg_90_updated_at before update on public.ma_dokumente
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.schulungen;
create trigger trg_90_updated_at before update on public.schulungen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.kosten_positionen;
create trigger trg_90_updated_at before update on public.kosten_positionen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.stellungnahmen;
create trigger trg_90_updated_at before update on public.stellungnahmen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.todos;
create trigger trg_90_updated_at before update on public.todos
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.sonstige_antraege;
create trigger trg_90_updated_at before update on public.sonstige_antraege
  for each row execute function public.setze_updated_at();

drop trigger if exists trg_99_audit on public.dokument_typen;
create trigger trg_99_audit after insert or update or delete on public.dokument_typen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.ma_dokumente;
create trigger trg_99_audit after insert or update or delete on public.ma_dokumente
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.schulungen;
create trigger trg_99_audit after insert or update or delete on public.schulungen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.kosten_positionen;
create trigger trg_99_audit after insert or update or delete on public.kosten_positionen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.ma_bewertung_ereignisse;
create trigger trg_99_audit after insert or update or delete on public.ma_bewertung_ereignisse
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.stellungnahmen;
create trigger trg_99_audit after insert or update or delete on public.stellungnahmen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.stellungnahme_verursacher;
create trigger trg_99_audit after insert or update or delete on public.stellungnahme_verursacher
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.todos;
create trigger trg_99_audit after insert or update or delete on public.todos
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.sonstige_antraege;
create trigger trg_99_audit after insert or update or delete on public.sonstige_antraege
  for each row execute function public.audit_zeile();

-- ---------------------------------------------------------------------------
-- 13) RLS — deny by default (§3), policies ciblées (§3.4).
-- ---------------------------------------------------------------------------
alter table public.dokument_typen             enable row level security;
alter table public.ma_dokumente               enable row level security;
alter table public.schulungen                 enable row level security;
alter table public.kosten_positionen          enable row level security;
alter table public.ma_bewertung_ereignisse    enable row level security;
alter table public.stellungnahmen             enable row level security;
alter table public.stellungnahme_verursacher  enable row level security;
alter table public.todos                      enable row level security;
alter table public.sonstige_antraege          enable row level security;

-- dokument_typen : catalogue lisible par tout compte connecté (l'app en a besoin
-- pour les formulaires) ; écriture Verwaltung/Admin.
drop policy if exists dokument_typen_select on public.dokument_typen;
create policy dokument_typen_select on public.dokument_typen
  for select to authenticated using (true);
drop policy if exists dokument_typen_schreiben on public.dokument_typen;
create policy dokument_typen_schreiben on public.dokument_typen
  for all to authenticated
  using ((select public.authorize('dokumente.write')))
  with check ((select public.authorize('dokumente.write')));

-- ma_dokumente : medizinisch → dokumente.medizinisch.select ; autres →
-- dokumente.select OU le MA propriétaire (§3.4). Écriture : dokumente.write.
drop policy if exists ma_dokumente_select on public.ma_dokumente;
create policy ma_dokumente_select on public.ma_dokumente
  for select to authenticated
  using (
    case
      when (select public.dokument_ist_medizinisch(typ_id))
        then (select public.authorize('dokumente.medizinisch.select'))
      else (select public.authorize('dokumente.select'))
        or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    end
  );
drop policy if exists ma_dokumente_schreiben on public.ma_dokumente;
create policy ma_dokumente_schreiben on public.ma_dokumente
  for all to authenticated
  using ((select public.authorize('dokumente.write')))
  with check ((select public.authorize('dokumente.write')));

-- schulungen : lecture Verwaltung/direction/Statistiker (kosten) ; écriture Verwaltung.
drop policy if exists schulungen_select on public.schulungen;
create policy schulungen_select on public.schulungen
  for select to authenticated using ((select public.authorize('schulungen.select')));
drop policy if exists schulungen_schreiben on public.schulungen;
create policy schulungen_schreiben on public.schulungen
  for all to authenticated
  using ((select public.authorize('schulungen.write')))
  with check ((select public.authorize('schulungen.write')));

-- kosten_positionen : lecture kosten.select (Statistiker/Verwaltung/direction) ;
-- écriture kosten.write (Verwaltung standard + Statistiker flexible + Admin, N2).
drop policy if exists kosten_positionen_select on public.kosten_positionen;
create policy kosten_positionen_select on public.kosten_positionen
  for select to authenticated using ((select public.authorize('kosten.select')));
drop policy if exists kosten_positionen_schreiben on public.kosten_positionen;
create policy kosten_positionen_schreiben on public.kosten_positionen
  for all to authenticated
  using ((select public.authorize('kosten.write')))
  with check ((select public.authorize('kosten.write')));

-- ma_bewertung_ereignisse : lecture bewertung.select (Dispo/direction, JAMAIS le
-- MA — §3.4) ; écriture manuelle bewertung.write (les triggers passent en definer).
drop policy if exists ma_bewertung_select on public.ma_bewertung_ereignisse;
create policy ma_bewertung_select on public.ma_bewertung_ereignisse
  for select to authenticated using ((select public.authorize('bewertung.select')));
drop policy if exists ma_bewertung_schreiben on public.ma_bewertung_ereignisse;
create policy ma_bewertung_schreiben on public.ma_bewertung_ereignisse
  for all to authenticated
  using ((select public.authorize('bewertung.write')))
  with check ((select public.authorize('bewertung.write')));

-- stellungnahmen : Einsatzleiter + direction (§2.6) — jamais le MA.
drop policy if exists stellungnahmen_select on public.stellungnahmen;
create policy stellungnahmen_select on public.stellungnahmen
  for select to authenticated using ((select public.authorize('stellungnahmen.select')));
drop policy if exists stellungnahmen_schreiben on public.stellungnahmen;
create policy stellungnahmen_schreiben on public.stellungnahmen
  for all to authenticated
  using ((select public.authorize('stellungnahmen.write')))
  with check ((select public.authorize('stellungnahmen.write')));

drop policy if exists stellungnahme_verursacher_select on public.stellungnahme_verursacher;
create policy stellungnahme_verursacher_select on public.stellungnahme_verursacher
  for select to authenticated using ((select public.authorize('stellungnahmen.select')));
drop policy if exists stellungnahme_verursacher_schreiben on public.stellungnahme_verursacher;
create policy stellungnahme_verursacher_schreiben on public.stellungnahme_verursacher
  for all to authenticated
  using ((select public.authorize('stellungnahmen.write')))
  with check ((select public.authorize('stellungnahmen.write')));

-- todos : chacun voit/gère les SIENNES (besitzer_id = compte) ou celles de son
-- rôle (besitzer_rolle) ; GF/Teamleiter/Admin voient tout (todos.uebersicht) et
-- assignent (todos.zuweisen) ; création 'selbst' par tout compte pour lui-même.
drop policy if exists todos_select on public.todos;
create policy todos_select on public.todos
  for select to authenticated
  using (
    besitzer_id = (select auth.uid())
    or besitzer_rolle::text = (select public.jwt_rolle())
    or (select public.authorize('todos.uebersicht'))
  );
drop policy if exists todos_insert_selbst on public.todos;
create policy todos_insert_selbst on public.todos
  for insert to authenticated
  with check (besitzer_id = (select auth.uid()) and quelle = 'selbst');
drop policy if exists todos_insert_zuweisen on public.todos;
create policy todos_insert_zuweisen on public.todos
  for insert to authenticated
  with check ((select public.authorize('todos.zuweisen')) and quelle = 'zugewiesen');
drop policy if exists todos_update on public.todos;
create policy todos_update on public.todos
  for update to authenticated
  using (
    besitzer_id = (select auth.uid())
    or besitzer_rolle::text = (select public.jwt_rolle())
    or (select public.authorize('todos.zuweisen'))
    or (select public.authorize('todos.uebersicht'))
  )
  with check (
    besitzer_id = (select auth.uid())
    or besitzer_rolle::text = (select public.jwt_rolle())
    or (select public.authorize('todos.zuweisen'))
    or (select public.authorize('todos.uebersicht'))
  );
drop policy if exists todos_delete on public.todos;
create policy todos_delete on public.todos
  for delete to authenticated
  using (
    (besitzer_id = (select auth.uid()) and quelle = 'selbst')
    or (select public.authorize('todos.zuweisen'))
  );

-- sonstige_antraege : le MA voit/dépose les siens (beantragt) ; traitement par
-- antraege.sonstige.write (Verwaltung/Lohn/Einsatzleiter/Admin).
drop policy if exists sonstige_antraege_select on public.sonstige_antraege;
create policy sonstige_antraege_select on public.sonstige_antraege
  for select to authenticated
  using (
    (select public.authorize('antraege.sonstige.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists sonstige_antraege_insert on public.sonstige_antraege;
create policy sonstige_antraege_insert on public.sonstige_antraege
  for insert to authenticated
  with check (
    (select public.authorize('antraege.sonstige.write'))
    or (mitarbeiter_id = (select public.eigene_mitarbeiter_id()) and status = 'beantragt')
  );
drop policy if exists sonstige_antraege_update on public.sonstige_antraege;
create policy sonstige_antraege_update on public.sonstige_antraege
  for update to authenticated
  using (
    (select public.authorize('antraege.sonstige.write'))
    or (mitarbeiter_id = (select public.eigene_mitarbeiter_id()) and status = 'beantragt')
  )
  with check (
    (select public.authorize('antraege.sonstige.write'))
    or (mitarbeiter_id = (select public.eigene_mitarbeiter_id()) and status = 'beantragt')
  );

-- ---------------------------------------------------------------------------
-- 14) GRANTs (la RLS fait autorité ; anon : aucun accès).
-- ---------------------------------------------------------------------------
grant select, insert, update, delete on
  public.dokument_typen,
  public.ma_dokumente,
  public.schulungen,
  public.kosten_positionen,
  public.ma_bewertung_ereignisse,
  public.stellungnahmen,
  public.stellungnahme_verursacher,
  public.todos,
  public.sonstige_antraege
to authenticated;

grant all on
  public.dokument_typen,
  public.ma_dokumente,
  public.schulungen,
  public.kosten_positionen,
  public.ma_bewertung_ereignisse,
  public.stellungnahmen,
  public.stellungnahme_verursacher,
  public.todos,
  public.sonstige_antraege
to service_role;
