-- =============================================================================
-- P1 (27.10.2026) — LE COMPTE TROUVE SA FICHE : profiles.mitarbeiter_uuid
-- =============================================================================
-- MESURÉ EN PRODUCTION (lecture seule, 27.10.2026) : 98 comptes, 85 de rôle
-- mitarbeiter ; profiles.mitarbeiter_uuid posé : 0 sur 98 (Staging 18/25).
-- eigene_mitarbeiter_id() lit CETTE colonne : elle rend null pour tout le
-- monde, et avec elle 21 fonctions (rpc_schicht_antwort, woche_bestaetigen,
-- ist_eigene_zuweisung…) et 60+ policies (zuweisungen_select,
-- ist_zeiten_eigene…). Côté client, la confirmation d'une Schicht cherche la
-- Zuweisung par eigene_mitarbeiter_id() (bestaetigung/repository.js
-- zuweisungIdFinden) : sans lien, la RPC est sautée et seul le KV reçoit la
-- réponse.
-- POURQUOI STAGING EN A 18 : l'Edge Function `backfill` (phase 1) pose le lien
-- par la règle ci-dessous ; elle n'a pas tourné en Production depuis la sortie
-- d'usine (scripts/production-factory-reset.mjs remet le lien à null). AUCUN
-- déclencheur ne le pose pour un compte neuf.
--
-- LA RÈGLE (celle du backfill) : profiles.mitarbeiter_id (l'id KV de la fiche,
-- posé à l'invitation) → mitarbeiter par ma_von_source, fiche vivante
-- (deleted_at null), et SEULEMENT si aucun autre compte ne vise la même fiche.
-- Mesuré : 83 comptes ont une cible unique, 1 fiche est visée par deux
-- comptes (aucun des deux n'est lié : à trancher), 2 ids sans fiche, 1 compte
-- sans id.
--
-- CE QUE POSE CETTE MIGRATION (aucune donnée n'est changée ici — la reprise
-- des comptes existants est supabase/nur-produktion/20261027_profile_mitarbeiter_verknuepfen.mjs) :
--  · profil_mitarbeiter_ziel(profil) : la cible selon la règle ;
--  · trg_06_mitarbeiter_link (profiles, BEFORE INSERT / UPDATE OF
--    mitarbeiter_id) : un compte neuf ou dont l'id change reçoit sa cible ;
--    un uuid posé explicitement dans la même écriture est gardé ;
--  · trg_96_profil_link (mitarbeiter, AFTER INSERT / UPDATE OF source_key,
--    deleted_at) : la fiche qui naît après le compte le rattrape ; une fiche
--    supprimée détache ses comptes.
--
-- ROLLBACK :
--   drop trigger if exists trg_06_mitarbeiter_link on public.profiles;
--   drop trigger if exists trg_96_profil_link on public.mitarbeiter;
--   drop function if exists public.profil_mitarbeiter_link_trg();
--   drop function if exists public.mitarbeiter_profil_link_trg();
--   drop function if exists public.profil_mitarbeiter_ziel(uuid, text);
-- =============================================================================

create or replace function public.profil_mitarbeiter_ziel(p_profil uuid, p_ref text)
returns uuid
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select m.id
    from public.mitarbeiter m
   where nullif(btrim(coalesce(p_ref, '')), '') is not null
     and m.id = public.ma_von_source(btrim(p_ref))
     and m.deleted_at is null
     and not exists (select 1 from public.profiles o
                      where o.id is distinct from p_profil
                        and (o.mitarbeiter_uuid = m.id
                             or (nullif(btrim(coalesce(o.mitarbeiter_id, '')), '') is not null
                                 and public.ma_von_source(btrim(o.mitarbeiter_id)) = m.id)))
$$;
comment on function public.profil_mitarbeiter_ziel(uuid, text) is
  'P1 (27.10.2026) : la fiche d un compte — son mitarbeiter_id KV par ma_von_source, fiche vivante, '
  'et aucun autre compte sur la même fiche. Null sinon : on ne devine jamais.';
revoke all on function public.profil_mitarbeiter_ziel(uuid, text) from public, anon, authenticated;

create or replace function public.profil_mitarbeiter_link_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if tg_op = 'UPDATE' and new.mitarbeiter_uuid is distinct from old.mitarbeiter_uuid then
    return new;   -- posé explicitement dans cette écriture : on le garde
  end if;
  if tg_op = 'INSERT' and new.mitarbeiter_uuid is not null then
    return new;
  end if;
  new.mitarbeiter_uuid := public.profil_mitarbeiter_ziel(new.id, new.mitarbeiter_id);
  return new;
end;
$$;
revoke all on function public.profil_mitarbeiter_link_trg() from public, anon, authenticated;

drop trigger if exists trg_06_mitarbeiter_link on public.profiles;
create trigger trg_06_mitarbeiter_link
  before insert or update of mitarbeiter_id on public.profiles
  for each row execute function public.profil_mitarbeiter_link_trg();

create or replace function public.mitarbeiter_profil_link_trg()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if new.deleted_at is not null then
    update public.profiles set mitarbeiter_uuid = null where mitarbeiter_uuid = new.id;
    return null;
  end if;
  -- les comptes qui visent cette fiche et n'ont pas encore de lien
  update public.profiles p
     set mitarbeiter_uuid = public.profil_mitarbeiter_ziel(p.id, p.mitarbeiter_id)
   where p.mitarbeiter_uuid is null
     and nullif(btrim(coalesce(p.mitarbeiter_id, '')), '') is not null
     and (btrim(p.mitarbeiter_id) = new.source_key or 'ma:' || btrim(p.mitarbeiter_id) = new.source_key
          or btrim(p.mitarbeiter_id) = new.id::text);
  return null;
end;
$$;
revoke all on function public.mitarbeiter_profil_link_trg() from public, anon, authenticated;

drop trigger if exists trg_96_profil_link on public.mitarbeiter;
create trigger trg_96_profil_link
  after insert or update of source_key, deleted_at on public.mitarbeiter
  for each row execute function public.mitarbeiter_profil_link_trg();
