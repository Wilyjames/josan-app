-- =============================================================================
-- T38 · R9 — RECHNUNGSFREIGABE NUR MIT LEISTUNGSNACHWEIS (M2.fautes-serveur, 12.11.2026)
--
-- DB-Verpflichtungserklärung, Maßnahme M2 « Nur vertragskonforme Leistungen abrechnen » ;
-- Konzept docs/KONZEPT-DB-VERPFLICHTUNGSERKLAERUNG-2026-09-30.md:81 (R9) : keine Rechnung
-- wird « freigegeben » ohne einen Leistungsnachweis, der sie deckt.
--
-- HEUTE : die RE-Haken eines Einsatztages (Woche d[j][5] → public.schichten.rechnung_nr)
-- lässt sich ohne LN-Haken (d[j][3] → ln_nr) setzen — über plan_woche_schreiben wie über
-- ein UPDATE der Tabelle. Nur die Spaltenfamilie « re » wird geprüft (20260912140000:554).
--
-- NEU, nur bei read_from["db:pflichten"] = "ein" (genau dieser Wert ; fehlt / anders = AUS) :
--   trg_05_db_pflichten_re_ln (BEFORE INSERT OR UPDATE OF rechnung_nr, ln_nr ON schichten)
--   weist eine Schreibung ab, die einen Tag in den Zustand « RE gesetzt, LN leer » BRINGT :
--     · INSERT mit RE und ohne LN ;
--     · UPDATE, das RE setzt (vorher leer) ohne LN ;
--     · UPDATE, das den LN entfernt, während RE stehen bleibt.
--   Fehler 23514, Text « db:pflichten R9: RE ohne LN (<source_key>) ». Die ganze Schreibung
--   fällt (plan_woche_schreiben eingeschlossen) : nichts halb geschrieben.
--   Frei bleibt : RE entfernen, LN setzen, jede andere Spalte — auch auf einer Altzeile, die
--   unter AUS « RE ohne LN » bekommen hat (sie wird nicht angefasst, sie wird gezählt :
--   docs/schalter/db-pflichten.md).
-- AUS : der Trigger kehrt sofort zurück — Wort für Wort wie heute.
--
-- Kein Recht entzogen außer hinter dem Schalter ; keine Zeile geändert ; kein DELETE.
-- Rejouable (create or replace, drop trigger if exists).
--
-- GRENZE : im KV-Modus des Plans (read_from.planung ≠ tables) wird plan:week:<tag> als Blob
-- geschrieben ; dort urteilt dieser Trigger nur über die Tabellen-Kopie. Prod : tables.
--
-- ROLLBACK : sofort : update public.app_config set value = value - 'db:pflichten' where key = 'read_from';
--            ganz   : drop trigger if exists trg_05_db_pflichten_re_ln on public.schichten;
--                     drop function if exists public.db_pflichten_re_ln_garde();
--                     drop function if exists public.db_pflichten_an();
-- =============================================================================

create or replace function public.db_pflichten_an()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select c.value ->> 'db:pflichten' from public.app_config c where c.key = 'read_from'), '') = 'ein'
$$;
revoke all on function public.db_pflichten_an() from public, anon;
grant execute on function public.db_pflichten_an() to authenticated, service_role;
comment on function public.db_pflichten_an() is
  'T38 (12.11.2026) : true nur bei app_config.read_from["db:pflichten"] = "ein" (DB-Verpflichtungserklärung R9/R10/R16). Standard AUS.';

create or replace function public.db_pflichten_re_ln_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_re_neu  boolean := nullif(btrim(coalesce(new.rechnung_nr, '')), '') is not null;
  v_ln_neu  boolean := nullif(btrim(coalesce(new.ln_nr, '')), '') is not null;
  v_re_alt  boolean;
  v_ln_alt  boolean;
begin
  if not v_re_neu or v_ln_neu then return new; end if;     -- kein RE, oder RE mit LN : nichts zu prüfen
  if not public.db_pflichten_an() then return new; end if;  -- AUS : wie heute
  -- INSERT … ON CONFLICT (source_key) DO UPDATE (plan_woche_schreiben) : BEFORE INSERT sieht die Zeile
  -- VOR dem Konflikt. Gibt es sie schon, urteilt der BEFORE UPDATE derselben Schreibung (mit OLD).
  if tg_op = 'INSERT' and new.source_key is not null
     and exists (select 1 from public.schichten s where s.source_key = new.source_key) then
    return new;
  end if;
  if tg_op = 'UPDATE' then
    v_re_alt := nullif(btrim(coalesce(old.rechnung_nr, '')), '') is not null;
    v_ln_alt := nullif(btrim(coalesce(old.ln_nr, '')), '') is not null;
    -- Altzeile, schon « RE ohne LN », weder RE noch LN berührt : nicht diese Schreibung macht den Zustand
    if v_re_alt and not v_ln_alt then return new; end if;
  end if;
  raise exception 'db:pflichten R9: RE ohne LN (%)', coalesce(new.source_key, new.id::text)
    using errcode = '23514',
          hint = 'Rechnungsfreigabe nur mit Leistungsnachweis des Tages (DB-Verpflichtungserklärung M2).';
end $$;
revoke all on function public.db_pflichten_re_ln_garde() from public, anon, authenticated;
comment on function public.db_pflichten_re_ln_garde() is
  'T38 R9 (12.11.2026) : bei read_from["db:pflichten"]="ein" kein RE (rechnung_nr) ohne LN (ln_nr) des Tages ; AUS = heute.';

drop trigger if exists trg_05_db_pflichten_re_ln on public.schichten;
create trigger trg_05_db_pflichten_re_ln
  before insert or update of rechnung_nr, ln_nr on public.schichten
  for each row execute function public.db_pflichten_re_ln_garde();
