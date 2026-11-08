-- =============================================================================
-- 20261029160610 · R3.4 PERF BOOT — LE MENU LIT LES TÊTES DES DOCUMENTS, PAS
-- LEUR CONTENU.
--
-- MESURÉ (boot-bank, RTT 250 ms, 2 Mo/s, 28.10.2026) : après 20261029160600
-- et le crochet limité aux profils qui le lisent, cinq profils (master,
-- chefin, teamleiter, lnb, qm) tirent encore `state:dokumente` en entier
-- (8 245 Ko, repos ≈ 8,2 s au lieu de ≈ 5 s) : les compteurs du Postfach LN du
-- menu (`useLnMenueQuellen` → `postfachRechnen`, `lnMenueQuellen`).
--
-- CE QU'ILS LISENT D'UNE FICHE (relu dans ln/postfach.js, ln/menueQuellen.js
-- et leurs aides) : tout SAUF `tabellen` (aucune lecture : `zonenVon` y est
-- appelé sans document), et de `felder` trois champs seulement — `anr`,
-- `lnNr`, `baustelle`. Le banc r34-ln-menue-koepfe le tient : mêmes sources,
-- catalogue entier ou têtes.
--
-- CE QUI CHANGE. dokumente_koepfe_lesen() rend, sous la RLS de l'appelant
-- (SECURITY INVOKER, la même ligne que `sGet`), la liste de `state:dokumente`
-- où chaque fiche-objet perd `tabellen` et ne garde de `felder` (quand c'est
-- un objet) que `anr`, `lnNr`, `baustelle` ; tout le reste tel quel. Rend
-- {liste, version, am} ; NULL quand la ligne n'est pas lisible.
-- STABLE, lecture seule. Rejouable : create or replace ; grants idempotents.
-- ROLLBACK : drop function if exists public.dokumente_koepfe_lesen();
-- =============================================================================

create or replace function public.dokumente_koepfe_lesen()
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
                    when jsonb_typeof(d.dok -> 'felder') = 'object' then
                      (d.dok - 'tabellen') || jsonb_build_object('felder', coalesce((
                        select jsonb_object_agg(f.key, f.value)
                          from jsonb_each(d.dok -> 'felder') f
                         where f.key in ('anr', 'lnNr', 'baustelle')), '{}'::jsonb))
                    else d.dok - 'tabellen' end
               order by d.n)
        from jsonb_array_elements(z.liste) with ordinality d(dok, n)), '[]'::jsonb) end,
    'version', z.version,
    'am', z.updated_at)
    from zeile z
$$;

revoke all on function public.dokumente_koepfe_lesen() from public, anon;
grant execute on function public.dokumente_koepfe_lesen() to authenticated, service_role;
comment on function public.dokumente_koepfe_lesen() is
  'R3.4 perf boot : state:dokumente ohne Inhalt (ohne tabellen, felder nur anr/lnNr/baustelle) fuer die LN-Menuezaehler, unter der RLS des Aufrufers. NULL = Zeile nicht lesbar.';
