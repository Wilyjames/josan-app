-- ============================================================
-- Z1-HF4 (13.12.2026) — contre-audit Mission Z1, ligne 185 : « effet immédiat » d'un réglage de la distribution sur
-- TOUS les postes, pas seulement celui qui règle. Clé NEUVE zwilling:verteilung_sofort_1213 (AUS par défaut).
-- Fiche : docs/schalter/zwilling-verteilung-sofort-1213.md.
--   ① zwilling_verteilung_sofort_an() : la clé (lecture de read_from, comme toutes les clés serveur).
--   ② zwilling_verteilung_stempel() : un TAMPON court (md5) qui change dès qu'une ligne du catalogue, une Vertretung ou un
--      Träger change (les journaux « nie löschen » : zwilling_katalog_verlauf, zwilling_profil_traeger_verlauf). Le
--      navigateur le lit toutes les 30 s et ne relit le catalogue que s'il a changé. Clé AUS : null (le navigateur garde
--      la relecture de 5 min d'hier). Bureau seulement (zwilling_buero_garde). Ne rend ni profil, ni compte, ni contenu.
--      Le journal des Träger (121300) est lu par EXECUTE et seulement s'il existe : sans lui, le plan reste valable.
-- Garde HF2 : ni droles, ni .drole, ni hauptprofil, ni zwilling_konto_profile. Additif ; inverse dans supabase/rollback.
-- ============================================================

create or replace function public.zwilling_verteilung_sofort_an()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select value ->> 'zwilling:verteilung_sofort_1213' from public.app_config where key = 'read_from'), '') = 'an';
$$;
revoke all on function public.zwilling_verteilung_sofort_an() from public, anon, authenticated;
grant execute on function public.zwilling_verteilung_sofort_an() to service_role;

create or replace function public.zwilling_verteilung_stempel()
returns text language plpgsql stable security definer set search_path = '' as $$
declare
  v_k text;
  v_t text := '';
begin
  perform public.zwilling_buero_garde();
  if not public.zwilling_verteilung_sofort_an() then
    return null;
  end if;
  select coalesce(max(v.id), 0)::text || ':' || count(*)::text into v_k from public.zwilling_katalog_verlauf v;
  if to_regclass('public.zwilling_profil_traeger_verlauf') is not null then
    execute 'select coalesce(max(t.id), 0)::text || '':'' || count(*)::text from public.zwilling_profil_traeger_verlauf t' into v_t;
  end if;
  return left(md5(v_k || '|' || coalesce(v_t, '')), 16);
end;
$$;
revoke all on function public.zwilling_verteilung_stempel() from public, anon;
grant execute on function public.zwilling_verteilung_stempel() to authenticated, service_role;
