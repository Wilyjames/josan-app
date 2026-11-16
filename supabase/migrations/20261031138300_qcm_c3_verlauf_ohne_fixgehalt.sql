-- =============================================================================
-- QCM C3 b (30.10.2026, K1-R1-NACHZUG) — LE VERLAUF NE DONNE PLUS LE FIXGEHALT
-- À QUI NE LIT PAS LES MONTANTS PAR PERSONNE. UNE PROJECTION, PAS UN ENTZUG.
-- =============================================================================
-- Inhaber (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md, C3) : « b) L'EL voit
-- heures et totaux par chantier, pas le salaire de chaque personne
-- (⚠ retrait) ».
--
-- LE RESTE DE R1B (20261031138200, RENDU #43 6533894035, « Offen ») :
-- l'entrée du Verlauf `buero_kondition` / `buero_kondition_entfernt`
-- (src/modules/lohn/buero.js) porte le Fixgehalt d'une personne nommée dans
-- vorher/nachher ({"modus", "fixgehalt"}). L'EL lit le journal entier
-- (verlauf.alle_lesen) : verlauf_seite lui rendait ce montant — le même que
-- state:buerokonfig.fixgehalt, que 138200 lui retire. L'écran le taisait déjà
-- (src/modules/verlauf/lohnMaske.js, gehaltMaskieren, 27.10) ; le serveur non.
--
-- LE GESTE (verlauf_seite seule, la lecture des tables) :
--  · sans lohn.betraege_lesen (le droit serveur de « Verdienst € je Person
--    sehen », déjà lu ici pour details.abweichungCent), pour ces deux actions,
--    vorher/nachher sortent par public.verlauf_ohne_fixgehalt : la même valeur,
--    fixgehalt = "—" (null reste null) — exactement la forme de gehaltMaskieren.
--    L'entrée reste : qui, quand, sur qui, le modus, le motif, les heures
--    (details.stunden*).
--  · avec lohn.betraege_lesen (administrator, geschaeftsfuehrung, lohn) :
--    inchangé.
--  · hors ces deux colonnes, la fonction est celle de 20261029180400 (r35), mot pour
--    mot.
--  AUCUNE ligne de role_permissions ne change. Le droit nommé reste réglable :
--  donner lohn.betraege_lesen dans « ALLE RECHTE » rouvre le montant.
--  Le KV state:eventlog (read_from.verlauf = kv) n'est PAS projeté : chaque
--  session le relit et le réécrit en traçant (logEreignisKv) — une part sans
--  le montant, réécrite, l'effacerait pour tous. Il suit l'armement de
--  state:eventlog* (docs/BETRIEB-VERLAUF-TABELLE.md), comme abweichungCent
--  (20261027040600) ; à l'écran, gehaltMaskieren le tait déjà.
--
-- Rejouable : create or replace.
-- ROLLBACK :
--   rejouer verlauf_seite de 20261029180400 ;
--   drop function if exists public.verlauf_ohne_fixgehalt(text);
-- =============================================================================

create or replace function public.verlauf_ohne_fixgehalt(p text)
returns text
language plpgsql immutable
set search_path = public, pg_temp
as $$
declare
  o jsonb;
begin
  if p is null then
    return null;
  end if;
  begin
    o := p::jsonb;
  exception when others then
    return '—';   -- pas du JSON : on ne montre rien de ce qu'on ne sait pas lire (lohnMaske.js)
  end;
  if jsonb_typeof(o) in ('string', 'number', 'boolean') then
    return '—';
  end if;
  if jsonb_typeof(o) = 'object' and o ? 'fixgehalt' then
    return jsonb_set(o, '{fixgehalt}',
      case when jsonb_typeof(o -> 'fixgehalt') = 'null' then 'null'::jsonb else to_jsonb('—'::text) end)::text;
  end if;
  return p;
end;
$$;
revoke all on function public.verlauf_ohne_fixgehalt(text) from public, anon, authenticated;
grant execute on function public.verlauf_ohne_fixgehalt(text) to service_role;
comment on function public.verlauf_ohne_fixgehalt(text) is
  'QCM C3 b 30.10.2026 : vorher/nachher d''une entrée buero_kondition sans le Fixgehalt ("—"), comme gehaltMaskieren (lohnMaske.js). Interne à verlauf_seite.';

create or replace function public.verlauf_seite(p_domaene text DEFAULT NULL::text, p_von timestamp with time zone DEFAULT NULL::timestamp with time zone, p_bis timestamp with time zone DEFAULT NULL::timestamp with time zone, p_ref text DEFAULT NULL::text, p_vor_am timestamp with time zone DEFAULT NULL::timestamp with time zone, p_vor_id bigint DEFAULT NULL::bigint, p_limit integer DEFAULT 200)
 RETURNS TABLE(server_id bigint, id text, ts timestamp with time zone, domaene text, aktion text, akteur text, rolle text, ref text, vorher text, nachher text, grund text, details jsonb, dateien jsonb, demo boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_alle boolean;
  v_ids  text[];
  v_refs text[];
  v_name text;
  v_dom  text[];
  v_euro boolean := public.app_state_lese_recht('lohn.betraege_lesen');
begin
  if auth.uid() is null then
    raise exception 'verlauf_seite : lecture du Verlauf refusée' using errcode = '42501';
  end if;
  -- W4 27.10.2026 : le journal entier pour qui lit le KV du journal ET n'est
  -- pas seulement Mitarbeiter ; sinon, ce qui me regarde.
  -- r35 27.10.2026 : « ce qui me regarde » = aussi les domaines de mes menus
  -- (verlauf_domaene_recht) et les lignes dont la ref est un de mes profils.
  v_alle := public.app_state_lesbar('state:eventlog') and public.app_state_lese_recht('verlauf.alle_lesen');
  if not v_alle then
    v_ids  := public.app_state_eigene_ids();
    v_refs := v_ids || array(select 'ma:' || i from unnest(v_ids) i)
                    || public.glocke_profile_des_kontos(auth.uid());
    v_name := public.app_state_eigener_name();
    v_dom  := public.verlauf_lesbare_domaenen();
  end if;
  return query
    select l.id, coalesce(l.payload ->> 'id', 'ev-' || l.id), l.am,
           coalesce(l.payload ->> 'domaene_roh', l.domaene), l.aktion, l.akteur_name,
           l.rolle, l.ref_text,
           -- QCM C3 b 30.10.2026 : le Fixgehalt d'une personne pour lohn.betraege_lesen seul.
           case when v_euro or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.vorher
                else public.verlauf_ohne_fixgehalt(l.vorher) end,
           case when v_euro or coalesce(l.aktion, '') not in ('buero_kondition', 'buero_kondition_entfernt') then l.nachher
                else public.verlauf_ohne_fixgehalt(l.nachher) end,
           l.grund,
           -- 27.10.2026 : les montants d'une Abrechnung pour lohn.betraege_lesen seul.
           case when v_euro then l.payload -> 'details'
                else (l.payload -> 'details') - array['abweichungCent', 'satzCentProStunde'] end,
           l.payload -> 'dateien', l.demo
      from public.event_log l
     where l.quelle_key = 'verlauf'
       and (p_domaene is null or l.domaene = p_domaene or l.payload ->> 'domaene_roh' = p_domaene)
       and (p_von is null or l.am >= p_von)
       and (p_bis is null or l.am < p_bis)
       and (p_ref is null or l.ref_text = p_ref)
       and (p_vor_am is null or (l.am, l.id) < (p_vor_am, coalesce(p_vor_id, 9223372036854775807)))
       and (v_alle
            or coalesce(l.payload ->> 'domaene_roh', l.domaene) = any(v_dom)
            or l.akteur = auth.uid()
            or l.ref_text = any(v_refs)
            or exists (select 1 from unnest(array['maId', 'mitarbeiterId', 'mitarbeiter', 'ma', 'name', 'person',
                                                  'wer', 'empfaenger', 'fahrer']) f
                        where (l.payload -> 'details' ->> f) = any(v_ids)
                           or (v_name is not null and lower(btrim(l.payload -> 'details' ->> f)) = v_name)))
     order by l.am desc, l.id desc
     limit least(greatest(coalesce(p_limit, 200), 1), 500);
end;
$function$;
