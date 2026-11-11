-- =============================================================================
-- LOT L (sécurité, 11.11.2026) · 9 — cloches : un Mitarbeiter n'écrase plus la
-- cloche d'un autre expéditeur ni celle du serveur (INTERRUPTEUR, AUS par
-- défaut) ; le compteur de débit des fonctions edge accepte « notify ».
--
-- Deux portes écrivent une cloche à clé (quelle_id) par
-- « on conflict (empfaenger_id, quelle_id) do update » :
--   · glocke_senden (RPC) refuse depuis QCM E1 d'écraser la cloche d'un AUTRE
--     expéditeur quand l'un des deux est un Mitarbeiter — mais seulement si
--     l'ancienne ligne A un expéditeur : les cloches que le serveur pose
--     lui-même (absender_id null, clé déterministe « dok-ablauf:<id>:<date>:<w> »…)
--     se laissaient remplacer chez chaque destinataire du bureau et repartaient
--     « non lues ». Mesuré (banc l9) ;
--   · notification_upsert (fonction edge notify) n'avait aucune garde d'expéditeur.
-- Correction, à UN endroit pour les deux portes, sans redéfinir ni l'une ni
-- l'autre : un déclencheur BEFORE UPDATE sur notifications, borné par WHEN au
-- seul cas « la ligne change d'expéditeur ». Quand le NOUVEL expéditeur est un
-- compte Mitarbeiter et que l'ancienne ligne n'était pas la sienne (un autre
-- compte, ou le serveur), la ligne reste telle quelle (la mise à jour de CETTE
-- ligne est sautée ; l'appelant la compte comme non écrite).
-- INTERRUPTEUR read_from.glocke_fremde_fest = 'ein' (absent = AUS = avant, mot
-- pour mot). Pourquoi : une cloche ancienne qu'un Mitarbeiter avait lui-même
-- émise avant que la colonne absender_id existe porte aussi null — il ne
-- pourrait plus la mettre à jour. Décision du propriétaire. Runbook :
-- docs/schalter/lot-l-sicherheit.md.
--
-- edge_drossel_zaehlen (service_role seul) : « notify » s'ajoute aux deux
-- domaines admis (fonction reprise mot pour mot, et la contrainte CHECK de la
-- table edge_drossel de même : verrou bref sur une table de quelques lignes).
-- La fonction edge notify y compte les appels d'un compte hors Disposition
-- (200 en 10 minutes) : le plafond existant compte des LIGNES, et réécrire la
-- même clé avec un texte alterné n'en ajoute aucune tout en réarmant le push.
-- Idempotente. Aucune donnée touchée.
-- =============================================================================
create or replace function public.notification_fremder_absender_fest()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $fn$
begin
  if coalesce((select c.value ->> 'glocke_fremde_fest' from public.app_config c
                where c.key = 'read_from'), '') <> 'ein' then
    return new;                                                    -- AUS
  end if;
  if exists (select 1 from public.profiles p where p.id = new.absender_id and p.role = 'mitarbeiter') then
    return null;                                                   -- la cloche d'autrui reste
  end if;
  return new;
end $fn$;
revoke all on function public.notification_fremder_absender_fest() from public, anon, authenticated;

drop trigger if exists trg_01_fremder_absender_fest on public.notifications;
create trigger trg_01_fremder_absender_fest before update on public.notifications
  for each row
  when (old.quelle_id is not null and new.absender_id is not null
        and old.absender_id is distinct from new.absender_id)
  execute function public.notification_fremder_absender_fest();

alter table public.edge_drossel drop constraint if exists edge_drossel_bereich_check;
alter table public.edge_drossel add constraint edge_drossel_bereich_check
  check (bereich = any (array['assistent_ki'::text, 'kartenlink'::text, 'notify'::text]));

create or replace function public.edge_drossel_zaehlen(p_uid uuid, p_bereich text, p_max integer, p_fenster_s integer DEFAULT 600)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $fn$
declare
  v_n int;
begin
  if p_uid is null or p_bereich not in ('assistent_ki', 'kartenlink', 'notify')
     or p_max is null or p_max not between 1 and 200
     or coalesce(p_fenster_s, 0) not between 60 and 3600 then
    raise exception 'edge_drossel_zaehlen : ungültige Angaben' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext('edge_drossel:' || p_uid::text || ':' || p_bereich));
  delete from public.edge_drossel
   where konto = p_uid and bereich = p_bereich and am < now() - make_interval(secs => p_fenster_s);
  select count(*) into v_n from public.edge_drossel where konto = p_uid and bereich = p_bereich;
  if v_n >= p_max then return false; end if;
  insert into public.edge_drossel (konto, bereich) values (p_uid, p_bereich);
  return true;
end $fn$
;
