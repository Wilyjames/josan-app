-- =============================================================================
-- 20261224020000_planung_lohn_angekuendigt_1225 · Z4 (25.12.2026) · après 20261224019900, même clé planung:nur_einsatzleitung_1225 (absente = hier)
-- MESURÉ DANS L'APP MONTÉE (scripts/dossier-1225/nurvor.mjs), clé allumée :
--   · un ordre de planification DÉJÀ ANNONCÉ (« in 24 Stunden ») partait encore seul : le niveau n'était lu qu'à sa création ;
--   · un ordre NEUF n'arrivait plus du tout : l'app demande 4 (niveau du Bereich), le serveur refusait (« Stufe zu hoch ») au lieu d'en faire une proposition.
-- ICI :
--   1 · zwilling_ankuendigung_zu_ja() : tout ordre de niveau 4 de planification ou de paie, annoncé ou échu et pas encore pris, attend un Ja (niveau 3, sans délai).
--       Joué une fois ici, puis chaque minute par vernetzung_tick (un ordre créé juste avant l'allumage, une clé rallumée).
--   2 · zwilling_stopp_haelt : pris dans la minute, un tel ordre n'est pas réservé, donc pas écrit (l'app et zwilling-ersatz passent par là).
--   3 · zwilling_auftrag_anlegen : 4 demandé, 3 permis par cette règle : l'ordre naît à 3 (« wartet_ja »).
-- PAS TOUCHÉ : un ordre à qui une personne a dit Ja (niveau 2 ou 3) ; tout autre Ablauf ; la clé éteinte.
-- INVERSE : supabase/rollback/20261224020000_planung_lohn_angekuendigt_1225_inverse.sql (un ordre qui attend un Ja continue de l'attendre) · BANC : src/__tests__/planung-nur-einsatzleitung-1225/angekuendigt-pglite.test.js
-- =============================================================================
create or replace function public.zwilling_ankuendigung_zu_ja()
returns integer language plpgsql volatile security definer set search_path = '' as $f$
declare n int := 0;
begin
  if not exists (select 1 from public.zwilling_auftraege where status in ('einspruch_frist', 'faellig') and stufe >= 4) or not public.zwilling_planung_an() then return 0; end if;
  update public.zwilling_auftraege a set status = 'wartet_ja', stufe = 3, einspruch_bis = null, entschieden_von = null, entschieden_am = null
   where a.status in ('einspruch_frist', 'faellig') and a.stufe >= 4 and coalesce(a.reserviert_bis, '-infinity') <= now() and public.zwilling_nur_vorschlag(a.ablauf, null, null);
  get diagnostics n = row_count;
  return n;
end;
$f$;
revoke all on function public.zwilling_ankuendigung_zu_ja() from public, anon, authenticated;
grant execute on function public.zwilling_ankuendigung_zu_ja() to service_role;

create or replace FUNCTION public.vernetzung_tick()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  n int := 0;
begin
  perform public.zwilling_ankuendigung_zu_ja();   -- 20261224020000
  if not exists (select 1 from public.zwilling_auftraege where status = 'einspruch_frist' and einspruch_bis <= now()) then return 0; end if;
  if not public.vernetzung_ausfuehrer_an() then return 0; end if;
  update public.zwilling_auftraege set status = 'faellig' where status = 'einspruch_frist' and einspruch_bis <= now();
  get diagnostics n = row_count;
  return n;
end;
$function$;

create or replace FUNCTION public.zwilling_stopp_haelt(a zwilling_auftraege)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v jsonb := public.vernetzung_stufe(a.ablauf, a.schritt, null, null, null, 0);
  v_dom text;
begin
  if v ->> 'quelle' = 'stopp' then return true; end if;
  if a.stufe >= 4 and public.zwilling_planung_an() and public.zwilling_nur_vorschlag(a.ablauf, null, null) then return true; end if;   -- 20261224020000 : jamais seul
  if a.stufe < 4 or not public.zwilling_selbst_stopp_deckel_an() then return false; end if;
  if v ->> 'deckel_quelle' = 'selbst_stopp' then return true; end if;
  v_dom := (select d.domaene from public.zwilling_ablauf_domaene d where d.ablauf_id = a.ablauf);
  return coalesce(public.zwilling_selbst_wert(coalesce(public.autopilot_bereich(v_dom), case when v_dom = 'projekte' then 'projekte' end)) = 1, false);
end;
$function$;

create or replace FUNCTION public.zwilling_auftrag_anlegen(p_geste text, p_ablauf text, p_schritt text, p_entwurf jsonb, p_stufe integer, p_schluessel text, p_einspruch_stunden integer DEFAULT 24)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  ich uuid;
  v_w int;
  v_dom text;
  a public.zwilling_auftraege;
begin
  if not public.vernetzung_ausfuehrer_an() then raise exception 'Ausführer ist aus' using errcode = '55000'; end if;
  ich := public.zwilling_regler_garde();
  if btrim(coalesce(p_geste, '')) = '' or btrim(coalesce(p_schluessel, '')) = '' or char_length(p_schluessel) > 300 then
    raise exception 'Geste oder Schlüssel fehlt' using errcode = '22023';
  end if;
  if p_stufe is null or p_stufe < 2 or p_stufe > 4 then raise exception 'Ungültige Stufe' using errcode = '22023'; end if;
  if p_einspruch_stunden is null or p_einspruch_stunden < 1 or p_einspruch_stunden > 168 then raise exception 'Ungültige Frist' using errcode = '22023'; end if;
  -- V6 : le domaine de l'Ablauf (catalogue unique) — sa clé de branchement doit être AN, et le niveau se lit avec lui
  select d.domaene into v_dom from public.zwilling_ablauf_domaene d where d.ablauf_id = p_ablauf;
  if v_dom is not null and not public.vernetzung_wirkung_an(v_dom) then raise exception 'Bereich ist aus' using errcode = '55000'; end if;
  v_w := (public.vernetzung_stufe(p_ablauf, p_schritt, null, v_dom, null, 0) ->> 'wirksam')::int;
  -- 20261224020000 : planification et paie ne montent qu'à 3 ; l'app demande encore 4 (elle lit le niveau du Bereich) : l'ordre devient une proposition, il n'est pas refusé
  if p_stufe = 4 and v_w = 3 and public.zwilling_planung_an() and public.zwilling_nur_vorschlag(p_ablauf, null, v_dom) then p_stufe := 3; end if;
  if coalesce(v_w, 0) < p_stufe then raise exception 'Stufe zu hoch für diesen Schritt' using errcode = '22023'; end if;
  select * into a from public.zwilling_auftraege where schluessel = p_schluessel;
  if found then return public.vernetzung_auftrag_zeile(a) || jsonb_build_object('neu', false); end if;
  insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status, einspruch_bis, erstellt_von)
  values (p_schluessel, p_geste, p_ablauf, p_schritt, coalesce(p_entwurf, '{}'::jsonb), p_stufe,
          case p_stufe when 2 then 'vorschlag' when 3 then 'wartet_ja' else 'einspruch_frist' end,
          case when p_stufe = 4 then now() + make_interval(hours => p_einspruch_stunden) end, ich)
  returning * into a;
  return public.vernetzung_auftrag_zeile(a) || jsonb_build_object('neu', true);
end;
$function$;

select public.zwilling_ankuendigung_zu_ja();
