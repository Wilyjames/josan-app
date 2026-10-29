-- =============================================================================
-- EXT-33 · S03 (Audit 26.10, Entscheid Koordinator 28.10 #20 Punkt 6) —
-- LA QUITTANCE D'UNE ÉCRITURE : « est-elle arrivée ? » après un délai
-- =============================================================================
-- Une écriture KV (`app_state`, CAS sur `version`) qui dépasse sa borne de 30 s
-- côté client part en file, avec la version LUE avant. Si le serveur l'avait
-- pourtant validée, le rejeu tombe sur sa PROPRE écriture : collision — la
-- saisie de l'utilisateur est présentée comme un conflit avec elle-même.
-- (Audit S03 : « un abandon client ne prouve pas son annulation serveur ».)
--
-- Cette migration pose la quittance, rien d'autre :
--   · schreib_quittungen : (intent, key, version, profil, am). Une ligne par
--     intention d'écriture ARRIVÉE. Lisible par son seul auteur (RLS) ;
--     aucune écriture cliente (pas de policy d'écriture, pas de GRANT).
--   · trg_97_schreib_quittung (AFTER INSERT OR UPDATE ON app_state) : si la
--     requête porte l'en-tête `x-schreib-intent` (PostgREST : request.headers),
--     la quittance est posée DANS LA MÊME TRANSACTION que l'écriture — elle
--     existe si et seulement si l'écriture a été validée. Sans en-tête (le
--     cas de toute écriture tant que le Schalter `schreib_quittung` est coupé,
--     et de tout chemin serveur) : sortie immédiate, sans analyse JSON. Un
--     en-tête mal formé est IGNORÉ : il ne peut jamais faire échouer l'écriture.
--   · schreib_quittung(p_intent) : « mon intention X est-elle arrivée, et à
--     quelle version ? » — pour l'appelant seulement ; purge au passage SES
--     quittances de plus d'un jour.
--
-- Additive : une table, un trigger, deux fonctions neuves. Aucun droit
-- existant n'est touché ; la table neuve n'a ni INSERT/UPDATE/DELETE client
-- ni accès anon. Le client ne s'en sert que Schalter allumé (app_config
-- `schreib_quittung`, coupé par défaut).
--
-- ROLLBACK :
--   drop trigger if exists trg_97_schreib_quittung on public.app_state;
--   drop function if exists public.schreib_quittung(uuid);
--   drop function if exists public.schreib_quittung_setzen();
--   delete from public.tabellen_klassen where tabelle = 'schreib_quittungen';
--   drop table if exists public.schreib_quittungen;
-- =============================================================================
create table if not exists public.schreib_quittungen (
  intent uuid primary key,
  key text not null,
  version bigint,
  profil uuid not null,
  am timestamptz not null default now()
);
create index if not exists schreib_quittungen_profil_am_idx on public.schreib_quittungen (profil, am);

alter table public.schreib_quittungen enable row level security;
drop policy if exists schreib_quittungen_eigene on public.schreib_quittungen;
create policy schreib_quittungen_eigene on public.schreib_quittungen
  for select to authenticated using (profil = (select auth.uid()));

revoke all on table public.schreib_quittungen from public, anon, authenticated;
grant select on table public.schreib_quittungen to authenticated;
grant all on table public.schreib_quittungen to service_role;

create or replace function public.schreib_quittung_setzen()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_h text := current_setting('request.headers', true);
  v_i text;
  v_uid uuid;
begin
  if v_h is null or position('x-schreib-intent' in v_h) = 0 or left(btrim(v_h), 1) <> '{' then
    return null;
  end if;
  v_i := (v_h::jsonb) ->> 'x-schreib-intent';
  if v_i is null or v_i !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    return null;
  end if;
  v_uid := auth.uid();
  if v_uid is null then
    return null;
  end if;
  insert into public.schreib_quittungen (intent, key, version, profil)
  values (v_i::uuid, new.key, new.version, v_uid)
  on conflict (intent) do update set key = excluded.key, version = excluded.version, am = now()
    where public.schreib_quittungen.profil = excluded.profil;
  return null;
end;
$$;

revoke all on function public.schreib_quittung_setzen() from public, anon, authenticated;

drop trigger if exists trg_97_schreib_quittung on public.app_state;
create trigger trg_97_schreib_quittung after insert or update on public.app_state
  for each row execute function public.schreib_quittung_setzen();

create or replace function public.schreib_quittung(p_intent uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_q public.schreib_quittungen;
begin
  if v_uid is null then
    raise exception 'schreib_quittung: nicht angemeldet' using errcode = '42501';
  end if;
  delete from public.schreib_quittungen where profil = v_uid and am < now() - interval '1 day' and intent <> p_intent;
  select * into v_q from public.schreib_quittungen where intent = p_intent and profil = v_uid;
  if not found then
    return jsonb_build_object('angekommen', false);
  end if;
  return jsonb_build_object('angekommen', true, 'key', v_q.key, 'version', v_q.version, 'am', v_q.am);
end;
$$;

revoke all on function public.schreib_quittung(uuid) from public, anon, authenticated;
grant execute on function public.schreib_quittung(uuid) to authenticated, service_role;

comment on table public.schreib_quittungen is
  'EXT-33 S03 : quittances des écritures app_state portant x-schreib-intent (même transaction). Lecture : son auteur.';
comment on function public.schreib_quittung(uuid) is
  'EXT-33 S03 : l''intention d''écriture de l''appelant est-elle arrivée, et à quelle version ?';

-- 29.10.2026 (train 3.5.5, garde wache1) : la classe de la table neuve, posee
-- dans la migration QUI LA CREE.
insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key)
values ('schreib_quittungen', 'system',
  'EXT-33 S03 (3.5.5) : les quittances d ecriture (intention arrivee ou non). Mecanique de transport, purgee apres un jour : '
  'pas une donnee d entreprise, rien a sauvegarder ni a restaurer.',
  null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();
