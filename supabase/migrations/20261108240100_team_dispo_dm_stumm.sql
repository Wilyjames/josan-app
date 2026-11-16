-- =============================================================================
-- LAUF 4 · B.k5 · Team DISPO, part serveur — point 6 (P2-9) : LA SOURDINE DES DM
-- (08.11.2026, voie hotfix, lot A ubiu ; plage 20261108240000-240999 ; maquette
-- coord/uebergabe maquettes/kommunikation/p/team-app.html : « Stummschalten » /
-- « Benachrichtigungen stummschalten » sur une conversation privée).
-- =============================================================================
-- QUOI : un membre de la Disposition coupe la cloche d'UNE conversation privée
--  (avec UN collègue). Les messages arrivent toujours et se lisent ; seule la
--  cloche « Neue Nachricht von … » se tait. Le groupe « Dispo » a déjà la sienne
--  (dispo_gruppe_stumm, 20261106150100) : rien n'y change.
--
-- OÙ LA CLOCHE SE TAIT : la cloche d'un DM est faite par le CLIENT de
--  l'expéditeur (dispoteam/logic.js#dmGlocke : typ « dispo_nachricht »,
--  quelle_id « dm:<msg>…:konto:<destinataire> ») et écrite par glocke_senden.
--  L'expéditeur ne doit PAS savoir qu'on l'a mis en sourdine : la règle se tient
--  donc chez le destinataire, au seul point où toute cloche passe — un trigger
--  BEFORE INSERT OR UPDATE sur public.notifications. Si le destinataire a mis
--  CET expéditeur en sourdine, la ligne est GARDÉE mais rendue muette : lue
--  (gelesen_am), « poussée » (push_gesendet_am, push_ergebnis 'stumm'), donc
--  ni compteur, ni push. Jeter la ligne (return null) changeait la réponse de
--  glocke_senden à l'expéditeur (geschrieben 0, unveraendert 1) : un oracle
--  (remarque B.k7, prouvée par banc). Sur UPDATE, seule une cloche « réarmée »
--  (push_gesendet_am passé de posé à null : le conflit de glocke_senden) est
--  rendue muette ; l'horloge des push et la lecture n'y touchent pas. Aucune fonction existante n'est réécrite (glocke_senden reste celle
--  de 20261107170000).
--  Ce qui sonne quand même : la cloche « Erwähnung » (typ dispo_erwaehnung,
--  240300, P2-11) et tout autre typ — seul « dispo_nachricht » en dm: se tait.
--
-- DROITS :
--  · table dispo_dm_stumm : RLS active, AUCUNE policy, tout révoqué (public,
--    anon, authenticated) ; seules les RPC SECURITY DEFINER lisent et écrivent ;
--  · SETZEN / LESEN : membre actif de la Disposition (dispo_gruppe_mitglied :
--    actif, rôle disposition, jamais un Testkonto) ; SA sourdine seulement ;
--    le partenaire est un membre de la Disposition, jamais soi-même ; tout
--    partenaire invalide → la MÊME réponse 22023 (pas d'oracle) ;
--  · pas de DELETE : lever la sourdine = stumm=false (la ligne reste).
-- Rejouable (if not exists / create or replace / drop trigger if exists).
-- ROLLBACK :
--   drop trigger if exists trg_05_dispo_dm_stumm on public.notifications;
--   drop function if exists public.dispo_dm_stumm_glocke();
--   drop function if exists public.dispo_dm_stumm_setzen(uuid, boolean);
--   drop function if exists public.dispo_dm_stumm_lesen();
--   delete from public.tabellen_klassen where tabelle = 'dispo_dm_stumm';
--   drop table if exists public.dispo_dm_stumm;
-- Banc : src/__tests__/team-dispo-server/dm-stumm-pglite.test.js
-- =============================================================================

create table if not exists public.dispo_dm_stumm (
  profil       uuid not null references public.profiles (id) on delete cascade,
  partner      uuid not null references public.profiles (id) on delete cascade,
  stumm        boolean not null default true,
  geaendert_am timestamptz not null default now(),
  primary key (profil, partner),
  check (profil <> partner)
);
alter table public.dispo_dm_stumm enable row level security;
revoke all on public.dispo_dm_stumm from public, anon, authenticated;
comment on table public.dispo_dm_stumm is
  'B.k5 (08.11.2026, P2-9) : sourdine d''une conversation privée de la Disposition (profil → partner). '
  'RLS sans policy : seules dispo_dm_stumm_setzen / _lesen et le trigger trg_05_dispo_dm_stumm (security definer) y touchent.';

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values
  ('dispo_dm_stumm', 'betrieb',
   'B.k5 (08.11.2026, P2-9) : la sourdine qu''un membre de la Disposition pose sur une conversation privée. '
   'Réglage personnel du quotidien, sans effet sur la paie ni sur le plan.',
   null, 1)
on conflict (tabelle) do update set klasse = excluded.klasse, begruendung = excluded.begruendung,
  quelle_key = excluded.quelle_key, ordnung = excluded.ordnung, geaendert_am = now();

-- ------------------------------------------------------------
-- POSER (ou lever) la sourdine d'UNE conversation privée.
-- ------------------------------------------------------------
create or replace function public.dispo_dm_stumm_setzen(p_partner uuid, p_stumm boolean)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  -- Une seule réponse pour tout partenaire invalide (null, soi-même, non membre) :
  -- pas d'oracle sur qui est membre (remarque B.k7).
  if p_stumm is null or p_partner is null or p_partner = ich or not public.dispo_gruppe_mitglied(p_partner) then
    raise exception 'Partner ungültig' using errcode = '22023';
  end if;
  insert into public.dispo_dm_stumm as s (profil, partner, stumm, geaendert_am)
  values (ich, p_partner, p_stumm, now())
  on conflict (profil, partner) do update set stumm = excluded.stumm, geaendert_am = now();
  return jsonb_build_object('partner', p_partner, 'stumm', p_stumm);
end;
$$;
revoke execute on function public.dispo_dm_stumm_setzen(uuid, boolean) from public, anon;
grant execute on function public.dispo_dm_stumm_setzen(uuid, boolean) to authenticated, service_role;

-- ------------------------------------------------------------
-- LIRE SES sourdines (la liste des conversations, l'interrupteur).
-- ------------------------------------------------------------
create or replace function public.dispo_dm_stumm_lesen()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  ich uuid := auth.uid();
begin
  if ich is null or not public.dispo_gruppe_mitglied(ich) then
    raise exception 'Keine Berechtigung' using errcode = '42501';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('partner', s.partner, 'stumm', s.stumm) order by s.geaendert_am)
                     from public.dispo_dm_stumm s where s.profil = ich and s.stumm), '[]'::jsonb);
end;
$$;
revoke execute on function public.dispo_dm_stumm_lesen() from public, anon;
grant execute on function public.dispo_dm_stumm_lesen() to authenticated, service_role;

-- ------------------------------------------------------------
-- LA CLOCHE SE TAIT chez le destinataire qui a mis l'expéditeur en sourdine.
-- Seule la cloche d'un message privé (typ dispo_nachricht, quelle_id dm:…) :
-- l'Erwähnung (dispo_erwaehnung) et tout autre typ passent.
-- ------------------------------------------------------------
create or replace function public.dispo_dm_stumm_glocke()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.typ = 'dispo_nachricht' and new.quelle_id like 'dm:%'
     and new.absender_id is not null and new.empfaenger_id is not null
     and (tg_op = 'INSERT' or (old.push_gesendet_am is not null and new.push_gesendet_am is null))
     and exists (select 1 from public.dispo_dm_stumm s
                  where s.profil = new.empfaenger_id and s.partner = new.absender_id and s.stumm) then
    -- la ligne reste (même réponse à l'expéditeur) ; elle ne compte ni ne pousse
    new.gelesen_am       := coalesce(new.gelesen_am, now());
    new.push_gesendet_am := now();
    new.push_ergebnis    := 'stumm';
  end if;
  return new;
end;
$$;
revoke execute on function public.dispo_dm_stumm_glocke() from public, anon, authenticated;

drop trigger if exists trg_05_dispo_dm_stumm on public.notifications;
create trigger trg_05_dispo_dm_stumm before insert or update on public.notifications
  for each row execute function public.dispo_dm_stumm_glocke();
