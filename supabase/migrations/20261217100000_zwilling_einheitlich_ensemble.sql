-- =============================================================================
-- 20261217100000 · C6 (17.12.2026), FIX-SERVEUR ② — L'AUTONOMIE UNIFIÉE LIT LA STUFE DE TOUT LE CATALOGUE EN UNE REQUÊTE.
-- Clé NEUVE read_from["zwilling:einheitlich_ensemble_1217"] = "an" (AUS par défaut). Fiche : docs/schalter/zwilling-einheitlich-ensemble-1217.md.
-- ÉCRITE SEULEMENT : la coordination l'applique.
--
-- CONSTAT (C6, banc PGlite, arbre entier, carte de clés de la prod — autopilote et Stufe 5 AN —, médiane de 5) :
--   20261214120800 (regler_schnell, en prod depuis le 14.12, remise au dépôt par C1) a déjà rendu ensemblistes
--   zwilling_regler_lesen (980 → 116 ms) et zwilling_autonomie_lesen (643 → 142 ms) : le « précalcul par tic » que
--   FIX-SERVEUR proposait pour elles n'a plus d'objet (il mesurait sur un dépôt sans 120800).
--   Reste zwilling_autonomie_einheitlich ≈ 2,3 s : elle appelle encore zwilling_autonomie_stufe(id) et
--   zwilling_autonomie_grenze(id) LIGNE PAR LIGNE sur les 1 535 lignes.
-- CORRECTION (clé AN seulement) : la même expression, ligne pour ligne, mais Stufe et plafond lus dans
--   zwilling_autonomie_stufen() (le calcul ensembliste de 120800, prouvé égal ligne par ligne à autonomie_stufe/grenze)
--   et la Stufe posée par une jointure (zwilling_autonomie.katalog_id est la clé primaire). Pas de table d'état, donc
--   rien à tenir à jour entre deux tics, aucune donnée périmée possible.
-- AUS : les deux branches de 20261216100200 (clé regler_schnell_1216 AN, ou le corps d'hier), recopiées à l'octet.
-- ADDITIF : une fonction de clé, une fonction redéfinie (même signature, SECURITY DEFINER, search_path '', mêmes droits).
-- Aucune table, aucune donnée, aucune table de paie lue.
-- ROLLBACK : supabase/rollback/20261217100000_zwilling_einheitlich_ensemble_inverse.sql (corps de 20261216100200).
-- BANC : src/__tests__/c6-fix-serveur-1217/einheitlich-ensemble-1217-pglite.test.js
-- =============================================================================

create or replace function public.zwilling_einheitlich_ensemble_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:einheitlich_ensemble_1217' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_einheitlich_ensemble_an() from public, anon, authenticated;
grant execute on function public.zwilling_einheitlich_ensemble_an() to service_role;

create or replace function public.zwilling_autonomie_einheitlich()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_leitstand_garde();
  if public.zwilling_einheitlich_ensemble_an() then   -- C6 1217 : Stufe et plafond de TOUT le catalogue en une requête (zwilling_autonomie_stufen, 120800)
    return jsonb_build_object('zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', x.id,
             'netz', x.ns,
             'stufe', least(coalesce(x.gesetzt_stufe, public.zwilling_netz_als_stufe(x.ns), x.stufe), x.grenze),
             'quelle', case when x.gesetzt then 'leitung' when x.ns is not null then 'netz' else 'start' end) order by x.id)
             from (select k.id, public.zwilling_netz_stufe(k.id) ns, a.stufe gesetzt_stufe, (a.katalog_id is not null) gesetzt,
                          s.stufe, s.grenze
                     from public.zwilling_katalog k
                     left join public.zwilling_autonomie a on a.katalog_id = k.id
                     left join public.zwilling_autonomie_stufen() s on s.katalog_id = k.id
                   offset 0) x), '[]'::jsonb));
  end if;
  if public.zwilling_regler_schnell_an() then   -- 1216 : chaque valeur une fois par ligne, même expression qu'hier
    return jsonb_build_object('zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', x.id,
             'netz', x.ns,
             'stufe', least(coalesce(x.gesetzt_stufe, public.zwilling_netz_als_stufe(x.ns), public.zwilling_autonomie_stufe(x.id)),
                            public.zwilling_autonomie_grenze(x.id)),
             'quelle', case when x.gesetzt then 'leitung' when x.ns is not null then 'netz' else 'start' end) order by x.id)
             from (select k.id, public.zwilling_netz_stufe(k.id) ns,
                          (select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id) gesetzt_stufe,
                          exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id) gesetzt
                     from public.zwilling_katalog k offset 0) x), '[]'::jsonb));
  end if;
  return jsonb_build_object('zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', k.id,
           'netz', public.zwilling_netz_stufe(k.id),
           'stufe', least(coalesce((select a.stufe from public.zwilling_autonomie a where a.katalog_id = k.id),
                                   public.zwilling_netz_als_stufe(public.zwilling_netz_stufe(k.id)),
                                   public.zwilling_autonomie_stufe(k.id)),
                          public.zwilling_autonomie_grenze(k.id)),
           'quelle', case when exists (select 1 from public.zwilling_autonomie a where a.katalog_id = k.id) then 'leitung'
                          when public.zwilling_netz_stufe(k.id) is not null then 'netz' else 'start' end) order by k.id)
           from public.zwilling_katalog k), '[]'::jsonb));
end;
$$;
revoke all on function public.zwilling_autonomie_einheitlich() from public, anon;
grant execute on function public.zwilling_autonomie_einheitlich() to authenticated, service_role;
