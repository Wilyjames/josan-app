-- =============================================================================
-- UMZUG D9 (31.10.2026) — plan:week:* : DIE KV-KOPIE DER WOCHE ZIEHT DER
-- SERVER NACH, nicht mehr der Browser (Schalter schreib_zeile.plan_week).
-- =============================================================================
-- MANIFEST
--   Domäne    plan_week (plan:week:<tag>)
--   Zeilen    die Tabellen des Plans (plan_wochen / Kästen / Schichten), wie
--             heute : plan_woche_schreiben schreibt je Kasten, CAS je Kasten über
--             p_gelesen (Refus kasten_geaendert mit der Liste `kaesten`,
--             struktur_geaendert, erst_lesen). UNVERÄNDERT.
--   Tür       public.plan_woche_schreiben_zeile(p_tag, p_woche, p_gelesen) NEU,
--             SECURITY INVOKER : ruft plan_woche_schreiben (dieselben Rechte,
--             dieselben Refus) und schreibt danach, IN DERSELBEN TRANSAKTION und
--             mit der RLS des Aufrufers, die Kopie plan:week:<tag> = die Woche,
--             die der Server rendert (`woche`, die Form von plan_woche_lesen).
--   Schalter  read_from["schreib_zeile.plan_week"] = "ein" (KERN schreib_zeile_an)
--             UND read_from.planung = "tables" (d9_plan_tabellen_fuehren ; in
--             `dual` führt der KV, keine Server-Kopie) ;
--             AUS : die Tür ist plan_woche_schreiben, Antwort + kv:'client',
--             der Browser schreibt die Kopie wie heute (kvKopie).
--   Rechte    keine geändert (kein GRANT an Tabellen, keine Policy).
--
-- WARUM. Heute schreibt jeder Planer nach dem Tabellen-Geste die GANZE Woche
-- als Kopie (kvKopie, planung.js) mit dem CAS des Schlüssels. Zwei Planer an
-- zwei Kästen derselben Woche : die Tabellen nehmen beide (CAS je Kasten), die
-- Kopie kollidiert, wird neu gelesen und neu geschrieben — und ein später
-- Wiederholer kann die Kopie mit einem älteren Stand überschreiben (die
-- Tabellen bleiben richtig, KASTEN-01 schützt beim Lesen). Mit der Tür gibt es
-- keinen Browser-Blob mehr : die Kopie entsteht unter der Sperre der Woche
-- (plan_wochen for update im Kern), also immer der neueste Stand, nie älter.
--
-- KASTEN-01 bleibt : die Kopie ist die Woche des Servers selbst (nie ärmer als
-- die Tabellen) ; die Lese-Garde im Browser ist unverändert.
-- Fehlschlag der Kopie (RLS, Spiegelfehler) : die Tabellen-Schreibung BLEIBT
-- (Unter-Transaktion), Antwort kv:'fehler' — der Browser schreibt die Kopie
-- wie heute. Nichts wird schlechter als heute.
--
-- ROLLBACK :
--   update public.app_config set value = value - 'schreib_zeile.plan_week' where key = 'read_from';
--   drop function if exists public.plan_woche_schreiben_zeile(text, jsonb, jsonb);
--   drop function if exists public.d9_plan_tabellen_fuehren();
--   drop function if exists public.d9_plan_empreinten_angleichen(text, jsonb, jsonb);
--   drop function if exists public.d9_null_leer(jsonb);
--   (die angeglichenen Prüfsummen bleiben : sie sind die der gerenderten Form)
-- =============================================================================

-- R12 B2 : die Kopie zieht der Server NUR, wenn die Tabellen führen (read_from.planung = tables).
-- In `dual` ist der KV die Wahrheit : der Server darf ihn nicht mit den Tabellen überschreiben.
create or replace function public.d9_plan_tabellen_fuehren()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'planung' from public.app_config c where c.key = 'read_from'), '') = 'tables'
$$;
revoke all on function public.d9_plan_tabellen_fuehren() from public, anon;
grant execute on function public.d9_plan_tabellen_fuehren() to authenticated, service_role;

-- R12 — DIE ALTE PRÜFSUMME EINES KASTENS. Vor dem Client-Fix (planung.js
-- kanonischPacken) konnte ein Kasten mit `null`-Feldern gespeichert sein. Seine
-- gespeicherte Prüfsumme ist md5 der damals GESENDETEN Form ; jeder Browser
-- schickt den unberührten Kasten aber in der kanonischen Form zurück
-- (pack∘unpack : null → ""). Folge (Bank « null-Woche ») : die erste
-- gleichzeitige Bearbeitung ergibt einmal kasten_geaendert für Kästen, die
-- keiner angefasst hat.
-- Hier : der Browser, der eine solche Woche LIEST, schickt die kanonische Form
-- der betroffenen Kästen (p_kanon = [{i, kanon}]). Unter der Sperre der Woche
-- und nur wenn kanon INHALTSGLEICH zur gerenderten Form ist (Unterschied nur
-- null ↔ "") bekommt der Kasten die Prüfsumme der kanonischen Form — nur die
-- Prüfsumme ändert sich, keine Geschäftsdaten —, und die gelesene Prüfsumme
-- dieses Browsers wird übersetzt. Ein zweiter Browser, der vorher gelesen hat,
-- übersetzt seine bei seinem Lesen ebenso (die gelesene = md5 der Form).
-- Anderer Unterschied (fehlender Tag, Funktion normiert …) : nichts, wie heute.
-- Rechte : plan.write, wie plan_woche_schreiben. Nur mit Schalter (der Browser ruft nur dann).
create or replace function public.d9_null_leer(p jsonb)
returns jsonb
language sql
immutable
set search_path = public, pg_temp
as $$
  select case jsonb_typeof(p)
    when 'null' then '""'::jsonb
    when 'array' then coalesce((select jsonb_agg(public.d9_null_leer(e) order by o) from jsonb_array_elements(p) with ordinality t(e, o)), '[]'::jsonb)
    when 'object' then coalesce((select jsonb_object_agg(k, public.d9_null_leer(v)) from jsonb_each(p) t(k, v)), '{}'::jsonb)
    else p end
$$;
revoke all on function public.d9_null_leer(jsonb) from public, anon;
grant execute on function public.d9_null_leer(jsonb) to authenticated, service_role;

create or replace function public.d9_plan_empreinten_angleichen(p_tag text, p_kanon jsonb, p_gelesen jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public, pg_temp
as $$
declare
  v_tag   text := btrim(coalesce(p_tag, ''));
  v_lese  jsonb;
  k       jsonb;
  v_i     int;
  v_r     jsonb;
  v_hr    text;
  v_hk    text;
  v_gel   jsonb := p_gelesen;
begin
  if p_gelesen is null or jsonb_typeof(p_gelesen -> 'bloecke') <> 'array' or jsonb_typeof(p_kanon) <> 'array'
     or not public.authorize('plan.write') then
    return p_gelesen;
  end if;
  perform 1 from public.plan_wochen where tag = v_tag and deleted_at is null for update;
  if not found then return p_gelesen; end if;
  v_lese := public.plan_woche_lesen(v_tag);
  if jsonb_typeof(v_lese -> 'woche') is distinct from 'object' then return p_gelesen; end if;
  for k in select * from jsonb_array_elements(p_kanon) loop
    v_i := (k ->> 'i')::int;
    v_r := v_lese -> 'woche' -> 'blocks' -> v_i;
    if v_r is null or jsonb_typeof(k -> 'kanon') <> 'object' then continue; end if;
    v_hr := public.plan_kasten_hash(v_r);
    v_hk := public.plan_kasten_hash(k -> 'kanon');
    if v_hr = v_hk or public.d9_null_leer(v_r) <> public.d9_null_leer(k -> 'kanon') then continue; end if;
    perform set_config('josan.intern', 'on', true);
    update public.plan_bloecke b set inhalt_hash = v_hk
      from public.plan_wochen w
     where w.id = b.woche_id and w.tag = v_tag and b.block_index = v_i and b.inhalt_hash = v_hr;
    perform set_config('josan.intern', '', true);
    if (v_gel -> 'bloecke' ->> v_i) in (v_hr, v_hk) then
      v_gel := jsonb_set(v_gel, array['bloecke', v_i::text], to_jsonb(v_hk));
    end if;
  end loop;
  return v_gel;
end;
$$;
revoke all on function public.d9_plan_empreinten_angleichen(text, jsonb, jsonb) from public, anon;
grant execute on function public.d9_plan_empreinten_angleichen(text, jsonb, jsonb) to authenticated, service_role;

create or replace function public.plan_woche_schreiben_zeile(p_tag text, p_woche jsonb, p_gelesen jsonb default null)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public, pg_temp
as $$
declare
  r      jsonb;
  v_key  text := 'plan:week:' || btrim(coalesce(p_tag, ''));
  v_text text;
  v_alt  text;
  v_ver  bigint;
begin
  if not public.schreib_zeile_an('plan_week') or not public.d9_plan_tabellen_fuehren() then
    return public.plan_woche_schreiben(p_tag, p_woche, p_gelesen) || jsonb_build_object('kv', 'client');
  end if;
  r := public.plan_woche_schreiben(p_tag, p_woche, p_gelesen);
  if coalesce((r ->> 'ok')::boolean, false) is not true or jsonb_typeof(r -> 'woche') is distinct from 'object' then
    return r || jsonb_build_object('kv', 'client');   -- Refus : nichts geschrieben, keine Kopie (wie heute)
  end if;
  v_text := (r -> 'woche')::text;
  begin
    select a.value, a.version into v_alt, v_ver from public.app_state a where a.key = v_key for update;
    if not found then
      insert into public.app_state (key, value, version, updated_at) values (v_key, v_text, 1, now())
      returning version into v_ver;
    elsif v_alt is distinct from v_text then
      update public.app_state a set value = v_text, version = coalesce(a.version, 0) + 1, updated_at = now()
       where a.key = v_key
      returning a.version into v_ver;
      if v_ver is null then raise exception 'Kopie nicht geschrieben' using errcode = '42501'; end if;
    end if;
  exception when others then
    return r || jsonb_build_object('kv', 'fehler', 'kv_grund', sqlstate);
  end;
  return r || jsonb_build_object('kv', 'server', 'kv_version', v_ver);
end;
$$;
revoke all on function public.plan_woche_schreiben_zeile(text, jsonb, jsonb) from public, anon;
grant execute on function public.plan_woche_schreiben_zeile(text, jsonb, jsonb) to authenticated, service_role;
comment on function public.plan_woche_schreiben_zeile(text, jsonb, jsonb) is
  'UMZUG D9 : plan_woche_schreiben + KV-Kopie plan:week:<tag> serverseitig in derselben Transaktion (Schalter schreib_zeile.plan_week = ein) ; INVOKER.';
