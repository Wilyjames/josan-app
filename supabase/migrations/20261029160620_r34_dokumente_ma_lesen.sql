-- =============================================================================
-- 20261029160620 · R3.4 PERF BOOT — LE MITARBEITER NE TIRE PLUS LE CATALOGUE
-- ENTIER DES DOCUMENTS.
--
-- MESURÉ (boot-bank, fenêtre de repos 15 s, 28.10.2026) : la vue du
-- Mitarbeiter (App.jsx, `maDokQ`) lisait `state:dokumente` en entier
-- (8 245 Ko ; Prod 4,4 Mo, Staging 9,85 M caractères) pour la Mappe du jour,
-- les documents à signer et la fiche ouverte — quelques chaînes.
--
-- CE QUI CHANGE (lecture seule, sous la RLS de l'appelant, SECURITY INVOKER —
-- la même ligne que `sGet` ; la RLS de `state:dokumente` ne change pas en 3.4) :
--   · dokumente_wahlkoepfe_lesen() : de chaque fiche-objet, les SEULS champs
--     dont le client tire l'appartenance d'une chaîne à une personne (id,
--     wurzel, version, zustand, vorlage, baustelle, anr, zeitraum) ;
--   · dokumente_ketten_lesen(p_wurzeln text[]) : les fiches ENTIÈRES des
--     chaînes nommées (coalesce(wurzel, id)), dans l'ordre du catalogue.
-- Les deux rendent {liste, version, am} ; NULL quand la ligne n'est pas lisible.
-- STABLE. Rejouable : create or replace ; grants idempotents.
-- ROLLBACK : drop function if exists public.dokumente_wahlkoepfe_lesen();
--            drop function if exists public.dokumente_ketten_lesen(text[]);
-- =============================================================================

create or replace function public.dokumente_wahlkoepfe_lesen()
returns jsonb
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  with zeile as (
    select a.value::jsonb as liste, a.version, a.updated_at
      from public.app_state a
     where a.key = 'state:dokumente' and a.value is not null
  )
  select jsonb_build_object(
    'liste', case when jsonb_typeof(z.liste) <> 'array' then z.liste else coalesce((
      select jsonb_agg(
               case when jsonb_typeof(d.dok) <> 'object' then d.dok
                    else (select coalesce(jsonb_object_agg(f.key, f.value), '{}'::jsonb)
                            from jsonb_each(d.dok) f
                           where f.key in ('id', 'wurzel', 'version', 'zustand', 'vorlage', 'baustelle', 'anr', 'zeitraum'))
               end
               order by d.n)
        from jsonb_array_elements(z.liste) with ordinality d(dok, n)), '[]'::jsonb) end,
    'version', z.version,
    'am', z.updated_at)
    from zeile z
$$;

create or replace function public.dokumente_ketten_lesen(p_wurzeln text[])
returns jsonb
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  with zeile as (
    select a.value::jsonb as liste, a.version, a.updated_at
      from public.app_state a
     where a.key = 'state:dokumente' and a.value is not null
  )
  select jsonb_build_object(
    'liste', case when jsonb_typeof(z.liste) <> 'array' then '[]'::jsonb else coalesce((
      select jsonb_agg(d.dok order by d.n)
        from jsonb_array_elements(z.liste) with ordinality d(dok, n)
       where jsonb_typeof(d.dok) = 'object'
         and coalesce(nullif(d.dok ->> 'wurzel', ''), d.dok ->> 'id') = any (coalesce(p_wurzeln, '{}'::text[]))), '[]'::jsonb) end,
    'version', z.version,
    'am', z.updated_at)
    from zeile z
$$;

revoke all on function public.dokumente_wahlkoepfe_lesen() from public, anon;
grant execute on function public.dokumente_wahlkoepfe_lesen() to authenticated, service_role;
revoke all on function public.dokumente_ketten_lesen(text[]) from public, anon;
grant execute on function public.dokumente_ketten_lesen(text[]) to authenticated, service_role;
comment on function public.dokumente_wahlkoepfe_lesen() is
  'R3.4 perf boot : state:dokumente, je Fiche nur id/wurzel/version/zustand/vorlage/baustelle/anr/zeitraum (Auswahl der Ketten eines Mitarbeiters), unter der RLS des Aufrufers.';
comment on function public.dokumente_ketten_lesen(text[]) is
  'R3.4 perf boot : die vollstaendigen Fiches der genannten Ketten (coalesce(wurzel,id)), unter der RLS des Aufrufers.';
