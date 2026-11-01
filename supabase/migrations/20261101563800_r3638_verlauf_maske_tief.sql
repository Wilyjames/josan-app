-- =============================================================================
-- Folge-Lot r3638 · K1-BAU-FOLGE (01.11.2026) — DIE BETRAGSMASKE DES VERLAUFS
-- WIRKT AUF ALLEN EBENEN VON details (Objekte UND Arrays).
-- =============================================================================
-- BEFUND (R61-Auflagen A1/A2, Urteil #43 6550069938 ; Fix-RENDU #43 6549968444) :
--   verlauf_seite maskiert die Beträge seit 20261027040600 mit
--     (l.payload -> 'details') - array['abweichungCent', 'satzCentProStunde']
--   (zuletzt 20261031560300, dort nur noch auf ein Objekt). `jsonb - text[]`
--   entfernt nur Schlüssel der OBERSTEN Ebene eines Objekts. Beträge in einem
--   Array von Objekten oder in einem verschachtelten Objekt blieben für die 13
--   Rollen ohne lohn.betraege_lesen sichtbar. In der Basis genauso — keine
--   Regression, aber eine Datenschutzlücke. Die heutigen Schreiber legen die
--   Beträge flach ab (zeitbefund/repository.js:878, :1050) ; verlauf_anhaengen
--   übernimmt details aber so, wie der Client es liefert.
--   Andere Stellen mit derselben Maske : keine (git grep "betraege_lesen\|- array\["
--   supabase/migrations — alle Treffer mit abweichungCent sind Fassungen von
--   verlauf_seite ; die übrigen `- array[...]` sind Vergleichs-/Kopierhilfen
--   ohne Bezug zu Beträgen).
--
-- DER GESTE (nur Lesen, KEINE Daten werden geändert) :
--   · NEU public.verlauf_ohne_betraege(jsonb) (ENTSCHIEDEN Koordinator nach ROT
--     R63 #43 6550794634 und #20 6551166451 : kein Textumbau, kein Abstieg) :
--     ① die oberste Ebene wie in der Basis (`jsonb - text[]`) — flach unverändert ;
--     ② danach nur `position(name in text)` für abweichungCent und
--     satzCentProStunde (ohne Anführungszeichen, damit auch `\"name` trifft) :
--     ein Treffer ersetzt details als GANZES durch "—". Ein Name nur als Wert
--     maskiert zu viel, nie zu wenig. Skalare, null unverändert — nie 22023.
--     O(Länge), erzeugt nichts aus Text, keine Rekursion, kein Fehler.
--     Intern (wie verlauf_ohne_fixgehalt) : kein EXECUTE für public/anon/authenticated.
--   · verlauf_seite : die Maske ruft die neue Funktion für Objekt UND Array
--     (sie wandelt details genau einmal in Text). Sonst Wort für Wort 20261031560300 : gleiche
--     Signatur und RETURNS, STABLE SECURITY DEFINER, search_path public, pg_temp,
--     gleiche Rechte (REVOKE public, anon / GRANT authenticated, service_role).
--   · verlauf_ohne_fixgehalt (QCM C3 b) : dieselbe Lücke (nur oberste Ebene von
--     vorher/nachher). Die Basis-Logik bleibt Wort für Wort ; davor eine Suche
--     nach "fixgehalt" unterhalb der obersten Ebene (oder als Wert) — Treffer →
--     ganzer Text "—". Gleiche Signatur und Rechte.
--     Mitgezogen wie die Client-Maske gehaltMaskieren (src/modules/verlauf/lohnMaske.js).
-- Rechte : keine Policy, kein GRANT an Rollen neu, keine Zeile von
--   role_permissions ändert sich ; wer lohn.betraege_lesen hat, sieht alles wie bisher.
-- Daten : nichts gelöscht, nichts umgeschrieben.
--
-- Rejouable : create or replace.
-- ROLLBACK :
--   verlauf_seite aus 20261031560300 wieder einspielen ;
--   verlauf_ohne_fixgehalt aus 20261031138300 wieder einspielen ;
--   drop function if exists public.verlauf_ohne_betraege(jsonb);
-- DELTA R63 (01.11.2026) : diese Migration ist im Zweig angepasst, nicht durch
--   eine zweite ersetzt — 20261101563800 ist noch nirgends eingespielt (kein
--   Zug, kein Staging, keine Prod ; ROT R63 vor jeder Montage). Eine zweite
--   Migration hätte nur die eben angelegten Körper sofort wieder ersetzt.
-- =============================================================================

create or replace function public.verlauf_ohne_betraege(p jsonb)
returns jsonb
language plpgsql immutable
set search_path = public, pg_temp
as $$
-- ① oberste Ebene wie in der Basis (jsonb - text[]) ; ② danach nur eine Suche im
-- Text : steht einer der Betragsnamen noch irgendwo (Schlüssel jeder Tiefe, auch
-- mit maskiertem Anführungszeichen, oder als Wert), wird details als GANZES "—".
-- Kein Abstieg, kein Textumbau, nichts wird aus Text erzeugt : O(Länge), nie Fehler.
declare
  s text;
begin
  if p is null or jsonb_typeof(p) not in ('object', 'array') then
    return p;   -- Zahl, Text, true/false, JSON-null : unverändert
  end if;
  if jsonb_typeof(p) = 'object' then
    p := p - array['abweichungCent', 'satzCentProStunde'];
  end if;
  s := p::text;
  if position('abweichungCent' in s) > 0 or position('satzCentProStunde' in s) > 0 then
    return to_jsonb('—'::text);   -- im Zweifel überdeckend (ein Name nur als Wert maskiert zu viel, nie zu wenig)
  end if;
  return p;
end;
$$;
revoke all on function public.verlauf_ohne_betraege(jsonb) from public, anon, authenticated;
grant execute on function public.verlauf_ohne_betraege(jsonb) to service_role;
comment on function public.verlauf_ohne_betraege(jsonb) is
  'r3638 01.11.2026 : details ohne abweichungCent/satzCentProStunde — oberste Ebene entfernt, steht ein Name tiefer (oder als Wert), ganz "—". Interne à verlauf_seite.';

-- Dieselbe Lücke in der Fixgehalt-Maske (QCM C3 b, 20261031138300) : sie ersetzte
-- fixgehalt nur auf der obersten Ebene von vorher/nachher. Nach demselben Muster :
-- die oberste Ebene wie in der Basis (Wort für Wort), danach eine Suche nach dem
-- Namen im Rest — Treffer → der ganze Text "—". Sonst Byte für Byte wie vorher.
-- Gleiche Signatur, immutable, search_path, Rechte (intern, nur service_role).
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
  -- r3638 : steht "fixgehalt" unterhalb der obersten Ebene (oder als Wert), im Zweifel alles "—".
  if (jsonb_typeof(o) = 'object' and position('fixgehalt' in (o - 'fixgehalt')::text) > 0)
     or (jsonb_typeof(o) = 'array' and position('fixgehalt' in o::text) > 0) then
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
           -- Hotfix r363.7.1 31.10.2026 : Skalar/null unverändert (sonst 22023).
           -- r3638 01.11.2026 : die Maske auf allen Ebenen, Objekte und Arrays (verlauf_ohne_betraege).
           case when v_euro or coalesce(jsonb_typeof(l.payload -> 'details'), 'null') not in ('object', 'array') then l.payload -> 'details'
                else public.verlauf_ohne_betraege(l.payload -> 'details') end,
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
revoke all on function public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer) from public, anon;
grant execute on function public.verlauf_seite(text, timestamptz, timestamptz, text, timestamptz, bigint, integer) to authenticated, service_role;
