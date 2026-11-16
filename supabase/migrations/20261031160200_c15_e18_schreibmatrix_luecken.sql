-- =============================================================================
-- B-07 · K1E-03 · C15 · TÜR E18 (Befund 38-5) — DIE SCHREIBMATRIX-LÜCKEN:
-- plan:week:* an plan.write, das Reset-Journal nur anhängen, Ziele an
-- schreiben.ziele. Schalter `e18`, Standard AUS.
-- =============================================================================
-- Entscheid: docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md, K1E-03 (b)
-- („E18: Schreibmatrix-Lücken (plan:week:* an plan.write, Journale nur
-- anhängen, Ziele an schreiben.ziele)"), K4-E18 (LUECKEN-STAND.md:255).
-- Befund 38-5: ein Schlüssel ohne Matrix-Zeile ist für jedes Profil
-- schreibbar, das ihn lesen kann (app_state_schreibbar … else
-- app_state_lesbar, 20261029140000:100) — QM, Statistiker, Lohn, Verwaltung,
-- PM, UK, FG schreiben den Wochenplan ohne plan.write.
--
-- WO: ein eigener Trigger trg_17_c15_e18_schreibluecken (BEFORE INSERT OR
-- UPDATE OR DELETE auf app_state). app_state_schreibbar bleibt unberührt.
-- WER: nur Dispo-Sitzungen (app_state_drole() in app_state_dispo_profil, wie
-- app_state_luecken_urteil). service_role, Mitarbeiter (trg_15) und Sitzungen
-- ohne Profil: der Trigger schweigt.
-- SCHALTER AUS (Standard): der Trigger kehrt als erstes zurück — jede
-- Schreibung wie heute.
-- SCHALTER EIN:
--   · plan:week:*            nur mit plan.write ODER schreiben.plan ;
--   · state:admin_reset_audit nur anhängen: die alte Liste bleibt Präfix der
--                            neuen, kein Löschen der Zeile ;
--   · state:koordination     ändert sich `ziele`, braucht es schreiben.ziele
--                            (todos, berichte … unverändert offen).
-- NICHT HIER: state:kaskade_journal. Gemessen (src/lib/kaskade-journal.js
-- journalSchreiben/beschneiden): das Journal schließt Absichten AN IHRER
-- STELLE und kürzt auf die letzten geschlossenen — „nur anhängen" würde
-- jede Kaskade brechen. Es bleibt, wie es ist (nichts entfernt).
--
-- VOR DEM UMLEGEN: wer heute ohne plan.write/schreiben.plan einen Plan
-- schreibt, verliert diesen Weg — das ist der Entzug, den K1E-03 hinter den
-- Schalter legt.
--
-- Rejouable : create if not exists, on conflict do nothing, create or
-- replace, drop trigger if exists (eigener Name).
-- Banc : src/__tests__/rechte/c15/c15-e18-schreibluecken-pglite.test.js.
--
-- ROLLBACK :
--   update public.app_state_c15_schalter set scharf = false where tuer = 'e18';
--   drop trigger if exists trg_17_c15_e18_schreibluecken on public.app_state;
--   drop function if exists public.c15_e18_garde();
-- =============================================================================

-- ─────────────────────────────────────────────────────────────────────────────
--  C15 · DIE SCHALTERTAFEL (gleich in jeder C15-Tür-Migration, rejouierbar).
--  Eine Zeile je Tür, Standard AUS. Keine Zeile heißt AUS. Umlegen nur der
--  Inhaber oder die Deploy-Sitzung mit seiner Bestätigung (K1E-03), per SQL :
--    update public.app_state_c15_schalter set scharf = true where tuer = '<tür>';
--  Wie app_state_c12_schalter : kein Client liest oder schreibt die Tafel.
-- ─────────────────────────────────────────────────────────────────────────────
create table if not exists public.app_state_c15_schalter (
  tuer   text primary key check (tuer ~ '^e[0-9]{2}(_[0-9]{2})?$'),
  scharf boolean not null default false,
  notiz  text
);
alter table public.app_state_c15_schalter enable row level security;
revoke all on public.app_state_c15_schalter from public, anon, authenticated;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('app_state_c15_schalter', 'system',
   'B-07 K1E-03 C15 (31.10.2026) : die Scharf-Schalter der neun Server-Tueren, eine Zeile je Tuer, Standard AUS. '
   'Ein Systemzustand wie app_state_c12_schalter, nie von einer Werksreset geloescht : entschaerfen ist eine Geste, keine Reinigung.',
   null)
on conflict (tabelle) do nothing;

create or replace function public.c15_tuer_zu(p_tuer text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((select s.scharf from public.app_state_c15_schalter s where s.tuer = p_tuer), false);
$$;
revoke all on function public.c15_tuer_zu(text) from public, anon;
grant execute on function public.c15_tuer_zu(text) to authenticated, service_role;

insert into public.app_state_c15_schalter (tuer, scharf, notiz) values
  ('e18', false, 'C15 E18 (38-5) : plan:week:* an plan.write/schreiben.plan, state:admin_reset_audit nur anhaengen, ziele an schreiben.ziele. Standard AUS.')
on conflict (tuer) do nothing;

create or replace function public.c15_e18_garde()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_key   text := coalesce(new.key, old.key);
  v_gk    text := public.app_state_grundschluessel(coalesce(new.key, old.key));
  v_drole text;
  v_alt   jsonb;
  v_neu   jsonb;
  v_vorher text;
begin
  if not public.c15_tuer_zu('e18') then
    return coalesce(new, old);             -- Schalter AUS : der Trigger schweigt
  end if;
  if not (v_gk like 'plan:week:%' or v_gk in ('state:admin_reset_audit', 'state:koordination')) then
    return coalesce(new, old);
  end if;
  v_drole := public.app_state_drole();
  -- Der Stand VOR der Schreibung. Ein Upsert (insert … on conflict do update)
  -- feuert zuerst BEFORE INSERT: dann steht der alte Wert noch in der Tabelle.
  v_vorher := case when tg_op = 'INSERT' then (select a.value from public.app_state a where a.key = new.key)
                   else old.value end;
  if v_drole is null or not exists (select 1 from public.app_state_dispo_profil d where d.drole = v_drole) then
    return coalesce(new, old);             -- keine Dispo-Sitzung : hier nicht zu urteilen
  end if;

  if v_gk like 'plan:week:%' then
    if not (public.authorize('plan.write') or public.authorize('schreiben.plan')) then
      raise exception 'C15 E18 : den Wochenplan schreibt nur, wer plan.write oder schreiben.plan hat (%).', v_key
        using errcode = '42501';
    end if;
    return coalesce(new, old);
  end if;

  if v_gk = 'state:admin_reset_audit' then
    if tg_op = 'DELETE' then
      raise exception 'C15 E18 : das Reset-Journal wird nicht geloescht, nur fortgeschrieben.' using errcode = '42501';
    end if;
    begin v_alt := v_vorher::jsonb; exception when others then v_alt := null; end;
    begin v_neu := new.value::jsonb; exception when others then v_neu := null; end;
    if v_alt is null or jsonb_typeof(v_alt) <> 'array' or jsonb_array_length(v_alt) = 0 then
      return new;                          -- nichts zu bewahren
    end if;
    if v_neu is null or jsonb_typeof(v_neu) <> 'array' or jsonb_array_length(v_neu) < jsonb_array_length(v_alt)
       or exists (select 1 from generate_series(0, jsonb_array_length(v_alt) - 1) i
                   where (v_neu -> i) is distinct from (v_alt -> i)) then
      raise exception 'C15 E18 : das Reset-Journal nimmt nur neue Eintraege am Ende an.' using errcode = '42501';
    end if;
    return new;
  end if;

  -- state:koordination : nur der Teil `ziele` braucht schreiben.ziele.
  begin v_alt := v_vorher::jsonb; exception when others then v_alt := null; end;
  begin v_neu := case when tg_op <> 'DELETE' then new.value::jsonb end; exception when others then v_neu := null; end;
  if (v_alt -> 'ziele') is distinct from (v_neu -> 'ziele') and not public.authorize('schreiben.ziele') then
    raise exception 'C15 E18 : die Ziele schreibt nur, wer schreiben.ziele hat.' using errcode = '42501';
  end if;
  return coalesce(new, old);
end;
$$;
revoke all on function public.c15_e18_garde() from public, anon, authenticated;

drop trigger if exists trg_17_c15_e18_schreibluecken on public.app_state;
create trigger trg_17_c15_e18_schreibluecken
  before insert or update or delete on public.app_state
  for each row execute function public.c15_e18_garde();
