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
--   Schalter  read_from["schreib_zeile.plan_week"] = "ein" (KERN schreib_zeile_an) ;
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
-- =============================================================================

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
  r := public.plan_woche_schreiben(p_tag, p_woche, p_gelesen);
  if not public.schreib_zeile_an('plan_week') then
    return r || jsonb_build_object('kv', 'client');
  end if;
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
