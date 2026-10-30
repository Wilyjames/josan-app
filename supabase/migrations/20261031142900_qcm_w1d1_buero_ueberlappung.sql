-- =============================================================================
-- QCM W1D.1 · 30.10.2026 — BÜRO-STUNDEN : LE SERVEUR REFUSE LE CHEVAUCHEMENT.
-- K1-QCM-LOS-B, Zweig feat/qcm-los-b2 (Delta auf fix/w1d-geld-buero).
-- =============================================================================
-- Inhaber, QCM 30.10 (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md), W1D.1 :
--   « Heures du bureau : refuser les chevauchements ? » → a) « Refuser au serveur ».
-- (FRAGE 1 de K3-FIX-W1D-GELD-BUERO, #43 6524038893.)
--
-- LA RÈGLE — la même que src/modules/lohn/bueroPlausi.js `bueroUeberlappung` :
--   deux lignes VIVANTES (geloescht ≠ true) de state:buero, même maId, même
--   datum, toutes deux avec von ET bis « HH:MM », dont les fenêtres se
--   recouvrent (bis ≤ von = passe minuit, + 24 h) → refus P0001
--   « buero_ueberlappung ». Une ligne sans von/bis (seulement des heures) ne
--   chevauche rien.
-- SEULES LES LIGNES QUE L'ÉCRITURE POSE OU CHANGE sont jugées (nouvel id, ou
--   maId/datum/von/bis/geloescht différents) : un recouvrement ancien déjà en
--   base ne bloque pas la validation du mois ni une autre saisie.
-- Sessions clientes seulement (claims role authenticated/anon) ; le service
-- n'est pas jugé. Aucun droit ne change.
--
-- Rejouable : create or replace / drop trigger if exists.
-- ROLLBACK :
--   drop trigger if exists trg_19b_app_state_buero_ueberlappung on public.app_state;
--   drop function if exists public.app_state_buero_ueberlappung();
--   drop function if exists public.buero_minuten(text);
-- =============================================================================

create or replace function public.buero_minuten(p text)
returns integer
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when btrim(coalesce(p, '')) ~ '^\d{1,2}:\d{2}$'
              then split_part(btrim(p), ':', 1)::int * 60 + split_part(btrim(p), ':', 2)::int end
$$;
revoke all on function public.buero_minuten(text) from public, anon;
grant execute on function public.buero_minuten(text) to authenticated, service_role;

create or replace function public.app_state_buero_ueberlappung()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_rolle  text;
  v_alt    jsonb := '[]'::jsonb;
  v_neu    jsonb;
  v_e      jsonb;
  v_u      jsonb;
  v_a      int;
  v_b      int;
begin
  v_rolle := case when v_claims = '' then '' else coalesce(v_claims::jsonb ->> 'role', '') end;
  if v_rolle not in ('authenticated', 'anon') then return new; end if;
  begin
    if tg_op = 'UPDATE' then v_alt := old.value::jsonb; end if;
    v_neu := new.value::jsonb;
  exception when others then
    return new;   -- illisible : rien à juger
  end;
  if jsonb_typeof(v_neu) is distinct from 'array' then return new; end if;
  if jsonb_typeof(v_alt) is distinct from 'array' then v_alt := '[]'::jsonb; end if;

  for v_e in select e from jsonb_array_elements(v_neu) e
              where jsonb_typeof(e) = 'object'
                and coalesce(e ->> 'geloescht', 'false') <> 'true'
                and public.buero_minuten(e ->> 'von') is not null
                and public.buero_minuten(e ->> 'bis') is not null
                and not exists (select 1 from jsonb_array_elements(v_alt) a
                                 where jsonb_typeof(a) = 'object' and a ->> 'id' = e ->> 'id'
                                   and a ->> 'maId' is not distinct from e ->> 'maId'
                                   and a ->> 'datum' is not distinct from e ->> 'datum'
                                   and a ->> 'von' is not distinct from e ->> 'von'
                                   and a ->> 'bis' is not distinct from e ->> 'bis'
                                   and coalesce(a ->> 'geloescht', 'false') = coalesce(e ->> 'geloescht', 'false')) loop
    v_a := public.buero_minuten(v_e ->> 'von');
    v_b := public.buero_minuten(v_e ->> 'bis');
    if v_b <= v_a then v_b := v_b + 1440; end if;
    v_u := null;
    select x into v_u from jsonb_array_elements(v_neu) x
     where jsonb_typeof(x) = 'object'
       and x ->> 'id' is distinct from v_e ->> 'id'
       and coalesce(x ->> 'geloescht', 'false') <> 'true'
       and x ->> 'maId' = v_e ->> 'maId' and x ->> 'datum' = v_e ->> 'datum'
       and public.buero_minuten(x ->> 'von') is not null
       and public.buero_minuten(x ->> 'bis') is not null
       and v_a < (public.buero_minuten(x ->> 'bis')
                  + case when public.buero_minuten(x ->> 'bis') <= public.buero_minuten(x ->> 'von') then 1440 else 0 end)
       and public.buero_minuten(x ->> 'von') < v_b
     limit 1;
    if v_u is not null then
      raise exception using errcode = 'P0001',
        message = 'buero_ueberlappung: ' || (v_e ->> 'datum') || ' ' || (v_e ->> 'von') || '–' || (v_e ->> 'bis')
                  || ' überschneidet sich mit ' || (v_u ->> 'von') || '–' || (v_u ->> 'bis') || ' (QCM W1D.1)';
    end if;
  end loop;
  return new;
end $$;
revoke all on function public.app_state_buero_ueberlappung() from public, anon, authenticated;

drop trigger if exists trg_19b_app_state_buero_ueberlappung on public.app_state;
create trigger trg_19b_app_state_buero_ueberlappung
  before insert or update on public.app_state
  for each row
  when (new.key in ('state:buero', 'demo:state:buero'))
  execute function public.app_state_buero_ueberlappung();
