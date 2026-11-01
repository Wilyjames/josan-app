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
--   · NEU public.verlauf_ohne_betraege(jsonb) : entfernt die Schlüssel
--     abweichungCent und satzCentProStunde aus jedem Objekt, auf jeder Ebene,
--     auch in Arrays ; Reihenfolge der Array-Elemente bleibt ; Skalare, Strings
--     (auch der Text "abweichungCent" als WERT) und null gehen unverändert
--     durch — nie 22023. OHNE REKURSION (DELTA R63 B1, #43 6550794634) :
--     ① oberste Ebene mit dem Operator (die Form aller heutigen Schreiber) ;
--     ② tiefer liegende Paare "Schlüssel": Skalar werden in der kanonischen
--     jsonb-Textform samt Trennzeichen entfernt (strpos, keine Rekursion ; ein
--     Schlüssel mit `": ` danach steht nie in einem String, dort ist jedes "
--     als \" geschrieben) ; ③ IM ZWEIFEL MASKIERT — details als Ganzes "—" —
--     wenn ein solcher Wert selbst Objekt/Array ist, mehr als 8 tiefer liegende
--     Beträge stehen oder der Text länger als 8192 Zeichen ist. Nie Fehler, nie
--     Betrag ; keine Tiefe erreicht den Stapel ; Aufwand linear und begrenzt.
--   · NEU public.verlauf_json_wert_laenge(text, integer) : Länge eines skalaren
--     JSON-Werts im Text (0 = Objekt/Array/unklar), ohne Rekursion.
--     Beide intern (wie verlauf_ohne_fixgehalt) : kein EXECUTE für
--     public/anon/authenticated.
--   · verlauf_seite : die Maske ruft die neue Funktion für Objekt UND Array ;
--     enthält details keinen der beiden Schlüssel (Text-Vortest), geht es ohne
--     Aufruf durch (Leistung). Sonst Wort für Wort 20261031560300 : gleiche
--     Signatur und RETURNS, STABLE SECURITY DEFINER, search_path public, pg_temp,
--     gleiche Rechte (REVOKE public, anon / GRANT authenticated, service_role).
--   · verlauf_ohne_fixgehalt (QCM C3 b) : dieselbe Lücke (nur oberste Ebene von
--     vorher/nachher) — jetzt auf allen Ebenen, nach demselben Muster ② ③
--     (skalarer Wert → "—", null bleibt null ; Wert Objekt/Array, mehr als 8
--     Schlüssel oder mehr als 8192 Zeichen → ganzer Text "—") ;
--     gleiche Signatur und Rechte. Ohne den Schlüssel "fixgehalt" (auch wenn
--     das Wort nur als Wert vorkommt) kommt der Text roh zurück wie bisher.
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
--   drop function if exists public.verlauf_json_wert_laenge(text, integer);
-- DELTA R63 (01.11.2026) : diese Migration ist im Zweig angepasst, nicht durch
--   eine zweite ersetzt — 20261101563800 ist noch nirgends eingespielt (kein
--   Zug, kein Staging, keine Prod ; ROT R63 vor jeder Montage). Eine zweite
--   Migration hätte nur die eben angelegten Körper sofort wieder ersetzt.
-- =============================================================================

create or replace function public.verlauf_json_wert_laenge(s text, k integer)
returns integer
language plpgsql immutable
set search_path = public, pg_temp
as $$
-- Länge des SKALAREN JSON-Werts, der in der kanonischen jsonb-Textform s an
-- Position k beginnt (String, Zahl, true, false, null). 0 = kein Skalar
-- (Objekt/Array) oder nicht sicher erkannt — der Aufrufer maskiert dann ganz.
-- Ohne Rekursion ; Aufwand linear in der Länge von s.
declare
  c text := substr(s, k, 1);
  e integer;
  q integer;
  b integer;
begin
  if c = '"' then
    e := k + 1;
    loop
      q := strpos(substr(s, e), '"');
      if q = 0 then
        return 0;
      end if;
      q := e + q - 1;
      b := 0;
      while substr(s, q - 1 - b, 1) = '\' loop
        b := b + 1;
      end loop;
      if b % 2 = 0 then
        return q - k + 1;   -- schließendes " (nicht durch \ geschützt)
      end if;
      e := q + 1;
    end loop;
  elsif c = 'n' and substr(s, k, 4) = 'null' then
    return 4;
  elsif c = 't' and substr(s, k, 4) = 'true' then
    return 4;
  elsif c = 'f' and substr(s, k, 5) = 'false' then
    return 5;
  elsif c = '-' or c between '0' and '9' then
    e := length(substring(substr(s, k, 80) from '^-?[0-9][0-9.eE+-]*'));
    if e is null or e >= 80 then
      return 0;
    end if;
    return e;
  end if;
  return 0;
end;
$$;
revoke all on function public.verlauf_json_wert_laenge(text, integer) from public, anon, authenticated;
grant execute on function public.verlauf_json_wert_laenge(text, integer) to service_role;
comment on function public.verlauf_json_wert_laenge(text, integer) is
  'r3638 01.11.2026 (DELTA R63) : Länge eines skalaren JSON-Werts in kanonischem jsonb-Text, 0 = Objekt/Array/unklar. Interne à verlauf_ohne_betraege / verlauf_ohne_fixgehalt.';

create or replace function public.verlauf_ohne_betraege(p jsonb)
returns jsonb
language plpgsql immutable
set search_path = public, pg_temp
as $$
declare
  s  text;
  n  integer;
  i  integer;
  j  integer;
  kl integer;
  l  integer;
begin
  if p is null or jsonb_typeof(p) not in ('object', 'array') then
    return p;   -- Zahl, Text, true/false, JSON-null : unverändert
  end if;
  -- ① oberste Ebene wie bisher mit dem Operator (die Form aller heutigen Schreiber).
  if jsonb_typeof(p) = 'object' then
    p := p - array['abweichungCent', 'satzCentProStunde'];
  end if;
  s := p::text;
  n := (length(s) - length(replace(s, '"abweichungCent": ', ''))) / 18
     + (length(s) - length(replace(s, '"satzCentProStunde": ', ''))) / 21;
  if n = 0 then
    return p;
  end if;
  -- Im Zweifel maskiert (nie Fehler, nie Betrag, Aufwand begrenzt) : mehr als 8
  -- tiefer liegende Beträge oder mehr als 8192 Zeichen → details als Ganzes "—".
  if n > 8 or length(s) > 8192 then
    return to_jsonb('—'::text);
  end if;
  -- ② jedes tiefer liegende Paar "Schlüssel": Skalar samt seinem Trennzeichen
  --   aus dem Text nehmen. Ein Schlüssel mit `": ` danach steht nie in einem
  --   String (dort ist jedes " als \" geschrieben).
  loop
    i := strpos(s, '"abweichungCent": ');
    j := strpos(s, '"satzCentProStunde": ');
    if i = 0 or (j > 0 and j < i) then
      i := j; kl := 21;
    else
      kl := 18;
    end if;
    exit when i = 0;
    l := public.verlauf_json_wert_laenge(s, i + kl);
    if l = 0 then
      return to_jsonb('—'::text);   -- ③ Wert ist Objekt/Array : im Zweifel ganz maskiert
    end if;
    l := kl + l;
    if substr(s, i - 2, 2) = ', ' then
      s := left(s, i - 3) || substr(s, i + l);
    elsif substr(s, i + l, 2) = ', ' then
      s := left(s, i - 1) || substr(s, i + l + 2);
    else
      s := left(s, i - 1) || substr(s, i + l);
    end if;
  end loop;
  return s::jsonb;
end;
$$;
revoke all on function public.verlauf_ohne_betraege(jsonb) from public, anon, authenticated;
grant execute on function public.verlauf_ohne_betraege(jsonb) to service_role;
comment on function public.verlauf_ohne_betraege(jsonb) is
  'r3638 01.11.2026 : details eines Verlaufseintrags ohne abweichungCent/satzCentProStunde, auf allen Ebenen (Objekte und Arrays), ohne Rekursion ; im Zweifel ganz "—". Interne à verlauf_seite.';

-- Dieselbe Lücke in der Fixgehalt-Maske (QCM C3 b, 20261031138300) : sie ersetzte
-- fixgehalt nur auf der obersten Ebene von vorher/nachher. Jetzt auf jeder Ebene,
-- in Objekten und Arrays, nach demselben Muster (Textstufe ohne Rekursion ; im Zweifel "—").
-- Text ohne den Schlüssel "fixgehalt" geht roh durch ; Nicht-JSON und Skalare wie
-- bisher "—" ; die flache Form gibt Byte für Byte dasselbe wie vorher.
-- Gleiche Signatur, immutable, search_path, Rechte (intern, nur service_role).
create or replace function public.verlauf_ohne_fixgehalt(p text)
returns text
language plpgsql immutable
set search_path = public, pg_temp
as $$
declare
  o   jsonb;
  s   text;
  n   integer;
  off integer := 1;
  i   integer;
  l   integer;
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
  s := o::text;
  n := (length(s) - length(replace(s, '"fixgehalt": ', ''))) / 13;
  if jsonb_typeof(o) = 'null' or n = 0 then
    return p;   -- kein Schlüssel fixgehalt (auch wenn das Wort als Wert vorkommt) : roh wie bisher
  end if;
  if n > 8 or length(s) > 8192 then
    return '—';   -- im Zweifel maskiert, Aufwand begrenzt
  end if;
  -- Skalarer Wert (nicht null) → "—" ; null bleibt null ; Objekt/Array → ganzer Text "—".
  loop
    i := strpos(substr(s, off), '"fixgehalt": ');
    exit when i = 0;
    i := off + i - 1;
    l := public.verlauf_json_wert_laenge(s, i + 13);
    if l = 0 then
      return '—';
    end if;
    if substr(s, i + 13, l) = 'null' then
      off := i + 13 + l;
    else
      s := left(s, i + 12) || '"—"' || substr(s, i + 13 + l);
      off := i + 16;
    end if;
  end loop;
  return s;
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
           case when v_euro or coalesce(jsonb_typeof(l.payload -> 'details'), 'null') not in ('object', 'array')
                  or ((l.payload -> 'details')::text not like '%abweichungCent%'
                      and (l.payload -> 'details')::text not like '%satzCentProStunde%') then l.payload -> 'details'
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
