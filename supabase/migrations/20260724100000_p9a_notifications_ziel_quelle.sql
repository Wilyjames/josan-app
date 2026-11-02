-- =============================================================================
-- 20260724100000_p9a_notifications_ziel_quelle.sql — P9a : parité cloche v1
-- (bascule 24.07). La cloche KV a deux capacités que la table P2 n'avait pas :
--   1. `ziel` jsonb — cible de clic dynamique ({view:…} Dispo / {tab:…} MA),
--      Wortlaut 18.07 « notification cliquée → ouvre la chose EN GRAND ».
--   2. `quelle_id` text — id DÉTERMINISTE côté émetteur ("fz-tuev:<id>:<stufe>",
--      "ks-rueckzahlung:<id>"…) → une ré-émission REMPLACE la notification
--      (pas d'empilement), exactement comme kv.sende.
-- L'écriture reste RÉSERVÉE au serveur : notification_upsert (security definer,
-- EXECUTE service_role seul) est appelée par l'Edge Function `notify`, qui
-- authentifie l'émetteur et route `an:` vers les profils. Aucun client ne
-- forge de notification (même durcissement qu'en P2).
-- =============================================================================

alter table public.notifications add column if not exists ziel jsonb;
alter table public.notifications add column if not exists quelle_id text;

comment on column public.notifications.ziel is
  'Cible de clic dynamique ({view} Dispo / {tab} MA) — repli côté client via sicheresZiel (jamais de clic mort).';
comment on column public.notifications.quelle_id is
  'Id déterministe de l''émetteur : une ré-émission remplace la notification (unique par empfänger).';

create unique index if not exists notifications_quelle_uq
  on public.notifications (empfaenger_id, quelle_id) where quelle_id is not null;

-- ---------------------------------------------------------------------------
-- notification_upsert — insert simple sans quelle_id ; avec quelle_id :
-- REMPLACEMENT (contenu rafraîchi, lu/accusé/push remis à zéro — la
-- notification redevient « à traiter », sémantique kv.sende).
-- ---------------------------------------------------------------------------
create or replace function public.notification_upsert(
  p_empfaenger  uuid,
  p_typ         text,
  p_prioritaet  public.notification_prioritaet,
  p_titel       text,
  p_text        text default null,
  p_ziel        jsonb default null,
  p_quelle_id   text default null
) returns uuid
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_id uuid;
begin
  if p_quelle_id is null then
    insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, ziel)
    values (p_empfaenger, p_typ, p_prioritaet, p_titel, p_text, p_ziel)
    returning id into v_id;
    return v_id;
  end if;
  insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, ziel, quelle_id)
  values (p_empfaenger, p_typ, p_prioritaet, p_titel, p_text, p_ziel, p_quelle_id)
  on conflict (empfaenger_id, quelle_id) where quelle_id is not null
  do update set
    typ = excluded.typ,
    prioritaet = excluded.prioritaet,
    titel = excluded.titel,
    text = excluded.text,
    ziel = excluded.ziel,
    created_at = now(),
    gelesen_am = null,
    bestaetigt_am = null,
    push_gesendet_am = null
  returning id into v_id;
  return v_id;
end $$;

revoke execute on function public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text) from public;
grant execute on function public.notification_upsert(uuid, text, public.notification_prioritaet, text, text, jsonb, text) to service_role;

-- ---------------------------------------------------------------------------
-- Protection UPDATE étendue : ziel et quelle_id sont figés pour les clients
-- (seuls gelesen_am/bestaetigt_am restent modifiables par l'empfänger).
-- ---------------------------------------------------------------------------
create or replace function public.notification_update_schutz()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if public.jwt_rolle() is null then
    return new;
  end if;
  if new.id               is distinct from old.id
     or new.empfaenger_id is distinct from old.empfaenger_id
     or new.typ           is distinct from old.typ
     or new.prioritaet    is distinct from old.prioritaet
     or new.titel         is distinct from old.titel
     or new.text          is distinct from old.text
     or new.ref_tabelle   is distinct from old.ref_tabelle
     or new.ref_id        is distinct from old.ref_id
     or new.ziel          is distinct from old.ziel
     or new.quelle_id     is distinct from old.quelle_id
     or new.push_gesendet_am is distinct from old.push_gesendet_am
     or new.created_at    is distinct from old.created_at then
    raise exception 'Nur gelesen_am/bestaetigt_am dürfen vom Empfänger geändert werden'
      using errcode = '42501';
  end if;
  return new;
end $$;
