-- =============================================================================
-- W4 · A9 (Rollen-Prüfung, 27.10.2026) — `rolle_v2` EST MORTE, ON LE DIT.
-- =============================================================================
-- MESURÉ (PGlite, toutes migrations ; aussi docs/W4-ROLLEN-16.md A9) : aucune
-- fonction, aucun déclencheur, aucun client n'appelle plus `rolle_v2(text)` ;
-- le hook du jeton et `rollen_von` passent par `rolle_aus_drole`. Elle ne
-- connaissait que 11 rôles (`else null` pour unterkunft, fahrgemeinschaft,
-- projektmanager, qm) et restait exécutable par `authenticated`.
-- Coordination (27.10.2026) : « A9: JA, sofort ».
--  · le corps délègue à `rolle_aus_drole` (une seule correspondance, 16 rôles) ;
--  · plus aucun compte connecté ne l'exécute (le service_role et le hook gardent
--    le droit : un appel oublié dans un outil ne casse pas).
-- `einsatzplaner` (valeur d'enum v1, 31 lignes, aucun drole) reste : une valeur
-- d'enum ne se retire pas ; la doc W4 la nomme « ohne Profil ».
-- =============================================================================
create or replace function public.rolle_v2(p_v1 text)
returns text
language sql
immutable
as $$
  select public.rolle_aus_drole('disposition', p_v1)::text;
$$;
revoke execute on function public.rolle_v2(text) from authenticated;
comment on function public.rolle_v2(text) is
  'TOT seit W4 (27.10.2026, A9) : von niemandem mehr gerufen. Leitet auf rolle_aus_drole weiter (16 Rollen). Nicht mehr für authenticated ausführbar.';
