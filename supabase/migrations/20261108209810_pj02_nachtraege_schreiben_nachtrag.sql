-- =============================================================================
-- PJ-01/PJ-02 · 07.11.2026 (lot gf-projekte, B.kosten ; audit C.aud-gf) — UN
-- NACHTRAG S'ÉCRIT AVEC LE DROIT « NACHTRÄGE EINREICHEN », AUSSI AU SERVEUR.
-- =============================================================================
-- BEFUND
--   La matrice range state:nachtraege sous le domaine 'projekte'
--   (20261016090000, l. 452) ; le navigateur, lui, garde l'écriture d'un
--   Nachtrag par le domaine 'nachtrag' (projekte/repository.js : torWache
--   je nachtragErfassen/nachtragStatus → 'nachtrag', nachtragAendern →
--   'nachtrag'). Un porteur de schreiben.projekte sans schreiben.nachtrag
--   (statistiker) écrit un Nachtrag par une écriture directe.
-- WAS
--   trg_18_pj02_nachtrag_schreiben (BEFORE INSERT OR UPDATE sur app_state,
--   clés state:nachtraege / demo:state:nachtraege). Compare la liste PAR ID.
--   Une entrée qui NAÎT ou qui CHANGE exige hat_recht('schreiben.nachtrag')
--   (catalogue 20261028030000 : master, chefin, projektmanager), sinon 42501.
--   Les RETRAITS ne sont pas jugés ici : la suppression d'un projet annonce
--   ses Nachträge (Listen-Wache + Papierkorb, 20261104070000 ②) et reste au
--   droit 'projekte' (PJ-01). La décision reste à trg_18 nachtrag_entscheiden.
--   Non jugés : le service, une valeur illisible.
-- NICHT GEÄNDERT : la matrice, role_permissions, trg_18 nachtrag_entscheiden.
-- Rejouable : create or replace / drop trigger if exists.
-- Banc : src/__tests__/gf-projekte/gf03-pj02-server-pglite.test.js (GF_PJ_OHNE=1 → rouge).
-- ROLLBACK :
--   drop trigger if exists trg_18_pj02_nachtrag_schreiben on public.app_state;
--   drop function if exists public.app_state_pj02_nachtrag_schreiben();
-- =============================================================================

create or replace function public.app_state_pj02_nachtrag_schreiben()
returns trigger
language plpgsql
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_rolle text;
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
  begin
    v_neu := new.value::jsonb;
    if tg_op = 'UPDATE' then v_alt := coalesce(old.value::jsonb, '[]'::jsonb); end if;
  exception when others then
    return new;
  end;
  if jsonb_typeof(v_neu) <> 'array' then return new; end if;
  if jsonb_typeof(v_alt) <> 'array' then v_alt := '[]'::jsonb; end if;

  for v_n in select e from jsonb_array_elements(v_neu) e where jsonb_typeof(e) = 'object' loop
    v_a := null;
    if v_n ? 'id' then
      select e into v_a from jsonb_array_elements(v_alt) e
       where jsonb_typeof(e) = 'object' and e ->> 'id' = v_n ->> 'id' limit 1;
    end if;
    if v_a is distinct from v_n and not public.hat_recht('schreiben.nachtrag') then
      raise exception 'nachtrag_schreiben_verweigert: Nur wer das Recht „Nachträge einreichen“ hat, schreibt Nachtrag %',
          coalesce(v_n ->> 'nr', v_n ->> 'id', '?')
        using errcode = '42501',
              hint = 'PJ-02 (07.11.2026) : state:nachtraege folgt schreiben.nachtrag, nicht schreiben.projekte.';
    end if;
  end loop;
  return new;
end
$function$;
revoke all on function public.app_state_pj02_nachtrag_schreiben() from public, anon, authenticated;
comment on function public.app_state_pj02_nachtrag_schreiben() is
  'PJ-02 (07.11.2026) : une entrée de state:nachtraege qui naît ou change exige hat_recht(''schreiben.nachtrag''). Les retraits et le service ne sont pas jugés.';

drop trigger if exists trg_18_pj02_nachtrag_schreiben on public.app_state;
create trigger trg_18_pj02_nachtrag_schreiben
  before insert or update on public.app_state
  for each row
  when (new.key in ('state:nachtraege', 'demo:state:nachtraege'))
  execute function public.app_state_pj02_nachtrag_schreiben();

-- TRAIN 25/26 (07.11.2026, A.t24 f77i ; relecture C.aud-gf vh7e) — LA MATRICE SUIT LE CODE (PJ-01).
-- Les gestes Nachtrag du repository projekte (je nachtragErfassen/nachtragStatus, et
-- nachtragAendern sous torWache("nachtrag")) n'écrivent QUE state:nachtraege : la matrice dérivée
-- du code (bugs947 l15 josan-v2-001 ⑥, porte par méthode) porte (state:nachtraege, nachtrag), et
-- elle seule. app_state_matrix_urteil juge en OU sur les domaines d'une clé (20261028030000) :
-- semer 'nachtrag' sur projekte/akten/dokumentationen/kundenkataloge ouvrirait ces clés à tout
-- porteur de schreiben.nachtrag sans schreiben.projekte — contraire à PJ-01. Non semé.
insert into public.app_state_schreibmatrix (grundschluessel, bereich) values
  ('state:nachtraege', 'nachtrag')
on conflict (grundschluessel, bereich) do nothing;

do $do$
begin
  if to_regclass('public.app_state_bereich_standard') is not null then
    insert into public.app_state_bereich_standard (bereich, drole)
    select 'nachtrag', d from unnest(array['master', 'chefin', 'projektmanager']) d
    on conflict do nothing;
  end if;
end
$do$;

-- La Probe des Wachen (LOT B) suit trg_18_pj02 (comme 20261107100000).
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
