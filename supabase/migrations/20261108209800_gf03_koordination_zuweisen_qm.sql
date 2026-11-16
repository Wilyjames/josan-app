-- =============================================================================
-- GF-03 · 07.11.2026 (lot gf-projekte, B.kosten ; audit C.aud-gf) — LE QM
-- PROPOSE, IL N'ORDONNE PAS : AUSSI AU SERVEUR.
-- =============================================================================
-- BEFUND
--   Wortlaut 287 : le Qualitätsmanager propose, il n'assigne pas. Le
--   navigateur le garde (koordination/repository.js todoSpeichern, profil de
--   SESSION verlaufAkteur().drole ; GfCockpit masque ZuweisenBox). Au serveur,
--   state:koordination ne garde que `ziele` (20261031160200, E18) : une
--   écriture directe d'une session qm pose une Aufgabe « zugewiesen » chez un
--   autre profil.
-- WAS
--   trg_18_gf03_koordination_zuweisen (BEFORE INSERT OR UPDATE sur app_state,
--   clés state:koordination / demo:state:koordination). Compare `todos` PAR ID.
--   Une session dont app_state_drole() = 'qm' (NUR_VORSCHLAG_ROLLEN,
--   koordination/logic.js) est refusée (42501) pour une Aufgabe dont le
--   porteur qui en résulte n'est pas la QM (besitzerRolle ≠ 'qm') et qui
--     a/b) NAÎT avec un porteur ou en CHANGE, le porteur étant le triplet
--        besitzerRolle / besitzerId / besitzerName (relectures d1, d2, p1, p2),
--     c) DEVIENT quelle = 'zugewiesen'.
--   Passent : les tâches de la QM elle-même (r2) et l'édition d'une tâche
--   d'un autre service sans changement de besitzerRolle.
--   Non jugés (comme torWache et trg_18 nachtrag) : le service, une session
--   sans profil Dispo, une valeur illisible.
-- NICHT GEÄNDERT : ni E18 (ziele), ni la matrice, ni role_permissions.
-- Rejouable : create or replace / drop trigger if exists.
-- Banc : src/__tests__/gf-projekte/gf03-pj02-server-pglite.test.js (GF_PJ_OHNE=1 → rouge).
-- ROLLBACK :
--   drop trigger if exists trg_18_gf03_koordination_zuweisen on public.app_state;
--   drop function if exists public.app_state_gf03_zuweisen();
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

drop trigger if exists trg_18_gf03_koordination_zuweisen on public.app_state;
create trigger trg_18_gf03_koordination_zuweisen
  before insert or update on public.app_state
  for each row
  when (new.key in ('state:koordination', 'demo:state:koordination'))
  execute function public.app_state_gf03_zuweisen();

-- TRAIN 25 (07.11.2026, A.t24 f77i) : la Probe des Wachen (LOT B, dokumente_wache_probe)
-- porte une copie des déclencheurs de app_state ; elle suit trg_18_gf03 (comme 20261107100000),
-- sinon dokumente_probe_paritaet() dit « fehlt/zuviel ».
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
