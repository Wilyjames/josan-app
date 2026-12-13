-- =============================================================================
-- 20261213690000 · ZWILLING — UNE SEULE RÈGLE DE DISTRIBUTION, LUE ET NON REFAITE (Z1 · HF4, contre-audit Mission Z1,
-- lignes 181-182 ; clé zwilling:eine_verteilung_1213, AUS par défaut). Fiche : docs/schalter/zwilling-eine-verteilung-1213.md.
--
-- CONSTAT (contre-audit HF4, 13.12) : la règle « quels profils portent ce compte pour la distribution » est
--   public.zwilling_verteil_profile(uid) (121300 : AUS = drole + droles d'hier ; fix:nur_hauptprofil_1213 AN = le Träger
--   résolu : choisi par la propriétaire → profil principal → secondaire hors direction). Meine Schritte
--   (zwilling_meine_ablaeufe), la Vertretung (zwilling_vertreten_von) et les cloches la lisent au serveur ; le Kompass et la
--   bande, eux, la REFAISAIENT dans le navigateur avec le seul profil de session (stand.js empfangsProfile).
-- CE QUE POSE CETTE MIGRATION (clé AN seulement) :
--   ① public.zwilling_eine_verteilung_an() — l'interrupteur ;
--   ② public.zwilling_katalog_stand() re-posée À L'IDENTIQUE, plus, clé AN, `meine` = zwilling_verteil_profile(moi) :
--      le navigateur LIT la règle du serveur (stand.js) au lieu de la refaire. Clé AUS : la sortie d'hier, à l'octet
--      (jsonb || '{}' ne change rien) — prouvé par src/modules/zwillingRegler/__tests__/eine-verteilung-1213-pglite.test.js.
-- CE QU'ELLE NE FAIT PAS : aucune table, aucun droit neuf, aucune lecture de `droles` ni de `.drole` (garde transversale
--   HF2 62dc952f76 : la distribution passe par le Träger résolu), aucune table de paie lue, rien d'effacé.
-- INVERSE : supabase/rollback/20261213690000_zwilling_eine_verteilung_inverse.sql (corps de 030000 ; l'interrupteur retiré).
-- =============================================================================

-- ① l'interrupteur
create or replace function public.zwilling_eine_verteilung_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:eine_verteilung_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_eine_verteilung_an() from public, anon, authenticated;
grant execute on function public.zwilling_eine_verteilung_an() to service_role;

-- ② l'état du catalogue pour le navigateur : corps de 030000 ; clé AN, `meine` = la règle du serveur pour MOI
create or replace function public.zwilling_katalog_stand()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  ich uuid;
  v_tag date;
  v_meine jsonb := '{}'::jsonb;
begin
  ich := public.zwilling_buero_garde();
  v_tag := (now() at time zone 'Europe/Berlin')::date;
  -- clé AN seulement, et par EXECUTE : clé AUS, le corps ne dépend d'aucune fonction de 121300 (même plan qu'hier)
  if public.zwilling_eine_verteilung_an() then
    execute 'select jsonb_build_object(''meine'', to_jsonb(public.zwilling_verteil_profile($1)))' into v_meine using ich;
  end if;
  return jsonb_build_object(
    'zeilen', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'v', to_jsonb(k.profile)) order by k.id)
                          from public.zwilling_katalog k
                         where k.id in (select a.katalog_id from public.zwilling_anker a where a.art in ('regel', 'signal'))), '[]'::jsonb),
    'vertreten', public.zwilling_vertreten_von(ich, v_tag),
    'gelesen_am', now()) || v_meine;
end;
$$;
revoke all on function public.zwilling_katalog_stand() from public, anon;
grant execute on function public.zwilling_katalog_stand() to authenticated, service_role;
