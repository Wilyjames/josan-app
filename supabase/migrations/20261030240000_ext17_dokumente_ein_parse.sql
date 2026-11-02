-- =============================================================================
-- 20261030240000 · EXT-17 (R3.5.1, 28.10.2026) — LES TÊTES ET LE NOMBRE DU
-- MENU EN UNE SEULE LECTURE DE state:dokumente.
--
-- MESURÉ (Deploy-Agent, EXPLAIN ANALYZE Staging, 1 159 fiches, au calme) :
--   dokumente_koepfe_lesen          859–866 ms ;
--   dokumente_offene_pflicht_zaehlen 648–750 ms ;
-- dont ≈ 300–340 ms PAR APPEL rien que pour détoaster `app_state.value`
-- (texte 9,95 Mo, TOAST 2,53 Mo) et le convertir en jsonb — les deux portes
-- convertissent la MÊME ligne. La RLS ne coûte presque rien (1 ligne par
-- index). Sous 7 sessions parallèles : 57014 (délai de 8 s). Prod (578
-- fiches) : moyenne 481 / 356 ms, max 764 / 561 ms, croît linéairement.
--
-- CE QUI CHANGE (aucun droit, aucun résultat ne change) :
--   ① dokument_kopf_aus(jsonb) et dokument_offene_pflicht(jsonb) : la règle
--     de 20261029160610 (la tête d'une fiche) et celle de 20261029160600
--     (une fiche porte un manque obligatoire ouvert), mot pour mot, nommées
--     UNE fois pour la lecture et pour le stand pré-calculé (20261030240100) ;
--   ② dokumente_koepfe_stand_lesen() : {liste, n, version, am} — la ligne lue
--     sous la RLS de l'appelant (SECURITY INVOKER, comme `sGet`), convertie
--     UNE fois (CTE matérialisée) ; NULL quand la ligne n'est pas lisible ;
--   ③ dokumente_koepfe_lesen() et dokumente_offene_pflicht_zaehlen() restent
--     les portes des clients déjà chargés : de simples enveloppes de ②, au
--     résultat identique à l'octet (jsonb : mêmes clés, même rendu).
-- STABLE, lecture seule. Rejouable : create or replace ; grants idempotents.
-- ROLLBACK : rejouer 20261029160600 et 20261029160610 (les deux portes),
--   puis drop function if exists public.dokumente_koepfe_stand_lesen(),
--   public.dokumente_koepfe_stand_rechnen(),
--   public.dokument_kopf_aus(jsonb), public.dokument_offene_pflicht(jsonb).
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.dokument_kopf_aus(p_dok jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case when jsonb_typeof(p_dok) <> 'object' then p_dok
              when jsonb_typeof(p_dok -> 'felder') = 'object' then
                (p_dok - 'tabellen') || jsonb_build_object('felder', coalesce((
                  select jsonb_object_agg(f.key, f.value)
                    from jsonb_each(p_dok -> 'felder') f
                   where f.key in ('anr', 'lnNr', 'baustelle')), '{}'::jsonb))
              else p_dok - 'tabellen' end
$$;
revoke all on function public.dokument_kopf_aus(jsonb) from public, anon;
grant execute on function public.dokument_kopf_aus(jsonb) to authenticated, service_role;

create or replace function public.dokument_offene_pflicht(p_dok jsonb)
returns boolean
language sql
immutable
set search_path = public, pg_temp
as $$
  select jsonb_typeof(p_dok) = 'object'
     and jsonb_typeof(p_dok -> 'zuErgaenzen') = 'array'
     and exists (
       select 1
         from jsonb_array_elements(p_dok -> 'zuErgaenzen') e(x)
        where jsonb_typeof(e.x) = 'object'
          and (btrim(coalesce(e.x ->> 'feld', '')) <> '' or btrim(coalesce(e.x ->> 'label', '')) <> '')
          and case jsonb_typeof(e.x -> 'pflicht')
                when 'boolean' then (e.x ->> 'pflicht')::boolean
                when 'string'  then (e.x ->> 'pflicht') <> ''
                when 'number'  then (e.x ->> 'pflicht')::numeric <> 0
                when 'object'  then true
                when 'array'   then true
                else false
              end
          and not (jsonb_typeof(e.x -> 'quittung') = 'object'
                   and btrim(coalesce(e.x -> 'quittung' ->> 'motiv', '')) <> '')
     )
$$;
revoke all on function public.dokument_offene_pflicht(jsonb) from public, anon;
grant execute on function public.dokument_offene_pflicht(jsonb) to authenticated, service_role;

-- ② ---------------------------------------------------------------------------
-- Le calcul, UNE conversion : dokumente_koepfe_stand_rechnen() ; la porte
-- dokumente_koepfe_stand_lesen() le rend tel quel (20261030240100 lui ajoute
-- le stand pré-calculé, et retombe sur ce calcul).
create or replace function public.dokumente_koepfe_stand_rechnen()
returns jsonb
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  with zeile as materialized (
    select a.value::jsonb as liste, a.version, a.updated_at
      from public.app_state a
     where a.key = 'state:dokumente' and a.value is not null
  ), fiche as materialized (
    select d.dok, d.n
      from zeile z, jsonb_array_elements(case when jsonb_typeof(z.liste) = 'array' then z.liste else '[]'::jsonb end)
           with ordinality d(dok, n)
  )
  select jsonb_build_object(
    'liste', case when jsonb_typeof(z.liste) <> 'array' then z.liste
                  else coalesce((select jsonb_agg(public.dokument_kopf_aus(f.dok) order by f.n) from fiche f), '[]'::jsonb) end,
    'n', (select count(*) from fiche f where public.dokument_offene_pflicht(f.dok)),
    'version', z.version,
    'am', z.updated_at)
    from zeile z
$$;
revoke all on function public.dokumente_koepfe_stand_rechnen() from public, anon;
grant execute on function public.dokumente_koepfe_stand_rechnen() to authenticated, service_role;

create or replace function public.dokumente_koepfe_stand_lesen()
returns jsonb
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select public.dokumente_koepfe_stand_rechnen()
$$;
revoke all on function public.dokumente_koepfe_stand_lesen() from public, anon;
grant execute on function public.dokumente_koepfe_stand_lesen() to authenticated, service_role;
comment on function public.dokumente_koepfe_stand_lesen() is
  'EXT-17 (R3.5.1) : Koepfe (dokumente_koepfe_lesen) und Zahl der offenen Pflicht-Dokumente (dokumente_offene_pflicht_zaehlen) aus EINER Lesung von state:dokumente, unter der RLS des Aufrufers. {liste, n, version, am}; NULL = Zeile nicht lesbar.';

-- ③ ---------------------------------------------------------------------------
create or replace function public.dokumente_koepfe_lesen()
returns jsonb
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select r - 'n' from public.dokumente_koepfe_stand_lesen() r
$$;
revoke all on function public.dokumente_koepfe_lesen() from public, anon;
grant execute on function public.dokumente_koepfe_lesen() to authenticated, service_role;
comment on function public.dokumente_koepfe_lesen() is
  'R3.4 perf boot : state:dokumente ohne Inhalt (ohne tabellen, felder nur anr/lnNr/baustelle) fuer die LN-Menuezaehler, unter der RLS des Aufrufers. NULL = Zeile nicht lesbar. EXT-17 : Huelle von dokumente_koepfe_stand_lesen (Ergebnis bytegleich).';

create or replace function public.dokumente_offene_pflicht_zaehlen()
returns jsonb
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select r - 'liste' from public.dokumente_koepfe_stand_lesen() r
$$;
revoke all on function public.dokumente_offene_pflicht_zaehlen() from public, anon;
grant execute on function public.dokumente_offene_pflicht_zaehlen() to authenticated, service_role;
comment on function public.dokumente_offene_pflicht_zaehlen() is
  'R3.4 perf boot : Zahl der Dokumente mit offener Pflichtangabe (Regel offenePflicht), serverseitig unter der RLS des Aufrufers — statt state:dokumente ganz zu laden. NULL = Zeile nicht lesbar. EXT-17 : Huelle von dokumente_koepfe_stand_lesen (Ergebnis bytegleich).';
