-- =============================================================================
-- 20261113432990 · train 39 · E7 (audit trains 1–37) — QCM W1D.1 du propriétaire
-- (30.10.2026) : « Heures du bureau : refuser les chevauchements ? » → a) « Refuser
-- au serveur ». Reprise de 20261031142900_qcm_w1d1_buero_ueberlappung (jamais
-- posée), numéro neuf (A.mig …zslz), SOUS INTERRUPTEUR AUS. Touche la paie
-- (heures de bureau) : AUS par défaut, bascule par le coordinateur seul.
-- =============================================================================
-- LA RÈGLE — la même que src/modules/lohn/bueroPlausi.js `bueroUeberlappung` :
--   deux lignes VIVANTES (geloescht ≠ true) de state:buero, même maId, même
--   datum, toutes deux avec von ET bis « HH:MM », dont les fenêtres se
--   recouvrent (bis ≤ von = passe minuit, + 24 h) → refus P0001
--   « buero_ueberlappung ». Une ligne sans von/bis ne chevauche rien. Seules les
--   lignes que l'écriture POSE ou CHANGE sont jugées : un recouvrement ancien
--   déjà stocké n'empêche pas d'écrire autre chose — aussi par upsert (v2 : sur
--   BEFORE INSERT, l'ancienne valeur est relue dans la ligne en place).
-- INTERRUPTEUR : app_config.read_from["lohn:buero_ueberlappung_server"] = "an".
--   AUS : le déclencheur rend la ligne telle quelle (la prod d'aujourd'hui).
--   Fiche : docs/schalter/lohn-buero-ueberlappung-server.md.
-- Non jugés : le service (claims vides, service_role).
-- Fonctions NEUVES (absentes de la prod) : aucun corps de prod n'est écrasé.
--   REVOKE public, anon, authenticated (seul le déclencheur les appelle).
-- Banc : src/__tests__/e7-1113/w1d1-buero-ueberlappung-pglite.test.js.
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
revoke all on function public.buero_minuten(text) from public, anon, authenticated;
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
  if not coalesce((select c.value ->> 'lohn:buero_ueberlappung_server' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return new;   -- AUS : la prod d'aujourd'hui
  end if;
  v_rolle := case when v_claims = '' then '' else coalesce(v_claims::jsonb ->> 'role', '') end;
  if v_rolle not in ('authenticated', 'anon') then return new; end if;
  begin
    if tg_op = 'INSERT' then
      -- v2 (A.mig …adje) : un upsert (insert … on conflict do update) passe d'abord par BEFORE INSERT ;
      -- l'ancienne valeur est alors celle de la ligne en place, sinon toute la liste serait jugée neuve.
      begin select a.value::jsonb into v_alt from public.app_state a where a.key = new.key; exception when others then v_alt := null; end;
    else
      v_alt := old.value::jsonb;
    end if;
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

-- La sonde de dokumente_wache_probe suit les déclencheurs BEFORE UPDATE d'app_state (jumeau probe_trg_19*), comme 432270.
do $do$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$do$;
