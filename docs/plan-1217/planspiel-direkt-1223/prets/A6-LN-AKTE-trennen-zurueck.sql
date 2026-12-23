-- A6-LEITUNG, 23.12.2026, pour COORD2. RETOUR de A6-LN-AKTE-trennen.sql : les deux documents redeviennent une chaîne, à l'octet près.
-- Refuse si l'un des deux a été changé depuis la séparation : le travail d'une personne ne s'écrase pas.
begin;
do $a6$
declare
  k constant text := 'state:dokumente'; v_ver bigint; v_liste text; v_neu text; v_vor int; v_nach int;
begin
  if (select count(*) from public.a6_ln_trennung_1223 where zurueck_am is null) <> 2 then raise exception 'A6 : keine offene Trennung, nichts geschrieben'; end if;
  perform 1 from public.app_state where key = k for update;
  perform public.dokumente_vor_ganzer_geste(k, (select version from public.app_state where key = k));
  select version, value::text into v_ver, v_liste from public.app_state where key = k;
  if (select count(*) from json_array_elements(v_liste::json) e join public.a6_ln_trennung_1223 t on json_typeof(e) = 'object' and e ->> 'id' = t.id and e::text::jsonb = t.nachher_text::jsonb) <> 2 then
    raise exception 'A6 : eines der beiden Dokumente wurde seit der Trennung geändert, nichts geschrieben'; end if;
  if exists (select 1 from json_array_elements(v_liste::json) e join public.a6_ln_trennung_1223 t on json_typeof(e) = 'object' and e ->> 'wurzel' = t.id and e ->> 'id' <> t.id) then
    raise exception 'A6 : eine neue Version hängt an einem der beiden, nichts geschrieben'; end if;
  if not exists (select 1 from public.dokumente_versionen v join public.a6_ln_trennung_1223 t on v.key = k and v.id = t.id and t.rolle = 'archiv' and v.daten_text::jsonb = t.vorher_text::jsonb) then
    raise exception 'A6 : das Archiv trägt das alte Dokument nicht mehr unverändert, nichts geschrieben'; end if;
  select json_array_length(v_liste::json) into v_vor;
  select '[' || string_agg(coalesce(t.vorher_text, e::text), ',' order by o) || ']' into v_neu
    from json_array_elements(v_liste::json) with ordinality s(e, o) left join public.a6_ln_trennung_1223 t on json_typeof(e) = 'object' and e ->> 'id' = t.id where t.rolle is distinct from 'archiv';
  perform set_config('josan.dokumente_schrumpfen_erlaubt', 'ja', true); perform set_config('josan.papierkorb_grund', public.dokumente_archiv_grund(), true);
  update public.app_state set value = v_neu, version = v_ver + 1, updated_at = now() where key = k and version = v_ver;
  if not found then raise exception 'A6 : jemand hat gerade geschrieben, nichts geändert — noch einmal starten'; end if;
  perform set_config('josan.dokumente_schrumpfen_erlaubt', '', true); perform set_config('josan.papierkorb_grund', '', true);
  select json_array_length(value::json) into v_nach from public.app_state where key = k;
  if v_nach <> v_vor - 1 then raise exception 'A6 : das Ergebnis stimmt nicht, alles zurück'; end if;
  update public.a6_ln_trennung_1223 set zurueck_am = now() where zurueck_am is null;
end $a6$;
select count(*) dokumente_zurueck from public.a6_ln_trennung_1223 where zurueck_am is not null;
commit;
