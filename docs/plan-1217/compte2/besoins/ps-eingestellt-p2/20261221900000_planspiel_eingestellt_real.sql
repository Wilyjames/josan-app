-- =============================================================================
-- C2-PS-EING paquet 2 (21.12.2026) — niveau standard 4 côté serveur, sous la clé planspiel:eingestellt_real_1221.
-- Ordre du Chef : « tout fonctionne automatiquement jusqu'au niveau 4 ».
-- ① zwilling_eingestellt_real_an() lit read_from["planspiel:eingestellt_real_1221"].
-- ② zwilling_selbst_wert('global') : aucune ligne réglée ET clé AN → 4 (Standard). Toutes les chaînes
--    coalesce(…, zwilling_selbst_wert('global'), 2) (zwilling_selbst_stufe_mit, zwilling_autonomie_stufen, autopilot_stufe,
--    zwilling_selbst_vorschau) prennent donc 4 avant le 2 littéral. Les plafonds (zwilling_autonomie_grenze, paie, Stopp)
--    restent appliqués après (least(…)). Un Bereich ou un global réglé reste prioritaire (Manuell).
-- Clé AUS : corps de 20261214120200 à l'octet (résultat identique).
-- NE TOUCHE PAS : aucune table, aucune donnée, aucun droit.
-- INVERSE : 20261221900000_planspiel_eingestellt_real_inverse.sql (même dossier).
-- =============================================================================
create or replace function public.zwilling_eingestellt_real_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'planspiel:eingestellt_real_1221' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.zwilling_eingestellt_real_an() from public, anon, authenticated;
grant execute on function public.zwilling_eingestellt_real_an() to service_role;

create or replace function public.zwilling_selbst_wert(p_bereich text)
returns int language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select s.stufe from public.zwilling_selbststaendigkeit s where s.bereich = p_bereich order by s.version desc limit 1),
    case when p_bereich = 'global' and public.zwilling_eingestellt_real_an() then 4 end);
$$;

-- ③ Frist d'un Ablaufschritt sans frist_werktage : 2 Werktage (Standard) sous la clé ; AUS : 0 (comme aujourd'hui).
--    À greffer par COORD2 dans public.netz_motor_vorgang_oeffnen (marque f2b:1, 20261213700000:261) :
--    « … then (v_s ->> 'frist_werktage')::numeric::int else 0 end » → « … else public.zwilling_schritt_frist_standard() end ».
--    Non greffé ici : le corps de netz_motor_vorgang_oeffnen passe par la liste des greffes (zwilling_f2b_greffen_liste).
create or replace function public.zwilling_schritt_frist_standard()
returns int language sql stable security definer set search_path = '' as $$
  select case when public.zwilling_eingestellt_real_an() then 2 else 0 end;
$$;
revoke all on function public.zwilling_schritt_frist_standard() from public, anon, authenticated;
grant execute on function public.zwilling_schritt_frist_standard() to service_role;
