-- =============================================================================
-- INVERSE de 20261208120000_ln_audit_r9_dokument_angenommen.sql (M3 · AUDIT LN C7, 08.12.2026) — JAMAIS JOUÉ D'OFFICE.
-- Rend db_pflichten_re_ln_garde() À L'OCTET de 20261112431100 (le trigger trg_05 reste, il appelle la même fonction)
-- puis retire la fonction de lecture ajoutée. Rejouable (create or replace, drop … if exists). aucune suppression de donnée, aucune ligne touchée.
-- Effet : sous db:pflichten = "ein", un jour « RE ohne LN » est de nouveau refusé même si le LN du Kasten est accepté au Postfach.
-- =============================================================================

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

drop function if exists public.db_pflichten_ln_dokument_angenommen(text);
