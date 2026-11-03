-- =============================================================================
-- LOT S2 (03.11.2026) · M4 — WER RECHTE, KONTEN UND GERÄTE ÄNDERT, HINTERLÄSST
-- EINE SPUR.
-- =============================================================================
-- BEFUND (Prod + Staging 03.11.2026) : kein trg_99_audit auf profiles,
--  rechte_katalog, app_state_lesematrix, app_state_schreibmatrix,
--  app_state_ma_schreibregel, app_state_c15_schalter, app_state_ma_schalter,
--  app_state_matrix_schalter, ma_konten, push_subscriptions. Eine Rolle, eine
--  Matrixzeile, ein Schalter konnte wechseln, ohne dass event_log es wusste.
--
-- WAS : derselbe Auslöser wie auf den Tabellen des Sockels (public.audit_zeile,
--  20260717000003 : typ '<tabelle>.<op>', payload = Zeile bzw. {alt, neu}).
--  · acht Tabellen : trg_99_audit AFTER INSERT OR UPDATE OR DELETE ;
--  · profiles und push_subscriptions : trg_99_audit AFTER INSERT OR DELETE und
--    trg_99_audit_aenderung AFTER UPDATE, aber nur wenn sich MEHR als der
--    Herzschlag ändert (profiles.zuletzt_gesehen_am,
--    push_subscriptions.zuletzt_bestaetigt_am) — sonst schriebe jedes
--    Lebenszeichen eine Journalzeile.
--  · push_subscriptions trägt endpoint und keys (p256dh, auth) : sie werden
--    beim Schreiben ins Journal maskiert (trg_00_geheim_maskieren,
--    20261103180300).
--  Idempotent : drop trigger if exists, dann create ; eine fehlende Tabelle
--  wird übersprungen (NOTICE).
--  Lesen des Journals : unverändert (event_log_select : verlauf.select).
--
-- NICHT GEÄNDERT : die Tabellen, ihre Policies, audit_zeile selbst. (Lot S1 :
--  app_state_lesbar / schreibbar / lesematrix / schreibmatrix / ma_schalter
--  — hier kommt nur ein AFTER-Auslöser hinzu, kein Recht, keine Logik.)
--
-- ROLLBACK : für jede Tabelle t der Liste
--   drop trigger if exists trg_99_audit on public.t;
--   drop trigger if exists trg_99_audit_aenderung on public.t;   -- profiles, push_subscriptions
-- Bank : src/__tests__/s2/s2-rechte-pglite.test.js
-- =============================================================================

do $s2$
declare
  t text;
  v_herz text;
begin
  foreach t in array array['profiles', 'rechte_katalog', 'app_state_lesematrix', 'app_state_schreibmatrix',
                           'app_state_ma_schreibregel', 'app_state_c15_schalter', 'app_state_ma_schalter',
                           'app_state_matrix_schalter', 'ma_konten', 'push_subscriptions']
  loop
    if to_regclass('public.' || t) is null then
      raise notice 'S2 M4 : public.% fehlt — übersprungen', t;
      continue;
    end if;
    execute format('drop trigger if exists trg_99_audit on public.%I', t);
    execute format('drop trigger if exists trg_99_audit_aenderung on public.%I', t);
    v_herz := case t when 'profiles' then 'zuletzt_gesehen_am'
                     when 'push_subscriptions' then 'zuletzt_bestaetigt_am' end;
    if v_herz is null then
      execute format('create trigger trg_99_audit after insert or update or delete on public.%I
                        for each row execute function public.audit_zeile()', t);
    else
      execute format('create trigger trg_99_audit after insert or delete on public.%I
                        for each row execute function public.audit_zeile()', t);
      execute format('create trigger trg_99_audit_aenderung after update on public.%I
                        for each row when ((to_jsonb(old) - %L) is distinct from (to_jsonb(new) - %L))
                        execute function public.audit_zeile()', t, v_herz, v_herz);
    end if;
  end loop;
end $s2$;
