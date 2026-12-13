-- =============================================================================
-- Z1 AUDIT-FIX 13.12.2026 — DIE ARBEITSZEITREGELUNG (planung:arbzg_streng) IST
-- VON DER INHABERIN GESPERRT : SIE LÄSST SICH NICHT MEHR EINSCHALTEN.
-- =============================================================================
-- BEFUND : arbzg_regelung_setzen (Migration 20261113432680) schaltete
--  read_from["planung:arbzg_streng"] auf « an » für jedes Konto mit dem Recht
--  sonder.arbzg_regelung. Die Inhaberin hat diese Taste gesperrt.
-- WAS : dieselbe Funktion, dieselbe Rechte-Prüfung zuerst (42501), dann :
--  p_an = true → Absage 55000 « Von der Inhaberin gesperrt », die Karte bleibt
--  unberührt, kein Verlauf. p_an = false (aus) bleibt wie bisher erlaubt.
-- KEIN Zustand wird geändert (der heutige Wert der Taste bleibt, was er ist),
--  kein DELETE. Rechte (grant/revoke) unverändert.
-- ROLLBACK : supabase/rollback/20261213110700_audit_fix_arbzg_gesperrt_inverse.sql
--  (setzt den Körper von 20261113432680 zurück ; löscht nichts).
-- Bank : src/__tests__/audit-fix-1213/arbzg-gesperrt-pglite-audit-fix-1213.test.js
-- =============================================================================

create or replace function public.arbzg_regelung_setzen(p_an boolean)
returns jsonb
language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_vorher text;
  v_nachher text;
begin
  if not coalesce(public.hat_recht('sonder.arbzg_regelung'), false) then
    raise exception 'Die Arbeitszeitregelung kann nur die Geschäftsführung umschalten (sonder.arbzg_regelung).' using errcode = '42501';
  end if;
  if p_an is null then
    raise exception 'Arbeitszeitregelung: an oder aus angeben.' using errcode = '22023';
  end if;
  if p_an then
    raise exception 'Die Arbeitszeitregelung ist von der Inhaberin gesperrt — Einschalten nicht möglich.'
      using errcode = '55000', hint = 'von_der_inhaberin_gesperrt';
  end if;
  v_nachher := 'aus';
  select case when c.value ->> 'planung:arbzg_streng' = 'an' then 'an' else 'aus' end
    into v_vorher
    from public.app_config c where c.key = 'read_from';
  v_vorher := coalesce(v_vorher, 'aus');

  insert into public.app_config as c (key, value, geaendert_von, geaendert_am)
  values ('read_from', jsonb_build_object('planung:arbzg_streng', v_nachher), auth.uid(), now())
  on conflict (key) do update
     set value = (case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end)
                 || jsonb_build_object('planung:arbzg_streng', v_nachher),
         geaendert_von = auth.uid(),
         geaendert_am = now();

  perform public.verlauf_anhaengen(jsonb_build_array(jsonb_build_object(
    'id', 'arbzg-regelung-' || replace(gen_random_uuid()::text, '-', ''),
    'domaene', 'system',
    'aktion', 'arbzg_regelung',
    'ref', 'planung:arbzg_streng',
    'vorher', v_vorher,
    'nachher', v_nachher,
    'grund', 'Arbeitszeitregelung (ArbZG-Prüfung) ' || v_nachher)));

  return jsonb_build_object('an', false, 'vorher', v_vorher, 'nachher', v_nachher);
end $$;
revoke all on function public.arbzg_regelung_setzen(boolean) from public, anon;
grant execute on function public.arbzg_regelung_setzen(boolean) to authenticated;

comment on function public.arbzg_regelung_setzen(boolean) is
  'Z1 audit-fix 13.12 : nur noch AUS (p_an=false) ; Einschalten ist von der Inhaberin gesperrt (55000). Recht sonder.arbzg_regelung, Eintrag im Verlauf.';
