-- =============================================================================
-- EXT-32 · 28.10.2026 · Audit 26.10 P15 (a) — LE COMPTEUR DE LA FENÊTRE VIVE
-- TENU PAR LE SERVEUR. Koordinator #20 6479000394.
--
-- POURQUOI. En `read_from.verlauf = dual` (prod), un `logEreignis` coûte 3
-- requêtes d'écriture : rpc verlauf_anhaengen, PATCH state:eventlog, puis
-- PATCH state:eventlog_stand (le compteur de la fenêtre vive, src/lib/verlauf.js
-- liveStandSchreiben). Le compteur se déduit entièrement des tranches : le
-- serveur le tient désormais dans la MÊME transaction que l'écriture de la
-- tranche, et le client n'a plus à l'écrire.
--
-- CE QUE FONT LES TRIGGERS trg_39_eventlog_stand_* (PAR INSTRUCTION, après
-- insert/update/delete sur app_state, seulement si l'instruction touche une
-- tranche vive `state:eventlog` ou `state:eventlog_tag_*`) : ils recomptent
-- toutes les tranches vives (somme des longueurs de tableau ; valeur nulle ou
-- illisible = 0) et posent `state:eventlog_stand` = {anzahl, stand, server:
-- true}, version + 1. Le compte est EXACT (le client faisait vorher + 1 −
-- archivées). Le marqueur `server: true` dit au client (liveStandLesen) qu'il
-- peut s'abstenir.
--
-- À LA POSE, la migration pose déjà le compteur avec son marqueur : sans cela
-- le premier client, qui ne voit pas encore le marqueur, écrivait sa propre
-- ligne par-dessus celle que le trigger venait de poser (insert → 409 ; banc
-- w4/r31-ma-kraftstoff-alltag, gegenprobe EXT-50).
--
-- PAR INSTRUCTION, et non par ligne : une insertion en masse de N tranches ne
-- recompte pas N fois (coût quadratique ; banc sim5 app-state-key-pattern-idx,
-- 20 000 tranches d'un coup).
--
-- JAMAIS BLOQUANT : une tranche illisible (non JSON) compte 0 ; si le compte
-- échoue malgré tout, le marqueur est retiré (le client reprend son compte) et
-- l'écriture de la tranche passe.
--
-- LES DROITS NE BOUGENT PAS. Personne ne reçoit un droit d'écrire de plus :
-- le compteur se déduit des tranches qu'une écriture autorisée vient de poser
-- (SECURITY DEFINER pour lire toutes les tranches et poser la ligne du
-- compteur, comme le client le faisait au nom du même acte). La lecture du
-- compteur reste celle de la RLS de app_state. Les deux fonctions ne sont
-- exécutables par personne (trigger et migration seuls).
--
-- Seules les clés SANS préfixe de démonstration sont concernées (la démo n'a
-- pas de serveur).
--
-- Rejouable : create or replace, drop trigger if exists, compteur recalculé.
--
-- ROLLBACK :
--   drop trigger if exists trg_39_eventlog_stand_neu on public.app_state;
--   drop trigger if exists trg_39_eventlog_stand_upd on public.app_state;
--   drop trigger if exists trg_39_eventlog_stand_weg on public.app_state;
--   drop function if exists public.eventlog_stand_nachfuehren();
--   drop function if exists public.eventlog_stand_setzen();
--   update public.app_state set value = (value::jsonb - 'server')::text
--    where key = 'state:eventlog_stand';   -- le client reprend son compte
-- =============================================================================

create or replace function public.eventlog_stand_setzen()
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_n    bigint := 0;
  v_wert text;
  v_z    record;
begin
  -- Tranche par tranche : une valeur illisible (non JSON) compte 0 au lieu de
  -- faire échouer l'écriture qui a déclenché le calcul.
  for v_z in select a.value from public.app_state a
              where (a.key = 'state:eventlog' or starts_with(a.key, 'state:eventlog_tag_'))
                and a.value is not null loop
    begin
      if jsonb_typeof(v_z.value::jsonb) = 'array' then
        v_n := v_n + jsonb_array_length(v_z.value::jsonb);
      end if;
    exception when others then null;
    end;
  end loop;
  v_wert := jsonb_build_object(
    'anzahl', v_n,
    'stand',  to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'server', true)::text;
  insert into public.app_state as s (key, value, version, updated_at)
  values ('state:eventlog_stand', v_wert, 1, now())
  on conflict (key) do update
    set value = excluded.value, version = coalesce(s.version, 0) + 1, updated_at = now();
end;
$$;

comment on function public.eventlog_stand_setzen() is
  'EXT-32 (28.10.2026, audit P15 a) : recompte la fenetre vive du Verlauf (state:eventlog, state:eventlog_tag_*) '
  'et pose state:eventlog_stand {anzahl, stand, server:true}. Appelee par trg_39_eventlog_stand_* et a la pose.';

revoke all on function public.eventlog_stand_setzen() from public, anon, authenticated;

create or replace function public.eventlog_stand_nachfuehren()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_betroffen boolean;
begin
  if tg_op = 'DELETE' then
    select exists (select 1 from alt where alt.key = 'state:eventlog' or starts_with(alt.key, 'state:eventlog_tag_'))
      into v_betroffen;
  else
    select exists (select 1 from neu where neu.key = 'state:eventlog' or starts_with(neu.key, 'state:eventlog_tag_'))
      into v_betroffen;
  end if;
  if not v_betroffen then return null; end if;
  begin
    perform public.eventlog_stand_setzen();
  exception when others then
    begin
      update public.app_state set value = (value::jsonb - 'server')::text
       where key = 'state:eventlog_stand' and value is not null;
    exception when others then null;
    end;
  end;
  return null;
end;
$$;

comment on function public.eventlog_stand_nachfuehren() is
  'EXT-32 (28.10.2026, audit P15 a) : trigger par instruction ; si une tranche vive du Verlauf est touchee, '
  'eventlog_stand_setzen(). Ne fait jamais echouer l''ecriture : en cas d''erreur, retire le marqueur server.';

revoke all on function public.eventlog_stand_nachfuehren() from public, anon, authenticated;

drop trigger if exists trg_39_eventlog_stand on public.app_state;   -- forme par ligne d'un état antérieur de ce lot

drop trigger if exists trg_39_eventlog_stand_neu on public.app_state;
create trigger trg_39_eventlog_stand_neu
  after insert on public.app_state
  referencing new table as neu
  for each statement
  execute function public.eventlog_stand_nachfuehren();

drop trigger if exists trg_39_eventlog_stand_upd on public.app_state;
create trigger trg_39_eventlog_stand_upd
  after update on public.app_state
  referencing new table as neu
  for each statement
  execute function public.eventlog_stand_nachfuehren();

drop trigger if exists trg_39_eventlog_stand_weg on public.app_state;
create trigger trg_39_eventlog_stand_weg
  after delete on public.app_state
  referencing old table as alt
  for each statement
  execute function public.eventlog_stand_nachfuehren();

-- À la pose : le compteur porte le marqueur dès maintenant (voir l'en-tête).
select public.eventlog_stand_setzen();
