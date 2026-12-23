-- =============================================================================
-- 20261223206000 · ZWILLING NEU (Z5-SERVER, compte 4, 23.12.2026) — LE STOPP ARRÊTE AUSSI L'ANCIEN MOTEUR DU NETZ.
-- Trou trouvé par Z2 : le Stopp d'un Bereich (zwilling_bereich_stopp) n'est lu que par vernetzung_stufe et les gestes du Zwilling ; netz_motor_stufe
-- (netz_motor_stufen) ne le connaît pas. « Alles anhalten » laissait donc partir et relancer les vieux Abläufe du Netz.
--   · Règle : le Stopp de « netz » (Abläufe) arrête tout le moteur ; celui de « projekte », les Abläufe des projets (netz_autopilot_projekte, la
--     séparation d'aujourd'hui). Aucun autre rattachement n'existe : les 53 Abläufe du Netz sont tous de « ablaeufe » ou « projekte » au catalogue.
--   · Effet : niveau 1 au plus. Le moteur propose, il ne fait plus rien seul. Pas 0 : à 0, une action en attente tombe pour toujours (hinfaellig) ;
--     à 1 elle redevient une proposition, et rien n'est perdu quand le Bereich repart. Un « Ja » d'une personne marche toujours.
--   · Seulement clé zwilling:nach_planspiel_1223 AN (et planspiel:pupitre_stopp_1217) ; AUS : le corps d'hier, une ligne en plus qui ne fait rien.
--   · La simulation n'est pas touchée. La paie garde sa règle (elle est jugée avant).
-- Le corps en vigueur est vérifié (md5) : tout autre arrête la pose, rien n'est écrasé.
-- Inverse : supabase/rollback/20261223206000_zwilling_stopp_netz_inverse.sql
-- =============================================================================
create or replace function public.zwilling_netz_stopp(p_ablauf text)
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  -- d'abord le Stopp (table presque toujours vide) : sans lui, la carte des clés n'est pas lue, cette fonction passe pour chaque élément du Netz
  if not exists (select 1 from public.zwilling_bereich_stopp s where s.domaene in ('netz', 'projekte')) then return false; end if;
  if not (public.zwilling_schirm_an() and public.zwilling_bereich_stopp_an()) then return false; end if;
  return exists (select 1 from public.zwilling_bereich_stopp s where s.domaene = case when public.netz_autopilot_projekte(p_ablauf) then 'projekte' else 'netz' end);
end;
$$;
revoke all on function public.zwilling_netz_stopp(text) from public, anon, authenticated;
grant execute on function public.zwilling_netz_stopp(text) to service_role;

do $z5$
declare
  v_oid oid := to_regprocedure('public.netz_motor_stufe(text,text,integer,text,boolean)');
  v_src text; v_def text; v_neu text;
  c_anker constant text := E'\n  if v_geld and left(v_cache, 1) = ''t'' then';
  c_zeile constant text := E'\n  if v_st > 1 and not coalesce(p_simulation, false) and public.zwilling_netz_stopp(p_ablauf) then return jsonb_build_object(''stufe'', 1, ''gewollt'', v_gewollt, ''schutz'', v_schutz, ''darf_3'', false, ''stopp'', true); end if;   -- Z5 1223 : Stopp';
begin
  if v_oid is null or to_regclass('public.zwilling_bereich_stopp') is null or to_regprocedure('public.netz_autopilot_projekte(text)') is null then
    raise notice '20261223206000 : moteur du Netz, Stopp ou Projekte absents — rien n''est posé ici'; return;
  end if;
  select p.prosrc into v_src from pg_catalog.pg_proc p where p.oid = v_oid;
  if position(c_zeile in v_src) > 0 then return; end if;   -- déjà posé
  if md5(v_src) <> 'dc55136eb5b835ed233c55adcd90cdaa' or array_length(string_to_array(v_src, c_anker), 1) <> 2 then
    raise exception '20261223206000 : netz_motor_stufe a un autre corps (%), rien n''est posé', md5(v_src);
  end if;
  v_def := pg_catalog.pg_get_functiondef(v_oid);
  v_neu := replace(v_def, c_anker, c_zeile || c_anker);
  execute v_neu;
end
$z5$;
