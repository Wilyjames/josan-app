-- ============================================================
--  20261204202020 · M10-C5 (équipe C Offenbach, 04.12.2026) — C1-D2 : « le serveur refuse l'envoi d'un LN Büro sans
--  signature bureau (même règle que l'écran) » (décision M10 pt 8, DECISIONS-M10-1204.md). La règle de l'écran :
--  src/modules/ln/projektBuero.js#bueroUnterschrieben = une entrée de `unterschriften` de zone « ln_management ».
--  Cette fonction rend, parmi des LN donnés, ceux qui portent cette signature ; l'edge ln-mail l'appelle SEULEMENT sous la
--  clé ln:mail_signatur_pflicht_1204 = « an » (AUS = hier : rien n'est appelé). Lecture seule.
--  Rejouable : create or replace, même signature. Inverse : supabase/rollback/20261204202020_ln_mail_signatur_1204_inverse.sql
-- ============================================================
create or replace function public.ln_mail_buero_signiert(p_dok_ids text[])
returns setof text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_docs jsonb;
begin
  if p_dok_ids is null or pg_catalog.cardinality(p_dok_ids) = 0 then return; end if;
  if pg_catalog.cardinality(p_dok_ids) > 500 then
    raise exception 'ln_mail_buero_signiert : au plus 500 LN' using errcode = '54000';
  end if;
  begin
    select a.value::jsonb into v_docs from public.app_state a where a.key = 'state:dokumente';
  exception when others then
    v_docs := null;
  end;
  if v_docs is null or pg_catalog.jsonb_typeof(v_docs) <> 'array' then return; end if;
  return query
    select distinct x ->> 'id'
      from pg_catalog.jsonb_array_elements(v_docs) x
     where pg_catalog.jsonb_typeof(x) = 'object' and (x ->> 'id') = any (p_dok_ids)
       and pg_catalog.jsonb_typeof(x -> 'unterschriften') = 'array'
       and exists (select 1 from pg_catalog.jsonb_array_elements(x -> 'unterschriften') u
                    where pg_catalog.jsonb_typeof(u) = 'object' and (u ->> 'zone') = 'ln_management');
end;
$$;
revoke all on function public.ln_mail_buero_signiert(text[]) from public, anon, authenticated;
grant execute on function public.ln_mail_buero_signiert(text[]) to service_role;
