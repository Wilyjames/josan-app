-- =============================================================================
-- HOTFIX 03.11.2026 (Inhaber : « Un Schicht déjà passé ne peut pas être
-- modifié, ne peut pas être confirmé par le collaborateur. Ce n'est que le
-- Einsatzleiter qui peut le faire. ») — DIE REGEL AUCH AM SERVER.
-- =============================================================================
-- WORTLAUT : §3.4 / RUECKWIRKEND_TEXT (src/modules/bestaetigung/logic.js) :
-- « Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung. »
-- Bisher hielt sie NUR der Client (befehle.js : selbstAntwortErlaubt, die
-- Wochen-Tür : rueckwirkendeFaellige). Eine Schreibung am Schirm vorbei (alte
-- Fassung, Warteschlange von gestern, eigenes Werkzeug) kam durch.
--
-- WAS : trg_15y_conf2_vorbei (BEFORE INSERT/UPDATE auf app_state, nur
-- state:conf2, nur eine Mitarbeiter-Sitzung = app_state_ma_sitzung()) :
-- ändert sich der STATUS (`st`) einer Schicht — neu, anders oder entfernt —
-- deren Ende (snap.d + Ende aus snap.u, über Mitternacht = Folgetag,
-- Europe/Berlin) vorbei ist → Abweisung mit dem Wortlaut. Alles andere am
-- Eintrag (ts, gedeckt, quelle …) bleibt frei ; ohne lesbares Ende : frei
-- (wie selbstAntwortErlaubt : « !en → erlaubt »). Maßgeblich ist der Augenblick
-- der Antwort (ts des Eintrags, nie später als jetzt) : was offline rechtzeitig
-- beantwortet wurde und später ankommt, bleibt gültig. Die Disposition
-- (Einsatzleitung, stellvertretend) ist keine Mitarbeiter-Sitzung : frei.
-- Rechte / Policies : unverändert. REJOUABLE.
-- ROLLBACK :
--   drop trigger if exists trg_15y_conf2_vorbei on public.app_state;
--   drop function if exists public.conf2_vorbei_garde();
--   drop function if exists public.conf2_schicht_ende(jsonb);
-- =============================================================================

create or replace function public.conf2_schicht_ende(p_snap jsonb)
returns timestamptz
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_d   date;
  v_m   text[];
  v_von interval;
  v_bis interval;
begin
  if p_snap is null or jsonb_typeof(p_snap) <> 'object' then return null; end if;
  begin v_d := (p_snap ->> 'd')::date; exception when others then return null; end;
  if v_d is null then return null; end if;
  select array_agg(m[1] || ':' || m[2] order by o) into v_m
    from regexp_matches(coalesce(p_snap ->> 'u', ''), '(\d{1,2})[:.](\d{2})', 'g') with ordinality t(m, o);
  if v_m is null or array_length(v_m, 1) < 2 then return null; end if;
  v_von := v_m[1]::interval; v_bis := v_m[2]::interval;
  return ((v_d + v_bis + case when v_bis <= v_von then interval '1 day' else interval '0' end)::timestamp)
         at time zone 'Europe/Berlin';
end;
$$;
revoke all on function public.conf2_schicht_ende(jsonb) from public, anon;
grant execute on function public.conf2_schicht_ende(jsonb) to authenticated, service_role;

create or replace function public.conf2_vorbei_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_alt jsonb := '{}'::jsonb;
  v_neu jsonb;
  r     record;
  v_t   timestamptz;
begin
  if new.key is distinct from 'state:conf2' then return new; end if;
  if not public.app_state_ma_sitzung() then return new; end if;
  begin v_neu := coalesce(new.value, '{}')::jsonb; exception when others then return new; end;
  if tg_op = 'UPDATE' then
    begin v_alt := coalesce(old.value, '{}')::jsonb; exception when others then v_alt := '{}'::jsonb; end;
  end if;
  if jsonb_typeof(v_neu) <> 'object' or jsonb_typeof(v_alt) <> 'object' then return new; end if;
  for r in
    with n as (
      select w.key wk, s.key sk, s.value sv
        from jsonb_each(v_neu) w, jsonb_each(case when jsonb_typeof(w.value -> 'schichten') = 'object' then w.value -> 'schichten' else '{}'::jsonb end) s
    ), a as (
      select w.key wk, s.key sk, s.value sv
        from jsonb_each(v_alt) w, jsonb_each(case when jsonb_typeof(w.value -> 'schichten') = 'object' then w.value -> 'schichten' else '{}'::jsonb end) s
    )
    select coalesce(n.wk, a.wk) wk, coalesce(n.sk, a.sk) sk,
           coalesce(n.sv -> 'snap', a.sv -> 'snap') snap, n.sv ->> 'ts' ts
      from n full join a on a.wk = n.wk and a.sk = n.sk
     where (n.sv ->> 'st') is distinct from (a.sv ->> 'st')
  loop
    -- Gemessen wird der Augenblick der ANTWORT (ts des Eintrags, nie später als jetzt) : eine
    -- rechtzeitig gegebene Antwort aus der Warteschlange (offline) kommt durch ; Entfernen : jetzt.
    begin v_t := least(coalesce((r.ts)::timestamptz, now()), now()); exception when others then v_t := now(); end;
    if public.conf2_schicht_ende(r.snap) < v_t then
      raise exception 'Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.'
        using errcode = '42501', detail = r.wk || ' / ' || r.sk;
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function public.conf2_vorbei_garde() from public, anon, authenticated;

drop trigger if exists trg_15y_conf2_vorbei on public.app_state;
create trigger trg_15y_conf2_vorbei
  before insert or update on public.app_state
  for each row when (new.key = 'state:conf2')
  execute function public.conf2_vorbei_garde();
