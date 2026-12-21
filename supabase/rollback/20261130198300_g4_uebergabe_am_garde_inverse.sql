-- =============================================================================
-- INVERSE de 20261130198300_g4_uebergabe_am_garde.sql — M3 vague 4 G4, 30.11.2026. JAMAIS JOUÉ D'OFFICE.
-- Immédiat, sans DDL : update public.app_config set value = value - 'koordination:uebergabe_am_garde_1130' where key = 'read_from';
-- Complet : le corps de PRODUCTION d'avant (md5 prosrc 4344a03843a694dc54edd5275af34b8a = 20261108209800), son
-- commentaire, ses droits ; le trigger trg_18_gf03_koordination_zuweisen n'a pas été touché. Aucune donnée, aucun DELETE.
-- =============================================================================
create or replace function public.app_state_gf03_zuweisen()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_rolle text;
  v_drole text;
  v_alt   jsonb := '[]'::jsonb;
  v_neu   jsonb;
  v_n     jsonb;
  v_a     jsonb;
begin
  if tg_op = 'UPDATE' and new.value is not distinct from old.value then
    return new;
  end if;
  v_rolle := coalesce(nullif(current_setting('request.jwt.claims', true), '')::json ->> 'role', '');
  if v_rolle not in ('authenticated', 'anon') then
    return new;                                   -- le service n'est pas jugé
  end if;
  v_drole := public.app_state_drole();
  if v_drole is distinct from 'qm' then
    return new;                                   -- seul le profil qui propose est jugé
  end if;
  begin
    v_neu := new.value::jsonb -> 'todos';
    if tg_op = 'UPDATE' then v_alt := coalesce(old.value::jsonb -> 'todos', '[]'::jsonb); end if;
  exception when others then
    return new;
  end;
  if v_neu is null or jsonb_typeof(v_neu) <> 'array' then return new; end if;
  if jsonb_typeof(v_alt) <> 'array' then v_alt := '[]'::jsonb; end if;

  for v_n in select e from jsonb_array_elements(v_neu) e where jsonb_typeof(e) = 'object' loop
    -- la QM chez elle (r2). Une tâche SANS porteur (rôle, id ET nom vides) n'est posée chez aucun
    -- service (W4 smoke ⑦ : tous les profils, QM compris, écrivent state:koordination ; T1 :
    -- « aucune » Abteilung) : elle passe d'elle-même, son triplet ne change pas et elle ne devient
    -- pas zugewiesen. Lui donner un rôle, un id ou un nom est un changement de porteur (p2).
    if coalesce(v_n ->> 'besitzerRolle', '') = 'qm' then continue; end if;
    v_a := null;
    if v_n ? 'id' then
      select e into v_a from jsonb_array_elements(v_alt) e
       where jsonb_typeof(e) = 'object' and e ->> 'id' = v_n ->> 'id' limit 1;
    end if;
    -- a) NOUVELLE (v_a null : son porteur « change » de rien) ou b) RÉATTRIBUÉE (d1, d2).
    -- Le porteur est le TRIPLET besitzerRolle / besitzerId / besitzerName (relecture vh7e :
    -- todoFehler admet une tâche confiée à une seule personne, p1/p2) ; vide = absent.
    if (nullif(btrim(coalesce(v_n ->> 'besitzerRolle', '')), ''),
        nullif(btrim(coalesce(v_n ->> 'besitzerId', '')), ''),
        nullif(btrim(coalesce(v_n ->> 'besitzerName', '')), ''))
       is distinct from
       (nullif(btrim(coalesce(v_a ->> 'besitzerRolle', '')), ''),
        nullif(btrim(coalesce(v_a ->> 'besitzerId', '')), ''),
        nullif(btrim(coalesce(v_a ->> 'besitzerName', '')), ''))
       or (coalesce(v_n ->> 'quelle', '') = 'zugewiesen'
           and coalesce(v_a ->> 'quelle', '') <> 'zugewiesen') then          -- c) DEVIENT zugewiesen
      raise exception 'gf03_zuweisen_verweigert: Der Qualitätsmanager schlägt vor, er weist keine Aufgabe zu (%)',
          coalesce(v_n ->> 'id', '?')
        using errcode = '42501',
              hint = 'GF-03 (07.11.2026) : Wortlaut 287, der QM schlägt vor.';
    end if;
  end loop;
  return new;
end
$function$;
revoke all on function public.app_state_gf03_zuweisen() from public, anon, authenticated;
comment on function public.app_state_gf03_zuweisen() is
  'GF-03 (07.11.2026) : une session qm ne pose pas d''Aufgabe quelle=zugewiesen chez un autre profil (Wortlaut 287). Le service n''est pas jugé.';

