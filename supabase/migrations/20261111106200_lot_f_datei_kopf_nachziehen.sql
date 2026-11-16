-- =============================================================================
-- LOT F 11.11.2026 « Lesen schnell » ②b — DIE KÖPFE DER SCHON LIEGENDEN PIÈCES
-- NACHZIEHEN (app_state_datei_kopf, 20261111106100).
-- =============================================================================
-- WAS : app_state_datei_kopf_nachziehen(p_max) rechnet den Kopf jeder Pièce
--  file:%, deren Zeile in app_state_datei_kopf fehlt oder ein anderes Tripel
--  (version, am, laenge) trägt ; höchstens p_max je Aufruf (NULL = alle) ; eine
--  unlesbare Pièce wird übersprungen und gezählt (die Lesung rechnet für sie
--  wie heute und meldet denselben Fehler wie heute). Rendet {gesetzt,
--  unlesbar, offen}. Nur service_role.
--  Diese Datei ruft sie einmal für alle (Staging 251 Pièces / 36 MB : einige
--  Sekunden) — OHNE DDL auf app_state : keine Sperre, die einen Schreiber oder
--  Leser aufhält (nur Lesen von app_state, Schreiben in die abgeleitete Tabelle).
-- NICHT GEÄNDERT : app_state, jede bestehende Funktion. Keine Daten gelöscht.
-- REJOUABLE : create or replace ; der Aufruf trifft nur, was fehlt oder abweicht.
-- ROLLBACK : drop function if exists public.app_state_datei_kopf_nachziehen(integer);
-- Bank : src/__tests__/lot-f-lesen-1111/datei-kopf-pglite.test.js
-- =============================================================================
create or replace function public.app_state_datei_kopf_nachziehen(p_max integer default null)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_z        record;
  v_gesetzt  bigint := 0;
  v_unlesbar bigint := 0;
  v_offen    bigint;
begin
  for v_z in
    select s.key
      from public.app_state s
      left join public.app_state_datei_kopf k on k.key = s.key
     where s.key like 'file:%' and s.value is not null
       and (k.key is null or k.version is distinct from s.version or k.am is distinct from s.updated_at
            or k.laenge is distinct from octet_length(s.value))
     order by s.key
     limit p_max
  loop
    begin
      perform public.app_state_datei_kopf_setzen(s.key, s.value, s.version, s.updated_at)
         from public.app_state s where s.key = v_z.key;
      v_gesetzt := v_gesetzt + 1;
    exception when others then
      v_unlesbar := v_unlesbar + 1;
    end;
  end loop;
  select count(*) into v_offen
    from public.app_state s
    left join public.app_state_datei_kopf k on k.key = s.key
   where s.key like 'file:%' and s.value is not null
     and (k.key is null or k.version is distinct from s.version or k.am is distinct from s.updated_at
          or k.laenge is distinct from octet_length(s.value));
  return jsonb_build_object('gesetzt', v_gesetzt, 'unlesbar', v_unlesbar, 'offen', v_offen);
end;
$$;
comment on function public.app_state_datei_kopf_nachziehen(integer) is
  'LOT F 11.11.2026 : zieht app_state_datei_kopf fuer die Pieces file:% nach, deren Kopf fehlt oder nicht mehr zur Zeile passt ; {gesetzt, unlesbar, offen}. Nur service_role.';
revoke all on function public.app_state_datei_kopf_nachziehen(integer) from public, anon, authenticated;
grant execute on function public.app_state_datei_kopf_nachziehen(integer) to service_role;

select public.app_state_datei_kopf_nachziehen(null);
