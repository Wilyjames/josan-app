-- =============================================================================
-- 20261128900700 · NETZ D2 — groupe 4 — PROJEKTIERUNG : Plan geprüft (décision D2 de M3, 28.11, bus 20261128T202721Z-M3-M9-ents).
-- BROUILLON M9 — POSÉ PAR M3 SEULEMENT, après son GO.
--
-- UNE fonction de lecture, tagesbericht_netz_ereignisse_projektierung(), service_role seul ; la fonction edge
-- netz-vorschlaege l'appelle à chaque passage (absente = ignorée). Elle rend des faits { typ, objekt } : type
-- technique et id d'objet, rien d'autre.
-- Source : l'index léger des dossiers, app_state « state:projektierung_index » (une liste) — lus : id, zustand,
--   geaendert. JAMAIS lu : le dossier, son contenu, ses Prüfer, sa spur.
--   projektierung:geprueft  dossier « geprueft » (ou déjà « exportiert ») changé dans les 30 derniers jours ;
--                           objekt = l'id du dossier → S88 propose « mietmaterial » (condition écrite pour la GF :
--                           « Mietmaterial im geprüften Plan » — le moteur ne la juge pas, il la montre).
-- CLÉS (absentes = AUS ; c'est M3 qui allume) : read_from["tagesbericht:netz"] ET ["tagesbericht:netz_projektierung_geprueft"].
-- Aucune table ni fonction de Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel. Rejouable ; aucune donnée
-- touchée ; aucun DELETE ; aucune table neuve ; aucun droit hors de cette fonction.
-- Inverse : supabase/rollback/20261128900700_netz_d2_projektierung_inverse.sql. Banc : src/lib/zwilling/__tests__/netz-d2-gruppen-pglite.test.js.
-- =============================================================================

do $d2$
begin
  if to_regprocedure('public.tagesbericht_netz_an()') is null then
    raise exception '20261128900700 : 20261128900300 (Netz 1c) doit être posée avant' using errcode = 'P0001';
  end if;
end
$d2$;

create or replace function public.tagesbericht_netz_ereignisse_projektierung()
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
  if coalesce(v_rf ->> 'tagesbericht:netz_projektierung_geprueft', '') <> 'an' then
    return '[]'::jsonb;
  end if;
  begin
    v_quelle := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:projektierung_index'), ''), 'null')::jsonb;
  exception when others then
    v_quelle := 'null'::jsonb;
  end;
  if jsonb_typeof(v_quelle) is distinct from 'array' then return '[]'::jsonb; end if;
  select jsonb_agg(jsonb_build_object('typ', f.typ, 'objekt', f.objekt) order by f.objekt) into v_out
    from (select distinct 'projektierung:geprueft' typ, e.v ->> 'id' objekt
            from jsonb_array_elements(v_quelle) e(v)
           where jsonb_typeof(e.v) = 'object' and e.v ->> 'zustand' in ('geprueft', 'exportiert')
             and (e.v ->> 'id') ~ '^[A-Za-z0-9_.-]{1,80}$'
             and left(coalesce(e.v ->> 'geaendert', ''), 10) ~ '^\d{4}-\d{2}-\d{2}$'
             and left(e.v ->> 'geaendert', 10)::date between v_heute - 30 and v_heute) f;
  return coalesce(v_out, '[]'::jsonb);
end;
$$;
revoke all on function public.tagesbericht_netz_ereignisse_projektierung() from public, anon, authenticated;
grant execute on function public.tagesbericht_netz_ereignisse_projektierung() to service_role;
comment on function public.tagesbericht_netz_ereignisse_projektierung() is
  'Netz D2 (Projektierung): Fakt Plan geprüft als { typ, objekt } (nur Dossier-Id). Schalter read_from tagesbericht:netz_projektierung_geprueft fehlt = AUS.';
