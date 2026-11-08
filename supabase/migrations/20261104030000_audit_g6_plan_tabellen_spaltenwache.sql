-- =============================================================================
-- AUDIT 04.11.2026 · AUD-BACK-G6-002 — DIE ROLLEN « EINE SPALTE » SCHRIEBEN
-- JEDE SPALTE DER PLAN-TABELLEN OHNE SPALTENWACHE.
-- =============================================================================
-- BEFUND (Staging, scratchpad/g6-tools/probe3.mjs, 04.11.2026) : kraftstoff,
--  fuhrpark, materialwirtschaft und ln_manager tragen plan.write (Seed
--  20260718990000:42-45, « der Trigger trg_00_spalten_check macht die
--  Auswahl »). Die Spaltenwache steht aber nur auf schichten / zuweisungen
--  (/ material_bewegungen). Auf schicht_zeilen, plan_bloecke, plan_wochen,
--  schicht_bestaetigungen, wochen_bestaetigungen, bestaetigung_erinnerungen,
--  whatsapp_rueckmeldungen und baustellen_hinweise prüfen die Policies nur
--  authorize('plan.write') : alle vier änderten per REST
--  schicht_zeilen.abgerechnet_name (wem die Stunden bezahlt werden ; rows = 1),
--  kraftstoff löschte eine wochen_bestaetigung (rows = 1).
--
-- WAS :
--  ① public.audit_g6_plan_schreiber_urteil(tabelle, op, spalten[], ns, ma) —
--     SECURITY DEFINER, das Urteil :
--       · ohne plan.write                → nichts (die RLS allein entscheidet ;
--         der Mitarbeiter schreibt seine eigenen Bestätigungen wie bisher) ;
--       · mit plan.anlegen (administrator, geschaeftsfuehrung, teamleiter,
--         einsatzleiter — die Planer)    → erlaubt, wie bisher ;
--       · die eigene Zeile (ist_eigener_name) → erlaubt, wie bisher ;
--       · sonst (plan.write « eine Spalte ») : auf schicht_zeilen ein UPDATE
--         nur der Spalten, deren Familie (plan_spalten_rechte) einer der
--         aktuellen Rollen gehört — mit_auto → « mit_auto », lnw_buchstabe →
--         « ln », funktion/zweitfunktion → « funktion », Namen/ids/roh →
--         « mitarbeiter » ; alles andere (INSERT/DELETE, die übrigen sieben
--         Tabellen) → 42501.
--  ② public.audit_g6_plan_tabellen_wache() — SECURITY INVOKER, Trigger
--     trg_00_spalten_check BEFORE INSERT OR UPDATE OR DELETE auf den acht
--     Tabellen. Er urteilt NUR über die direkte Schreibung des Clients
--     (current_user = authenticated/anon, wie PostgREST sie ausführt) : die
--     RPCs der App (plan_woche_schreiben, whatsapp_rueckmeldung_erfassen …,
--     SECURITY DEFINER), die Spiegel (kv_spiegel_trg) und der Server laufen
--     als Eigentümer und gehen unverändert durch ; josan.intern = on ebenso.
--     Der Client schreibt diese Tabellen heute NIE direkt (src/ : nur ein
--     SELECT auf plan_wochen) : keine Geste der App ändert sich.
--
-- NICHT GEÄNDERT : keine Policy, kein Recht in role_permissions, kein
--  plan_spalten_rechte, die Wache auf schichten / zuweisungen. Die Schreibung
--  der ganzen Woche über die RPC plan_woche_schreiben (plan.write) bleibt wie
--  sie ist (eigener Befund im Bericht des Lots).
--
-- ROLLBACK :
--   do $$ declare t text; begin foreach t in array array['schicht_zeilen','plan_bloecke',
--     'plan_wochen','schicht_bestaetigungen','wochen_bestaetigungen','bestaetigung_erinnerungen',
--     'whatsapp_rueckmeldungen','baustellen_hinweise'] loop
--     execute format('drop trigger if exists trg_00_spalten_check on public.%I', t); end loop; end $$;
--   drop function if exists public.audit_g6_plan_tabellen_wache();
--   drop function if exists public.audit_g6_plan_schreiber_urteil(text, text, text[], text, uuid);
-- Bank : src/__tests__/audit-g6/g6-plan-tabellen-wache-pglite.test.js
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create or replace function public.audit_g6_plan_schreiber_urteil(
  p_tabelle text, p_op text, p_spalten text[], p_ns text, p_ma uuid)
returns void
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_spalte  text;
  v_familie text;
begin
  if not public.authorize('plan.write') then return; end if;
  if public.authorize('plan.anlegen') then return; end if;
  if (p_ns is not null or p_ma is not null) and public.ist_eigener_name(p_ns, p_ma) then return; end if;

  if p_tabelle = 'schicht_zeilen' and p_op = 'UPDATE' then
    foreach v_spalte in array coalesce(p_spalten, '{}') loop
      v_familie := case v_spalte
        when 'mit_auto'      then 'mit_auto'
        when 'lnw_buchstabe' then 'ln'
        when 'funktion'      then 'funktion'
        when 'zweitfunktion' then 'funktion'
        when 'gemeldet_name'              then 'mitarbeiter'
        when 'abgerechnet_name'           then 'mitarbeiter'
        when 'gemeldet_mitarbeiter_id'    then 'mitarbeiter'
        when 'abgerechnet_mitarbeiter_id' then 'mitarbeiter'
        when 'gemeldet_kv_id'             then 'mitarbeiter'
        when 'abgerechnet_kv_id'          then 'mitarbeiter'
        when 'roh'                        then 'mitarbeiter'
        else null end;   -- schicht_id, zeilen_index, zuweisung_id, source_key, created_* : technisch
      if v_familie is null or not exists (
           select 1 from public.plan_spalten_rechte r
            where r.spalte = v_familie and r.darf_schreiben
              and r.rolle::text = any (public.aktuelle_rollen())) then
        raise exception 'Diese Rolle darf die Spalte »%« von »schicht_zeilen« nicht ändern (plan_spalten_rechte)', v_spalte
          using errcode = '42501';
      end if;
    end loop;
    return;
  end if;

  raise exception 'Diese Rolle darf »%« nicht % (nur die Planung : plan.anlegen)', p_tabelle,
    case p_op when 'INSERT' then 'anlegen' when 'DELETE' then 'löschen' else 'ändern' end
    using errcode = '42501';
end $$;
revoke all on function public.audit_g6_plan_schreiber_urteil(text, text, text[], text, uuid) from public, anon;
grant execute on function public.audit_g6_plan_schreiber_urteil(text, text, text[], text, uuid) to authenticated, service_role;
comment on function public.audit_g6_plan_schreiber_urteil(text, text, text[], text, uuid) is
  'AUD-BACK-G6-002 (04.11.2026) : Urteil der Spaltenwache der Plan-Tabellen für plan.write ohne plan.anlegen.';

-- ② ---------------------------------------------------------------------------
create or replace function public.audit_g6_plan_tabellen_wache()
returns trigger
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  v_zeile   jsonb := to_jsonb(case when tg_op = 'DELETE' then old else new end);
  v_spalten text[];
begin
  if coalesce(current_setting('josan.intern', true), '') = 'on' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  -- Nur die direkte Schreibung des Clients (PostgREST : SET ROLE authenticated).
  if current_user not in ('authenticated', 'anon') then
    return case when tg_op = 'DELETE' then old else new end;
  end if;
  if tg_op = 'UPDATE' then
    select coalesce(array_agg(n.key order by n.key), '{}') into v_spalten
      from jsonb_each(to_jsonb(new)) n
     where n.key not in ('updated_at')
       and n.value is distinct from (to_jsonb(old) -> n.key);
    if cardinality(v_spalten) = 0 then return new; end if;
  end if;
  perform public.audit_g6_plan_schreiber_urteil(tg_table_name, tg_op, v_spalten,
    v_zeile ->> 'namens_schluessel', nullif(v_zeile ->> 'mitarbeiter_id', '')::uuid);
  return case when tg_op = 'DELETE' then old else new end;
end $$;
revoke all on function public.audit_g6_plan_tabellen_wache() from public, anon;
comment on function public.audit_g6_plan_tabellen_wache() is
  'AUD-BACK-G6-002 (04.11.2026) : trg_00_spalten_check der Plan-Tabellen ohne Spaltenwache (nur direkte Client-Schreibung).';

do $$
declare t text;
begin
  foreach t in array array['schicht_zeilen', 'plan_bloecke', 'plan_wochen', 'schicht_bestaetigungen',
    'wochen_bestaetigungen', 'bestaetigung_erinnerungen', 'whatsapp_rueckmeldungen', 'baustellen_hinweise'] loop
    if to_regclass('public.' || t) is not null then
      execute format('drop trigger if exists trg_00_spalten_check on public.%I', t);
      execute format('create trigger trg_00_spalten_check before insert or update or delete on public.%I
                        for each row execute function public.audit_g6_plan_tabellen_wache()', t);
    end if;
  end loop;
end $$;
