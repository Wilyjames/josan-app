-- =============================================================================
-- 20260718500000_p6_chat_schicht.sql — P6 : chat par SCHICHT (v2)
-- =============================================================================
-- PLAN-V2.md §2.8 (konversationen/nachrichten), §7-P6, et Wortlaut
-- (docs/ANFORDERUNGEN-WORTLAUT.md) :
--   §4  « chat par Schicht » ; « message groupé au Schicht du jour + privé à une
--        personne planifiée avec lui » ;
--   correction 18.07 : « chat groupé PAR SCHICHT pas par Kalenderwoche » — la KW
--        comme critère de groupe n'a aucun sens, on regroupe par Schicht.
--   §22 (bonus retenu) : chat par Schicht à cycle de vie AUTOMATIQUE — créé à la
--        planification, membres = l'ÉQUIPE du Schicht, ARCHIVÉ (lecture seule) à
--        la clôture.
--
-- Modèle :
--   1. konversationen        — un fil (typ schicht/sakra_kanal/direkt/gruppe),
--                              ref vers son objet (schichten pour typ=schicht),
--                              cycle de vie status aktiv/archiviert.
--   2. konversation_teilnehmer — membres (profil) + letzte_lesung_am (badge non
--                              lus). Pour un chat de SCHICHT : synchronisé par
--                              trigger sur zuweisungen → membres = équipe du Schicht.
--   3. nachrichten           — text et/ou datei_id, gepinnt, autor.
--
-- Invariants garantis côté base (vérifiés par db-test.mjs, section V) :
--   • le chat d'un Schicht naît à la 1re planification (INSERT zuweisungen) et
--     ses membres SONT EXACTEMENT l'équipe planifiée sur ce Schicht (trigger) ;
--   • une conversation 'direkt' ne peut avoir que 2 participants et seulement
--     entre collègues d'un même Schicht (RPC + trigger de garde) ;
--   • à la clôture du Schicht (status abgeschlossen/storniert) la conversation
--     passe archiviert → lecture seule (INSERT nachricht refusé) ;
--   • RLS = PARTICIPANTS (ist_teilnehmer). Exception documentée §3.3 : lecture
--     des conversations de Schicht ARCHIVÉES par les rôles de supervision
--     (Baustellen-Postfach) via authorize('chat.archiv.select').
--
-- Convention (mêmes que P1–P5) : id uuid pk gen_random_uuid(), created_at/
-- updated_at (trigger trg_90), created_by → profiles, écritures sensibles via
-- trigger/RPC security definer, RLS deny by default. PGlite (CI) : pas de
-- pg_cron ; l'archivage est un trigger, pas un scan.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 0) Enums.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.konversation_typ as enum (
  'schicht',      -- fil de l'équipe d'un Schicht (ref_id → schichten.id)
  'sakra_kanal',  -- canal unique LN-Management ↔ tous les Sakras (§14, P4)
  'direkt',       -- messagerie privée entre 2 personnes d'un même Schicht (§4)
  'gruppe'        -- groupe ad hoc (réserve)
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.konversation_status as enum (
  'aktiv',
  'archiviert'    -- lecture seule (Schicht clôturé)
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 1) konversationen.
-- ---------------------------------------------------------------------------
create table if not exists public.konversationen (
  id            uuid primary key default gen_random_uuid(),
  typ           public.konversation_typ not null,
  ref_tabelle   text,                         -- 'schichten' pour typ=schicht
  ref_id        uuid,                         -- schicht_id pour typ=schicht
  titel         text,
  status        public.konversation_status not null default 'aktiv',
  archiviert_am timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  created_by    uuid references public.profiles (id)
);
-- Un seul fil par Schicht (le trigger schicht_team_sync s'appuie dessus).
create unique index if not exists konversationen_schicht_unique
  on public.konversationen (ref_id) where typ = 'schicht';
create index if not exists konversationen_ref_idx on public.konversationen (ref_tabelle, ref_id);
create index if not exists konversationen_typ_status_idx on public.konversationen (typ, status);
comment on table public.konversationen is
  'Fils de discussion (§2.8). typ=schicht → membres = équipe du Schicht (trigger), archivé à la clôture. RLS = participants (+ archives §3.3).';

-- ---------------------------------------------------------------------------
-- 2) konversation_teilnehmer — membres. letzte_lesung_am alimente le badge.
-- ---------------------------------------------------------------------------
create table if not exists public.konversation_teilnehmer (
  id               uuid primary key default gen_random_uuid(),
  konversation_id  uuid not null references public.konversationen (id) on delete cascade,
  profil_id        uuid not null references public.profiles (id) on delete cascade,
  letzte_lesung_am timestamptz,
  created_at       timestamptz not null default now(),
  unique (konversation_id, profil_id)
);
create index if not exists konversation_teilnehmer_profil_idx on public.konversation_teilnehmer (profil_id);
comment on table public.konversation_teilnehmer is
  'Membres d''une conversation + letzte_lesung_am (non-lus). Pour un chat de Schicht : synchronisé sur zuweisungen (membres = équipe planifiée).';

-- ---------------------------------------------------------------------------
-- 3) nachrichten — un message porte du texte et/ou un fichier (§25 : upload).
-- ---------------------------------------------------------------------------
create table if not exists public.nachrichten (
  id              uuid primary key default gen_random_uuid(),
  konversation_id uuid not null references public.konversationen (id) on delete cascade,
  autor_id        uuid references public.profiles (id),
  text            text,
  datei_id        uuid references public.dateien (id),
  gepinnt         boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint nachrichten_inhalt_ck check (text is not null or datei_id is not null)
);
create index if not exists nachrichten_konversation_idx on public.nachrichten (konversation_id, created_at);
create index if not exists nachrichten_gepinnt_idx on public.nachrichten (konversation_id) where gepinnt;
comment on table public.nachrichten is
  'Messages d''une conversation (text et/ou datei_id, gepinnt). Temps réel : Broadcast privé chat:{konversation_id} (§1.3).';

-- ---------------------------------------------------------------------------
-- 4) Helper RLS : le compte connecté est-il PARTICIPANT de cette conversation ?
--    security definer (évite la récursion de policy sur konversation_teilnehmer).
-- ---------------------------------------------------------------------------
create or replace function public.ist_teilnehmer(p_konversation uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.konversation_teilnehmer t
    where t.konversation_id = p_konversation
      and t.profil_id = auth.uid()
  )
$$;
grant execute on function public.ist_teilnehmer(uuid) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 5) schicht_konversation_sichern — fil (idempotent) d'un Schicht + son titre.
--    security definer : appelé depuis un trigger sur zuweisungen (JWT Dispo).
-- ---------------------------------------------------------------------------
create or replace function public.schicht_konversation_sichern(p_schicht uuid)
returns uuid
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_konv  uuid;
  v_titel text;
begin
  select k.id into v_konv
  from public.konversationen k
  where k.typ = 'schicht' and k.ref_id = p_schicht;
  if v_konv is not null then
    return v_konv;
  end if;

  select coalesce(b.name, 'Schicht') || ' · ' || to_char(s.datum, 'DD.MM.YYYY')
    into v_titel
  from public.schichten s
  join public.baustellen b on b.id = s.baustelle_id
  where s.id = p_schicht;

  insert into public.konversationen (typ, ref_tabelle, ref_id, titel)
  values ('schicht', 'schichten', p_schicht, coalesce(v_titel, 'Schicht'))
  returning id into v_konv;
  return v_konv;
end $$;
revoke execute on function public.schicht_konversation_sichern(uuid) from public;
grant execute on function public.schicht_konversation_sichern(uuid) to service_role;

-- ---------------------------------------------------------------------------
-- 6) Synchronisation ÉQUIPE ⇄ MEMBRES du chat de Schicht (Wortlaut §22 :
--    « membres = l'équipe »). À chaque Zuweisung créée : le fil existe et le MA
--    (ses comptes actifs) devient membre. À chaque Zuweisung supprimée : si le
--    MA n'a plus de Zuweisung sur ce Schicht, il quitte le fil.
-- ---------------------------------------------------------------------------
create or replace function public.schicht_team_sync()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_konv   uuid;
  v_profil uuid;
begin
  v_konv := public.schicht_konversation_sichern(new.schicht_id);
  for v_profil in
    select p.id from public.profiles p
    where p.mitarbeiter_uuid = new.mitarbeiter_id and p.aktiv
  loop
    insert into public.konversation_teilnehmer (konversation_id, profil_id)
    values (v_konv, v_profil)
    on conflict (konversation_id, profil_id) do nothing;
  end loop;
  return null;
end $$;

create or replace function public.schicht_team_entfernen()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if exists (
    select 1 from public.zuweisungen z
    where z.schicht_id = old.schicht_id and z.mitarbeiter_id = old.mitarbeiter_id
  ) then
    return null;                       -- encore planifié (autre Zuweisung) : reste membre
  end if;
  delete from public.konversation_teilnehmer t
  using public.konversationen k
  where t.konversation_id = k.id
    and k.typ = 'schicht' and k.ref_id = old.schicht_id
    and t.profil_id in (
      select p.id from public.profiles p where p.mitarbeiter_uuid = old.mitarbeiter_id
    );
  return null;
end $$;

drop trigger if exists trg_74_chat_team on public.zuweisungen;
create trigger trg_74_chat_team after insert on public.zuweisungen
  for each row execute function public.schicht_team_sync();
drop trigger if exists trg_74_chat_team_del on public.zuweisungen;
create trigger trg_74_chat_team_del after delete on public.zuweisungen
  for each row execute function public.schicht_team_entfernen();

-- ---------------------------------------------------------------------------
-- 7) Cycle de vie : à la clôture du Schicht (abgeschlossen/storniert), le fil
--    passe ARCHIVIERT (lecture seule). Wortlaut §22 : « archivé à la clôture ».
-- ---------------------------------------------------------------------------
create or replace function public.schicht_chat_archivieren()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if new.status is distinct from old.status
     and new.status in ('abgeschlossen', 'storniert') then
    update public.konversationen
    set status = 'archiviert', archiviert_am = now()
    where typ = 'schicht' and ref_id = new.id and status = 'aktiv';
  end if;
  return new;
end $$;

drop trigger if exists trg_74_chat_archiv on public.schichten;
create trigger trg_74_chat_archiv after update on public.schichten
  for each row execute function public.schicht_chat_archivieren();

-- ---------------------------------------------------------------------------
-- 8) nachricht_basis (BEFORE INSERT) : (a) l'autor d'un client est TOUJOURS
--    lui-même (jamais forgé) ; (b) pas d'écriture dans un fil archivé.
-- ---------------------------------------------------------------------------
create or replace function public.nachricht_basis()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if public.jwt_rolle() is not null then
    new.autor_id := auth.uid();        -- client authentifié : autor = auth.uid()
  end if;
  if exists (
    select 1 from public.konversationen k
    where k.id = new.konversation_id and k.status = 'archiviert'
  ) then
    raise exception 'Konversation archiviert — nur Lesezugriff'
      using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists trg_04_nachricht_basis on public.nachrichten;
create trigger trg_04_nachricht_basis before insert on public.nachrichten
  for each row execute function public.nachricht_basis();

-- ---------------------------------------------------------------------------
-- 9) Garde 'direkt' : une conversation privée = 2 participants MAXIMUM
--    (Wortlaut §4 : « une personne en particulier »).
-- ---------------------------------------------------------------------------
create or replace function public.teilnehmer_direkt_limit()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if exists (
    select 1 from public.konversationen k
    where k.id = new.konversation_id and k.typ = 'direkt'
  ) and (
    select count(*) from public.konversation_teilnehmer t
    where t.konversation_id = new.konversation_id
  ) >= 2 then
    raise exception 'Direktnachricht: nur 2 Teilnehmer erlaubt'
      using errcode = '23514';
  end if;
  return new;
end $$;

drop trigger if exists trg_04_direkt_limit on public.konversation_teilnehmer;
create trigger trg_04_direkt_limit before insert on public.konversation_teilnehmer
  for each row execute function public.teilnehmer_direkt_limit();

-- ---------------------------------------------------------------------------
-- 10) RPC direkt_konversation_oeffnen — ouvre (ou retrouve) le fil privé entre
--     le MA connecté et un COLLÈGUE d'un même Schicht (Wortlaut §4 :
--     « choisir une personne en particulier planifiée avec lui pour l'écrire »).
--     Refus si le partenaire n'est pas un collègue (ist_kollege) — RLS métier.
-- ---------------------------------------------------------------------------
create or replace function public.direkt_konversation_oeffnen(p_partner_profil uuid)
returns uuid
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_mich       uuid := auth.uid();
  v_partner_ma uuid;
  v_konv       uuid;
begin
  if v_mich is null then
    raise exception 'Nicht angemeldet' using errcode = '42501';
  end if;
  if p_partner_profil = v_mich then
    raise exception 'Direktnachricht an sich selbst nicht möglich' using errcode = '22023';
  end if;
  select p.mitarbeiter_uuid into v_partner_ma
  from public.profiles p where p.id = p_partner_profil;
  if v_partner_ma is null then
    raise exception 'Partner ist kein Mitarbeiter' using errcode = '42501';
  end if;
  if not public.ist_kollege(v_partner_ma) then
    raise exception 'Direktnachricht nur mit Kolleg:innen desselben Schichts'
      using errcode = '42501';
  end if;

  -- fil privé existant entre exactement ces deux profils ?
  select k.id into v_konv
  from public.konversationen k
  where k.typ = 'direkt'
    and (select count(*) from public.konversation_teilnehmer t where t.konversation_id = k.id) = 2
    and exists (select 1 from public.konversation_teilnehmer t where t.konversation_id = k.id and t.profil_id = v_mich)
    and exists (select 1 from public.konversation_teilnehmer t where t.konversation_id = k.id and t.profil_id = p_partner_profil)
  limit 1;

  if v_konv is null then
    insert into public.konversationen (typ, titel, created_by)
    values ('direkt', null, v_mich)
    returning id into v_konv;
    insert into public.konversation_teilnehmer (konversation_id, profil_id)
    values (v_konv, v_mich), (v_konv, p_partner_profil);
  end if;
  return v_konv;
end $$;
grant execute on function public.direkt_konversation_oeffnen(uuid) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 11) Triggers techniques (updated_at + audit du CYCLE DE VIE des fils ;
--     pas d'audit sur nachrichten : volume élevé, aucune valeur d'audit).
-- ---------------------------------------------------------------------------
drop trigger if exists trg_90_updated_at on public.konversationen;
create trigger trg_90_updated_at before update on public.konversationen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.nachrichten;
create trigger trg_90_updated_at before update on public.nachrichten
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_99_audit on public.konversationen;
create trigger trg_99_audit after insert or update or delete on public.konversationen
  for each row execute function public.audit_zeile();

-- ---------------------------------------------------------------------------
-- 12) RLS — deny by default, PARTICIPANTS (+ archives Schicht §3.3).
-- ---------------------------------------------------------------------------
alter table public.konversationen           enable row level security;
alter table public.konversation_teilnehmer  enable row level security;
alter table public.nachrichten              enable row level security;

-- konversationen : les participants ; + les rôles de supervision lisent les
-- fils de Schicht ARCHIVÉS (Baustellen-Postfach — résout la contradiction
-- onglet Chat / dossier chantier, PLAN-V2 §3.3). Aucune écriture client
-- (création par trigger/RPC security definer).
drop policy if exists konversationen_select on public.konversationen;
create policy konversationen_select on public.konversationen
  for select to authenticated
  using (
    public.ist_teilnehmer(id)
    or (typ = 'schicht' and status = 'archiviert' and (select public.authorize('chat.archiv.select')))
  );

-- teilnehmer : un participant voit la liste des membres de SES conversations ;
-- il ne met à jour QUE sa propre ligne (letzte_lesung_am — badge non lus).
drop policy if exists konversation_teilnehmer_select on public.konversation_teilnehmer;
create policy konversation_teilnehmer_select on public.konversation_teilnehmer
  for select to authenticated
  using (public.ist_teilnehmer(konversation_id));
drop policy if exists konversation_teilnehmer_lesung on public.konversation_teilnehmer;
create policy konversation_teilnehmer_lesung on public.konversation_teilnehmer
  for update to authenticated
  using (profil_id = (select auth.uid()))
  with check (profil_id = (select auth.uid()));

-- nachrichten : les participants lisent et postent (autor forcé + garde archivé
-- par trg_04_nachricht_basis) ; supervision → lecture des archives de Schicht.
drop policy if exists nachrichten_select on public.nachrichten;
create policy nachrichten_select on public.nachrichten
  for select to authenticated
  using (
    public.ist_teilnehmer(konversation_id)
    or exists (
      select 1 from public.konversationen k
      where k.id = konversation_id and k.typ = 'schicht' and k.status = 'archiviert'
        and (select public.authorize('chat.archiv.select'))
    )
  );
drop policy if exists nachrichten_insert on public.nachrichten;
create policy nachrichten_insert on public.nachrichten
  for insert to authenticated
  with check (public.ist_teilnehmer(konversation_id));
drop policy if exists nachrichten_update on public.nachrichten;
create policy nachrichten_update on public.nachrichten
  for update to authenticated
  using (public.ist_teilnehmer(konversation_id))
  with check (public.ist_teilnehmer(konversation_id));

-- ---------------------------------------------------------------------------
-- 13) GRANTs minimaux (la RLS fait autorité).
-- ---------------------------------------------------------------------------
grant select on public.konversationen to authenticated;
grant select, update on public.konversation_teilnehmer to authenticated;
grant select, insert, update on public.nachrichten to authenticated;
grant all on public.konversationen, public.konversation_teilnehmer,
             public.nachrichten to service_role;
