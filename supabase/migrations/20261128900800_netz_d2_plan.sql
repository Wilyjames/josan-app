-- =============================================================================
-- 20261128900800 · NETZ D2 — groupe 5 — PLAN : Baustelle abgeschlossen (décision D2 de M3, 28.11, bus 20261128T202721Z-M3-M9-ents).
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO.
--
-- UNE fonction de lecture, tagesbericht_netz_ereignisse_plan(), service_role seul ; la fonction edge
-- netz-vorschlaege l'appelle à chaque passage (absente = ignorée). Elle rend des faits { typ, objekt } : type
-- technique et id d'objet, rien d'autre.
-- Source : la table public.baustellen — lus : id, status, updated_at, deleted_at. JAMAIS lu : nom, adresse,
--   client, numéro de commande, géo.
--   plan:baustelle_abgeschlossen  chantier au statut « abgeschlossen », non supprimé, changé dans les 30 derniers
--                                 jours ; objekt = l'id du chantier → S31 propose « baustellenende ».
-- Dit tel quel : aucun geste de l'app ne pose ce statut aujourd'hui (l'Akte démarre la Kette à la main) ; ce lecteur
--   ne propose donc rien tant qu'un geste ne le pose pas. Aucune règle de dates n'est devinée ici.
-- CLÉS (absentes = AUS ; c'est M3 qui allume) : read_from["tagesbericht:netz"] ET ["tagesbericht:netz_baustelle_abgeschlossen"].
-- Aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel. Rejouable ; aucune donnée
-- touchée ; aucun DELETE ; aucune table neuve ; aucun droit hors de cette fonction.
-- Inverse : supabase/rollback/20261128900800_netz_d2_plan_inverse.sql. Banc : src/lib/zwilling/__tests__/netz-d2-gruppen-pglite.test.js.
-- =============================================================================

do $d2$
begin
  if to_regprocedure('public.tagesbericht_netz_an()') is null then
    raise exception '20261128900800 : 20261128900300 (Netz 1c) doit être posée avant' using errcode = 'P0001';
  end if;
end
$d2$;

create or replace function public.tagesbericht_netz_ereignisse_plan()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_heute date := public.tagesbericht_heute();
  v_rf jsonb;
  v_quelle jsonb;
  v_out jsonb;
begin
  if not public.tagesbericht_netz_an() then
    return jsonb_build_object('aus', true);
  end if;
  v_rf := coalesce((select c.value from public.app_config c where c.key = 'read_from'), '{}'::jsonb);
  if jsonb_typeof(v_rf) is distinct from 'object' then v_rf := '{}'::jsonb; end if;
  if coalesce(v_rf ->> 'tagesbericht:netz_baustelle_abgeschlossen', '') <> 'an' then
    return '[]'::jsonb;
  end if;
  if to_regclass('public.baustellen') is null then return '[]'::jsonb; end if;
  select jsonb_agg(jsonb_build_object('typ', 'plan:baustelle_abgeschlossen', 'objekt', b.id::text) order by b.id) into v_out
    from public.baustellen b
   where b.status::text = 'abgeschlossen' and b.deleted_at is null
     and (b.updated_at at time zone 'Europe/Berlin')::date between v_heute - 30 and v_heute;
  return coalesce(v_out, '[]'::jsonb);
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_plan() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_plan() to service_role;
comment on function public.tagesbericht_netz_ereignisse_plan() is
  'Netz D2 (Plan): Fakt Baustelle abgeschlossen als { typ, objekt } (nur Baustellen-Id). Schalter read_from tagesbericht:netz_baustelle_abgeschlossen fehlt = AUS.';
