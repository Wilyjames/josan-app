-- =============================================================================
-- W4 « RLS-Lesen » (27.10.2026) — le Verlauf en table ne rend au Mitarbeiter
-- que ce qui le regarde ; la famille state:eventlog* est posée DÉSARMÉE
-- =============================================================================
-- BEFUND (code mesuré) :
--  · verlauf_seite (P15, 20261026200700) n'a qu'une porte, « qui lit le KV du
--    journal » : en mode tables, un Mitarbeiter recevrait le journal entier
--    de la maison. Le journal ne porte pas de sujet fiable (akteur = un nom,
--    les personnes concernées sous ~10 noms de champ dans details) : la règle
--    « ce qui me regarde » est donc celle qu'on peut écrire honnêtement :
--    j'en suis l'auteur (akteur = auth.uid()), ou ref / details.{maId,
--    mitarbeiterId, mitarbeiter, ma, name, person, wer, empfaenger, fahrer}
--    me désigne (un de mes ids, ma:<id>, ou mon nom). Les profils Dispo
--    gardent le journal entier, comme le KV aujourd'hui.
--  · le KV du journal (state:eventlog, _archiv, _stand, _tag_*, …) est
--    RÉÉCRIT par chaque session qui trace, Mitarbeiter compris
--    (lib/verlauf.js#logEreignisKv, lecture-modification-écriture) : le fermer
--    en lecture tant que read_from.verlauf = 'kv' casserait toutes les traces
--    du Mitarbeiter. La ligne state:eventlog* (verlauf.alle_lesen) arrive DÉSARMÉE ; elle
--    s'arme après la bascule read_from.verlauf = 'tables' (verlauf_anhaengen
--    n'a pas besoin de lire).
--  · fahrzeuge_select = true RESTE : le Mitarbeiter choisit son véhicule dans
--    la liste entière (invariant de scripts/db-test.mjs, « choix du véhicule
--    à l'Anfrage »). Point ouvert, nommé dans docs/W4-RLS-LESEN.md : la colonne
--    `daten` (20261027020900) y porte l'entrée complète du KV.
--
-- ROLLBACK :
--   rejouer verlauf_seite de 20261026200700 ;
--   delete from public.app_state_lesematrix where grundschluessel = 'state:eventlog*';
-- =============================================================================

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
begin
  if auth.uid() is null then
    raise exception 'verlauf_seite : lecture du Verlauf refusée' using errcode = '42501';
  end if;
  -- W4 27.10.2026 : le journal entier pour qui lit le KV du journal ET n'est
  -- pas seulement Mitarbeiter ; sinon, ce qui me regarde.
  v_alle := public.app_state_lesbar('state:eventlog') and public.app_state_lese_recht('verlauf.alle_lesen');
  if not v_alle then
    v_ids  := public.app_state_eigene_ids();
    v_refs := v_ids || array(select 'ma:' || i from unnest(v_ids) i);
    v_name := public.app_state_eigener_name();
  end if;
  return query
    select l.id, coalesce(l.payload ->> 'id', 'ev-' || l.id), l.am,
           coalesce(l.payload ->> 'domaene_roh', l.domaene), l.aktion, l.akteur_name,
           l.rolle, l.ref_text, l.vorher, l.nachher, l.grund, l.payload -> 'details',
           l.payload -> 'dateien', l.demo
      from public.event_log l
     where l.quelle_key = 'verlauf'
       and (p_domaene is null or l.domaene = p_domaene or l.payload ->> 'domaene_roh' = p_domaene)
       and (p_von is null or l.am >= p_von)
       and (p_bis is null or l.am < p_bis)
       and (p_ref is null or l.ref_text = p_ref)
       and (p_vor_am is null or (l.am, l.id) < (p_vor_am, coalesce(p_vor_id, 9223372036854775807)))
       and (v_alle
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

insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values
  ('state:eventlog*', 'verlauf.alle_lesen', false,
   'W4 27.10.2026 : le journal (KV) et toutes ses tranches. DESARMEE : chaque session reecrit le KV en traçant (logEreignisKv). A armer APRES read_from.verlauf = tables ; le Mitarbeiter lit alors sa part par verlauf_seite.')
on conflict (grundschluessel) do update
  set permission = excluded.permission, scharf = excluded.scharf, notiz = excluded.notiz;
