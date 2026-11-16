-- =============================================================================
-- LAUF 4 · lohn-droits · L-D4 / L-D5 (audit paie 06.11.2026, D4 et D5, Bloquants)
-- app_state_vorschuss_garde (20261027040785:60-62) laissait passer toute
-- sortie de « genehmigt » vers « abgezogen » ou « entfallen », quel que soit
-- l'auteur, et la règle MA (eigen_regel status ∈ {entfallen}) n'impose pas
-- d'état de départ :
--   D4 · le MA fait tomber SON Vorschuss accordé (genehmigt → entfallen) ;
--   D5 · EL, TL ou Verwaltung (schreiben.antraege sans droit Lohn) le marquent
--        « abgezogen » sans aucune ligne de retenue.
-- RÈGLE (Inhaber §6.17 ①, Wortlaut « un Vorschuss accordé est retenu par le
-- Lohn ») : sans antraege.vorschuss_entscheiden (GF, Admin, Lohn) —
--   · décider (→ genehmigt / abgelehnt) reste refusé ;
--   · un Vorschuss DÉCIDÉ (genehmigt, abgelehnt) ou RETENU (abgezogen) ne
--     change plus de statut, SAUF genehmigt → abgezogen avec
--     schreiben.lohn_abzuege (la retenue du Lohn) ;
--   · un Vorschuss genehmigt ne disparaît pas de la liste, ne passe pas à
--     la corbeille (geloescht) et ne change pas de montant ;
--   · relecture A.rel-paie L-D45-T : est Vorschuss toute entrée dont l'ancien
--     OU le nouveau typ est « vorschuss » ; changer le typ exige
--     antraege.vorschuss_entscheiden.
-- Le retrait par le MA avant décision (kollege / beantragt → entfallen,
-- antraege/repository.js:1066) reste libre. Lohn, GF, Admin : non touchés.
-- ROLLBACK : rejouer la fonction de 20261027040785.
-- =============================================================================
create or replace function public.app_state_vorschuss_garde()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_alt    jsonb;
  v_neu    jsonb;
  e        jsonb;
  a        jsonb;
  v_vor    text;
  v_nach   text;
  v_entsch constant text[] := array['genehmigt', 'abgelehnt'];
  v_msg    constant text := 'Keine Berechtigung — einen Vorschuss entscheiden nur Geschäftsführung und Lohn (antraege.vorschuss_entscheiden)';
begin
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  if public.app_state_grundschluessel(new.key) <> 'state:sonstige_antraege' then return new; end if;
  if public.authorize('antraege.vorschuss_entscheiden') then return new; end if;
  begin
    v_neu := new.value::jsonb;
    v_alt := case when tg_op = 'UPDATE' then old.value::jsonb
                  else (select s.value::jsonb from public.app_state s where s.key = new.key) end;
  exception when others then return new;   -- illisible : trg_15/trg_16 en jugent
  end;
  if jsonb_typeof(v_neu -> 'antraege') <> 'array' then
    -- la liste disparaît : seulement s'il n'y avait aucun Vorschuss accordé
    if jsonb_typeof(v_alt -> 'antraege') = 'array' and exists (
         select 1 from jsonb_array_elements(v_alt -> 'antraege') y
          where jsonb_typeof(y) = 'object' and y ->> 'typ' = 'vorschuss' and y ->> 'status' = 'genehmigt'
            and coalesce(y ->> 'geloescht', 'false') not in ('true')) then
      raise exception '%', v_msg using errcode = '42501';
    end if;
    return new;
  end if;
  for e in select x from jsonb_array_elements(v_neu -> 'antraege') x loop
    if jsonb_typeof(e) <> 'object' then continue; end if;
    a := null;
    if jsonb_typeof(v_alt -> 'antraege') = 'array' then
      select y into a from jsonb_array_elements(v_alt -> 'antraege') y
       where jsonb_typeof(y) = 'object' and y ->> 'id' = e ->> 'id' limit 1;
    end if;
    -- relecture L-D45-T : un Vorschuss par l'ANCIEN ou le NOUVEAU typ ; changer le typ = décider
    if coalesce(e ->> 'typ', '') <> 'vorschuss' and coalesce(a ->> 'typ', '') <> 'vorschuss' then continue; end if;
    if a is not null and (a ->> 'typ') is distinct from (e ->> 'typ') then
      raise exception '%', v_msg using errcode = '42501';
    end if;
    v_vor := a ->> 'status';
    v_nach := e ->> 'status';
    -- le montant d'un Vorschuss accordé ne change pas sans le droit
    if v_vor = 'genehmigt' and (a -> 'betrag') is distinct from (e -> 'betrag') then
      raise exception '%', v_msg using errcode = '42501';
    end if;
    -- un Vorschuss accordé ne passe pas à la corbeille sans le droit
    if v_vor = 'genehmigt' and v_nach = 'genehmigt'
       and coalesce(a ->> 'geloescht', 'false') <> 'true' and coalesce(e ->> 'geloescht', 'false') = 'true' then
      raise exception '%', v_msg using errcode = '42501';
    end if;
    if v_vor is not distinct from v_nach then continue; end if;
    if v_nach = any (v_entsch) then
      raise exception '%', v_msg using errcode = '42501';
    end if;
    if v_vor = any (v_entsch) or v_vor = 'abgezogen' then
      if not (v_vor = 'genehmigt' and v_nach = 'abgezogen' and public.authorize('schreiben.lohn_abzuege')) then
        raise exception '%', v_msg using errcode = '42501';
      end if;
    end if;
  end loop;
  -- un Vorschuss accordé ne sort pas de la liste
  if jsonb_typeof(v_alt -> 'antraege') = 'array' and exists (
       select 1 from jsonb_array_elements(v_alt -> 'antraege') y
        where jsonb_typeof(y) = 'object' and y ->> 'typ' = 'vorschuss' and y ->> 'status' = 'genehmigt'
          and coalesce(y ->> 'geloescht', 'false') <> 'true'
          and not exists (select 1 from jsonb_array_elements(v_neu -> 'antraege') z
                           where jsonb_typeof(z) = 'object' and z ->> 'id' = y ->> 'id')) then
    raise exception '%', v_msg using errcode = '42501';
  end if;
  return new;
end;
$$;
