-- =============================================================================
-- 20261214120400 · Z1 AUTO-1214 (14.12.2026) — L'INTERFACE DU LECTEUR UNIQUE, pour les sept fenêtres de domaine (DOK, 08:05Z).
-- =============================================================================
-- Ajoutée AU-DESSUS de 20261214120200 (qui n'est plus réécrite en place). Rien n'est redéfini ; deux fonctions neuves.
-- Règle (concept §14, réglage unique Selbstständigkeit) : niveau ≤ 2 → l'automatisme PROPOSE seulement ; 3 → il PRÉPARE et
-- attend un « Ja » ; ≥ 4 → il AGIT SEUL, avec les délais d'opposition déjà attachés à son geste (24 Std. client/irréversible,
-- Lexoffice 3 jours, Weitergabe 3 jours). Clé maîtresse zwilling:autopilot_1214 ou clé de domaine AUS → comportement d'aujourd'hui.
--  ① public.autopilot_darf(p_domaene text, p_noetig int) → boolean (service_role) : vrai si la maîtresse ET autopilot:<domaine>_1214
--     sont « an » (netz : la maîtresse seule) ET le niveau du domaine ≥ p_noetig (p_noetig 1..5). Domaine inconnu, lohn, paie : faux.
--     Le niveau est public.autopilot_stufe(p_domaene) (20261214120200) : réglage du bereich, sinon le global, sinon 2.
--  ② public.autopilot_stufen_lesen() → jsonb (authenticated) : { "<domaine>": niveau 1..5, … } pour les huit domaines, ou {} quand la
--     clé maîtresse est AUS (l'app d'aujourd'hui). Des niveaux seulement : aucune donnée de personne, aucune donnée de paie.
--     Réservé aux comptes avec profil actif (42501 sinon). Le client la lit pour autopilotStufe / autopilotDarf (lib/autopilot).
-- Aucun DELETE, aucune table. INVERSE : supabase/rollback/20261214120400_autopilot_lecteur_inverse.sql.
-- =============================================================================

create or replace function public.autopilot_darf(p_domaene text, p_noetig int)
returns boolean language sql stable security definer set search_path = '' as $$
  select case when p_noetig is null or p_noetig < 1 or p_noetig > 5 or public.autopilot_bereich(p_domaene) is null then false
    else coalesce((select (c.value ->> 'zwilling:autopilot_1214') = 'an'
                      and (p_domaene = 'netz' or (c.value ->> ('autopilot:' || p_domaene || '_1214')) = 'an')
                     from public.app_config c where c.key = 'read_from'), false)
         and coalesce(public.autopilot_stufe(p_domaene), 0) >= p_noetig end;
$$;
revoke all on function public.autopilot_darf(text, int) from public, anon, authenticated;
grant execute on function public.autopilot_darf(text, int) to service_role;

create or replace function public.autopilot_stufen_lesen()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.uid() is null or not exists (select 1 from public.profiles p where p.id = auth.uid() and coalesce(p.aktiv, true)) then
    raise exception 'Nur mit Profil' using errcode = '42501';
  end if;
  if not public.zwilling_autopilot_an() then return '{}'::jsonb; end if;
  return (select jsonb_object_agg(d, public.autopilot_stufe(d))
            from unnest(array['netz', 'plan', 'terrain', 'ln', 'geld', 'res', 'verw', 'komm']) d);
end;
$$;
revoke all on function public.autopilot_stufen_lesen() from public, anon;
grant execute on function public.autopilot_stufen_lesen() to authenticated, service_role;
