-- =============================================================================
-- 20261031120300 · K3-SAKRA-LN-AENDERN (Koordinator #20 6523654296, Punkt 22)
-- DER SAKRA ÄNDERT DEN LEISTUNGSNACHWEIS SEINER BAUSTELLE — ALS NEUE FASSUNG.
-- =============================================================================
-- INHABER (Vorgabe) : « Der Sakra muss den LN (digitalisiert) selbst ändern
-- können, wenn sich an der Baustelle etwas ändert. »
--
-- BEFUND (vor dieser Datei) : Das Mitarbeiterkonto schreibt state:dokumente nur
-- durch die Garde trg_15 (app_state_ma_eigene_garde → app_state_ma_dokumente,
-- 20261029160420, Kundenunterschrift 20261031099500). Sie lässt nur Einträge
-- in umlauf/unterschriften/entscheidungen/verlauf und die Rückmeldung durch :
--   · ein geänderter Inhalt (felder, tabellen) wird STILL zurückgenäht — nach dem
--     Neuladen ist die Änderung weg ;
--   · eine neue Fassung (neues Dokument) wird abgelehnt (42501 « Dokumente werden
--     vom Mitarbeiterkonto nicht angelegt oder entfernt »).
--
-- WAS GESETZT WIRD :
--  ⓪ app_state_ma_sitzung() (EXT-13, 20261030130300) erkennt das Mitarbeiterkonto
--    daran, dass seine Rolle KEINE Zeile in role_permissions hat. Eine Zeile
--    ('mitarbeiter', <Recht>) — die Saat von ① oder ein Haken im Rechte-Schirm
--    (heute schon möglich für sonder.verdienst_eigen) — schaltete damit die
--    Mitarbeiter-Garde für JEDES Mitarbeiterkonto ab (gemessen : Bank ③④⑤ grün
--    für jeden Schreiber). Neu (Vorschlag K3-RECHTE-MATRIX-PRÜFUNG #36 6524676524) :
--    die KONTOART entscheidet — aktuelle_rollen() = {mitarbeiter} (rollen_von :
--    profiles.role = 'mitarbeiter') ist eine MA-Sitzung, gleich welche Rechte die
--    Rolle trägt ; « keine Zeile in role_permissions » bleibt als Rückfall. Sonst
--    Wort für Wort EXT-13. Heute ändert das für kein Konto etwas (die Rolle
--    mitarbeiter hat keine Zeile ; jedes Dispo-Konto hat seine Dispo-Rolle).
--  ① das NEUE Recht `ln.sakra_aendern` (Katalog, deutsches Label) ; Standard :
--    mitarbeiter (+ administrator, der jedes Recht trägt). Kein bestehendes
--    Recht wird vergeben, entzogen oder zurückgesetzt. Die Zeilen fallen nur im
--    ersten Lauf (solange die Hülle ③ noch nicht steht) : ein zweiter Lauf legt
--    nichts wieder an, was der Inhaber inzwischen im Rechte-Schirm entzogen hat.
--  ② ln_sakra_fassung_grund(alt, dok, id, name) : NULL, wenn `dok` eine erlaubte
--    Folgefassung ist, sonst der Grund. Erlaubt ist genau :
--      · der Vorgänger (`vorgaenger`) steht in der alten Liste, ist ein
--        Leistungsnachweis (LNW-FWD, LNW-FSG, LNW-INFRAGO) und hat noch keinen
--        Nachfolger ;
--      · das Konto ist SAKRA dieses LN : es steht im Kasten `baustelle`
--        (« <Woche>|<Block> ») an einem Tag mit Funktion 150/175
--        (app_state_ma_sakra_der_schicht, 20261030260000 — dieselbe Quelle wie
--        « ⭐ Sakra ») ;
--      · der Vorgänger ist weder vom Kunden unterschrieben (modus kundenmodus
--        oder Zone auftraggeber), noch vom LN-Manager angenommen
--        (entscheidungen art angenommen), noch eingefroren / zurück erhalten ;
--      · die Fassung ist die nächste (version + 1), gehört zur selben Kette und
--        demselben LN (vorlage, baustelle, akte, anr, sids, zeitraum gleich),
--        steht im Entwurf, trägt keine Unterschrift, keine Ausgabe, keinen
--        Versand, keine Rückgabe ; übernommen werden darf nur eine Freigabe des
--        Vorgängers (objekt.js#neueVersion, R35).
--  ③ app_state_ma_dokumente wird eine HÜLLE : die bis hier gültige Fassung
--    (Körper von 20261031099500) heißt app_state_ma_dokumente_basis und richtet
--    weiter über alles Bestehende ; die Hülle nimmt nur die neuen Dokumente
--    heraus, prüft sie mit ② — nur mit dem Recht ① —, gibt den Rest an die Basis
--    und hängt die geprüften Fassungen hinten an (dort, wo dokument_setzen sie
--    hinsetzt). Ohne neues Dokument : genau die Basis.
-- Die alte Fassung bleibt unberührt (sie ändert sich nicht), die Änderung steht
-- im Verlauf der neuen Fassung, und die Kette zeigt sie dem LN-Manager.
--
-- Bank : src/__tests__/k3/sakra-ln-aendern-pglite.test.js (ROT ohne diese Datei).
-- REJOUABLE : Umbenennung nur, solange es keine Basis gibt ; create or replace.
-- ACHTUNG : Eine SPÄTERE Migration, die app_state_ma_dokumente per create or
-- replace neu schreibt, ersetzt die Hülle (das Recht wirkt dann nicht mehr, nichts
-- öffnet sich) — sie schreibt künftig app_state_ma_dokumente_basis.
-- ROLLBACK :
--   app_state_ma_sitzung aus 20261030130300 erneut einspielen (ERST nach dem Löschen der Zeile mitarbeiter unten) ;
--   drop function if exists public.app_state_ma_dokumente(jsonb, jsonb, text, text);
--   alter function public.app_state_ma_dokumente_basis(jsonb, jsonb, text, text) rename to app_state_ma_dokumente;
--   drop function if exists public.ln_sakra_fassung_grund(jsonb, jsonb, text, text);
--   delete from public.role_permissions where permission = 'ln.sakra_aendern';
--   delete from public.rechte_katalog where recht = 'ln.sakra_aendern';
-- =============================================================================

-- ⓪ ---------------------------------------------------------------------------
create or replace function public.app_state_ma_sitzung()
returns boolean
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_rollen text[];
begin
  if v_claims = '' then return false; end if;
  if coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return false; end if;
  -- EXT-13 : une fois, pas une par ligne de role_permissions
  v_rollen := public.aktuelle_rollen();
  -- K3-SAKRA-LN-AENDERN : die KONTOART entscheidet (rollen_von : profiles.role = 'mitarbeiter'
  -- → {mitarbeiter}) ; kein Rechte-Haken schaltet die Garde mehr ab. « Keine Zeile » bleibt Rückfall.
  return v_rollen = array['mitarbeiter']::text[]
      or not exists (select 1 from public.role_permissions rp
                      where rp.rolle::text = any (v_rollen));
end $function$;
revoke all on function public.app_state_ma_sitzung() from public, anon, authenticated;

-- ① ---------------------------------------------------------------------------
insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
  ('ln.sakra_aendern', 'sonder', 'Leistungsnachweise', 'Sakra: Leistungsnachweis der eigenen Baustelle ändern',
   'Der Sakra ändert den digitalen Leistungsnachweis seiner Baustelle (Zeiten, Personen, Material, Bemerkungen), solange der Kunde nicht unterschrieben und der LN-Manager ihn nicht angenommen hat. Jede Änderung wird eine neue Fassung; die alte bleibt erhalten.',
   array['mitarbeiter']::text[], array['master']::text[])
on conflict (recht) do nothing;

insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, 'ln.sakra_aendern'
from (values ('administrator'), ('mitarbeiter')) as r(rolle)
where not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                  where n.nspname = 'public' and p.proname = 'app_state_ma_dokumente_basis')
on conflict do nothing;   -- im zweiten Lauf fällt hier nichts (Wächter : die Hülle steht schon)

-- ② ---------------------------------------------------------------------------
create or replace function public.ln_sakra_fassung_grund(p_alt jsonb, p_dok jsonb, p_id text, p_name text)
returns text
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_vor  jsonb;
  v_bs   text[];
  v_bi   int;
  v_e    jsonb;
  v_feld text;
begin
  if jsonb_typeof(p_dok) is distinct from 'object' or coalesce(p_dok ->> 'id', '') = '' then
    return 'Dokumente werden vom Mitarbeiterkonto nicht angelegt oder entfernt';
  end if;
  select a into v_vor from jsonb_array_elements(p_alt) a
   where jsonb_typeof(a) = 'object' and a ->> 'id' = p_dok ->> 'vorgaenger' limit 1;
  if v_vor is null or coalesce(v_vor ->> 'vorlage', '') not in ('LNW-FWD', 'LNW-FSG', 'LNW-INFRAGO') then
    return 'Dokumente werden vom Mitarbeiterkonto nicht angelegt oder entfernt';
  end if;
  -- Sakra dieses LN : Kasten « <Woche>|<Block> » des Vorgängers, irgendein Tag.
  v_bs := string_to_array(coalesce(v_vor ->> 'baustelle', ''), '|');
  if coalesce(array_length(v_bs, 1), 0) <> 2 or v_bs[2] !~ '^[0-9]+$' then
    return 'der Leistungsnachweis nennt keine Baustelle';
  end if;
  v_bi := v_bs[2]::int;
  if not exists (select 1 from generate_series(0, 6) d
                  where public.app_state_ma_sakra_der_schicht(v_bs[1], v_bi, d, p_id, p_name)) then
    return 'nur der Sakra dieser Baustelle ändert den Leistungsnachweis';
  end if;
  if coalesce(v_vor ->> 'zustand', '') in ('unterschrieben', 'archiviert', 'zurück erhalten') then
    return 'der Leistungsnachweis ist abgeschlossen';
  end if;
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_vor -> 'unterschriften') = 'array'
                                                     then v_vor -> 'unterschriften' else '[]'::jsonb end) u
              where u ->> 'modus' = 'kundenmodus' or u ->> 'zone' = 'auftraggeber') then
    return 'der Kunde hat den Leistungsnachweis unterschrieben';
  end if;
  if exists (select 1 from jsonb_array_elements(case when jsonb_typeof(v_vor -> 'entscheidungen') = 'array'
                                                     then v_vor -> 'entscheidungen' else '[]'::jsonb end) e
              where e ->> 'art' = 'angenommen') then
    return 'der LN-Manager hat den Leistungsnachweis angenommen';
  end if;
  if exists (select 1 from jsonb_array_elements(p_alt) a
              where jsonb_typeof(a) = 'object' and a ->> 'vorgaenger' = v_vor ->> 'id') then
    return 'diese Fassung hat schon eine Folgefassung';
  end if;
  -- Die Fassung selbst : nächste der Kette, derselbe LN, frisch.
  if (p_dok ->> 'version') is distinct from (((v_vor ->> 'version')::numeric + 1)::bigint)::text
     or (p_dok ->> 'wurzel') is distinct from coalesce(v_vor ->> 'wurzel', v_vor ->> 'id')
     or coalesce(p_dok ->> 'zustand', '') not in ('Entwurf', 'zu ergänzen') then
    return 'die neue Fassung folgt nicht auf ihren Vorgänger';
  end if;
  foreach v_feld in array array['vorlage', 'baustelle', 'akte', 'anr', 'sids', 'zeitraum'] loop
    if coalesce(p_dok -> v_feld, 'null'::jsonb) is distinct from coalesce(v_vor -> v_feld, 'null'::jsonb) then
      return 'die neue Fassung gehört nicht zu diesem Leistungsnachweis (' || v_feld || ')';
    end if;
  end loop;
  foreach v_feld in array array['unterschriften', 'umlauf'] loop
    if jsonb_typeof(p_dok -> v_feld) = 'array' and jsonb_array_length(p_dok -> v_feld) > 0 then
      return 'die neue Fassung trägt schon ' || v_feld;
    end if;
  end loop;
  foreach v_feld in array array['verteilt', 'ausgabe', 'rueckgabe', 'rueckmeldung', 'sammelverantwortlicher'] loop
    if coalesce(p_dok -> v_feld, 'null'::jsonb) <> 'null'::jsonb then
      return 'die neue Fassung trägt schon ' || v_feld;
    end if;
  end loop;
  -- objekt.js#neueVersion (R35) : nur eine Freigabe des Vorgängers wird übernommen.
  for v_e in select e from jsonb_array_elements(case when jsonb_typeof(p_dok -> 'entscheidungen') = 'array'
                                                      then p_dok -> 'entscheidungen' else '[]'::jsonb end) e loop
    if v_e ->> 'art' is distinct from 'freigabe' or not exists (
         select 1 from jsonb_array_elements(case when jsonb_typeof(v_vor -> 'entscheidungen') = 'array'
                                                 then v_vor -> 'entscheidungen' else '[]'::jsonb end) f
          where f ->> 'art' = 'freigabe' and f ->> 'von' is not distinct from v_e ->> 'von'
            and f ->> 'am' is not distinct from v_e ->> 'am') then
      return 'die neue Fassung trägt eine Entscheidung, die der Vorgänger nicht trägt';
    end if;
  end loop;
  return null;
end $function$;
revoke all on function public.ln_sakra_fassung_grund(jsonb, jsonb, text, text) from public, anon, authenticated;

-- ③ ---------------------------------------------------------------------------
do $k3$
begin
  if not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                  where n.nspname = 'public' and p.proname = 'app_state_ma_dokumente_basis') then
    alter function public.app_state_ma_dokumente(jsonb, jsonb, text, text) rename to app_state_ma_dokumente_basis;
  end if;
end
$k3$;
revoke all on function public.app_state_ma_dokumente_basis(jsonb, jsonb, text, text) from public, anon, authenticated;

create or replace function public.app_state_ma_dokumente(p_alt jsonb, p_neu jsonb, p_id text, p_name text)
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public', 'pg_temp'
as $function$
declare
  v_neue  jsonb;
  v_rest  jsonb;
  v_dok   jsonb;
  v_grund text;
  v_r     jsonb;
begin
  if jsonb_typeof(p_alt) is distinct from 'array' or jsonb_typeof(p_neu) is distinct from 'array' then
    return public.app_state_ma_dokumente_basis(p_alt, p_neu, p_id, p_name);
  end if;
  -- Die Dokumente, die in der alten Liste nicht stehen (in ihrer Reihenfolge).
  -- (eine Jointure wie in R3.4 : linear, nicht eine Suche je Dokument)
  select coalesce(jsonb_agg(y.b order by y.nr), '[]'::jsonb) into v_neue
    from jsonb_array_elements(p_neu) with ordinality y(b, nr)
    left join (select distinct a ->> 'id' as id from jsonb_array_elements(p_alt) a) x on x.id = y.b ->> 'id'
   where x.id is null;
  if jsonb_array_length(v_neue) = 0 or not public.authorize('ln.sakra_aendern') then
    return public.app_state_ma_dokumente_basis(p_alt, p_neu, p_id, p_name);
  end if;
  for v_dok in select e from jsonb_array_elements(v_neue) e loop
    -- eine Fassung je Vorgänger, ein Dokument je Kennung
    if (select count(*) from jsonb_array_elements(v_neue) x
         where x ->> 'id' = v_dok ->> 'id' or x ->> 'vorgaenger' = v_dok ->> 'vorgaenger') > 1 then
      return jsonb_build_object('grund', 'Dokumente werden vom Mitarbeiterkonto nicht angelegt oder entfernt');
    end if;
    v_grund := public.ln_sakra_fassung_grund(p_alt, v_dok, p_id, p_name);
    if v_grund is not null then return jsonb_build_object('grund', v_grund); end if;
  end loop;
  select coalesce(jsonb_agg(y.b order by y.nr), '[]'::jsonb) into v_rest
    from jsonb_array_elements(p_neu) with ordinality y(b, nr)
   where not (y.b in (select e from jsonb_array_elements(v_neue) e));   -- v_neue ist klein (eine Fassung)
  v_r := public.app_state_ma_dokumente_basis(p_alt, v_rest, p_id, p_name);
  if v_r ? 'grund' then return v_r; end if;
  return jsonb_build_object('wert', coalesce(v_r -> 'wert', '[]'::jsonb) || v_neue);
end $function$;
revoke all on function public.app_state_ma_dokumente(jsonb, jsonb, text, text) from public, anon, authenticated;
