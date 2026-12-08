-- =============================================================================
-- INVERSE de 20261208023000_netz_dossier_profil_aktuell.sql (lot DP, clé netz:dossier_profil_aktuell_1208).
-- JAMAIS JOUÉE D'OFFICE. D'abord la clé AUS (retour immédiat) ; cette inverse seulement si nécessaire.
-- 55000 tant que la clé est AN. Rend les trois corps d'avant À L'OCTET (20261207070500 : tagesbericht_ablauf_weitergabe_eintragen,
-- tagesbericht_ablauf_empfaenger ; 20261204200400 : netz_motor_dossiers), puis retire les fonctions du lot. Aucune donnée touchée,
-- 0 DELETE (le lot n'a rien écrit). À jouer AVANT les inverses des lots 2 et 1.
-- =============================================================================
do $g$
begin
  if coalesce((select value ->> 'netz:dossier_profil_aktuell_1208' from public.app_config where key = 'read_from'), '') = 'an' then
    raise exception 'Erst den Schlüssel netz:dossier_profil_aktuell_1208 ausschalten' using errcode = '55000';
  end if;
end;
$g$;

create or replace function public.tagesbericht_ablauf_weitergabe_eintragen(p_kette_id text, p_nr integer)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_konto    text := public.tagesbericht_ablauf_konto();
  v_heute    date := public.tagesbericht_heute();
  v_row      record;
  v_liste    jsonb;
  v_koord    jsonb;
  v_i        integer;
  v_d        jsonb;
  v_folge    jsonb;
  v_funktion text;
  v_n        jsonb;
  v_j        integer;
  v_e        jsonb;
  v_rang     integer;
  v_jetzt    text;
  v_name     text;
  v_drole    text;
  v_auf_n    text;
  v_auf_m    text;
  v_t        jsonb;
  v_m        jsonb;
begin
  if p_kette_id is null or left(p_kette_id, 15) <> 'funktion_folge:' or length(p_kette_id) > 200
     or p_nr is null or p_nr < 1 or p_nr > 8 then
    raise exception 'Ablauf und Schritt sind Pflicht' using errcode = '22023';
  end if;
  select a.value, a.version into v_row from public.app_state a where a.key = 'state:ketten' for update;
  begin
    v_liste := coalesce(nullif(v_row.value, ''), '[]')::jsonb;
  exception when others then
    raise exception 'Keine Berechtigung — der Ablauf ist nicht lesbar' using errcode = '42501';
  end;
  if jsonb_typeof(v_liste) is distinct from 'array' then
    raise exception 'Keine Berechtigung — der Ablauf ist nicht lesbar' using errcode = '42501';
  end if;
  select (o.i - 1)::integer, o.d into v_i, v_d
    from jsonb_array_elements(v_liste) with ordinality o(d, i)
   where o.d ->> 'id' = p_kette_id and o.d ->> 'kette' = 'funktion_folge'
   limit 1;
  if v_d is null then
    raise exception 'Keine Berechtigung — kein solcher Ablauf' using errcode = '42501';
  end if;
  v_folge := v_d #> '{kontext,folge,schritte}';
  if jsonb_typeof(v_folge) is distinct from 'array' then
    raise exception 'Keine Berechtigung — der Ablauf ist nicht lesbar' using errcode = '42501';
  end if;
  select s.value ->> 'funktion_id' into v_funktion
    from jsonb_array_elements(v_folge) s(value) where s.value -> 'nr' = to_jsonb(p_nr) limit 1;
  if v_funktion is null then
    raise exception 'Diesen Schritt gibt es im Ablauf nicht' using errcode = '22023';
  end if;
  -- SON étape : l'appelant porte la fonction de l'étape n aujourd'hui (ni l'étape d'autrui, ni la suivante)
  if not exists (select 1 from public.tagesbericht_ablauf_traeger(v_funktion, v_heute) t where t.profil_id = auth.uid()) and not public.netz_profil_traegt((select s.value from jsonb_array_elements(v_folge) s(value) where s.value -> 'nr' = to_jsonb(p_nr) limit 1), auth.uid()) and not public.netz_teile_traegt((select s.value from jsonb_array_elements(v_folge) s(value) where s.value -> 'nr' = to_jsonb(p_nr) limit 1), auth.uid()) then   -- lot P2 : ou membre du profil d'une partie (hier : sans « and not public.netz_teile_traegt … »)
    raise exception 'Keine Berechtigung — Sie tragen diesen Schritt heute nicht' using errcode = '42501';
  end if;
  if v_d -> 'abgebrochen' is not null and jsonb_typeof(v_d -> 'abgebrochen') <> 'null' then
    raise exception 'Der Ablauf ist abgebrochen' using errcode = '22023';
  end if;
  if p_nr >= jsonb_array_length(v_folge) then
    -- dernière étape : rien à inscrire au dossier (sa fin se lit sur la tâche)
    return jsonb_build_object('kette_id', p_kette_id, 'nr', p_nr, 'eingetragen', null, 'unveraendert', true);
  end if;
  select e.value into v_n from jsonb_array_elements(v_d -> 'schritte') e(value)
   where e.value ->> 'code' = 'folge_' || p_nr limit 1;
  if v_n is null or v_n ->> 'stand' is distinct from 'erledigt' then
    raise exception 'Dieser Schritt ist im Ablauf noch nicht gesetzt' using errcode = '22023';
  end if;
  select (o.i - 1)::integer, o.e into v_j, v_e
    from jsonb_array_elements(v_d -> 'schritte') with ordinality o(e, i)
   where o.e ->> 'code' = 'folge_' || (p_nr + 1) limit 1;
  if v_e is null then
    raise exception 'Der nächste Schritt fehlt im Ablauf' using errcode = '22023';
  end if;
  if v_e ->> 'stand' = 'erledigt' then
    return jsonb_build_object('kette_id', p_kette_id, 'nr', p_nr, 'eingetragen', p_nr + 1, 'unveraendert', true);
  end if;
  -- les tâches (state:koordination) : la n faite, la n + 1 posée en relais de la n
  v_auf_n := 'kette:' || p_kette_id || ':folge_' || p_nr;
  v_auf_m := 'kette:' || p_kette_id || ':folge_' || (p_nr + 1);
  begin
    select coalesce(nullif(a.value, ''), '{}')::jsonb -> 'todos' into v_koord
      from public.app_state a where a.key = 'state:koordination';
  exception when others then
    v_koord := null;
  end;
  if jsonb_typeof(v_koord) is distinct from 'array' then
    raise exception 'Die Aufgaben sind nicht lesbar — nichts eingetragen' using errcode = '22023';
  end if;
  select t.value into v_t from jsonb_array_elements(v_koord) t(value) where t.value ->> 'id' = v_auf_n limit 1;
  v_t := public.netz_teile_fertig(v_folge, p_nr, v_auf_n, v_koord, v_t);   -- lot P2 : étape à parties → « erledigt » seulement quand TOUTES les parties le sont ; clé AUS ou sans parties : v_t tel quel (hier : —)
  if v_t is null or coalesce(v_t ->> 'status', '') not in ('erledigt', 'geprueft') then
    raise exception 'Dieser Schritt ist noch nicht erledigt' using errcode = '22023';
  end if;
  select t.value into v_m from jsonb_array_elements(v_koord) t(value) where t.value ->> 'id' = v_auf_m limit 1;
  v_m := public.netz_teile_aufgabe(v_folge, p_nr + 1, v_auf_m, v_koord, v_m);   -- lot P2 : l'étape n + 1 à parties → la tâche de sa partie 1 ; clé AUS ou sans parties : v_m tel quel (hier : —)
  if public.netz_teile_von(v_folge, p_nr, v_m ->> 'abhaengigVon', v_auf_n) then v_auf_n := v_m ->> 'abhaengigVon'; end if;   -- lot P2 : relais posé depuis une partie de l'étape n ; clé AUS : jamais (hier : —)
  if v_m is null or v_m ->> 'refId' is distinct from p_kette_id or v_m ->> 'abhaengigVon' is distinct from v_auf_n then
    raise exception 'Die Weitergabe fehlt — zuerst „Erledigt melden und weitergeben“' using errcode = '22023';
  end if;
  -- le rang suivant du dossier (kette.js naechsterRang : le plus grand rang, oui compris, + 1)
  select coalesce(max(greatest(coalesce((case when jsonb_typeof(e.value -> 'rang') = 'number' then (e.value ->> 'rang')::numeric end), 0),
                               coalesce((case when jsonb_typeof(e.value #> '{freigabe,rang}') = 'number' then (e.value #>> '{freigabe,rang}')::numeric end), 0))), 0)::integer + 1
    into v_rang from jsonb_array_elements(v_d -> 'schritte') e(value);
  select p.name, p.drole into v_name, v_drole from public.profiles p where p.id = auth.uid();
  v_jetzt := to_char(clock_timestamp() at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  v_e := v_e || jsonb_build_object(
    'stand', 'erledigt', 'rang', v_rang + 1,
    'freigabe', jsonb_build_object('von', v_name, 'rolle', v_drole, 'am', v_jetzt, 'rang', v_rang, 'sammel', false),
    'ergebnis', jsonb_build_object('tor', 'todoRepository.todoSpeichern', 'aufgabe', v_auf_m, 'schonDa', true, 'von', v_name),
    'refus', null,
    'versuche', coalesce((case when jsonb_typeof(v_e -> 'versuche') = 'number' then (v_e ->> 'versuche')::integer end), 0) + 1,
    'am', v_jetzt);
  v_d := jsonb_set(v_d, array['schritte', v_j::text], v_e) || jsonb_build_object('geaendertAm', v_jetzt);
  v_liste := jsonb_set(v_liste, array[v_i::text], v_d);
  update public.app_state
     set value = v_liste::text, version = coalesce(v_row.version, 0) + 1, updated_at = now()
   where key = 'state:ketten' and version is not distinct from v_row.version;
  if not found then
    raise exception 'Ein anderes Gerät war schneller — bitte neu laden' using errcode = 'PT409';
  end if;
  return jsonb_build_object('kette_id', p_kette_id, 'nr', p_nr, 'eingetragen', p_nr + 1, 'unveraendert', false);
end;
$$;

create or replace function public.tagesbericht_ablauf_empfaenger(p_funktion text, p_datum date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_konto text := public.tagesbericht_ablauf_konto();
  v_heute date := public.tagesbericht_heute();
  v_ids uuid[];
  v_liste jsonb;
begin
  if p_funktion is null or p_datum is null then
    raise exception 'Funktion und Datum sind Pflicht' using errcode = '22023';
  end if;
  -- les dossiers en cours (state:ketten), lus une fois : la porte du bureau (R3) et la garde du référentiel (E1)
  begin
    v_liste := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then
    v_liste := '[]'::jsonb;
  end;
  if jsonb_typeof(v_liste) is distinct from 'array' then v_liste := '[]'::jsonb; end if;
  -- DSGVO R3 (relecture croisée du 25.11) : un compte BUREAU ne sonde pas les porteurs. Il ne lit QUE le jour
  -- même, et SEULEMENT la fonction de l'étape n + 1 d'un dossier `funktion_folge` en cours dont il porte
  -- l'étape n aujourd'hui (celle qu'il va transmettre) — sinon 42501. La leitung garde la vue large.
  if v_konto is distinct from 'leitung' then
    if p_datum <> v_heute then
      raise exception 'Keine Berechtigung — nur für heute, beim Weitergeben' using errcode = '42501';
    end if;
    if not exists (
      select 1
        from jsonb_array_elements(v_liste) d(v)
        cross join lateral (select case when jsonb_typeof(d.v #> '{kontext,folge,schritte}') = 'array'
                                        then d.v #> '{kontext,folge,schritte}' else '[]'::jsonb end) f(schritte)
        cross join lateral jsonb_array_elements(f.schritte) n(s)
        cross join lateral jsonb_array_elements(f.schritte) m(s)
       where d.v ->> 'kette' = 'funktion_folge'
         and coalesce(jsonb_typeof(d.v -> 'abgebrochen'), 'null') = 'null'
         and jsonb_typeof(n.s -> 'nr') = 'number' and jsonb_typeof(m.s -> 'nr') = 'number'
         and (m.s ->> 'nr')::numeric = (n.s ->> 'nr')::numeric + 1
         and m.s ->> 'funktion_id' = p_funktion
         and (public.netz_profil_traegt(n.s, auth.uid()) or public.netz_teile_traegt(n.s, auth.uid()) or exists (select 1 from public.tagesbericht_ablauf_traeger(n.s ->> 'funktion_id', v_heute) t   -- lot P2 : ou membre du profil d'une partie de l'étape n (hier : sans « netz_teile_traegt … or »)
                      where t.profil_id = auth.uid()))) then   -- lot P1 (hier : « … auth.uid())) then »)
      raise exception 'Keine Berechtigung — nur die nächste Funktion Ihres eigenen Schrittes' using errcode = '42501';
    end if;
  end if;
  if p_datum < v_heute - 7 or p_datum > v_heute + 7 then
    raise exception 'Datum außerhalb des Fensters (heute − 7 bis heute + 7)' using errcode = '22023';
  end if;
  -- E1 (28.11) : une fonction d'un modèle NON archivé, OU d'un dossier `funktion_folge` EN COURS (non interrompu) —
  -- la copie figée prise au départ ne dépend plus du modèle : archiver le modèle n'arrête pas les chaînes lancées.
  if not exists (select 1 from public.tagesbericht_ablaeufe a, jsonb_array_elements(a.schritte) s(value)
                  where a.archiviert_am is null and s.value ->> 'funktion_id' = p_funktion)
     and not exists (
       select 1
         from jsonb_array_elements(v_liste) d(v)
        cross join lateral jsonb_array_elements(case when jsonb_typeof(d.v #> '{kontext,folge,schritte}') = 'array'
                                                     then d.v #> '{kontext,folge,schritte}' else '[]'::jsonb end) n(s)
        where d.v ->> 'kette' = 'funktion_folge'
          and coalesce(jsonb_typeof(d.v -> 'abgebrochen'), 'null') = 'null'
          and n.s ->> 'funktion_id' = p_funktion) then
    raise exception 'Keine Berechtigung — diese Funktion gehört zu keinem Ablauf' using errcode = '42501';
  end if;
  select coalesce(array_agg(t.profil_id order by t.profil_id), '{}') into v_ids
    from public.tagesbericht_ablauf_traeger(p_funktion, p_datum) t;
  return jsonb_build_object('funktion_id', p_funktion, 'datum', p_datum,
                            'besetzt', coalesce(array_length(v_ids, 1), 0) > 0,
                            'empfaenger', to_jsonb(v_ids));
end;
$$;

create or replace function public.netz_motor_dossiers()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_ketten jsonb;
begin
  begin
    v_ketten := coalesce(nullif((select a.value from public.app_state a where a.key = 'state:ketten'), ''), '[]')::jsonb;
  exception when others then
    v_ketten := '[]'::jsonb;
  end;
  if public.netz_schritt_ende_an() then   -- lot T1 : les Abläufe démarrés par le Netz et FINIS s'ajoutent sous la forme d'un dossier — à la variable locale, jamais à state:ketten (hier : —)
    v_ketten := (case when jsonb_typeof(v_ketten) = 'array' then v_ketten else '[]'::jsonb end) || public.netz_schritt_ende_ketten(v_ketten);   -- lot T1
  end if;   -- lot T1
  if jsonb_typeof(v_ketten) is distinct from 'array' then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object(
             'modell', d.v #>> '{kontext,folge,modell,id}',
             'anlass', split_part(d.v ->> 'id', ':', 3),
             'abgebrochen', (d.v -> 'abgebrochen') is not null and jsonb_typeof(d.v -> 'abgebrochen') <> 'null',
             'schritte', coalesce((select jsonb_agg(jsonb_build_object('nr', regexp_replace(s.s ->> 'code', '^folge_', '')::int,
                                                                         'stand', s.s ->> 'stand') order by s.s ->> 'code')
                                     from jsonb_array_elements(case when jsonb_typeof(d.v -> 'schritte') = 'array' then d.v -> 'schritte' else '[]'::jsonb end) s(s)
                                    where (s.s ->> 'code') ~ '^folge_[1-8]$'), '[]'::jsonb)))
           from jsonb_array_elements(v_ketten) d(v)
          where d.v ->> 'kette' = 'funktion_folge'
            and (d.v ->> 'id') ~ '^funktion_folge:[a-z0-9_]{2,40}:[a-z0-9_]{2,40}$'
            and (d.v #>> '{kontext,folge,modell,id}') ~ '^[a-z0-9_]{2,40}$'), '[]'::jsonb);
end;
$$;

drop function if exists public.netz_dossier_profil_lesen(text);
drop function if exists public.netz_dossier_stand(jsonb);
drop function if exists public.netz_dossier_naechste_darf(jsonb, text, uuid);
drop function if exists public.netz_dossier_folge(jsonb, jsonb);
drop function if exists public.netz_dossier_folge_mit(jsonb, jsonb, jsonb);
drop function if exists public.netz_dossier_todos();
drop function if exists public.netz_dossier_profil_an();
