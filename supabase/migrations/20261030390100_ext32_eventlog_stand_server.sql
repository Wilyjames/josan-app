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
-- CE QUE FAIT LE TRIGGER trg_39_eventlog_stand (après insert/update/delete
-- d'une tranche vive, `state:eventlog` ou `state:eventlog_tag_*`) : il recompte
-- toutes les tranches vives (somme des longueurs de tableau, valeur nulle = 0)
-- et pose `state:eventlog_stand` = {anzahl, stand, server: true}, version + 1.
-- Le compte est EXACT (le client faisait vorher + 1 − archivées). Le marqueur
-- `server: true` dit au client (liveStandLesen) qu'il peut s'abstenir. Sans
-- cette migration, le marqueur n'apparaît jamais et le client écrit comme
-- avant : le client peut partir avant la base.
--
-- LES DROITS NE BOUGENT PAS. Personne ne reçoit un droit d'écrire de plus :
-- le compteur se déduit des tranches qu'une écriture autorisée vient de poser
-- (SECURITY DEFINER pour lire toutes les tranches et poser la ligne du
-- compteur, comme le client le faisait au nom du même acte). La lecture du
-- compteur reste celle de la RLS de app_state. La fonction n'est pas
-- exécutable directement (trigger seul).
--
-- Seules les clés SANS préfixe de démonstration sont concernées (la démo n'a
-- pas de serveur).
--
-- Rejouable : create or replace, drop trigger if exists.
--
-- ROLLBACK :
--   drop trigger if exists trg_39_eventlog_stand on public.app_state;
--   drop trigger if exists trg_39_eventlog_stand_weg on public.app_state;
--   drop function if exists public.eventlog_stand_nachfuehren();
--   drop function if exists public.eventlog_stand_setzen();
--   (le compteur reste avec `server: true` jusqu'au prochain acte : le client
--    le réécrit alors… seulement s'il ne voit plus le marqueur. Pour revenir
--    entièrement : update public.app_state set value = (value::jsonb - 'server')::text
--      where key = 'state:eventlog_stand';)
-- =============================================================================

-- Le calcul, une seule fois : appelé par le trigger et, à la pose, par la
-- migration elle-même (le compteur EXISTE alors avec `server: true` avant le
-- premier acte — sinon le client, qui ne voit pas encore le marqueur, écrirait
-- sa propre ligne par-dessus celle que le trigger vient de poser : 409).
create or replace function public.eventlog_stand_setzen()
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_n    bigint;
  v_wert text;
begin
  select coalesce(sum(case when jsonb_typeof(a.value::jsonb) = 'array'
                           then jsonb_array_length(a.value::jsonb) else 0 end), 0)
    into v_n
    from public.app_state a
   where (a.key = 'state:eventlog' or starts_with(a.key, 'state:eventlog_tag_'))
     and a.value is not null;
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

revoke all on function public.eventlog_stand_setzen() from public, anon, authenticated;

create or replace function public.eventlog_stand_nachfuehren()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  perform public.eventlog_stand_setzen();
  return null;
end;
$$;

comment on function public.eventlog_stand_nachfuehren() is
  'EXT-32 (28.10.2026, audit P15 a) : apres ecriture d''une tranche vive du Verlauf (state:eventlog, state:eventlog_tag_*), '
  'recompte la fenetre vive et pose state:eventlog_stand {anzahl, stand, server:true}. Le client qui lit server:true n''ecrit plus le compteur.';

revoke all on function public.eventlog_stand_nachfuehren() from public, anon, authenticated;

drop trigger if exists trg_39_eventlog_stand on public.app_state;
create trigger trg_39_eventlog_stand
  after insert or update on public.app_state
  for each row
  when (new.key = 'state:eventlog' or starts_with(new.key, 'state:eventlog_tag_'))
  execute function public.eventlog_stand_nachfuehren();

drop trigger if exists trg_39_eventlog_stand_weg on public.app_state;
create trigger trg_39_eventlog_stand_weg
  after delete on public.app_state
  for each row
  when (old.key = 'state:eventlog' or starts_with(old.key, 'state:eventlog_tag_'))
  execute function public.eventlog_stand_nachfuehren();

-- À la pose : le compteur porte le marqueur dès maintenant (voir plus haut).
select public.eventlog_stand_setzen();
