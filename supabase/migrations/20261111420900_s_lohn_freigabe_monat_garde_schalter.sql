-- =============================================================================
-- M2.s-chantier für s-paie, 11.11.2026 — PR-lohn-c-02 : eine Lohn-Freigabe (oder
-- Rücknahme) wird NACH dem Monatsabschluss geschrieben, wenn zwei Lohnbüros
-- gleichzeitig arbeiten (Auftrag M2.chef-serveur 13:13Z).
-- =============================================================================
-- BEFUND : der Client (src/modules/lohn/repository.js, freigeben ~:622 und
--  freigabeZuruecknehmen ~:663, m1/c-lohn1-1111 @b6b14594c8) prüft monatZu() vor dem
--  Schreiben, aber gegen seinen Stand ; schließt Büro B den Monat zwischen dieser Prüfung
--  und dem sSet von Büro A, schreibt A state:lohnfreigabe trotzdem. Der Server prüft
--  heute nichts.
-- WAS — HINTER DEM SCHALTER read_from["lohn:freigabe_monat_garde"] = "an" (AUS) :
--  · lohn_freigabe_monat_garde_an() : der Schalter.
--  · Auslöser trg_17_lohn_freigabe_monat_garde, BEFORE INSERT OR UPDATE auf app_state,
--    FOR EACH ROW, WHEN new.key in (state:lohnfreigabe, demo:state:lohnfreigabe) :
--    für jeden Eintrag der Karte (Schlüssel « monat|mitarbeiterId »), der HINZUKOMMT,
--    WEGFÄLLT oder sich ÄNDERT, und dessen Monat (rec.monat, sonst der Teil vor « | »)
--    laut lohnmonat_geschlossen geschlossen ist → Ablehnung :
--      SQLSTATE 42501, Meldung « Lohnfreigabe: Monat <YYYY-MM> ist abgeschlossen »,
--      HINT « lohnfreigabe_monat_zu ».
--    Unveränderte Einträge geschlossener Monate stören nicht ; offene Monate gehen durch.
--  · Er LEHNT NUR AB : er ändert und löscht nie eine Zeile. Kein Prüfen für service_role
--    und ohne Claims (Wartung, wie 20261111421600). Unlesbarer Wert : andere Wächter urteilen.
--  · AUS : der Auslöser kehrt sofort zurück — nichts ändert sich.
-- SONDE : BEFORE UPDATE auf app_state → dokumente_probe_wachen_angleichen() am Ende.
-- c-eventlog ⑤ : +1 Auslöser auf app_state (trg_17_lohn_freigabe_monat_garde, BEFORE INSERT
--  OR UPDATE, FOR EACH ROW, WHEN state:lohnfreigabe / demo:).
-- RECHTE : bei AUS keine Änderung. Fiche : docs/schalter/lohn-freigabe-monat-garde.md.
-- SPERRE : create trigger (kurz). Keine Daten. REJOUABLE : ja.
-- ROLLBACK : Schalter weg (sofort) ; ganz : drop trigger trg_17_lohn_freigabe_monat_garde on
--  public.app_state ; drop function lohn_freigabe_monat_garde(), lohn_freigabe_monat_garde_an() ;
--  dokumente_probe_wachen_angleichen().
-- Bank : src/__tests__/m2-s-chantier/lohn-freigabe-monat-garde-pglite.test.js
-- =============================================================================

create or replace function public.lohn_freigabe_monat_garde_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'lohn:freigabe_monat_garde' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$$;
revoke all on function public.lohn_freigabe_monat_garde_an() from public, anon;
grant execute on function public.lohn_freigabe_monat_garde_an() to authenticated, service_role;

create or replace function public.lohn_freigabe_monat_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_vor    text := case when new.key like 'demo:%' then 'demo:' else '' end;
  v_alt    jsonb;
  v_neu    jsonb;
  v_monat  text;
  r        record;
begin
  if not public.lohn_freigabe_monat_garde_an() then return new; end if;
  if v_claims = '' or coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return new; end if;
  begin
    v_neu := coalesce(new.value::jsonb, '{}'::jsonb);
    v_alt := case when tg_op = 'UPDATE' then coalesce(old.value::jsonb, '{}'::jsonb) else '{}'::jsonb end;
  exception when others then return new;   -- unlesbar : andere Wächter urteilen
  end;
  if jsonb_typeof(v_neu) <> 'object' then v_neu := '{}'::jsonb; end if;
  if jsonb_typeof(v_alt) <> 'object' then v_alt := '{}'::jsonb; end if;
  for r in
    select coalesce(a.k, n.k) k, a.v alt, n.v neu
      from jsonb_each(v_alt) a(k, v) full join jsonb_each(v_neu) n(k, v) on a.k = n.k
     where a.v is distinct from n.v
  loop
    foreach v_monat in array array[
        left(coalesce(r.alt ->> 'monat', split_part(r.k, '|', 1)), 7),
        left(coalesce(r.neu ->> 'monat', split_part(r.k, '|', 1)), 7)] loop
      if public.lohnmonat_geschlossen(v_monat, v_vor) then
        raise exception 'Lohnfreigabe: Monat % ist abgeschlossen', v_monat
          using errcode = '42501', hint = 'lohnfreigabe_monat_zu';
      end if;
    end loop;
  end loop;
  return new;
end;
$$;
revoke all on function public.lohn_freigabe_monat_garde() from public, anon, authenticated;

drop trigger if exists trg_17_lohn_freigabe_monat_garde on public.app_state;
create trigger trg_17_lohn_freigabe_monat_garde
  before insert or update on public.app_state
  for each row when (new.key in ('state:lohnfreigabe', 'demo:state:lohnfreigabe'))
  execute function public.lohn_freigabe_monat_garde();

do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
