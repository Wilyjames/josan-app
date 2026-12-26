-- LN-ZEITRAUM SPEICHERN FÜR DAS LN-MANAGEMENT (Z2, 25.12.2026 ; Ja von COORD).
-- Befund : der Schirm « LNW-Vorbereitung » zeigt dem LN-Management den Knopf « LN-Zeitraum speichern », der Server lehnt ihn ab : die Stammdaten
-- (app:stammdaten) schreibt nur, wer sie ganz liest. Diese Tür schreibt GENAU EIN Feld, lnZeitraeume[<Baustelle>] ; alles andere in den Stammdaten bleibt Zeichen für Zeichen.
-- Recht : ln.bearbeiten UND schreiben.dateien (LN-Management, Administrator). Kein Profil bekommt ein weiteres Recht ; die Geschäftsführung schreibt weiter über ihren Weg.
-- p_alt : was der Schirm zuletzt gelesen hat. Steht inzwischen etwas anderes da, wird nichts überschrieben (40001).
-- Noch einmal ausführbar. Keine Tabelle, keine Zeile, kein Schalter. Rückweg : rollback/20261224023000_ln_zeitraum_ln_management_1225_inverse.sql.

create or replace function public.ln_zeitraum_setzen(p_baustelle text, p_schluessel text, p_alt jsonb, p_neu jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
declare
  v_name text := btrim(coalesce(p_baustelle, ''));
  v_art text := coalesce(p_neu ->> 'art', '');
  v_von text := nullif(p_neu ->> 'von', '');
  v_bis text := nullif(p_neu ->> 'bis', '');
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_wer text; v_sd jsonb; v_tab jsonb; v_da jsonb; v_neu jsonb;
begin
  if (select auth.uid()) is null or not coalesce(public.authorize('ln.bearbeiten'), false) or not coalesce(public.authorize('schreiben.dateien'), false) then
    raise exception 'Den LN-Zeitraum stellt das LN-Management ein' using errcode = '42501';
  end if;
  if v_name = '' or length(v_name) > 200 or btrim(coalesce(p_schluessel, '')) = '' or length(p_schluessel) > 200
     or v_art not in ('standard', 'tag', 'baustelle', 'woche', 'zwei_wochen', 'monat', 'zwei_monate', 'frei') then
    raise exception 'Ungültiger LN-Zeitraum' using errcode = '22023';
  end if;
  if v_art = 'frei' then
    if coalesce(v_von, '') !~ '^\d{4}-\d{2}-\d{2}$' or coalesce(v_bis, '') !~ '^\d{4}-\d{2}-\d{2}$' or v_von > v_bis then
      raise exception 'Ungültiger LN-Zeitraum' using errcode = '22023';
    end if;
    perform v_von::date, v_bis::date;
  else v_von := null; v_bis := null;
  end if;

  select s.value::jsonb into v_sd from public.app_state s where s.key = 'app:stammdaten' for update;
  if v_sd is null or jsonb_typeof(v_sd) <> 'object' then raise exception 'Stammdaten fehlen' using errcode = 'P0002'; end if;
  v_tab := case when jsonb_typeof(v_sd -> 'lnZeitraeume') = 'object' then v_sd -> 'lnZeitraeume' else '{}'::jsonb end;
  v_da := v_tab -> p_schluessel;
  if (coalesce(nullif(v_da ->> 'art', ''), 'standard'), coalesce(v_da ->> 'von', ''), coalesce(v_da ->> 'bis', ''))
     is distinct from (coalesce(nullif(p_alt ->> 'art', ''), 'standard'), coalesce(p_alt ->> 'von', ''), coalesce(p_alt ->> 'bis', '')) then
    raise exception 'Der LN-Zeitraum wurde inzwischen geändert' using errcode = '40001';
  end if;

  if v_art = 'standard' then v_neu := v_tab - p_schluessel;
  else
    select nullif(btrim(coalesce(p.name, '')), '') into v_wer from public.profiles p where p.id = (select auth.uid());
    v_neu := v_tab || jsonb_build_object(p_schluessel, jsonb_strip_nulls(jsonb_build_object('art', v_art, 'von', v_von, 'bis', v_bis, 'name', v_name, 'am', now(), 'wer', v_wer)));
  end if;
  if v_neu is distinct from v_tab then
    -- Das Recht ist oben entschieden ; die Feldwache der Stammdaten kennt diese Tür nicht, also schreibt der Server (wie geldwert_schreiben).
    perform set_config('request.jwt.claims', '', true);
    update public.app_state s set value = jsonb_set(v_sd, '{lnZeitraeume}', v_neu, true)::text, version = coalesce(s.version, 0) + 1, updated_at = now() where s.key = 'app:stammdaten';
    perform set_config('request.jwt.claims', v_claims, true);
  end if;
  return jsonb_build_object('ok', true, 'eintrag', v_neu -> p_schluessel);
end;
$$;
comment on function public.ln_zeitraum_setzen(text, text, jsonb, jsonb) is
  'Z2 (25.12.2026) : der LN-Zeitraum EINER Baustelle in app:stammdaten.lnZeitraeume, für das LN-Management. Nur dieses Feld ; 40001, wenn inzwischen etwas anderes dasteht.';
revoke all on function public.ln_zeitraum_setzen(text, text, jsonb, jsonb) from public, anon;
grant execute on function public.ln_zeitraum_setzen(text, text, jsonb, jsonb) to authenticated, service_role;
