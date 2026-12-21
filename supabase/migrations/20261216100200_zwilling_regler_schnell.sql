-- =============================================================================
-- 20261216100200 · FIX-SERVEUR 16.12 (audit 3, A4) — L'AUTONOMIE UNIFIÉE SANS LE TRAVAIL EN TROIS (même sortie).
-- Clé NEUVE read_from["zwilling:regler_schnell_1216"] = "an" (AUS par défaut). Fiche : docs/schalter/zwilling-regler-schnell-1216.md.
--
-- CONSTAT (prod 16.12, lecture seule : zwilling_regler_lesen 2 216 ms en moyenne / 7 356 au pire, zwilling_autonomie_lesen
-- 2 121 / 7 638, zwilling_autonomie_einheitlich 4 524 / 7 600 ; 13 annulations 57014 côté client en 14 jours). Le rôle
-- de lecture de prod ne peut pas exécuter ces fonctions et track_functions = none : la décomposition est mesurée sur le
-- monde PGlite (1 535 lignes de catalogue, MÊMES 143 clés zwilling/autopilot/netz qu'en prod) :
--   zwilling_autonomie_stufe ×1535 : ≈ 640 ms (chemin autopilote : zwilling_selbst_stufe_mit + deux lectures de clé
--   volatiles par ligne) ; zwilling_netz_stufe ×1535 : ≈ 210 ms (un EXECUTE dynamique par ligne) ; la matrix du Regler
--   ≈ 1 200 ms ; le corps d'autonomie_lesen ≈ 760 ms ; le corps d'autonomie_einheitlich ≈ 1 900 ms, dont
--   zwilling_netz_stufe appelée TROIS fois par ligne.
-- CORRECTION (clé AN seulement ; AUS : les corps d'hier, à l'identique) :
--   ① zwilling_netz_stufe : requête statique (plan gardé par la session) au lieu d'un EXECUTE par appel ; la table
--     absente rend toujours null.
--   ② zwilling_autonomie_einheitlich : netz_stufe, la Stufe posée par la Leitung et son existence calculées UNE fois
--     par ligne (sous-requête « offset 0 » : Postgres ne la déplie pas, chaque valeur n'est calculée qu'une fois), puis
--     la même expression qu'hier. Même sortie (banc d'égalité AUS/AN).
--   Ce qui reste lent (autonomie_stufe sous l'autopilote, la matrix, les « ziele » rejoués par Ablauf) demande de
--   précalculer par tic (audit A4) : non fait ici, nommé dans le rapport FIX-SERVEUR.
-- ADDITIF : une fonction de clé ; deux fonctions redéfinies (mêmes signatures, SECURITY DEFINER, search_path '', mêmes
-- droits). Aucune table, aucune donnée ; aucune table de paie lue.
-- ROLLBACK : supabase/rollback/20261216100200_zwilling_regler_schnell_inverse.sql (corps de 20261213140000).
-- BANC : src/modules/zwillingRegler/__tests__/regler-schnell-1216-pglite.test.js
-- =============================================================================

create or replace function public.zwilling_regler_schnell_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:regler_schnell_1216' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_regler_schnell_an() from public, anon, authenticated;
grant execute on function public.zwilling_regler_schnell_an() to service_role;

create or replace function public.zwilling_netz_stufe(p_id text)
returns int language plpgsql stable security definer set search_path = '' as $$
declare
  v int;
begin
  if to_regclass('public.netz_motor_stufen') is null then return null; end if;
  if public.zwilling_regler_schnell_an() then   -- 1216 : requête statique (AUS : l'EXECUTE d'hier)
    select max(s.stufe) into v from public.netz_motor_stufen s join public.zwilling_anker a on a.art = 'modell' and a.element = s.element
     where a.katalog_id = p_id and s.art = 'ablauf';
    return v;
  end if;
  execute 'select max(s.stufe) from public.netz_motor_stufen s join public.zwilling_anker a on a.art = ''modell'' and a.element = s.element
            where a.katalog_id = $1 and s.art = ''ablauf''' into v using p_id;
  return v;
end;
$$;
revoke all on function public.zwilling_netz_stufe(text) from public, anon, authenticated;
grant execute on function public.zwilling_netz_stufe(text) to service_role;

create or replace function public.zwilling_autonomie_einheitlich()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.zwilling_leitstand_garde();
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
