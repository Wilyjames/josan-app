-- =============================================================================
-- INVERSE de 20261208011700_nachtrag_terrain_nachweis.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que projekte:nachtrag_terrain_1208 est « an » (éteindre D'ABORD).
-- AUCUN DELETE, AUCUN DROP de table : le retour à la base se fait par le comportement.
--  · trg_18_pj02 : le corps de 20261108209810 À L'IDENTIQUE (sans l'exemption « M3 1208 ») ;
--  · nachtrag_terrain_an() rend désormais toujours false : trg_18n_nachtrag_terrain RESTE et refuse
--    (42501) toute écriture d'un porteur du seul droit nachtrag_nachweis sur state:nachtraege et
--    state:mehrleistungen — exactement ce que la base refusait (par la RLS) ;
--  · nachtrag_terrain_eng_ok(jsonb, jsonb) retirée (plus personne ne l'appelle).
-- RESTENT, INERTES : la ligne du catalogue schreiben.nachtrag_nachweis, ses quatre lignes de
--   role_permissions, le Bereich standard et les trois lignes de schreibmatrix (sous la garde ci-dessus
--   elles n'ouvrent rien). Les retirer est un geste séparé, nommé, de M3 (delete ciblé), hors de cet inverse.
-- =============================================================================
do $inv$
begin
  if coalesce((select value ->> 'projekte:nachtrag_terrain_1208' from public.app_config where key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261208011700 refusé : projekte:nachtrag_terrain_1208 est an' using errcode = '55000';
  end if;
end
$inv$;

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

create or replace function public.nachtrag_terrain_an()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select false   -- inverse 20261208011700 : la clé ne s'allume plus au serveur ; trg_18n refuse le droit étroit seul
$function$;
revoke all on function public.nachtrag_terrain_an() from public, anon, authenticated;

drop function if exists public.nachtrag_terrain_eng_ok(jsonb, jsonb);

do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
