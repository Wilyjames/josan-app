-- =============================================================================
-- 20261217200300 · REPRISE 17.12.2026 (C7) — FIX-PROFILS LOT 4 · clé `fix:unterkunft_lesen_1217` (AUS par défaut).
-- Audit 2 (vérifié 1fe6b4e340), G7 / mission point 7 : `unterkunft.select` est donné (mesure) à statistiker et ln_manager,
-- qui n'ont pas l'écran Unterkunft : par l'API ils lisent les Belegungen (qui loge où), les Verträge et les Zahlungen.
-- =============================================================================
-- CHOIX : on ne retire AUCUN droit (pas de DELETE dans role_permissions). On pose, sous la clé, une policy RESTRICTIVE de
-- lecture sur chaque table de l'hébergement : un compte dont `unterkunft.select` ne vient QUE de statistiker ou de
-- ln_manager (union des profils, rollen_von) ne lit plus ces tables. Tout autre porteur (Unterkunft, Fahrgemeinschaft,
-- QM, Verwaltung, Leitung…) lit comme hier. Les Mitarbeiter (rollen_von = {mitarbeiter}) ne sont pas concernés ; sur
-- les Belegungen, sa propre ligne reste lisible.
--  ① public.fix_unterkunft_1217_an() → boolean : read_from["fix:unterkunft_lesen_1217"] = "an".
--  ② public.fix_unterkunft_1217_gesperrt() → boolean (l'appelant) : clé AN ET rôles ∩ {statistiker, ln_manager} non vide ET
--     aucun autre de ses rôles ne porte `unterkunft.select`. Clé AUS : faux → les policies restrictives laissent tout passer.
--  ③ policies `fix_g7_lesen` (as restrictive, for select, to authenticated) sur unterkuenfte, unterkunft_betten,
--     unterkunft_belegungen, unterkunft_zuordnungen, unterkunft_vertraege, unterkunft_zahlungen, unterkunft_zahlungseingaenge
--     (seulement si la table existe). unterkunft_regeln (règles, lisibles par tous) et unterkunft_kv_eintraege (référence)
--     ne sont pas touchées.
-- Aucune ligne écrite, aucun DELETE, aucune paie lue. service_role et les fonctions security definer ne sont pas concernés.
-- INVERSE : supabase/rollback/20261217200300_fix_unterkunft_lesen_inverse.sql (policies et fonctions retirées).
-- =============================================================================

create or replace function public.fix_unterkunft_1217_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select c.value ->> 'fix:unterkunft_lesen_1217' = 'an' from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.fix_unterkunft_1217_an() from public, anon;
grant execute on function public.fix_unterkunft_1217_an() to authenticated, service_role;

create or replace function public.fix_unterkunft_1217_gesperrt()
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  v_rollen text[];
begin
  if not public.fix_unterkunft_1217_an() or auth.uid() is null then return false; end if;
  v_rollen := coalesce(public.rollen_von(auth.uid()), '{}'::text[]);
  if not (v_rollen && array['statistiker', 'ln_manager']) then return false; end if;
  return not exists (select 1 from public.role_permissions rp
                      where rp.permission = 'unterkunft.select'
                        and rp.rolle::text = any (v_rollen)
                        and rp.rolle::text not in ('statistiker', 'ln_manager'));
end;
$$;
revoke all on function public.fix_unterkunft_1217_gesperrt() from public, anon;
grant execute on function public.fix_unterkunft_1217_gesperrt() to authenticated, service_role;

do $g7$
declare
  t text;
begin
  foreach t in array array['unterkuenfte', 'unterkunft_betten', 'unterkunft_zuordnungen', 'unterkunft_vertraege',
                           'unterkunft_zahlungen', 'unterkunft_zahlungseingaenge'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop policy if exists fix_g7_lesen on public.%I', t);
      execute format('create policy fix_g7_lesen on public.%I as restrictive for select to authenticated
                        using (not (select public.fix_unterkunft_1217_gesperrt()))', t);
    end if;
  end loop;
  if to_regclass('public.unterkunft_belegungen') is not null then
    drop policy if exists fix_g7_lesen on public.unterkunft_belegungen;
    create policy fix_g7_lesen on public.unterkunft_belegungen as restrictive for select to authenticated
      using (not (select public.fix_unterkunft_1217_gesperrt()) or mitarbeiter_id = (select public.eigene_mitarbeiter_id()));
  end if;
end
$g7$;
