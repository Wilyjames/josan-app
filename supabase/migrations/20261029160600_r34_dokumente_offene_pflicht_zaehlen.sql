-- =============================================================================
-- 20261029160600 · R3.4 PERF BOOT — LE BADGE DU MENU NE TIRE PLUS LE CATALOGUE.
--
-- MESURÉ (boot-bank, RTT 250 ms, 2 Mo/s, 28.10.2026) : pour CHAQUE profil de
-- la Disposition, le repos arrive avec une seule requête — `state:dokumente`
-- lu en entier (8 245 Ko) de 2,7 s à 8,0 s. Tout le reste est fini vers 5,3 s.
-- Le lecteur : le badge « Postfach » de la coque (App.jsx, W2 P05), qui ne
-- garde qu'un NOMBRE — les fiches qui portent un manque obligatoire ouvert
-- (`offenePflicht`, lib/dokument/objekt.js). Sa mémoire (empreinte de la
-- ligne) naît vide à chaque démarrage : chaque boot relisait tout.
--
-- CE QUI CHANGE. dokumente_offene_pflicht_zaehlen() compte AU SERVEUR, sur la
-- ligne `state:dokumente` telle que l'appelant a le droit de la lire (SECURITY
-- INVOKER : la RLS de `app_state`, comme `kopf` et `sGet`), la règle de
-- `offenePflicht`, mot pour mot :
--   · une fiche = un objet de la liste ; `zuErgaenzen` = une liste ;
--   · une entrée compte si elle est un objet, nomme `feld` ou `label`
--     (texte non vide une fois rogné), est `pflicht` (vérité de JavaScript :
--     true, texte non vide, nombre non nul, objet), et n'est PAS quittancée
--     (`quittung` objet dont `motiv` rogné n'est pas vide).
-- Rend {n, version, am} ; NULL quand la ligne n'est pas lisible (pas de droit,
-- jamais écrite) : le client compte alors comme avant.
-- STABLE, lecture seule. Rejouable : create or replace ; grants idempotents.
-- ROLLBACK : drop function if exists public.dokumente_offene_pflicht_zaehlen();
-- =============================================================================

create or replace function public.dokumente_offene_pflicht_zaehlen()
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
    'n', (
      select count(*)
        from jsonb_array_elements(case when jsonb_typeof(z.liste) = 'array' then z.liste else '[]'::jsonb end) d(dok)
       where jsonb_typeof(d.dok) = 'object'
         and jsonb_typeof(d.dok -> 'zuErgaenzen') = 'array'
         and exists (
           select 1
             from jsonb_array_elements(d.dok -> 'zuErgaenzen') e(x)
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
    ),
    'version', z.version,
    'am', z.updated_at)
    from zeile z
$$;

revoke all on function public.dokumente_offene_pflicht_zaehlen() from public, anon;
grant execute on function public.dokumente_offene_pflicht_zaehlen() to authenticated, service_role;
comment on function public.dokumente_offene_pflicht_zaehlen() is
  'R3.4 perf boot : Zahl der Dokumente mit offener Pflichtangabe (Regel offenePflicht), serverseitig unter der RLS des Aufrufers — statt state:dokumente ganz zu laden. NULL = Zeile nicht lesbar.';
