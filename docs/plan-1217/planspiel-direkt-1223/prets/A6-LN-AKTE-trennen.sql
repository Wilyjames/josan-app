-- A6-LEITUNG, 23.12.2026, pour COORD2. ÉCRIT DANS LES DONNÉES : une chaîne de LN qui mélange deux Baustellen devient deux LN.
-- Retour : A6-LN-AKTE-trennen-zurueck.sql. À jouer d'un bloc (psql -1, ou l'éditeur SQL) ; à la moindre surprise tout s'annule.
--
-- CE QUI CHANGE, et rien d'autre : wurzel, vorgaenger et akte des deux documents ; et l'ancien document revient de l'archive dans la liste.
-- CE QUI RESTE : ids, texte, lignes, version, zustand, dates, fichiers PDF, distribution, signatures. La ligne de l'archive n'est pas touchée.
-- Le script s'arrête sans rien écrire si la situation n'est pas celle lue en production : UNE chaîne, DEUX documents, deux Baustellen,
-- l'un dans la liste, l'autre dans l'archive. Il ne montre aucun nom et aucun numéro.
-- Il faut d'abord la version de l'app qui porte c4/fix-lnw-akte-1223 (sinon le défaut peut recommencer).
begin;
create table if not exists public.a6_ln_trennung_1223 (
  id text primary key, rolle text not null check (rolle in ('liste', 'archiv')), vorher_text text not null, nachher_text text not null,
  getrennt_am timestamptz not null default now(), zurueck_am timestamptz);
alter table public.a6_ln_trennung_1223 enable row level security;
revoke all on public.a6_ln_trennung_1223 from public, anon, authenticated;
comment on table public.a6_ln_trennung_1223 is 'A6 23.12.2026 : die zwei LN vor und nach der Trennung ihrer Kette, Grundlage des Rückwegs. Nicht löschen.';

do $a6$
declare
  k constant text := 'state:dokumente';
  falsch constant text := '[object Object]';
  v_ver bigint; v_liste text; v_neu text; v_n int; l_neu text; a_neu text; l_id text; a_id text; v_vor int; v_nach int; x record; nr text; m int;
begin
  if exists (select 1 from public.a6_ln_trennung_1223 where zurueck_am is null) then raise exception 'A6 : schon getrennt, nichts geschrieben'; end if;
  delete from public.a6_ln_trennung_1223;   -- nur nach einem Rückweg : die Zeilen eines früheren, zurückgenommenen Laufs
  perform 1 from public.app_state where key = k for update;
  perform public.dokumente_vor_ganzer_geste(k, (select version from public.app_state where key = k));   -- der Text liegt sonst hinter den Zeilen
  select version, value::text into v_ver, v_liste from public.app_state where key = k;
  if left(ltrim(v_liste), 1) <> '[' then raise exception 'A6 : state:dokumente ist keine Liste, nichts geschrieben'; end if;

  -- genau eine kranke Kette, genau zwei Dokumente
  create temp table a6_dok on commit drop as
    with roh as (select 'liste' rolle, e::text t from json_array_elements(v_liste::json) e where json_typeof(e) = 'object' and position('\u0000' in e::text) = 0
                 union all select 'archiv', daten_text from public.dokumente_versionen where key = k and position('\u0000' in daten_text) = 0),
    d as (select distinct on (t::jsonb ->> 'id') rolle, t, t::jsonb j from roh order by t::jsonb ->> 'id', case rolle when 'liste' then 1 else 2 end)
    select rolle, t, j, j ->> 'id' id, coalesce(nullif(j ->> 'wurzel', ''), j ->> 'id') kette, lower(btrim(coalesce(j -> 'felder' -> 'baustelle' ->> 'wert', ''))) ort, null::text akte_nr
      from d where j ->> 'vorlage' ilike 'LNW%';
  delete from a6_dok where kette not in (select kette from a6_dok where j ->> 'akte' = falsch group by kette);
  delete from a6_dok where kette in (select kette from a6_dok group by kette having count(distinct ort) < 2);
  select count(*), count(distinct kette) into v_n, m from a6_dok;
  if v_n <> 2 or m <> 1 or (select count(*) from a6_dok where rolle = 'liste') <> 1 or exists (select 1 from a6_dok where ort = '') then
    raise exception 'A6 : erwartet 1 Kette mit 2 Dokumenten (1 Liste, 1 Archiv), gefunden % Kette(n), % Dokument(e), nichts geschrieben', m, v_n; end if;

  -- die richtige Akte : nur wenn genau EINE Akte diese Baustelle trägt ; sonst leer, nie geraten
  for x in select * from a6_dok loop
    select count(distinct e ->> 'nummer'), min(e ->> 'nummer') into m, nr
      from public.app_state s, jsonb_array_elements(case when jsonb_typeof(s.value::jsonb -> 'eintraege') = 'array' then s.value::jsonb -> 'eintraege' else '[]' end) e
     where s.key = 'state:akten' and coalesce(e ->> 'nummer', '') <> '' and (lower(btrim(e ->> 'baustelle')) = x.ort or (e -> 'schluessel') ? ('n:' || x.ort));
    update a6_dok set akte_nr = case when m = 1 then nr end where id = x.id;
  end loop;

  -- drei Felder ersetzen, den übrigen Text Zeichen für Zeichen lassen
  create temp table a6_neu on commit drop as
    select d.id, d.rolle, d.t vorher, (select '{' || string_agg(to_json(f.key)::text || ':' || case f.key when 'wurzel' then to_json(d.id)::text when 'vorgaenger' then 'null'
             when 'akte' then coalesce(to_json(d.akte_nr)::text, 'null') else f.value::text end, ',' order by f.o) || '}' from json_each(d.t::json) with ordinality f(key, value, o)) nachher from a6_dok d;
  if exists (select 1 from a6_neu where (vorher::jsonb - 'wurzel' - 'vorgaenger' - 'akte') is distinct from (nachher::jsonb - 'wurzel' - 'vorgaenger' - 'akte')) then
    raise exception 'A6 : mehr als die drei Felder hätte sich geändert, nichts geschrieben'; end if;
  select id, nachher into l_id, l_neu from a6_neu where rolle = 'liste'; select id, nachher into a_id, a_neu from a6_neu where rolle = 'archiv';
  if exists (select 1 from json_array_elements(v_liste::json) e where json_typeof(e) = 'object' and (e::text)::jsonb ->> 'vorgaenger' in (l_id, a_id) and (e::text)::jsonb ->> 'id' not in (l_id, a_id)) then
    raise exception 'A6 : ein drittes Dokument hängt an dieser Kette, nichts geschrieben'; end if;

  select json_array_length(v_liste::json) into v_vor;
  select '[' || string_agg(case when json_typeof(e) = 'object' and e ->> 'id' = l_id then a_neu || ',' || l_neu else e::text end, ',' order by o) || ']' into v_neu
    from json_array_elements(v_liste::json) with ordinality s(e, o);
  insert into public.a6_ln_trennung_1223 (id, rolle, vorher_text, nachher_text) select id, rolle, vorher, nachher from a6_neu;
  update public.app_state set value = v_neu, version = v_ver + 1, updated_at = now() where key = k and version = v_ver;
  if not found then raise exception 'A6 : jemand hat gerade geschrieben, nichts geändert — noch einmal starten'; end if;

  -- nachsehen
  select value::text into v_neu from public.app_state where key = k; select json_array_length(v_neu::json) into v_nach;
  if v_nach <> v_vor + 1 or (select count(*) from json_array_elements(v_neu::json) e join a6_neu n on json_typeof(e) = 'object' and e ->> 'id' = n.id and e::text::jsonb = n.nachher::jsonb) <> 2 then
    raise exception 'A6 : das Ergebnis stimmt nicht (% → % Dokumente), alles zurück', v_vor, v_nach; end if;
end $a6$;

select count(*) dokumente_getrennt, count(distinct nachher_text::jsonb ->> 'wurzel') ketten_jetzt, count(*) filter (where nachher_text::jsonb ->> 'akte' is not null) mit_richtiger_akte,
       count(*) filter (where nachher_text::jsonb ->> 'akte' = '[object Object]') noch_falsch,
       -- vom ersten Dokument geerbt ? Wenn ja : von Hand prüfen, das Skript ändert es nicht
       count(distinct nullif(nachher_text::jsonb ->> 'lnNummer', '')) < count(nullif(nachher_text::jsonb ->> 'lnNummer', '')) gleiche_ln_nummer,
       count(distinct nachher_text::jsonb ->> 'kunde') < count(nachher_text::jsonb ->> 'kunde') gleicher_kunde
  from public.a6_ln_trennung_1223 where zurueck_am is null;
commit;
