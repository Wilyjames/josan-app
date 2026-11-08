-- =============================================================================
-- R355 · 28.10.2026 — lohn STELLT DEN EINSATZBEREICH UM, DIE ZEILE FOLGT IN
-- BEIDE RICHTUNGEN (Inhaber #20 6474324135 ; Plan #25 6476510423, Koordinator
-- #25 6476544541 ; Leitstand-Vergabe 20261030310000–319999).
-- =============================================================================
-- BIS HIER (20261030310000, Härtung 3445fd06d) : die Tür
-- `stammdaten_buero_zeilen_nachziehen` zog nur Büro-Fiches nach ; eine
-- bestehende Nicht-Büro-Zeile wurde nie geschrieben (`uebersprungen`), eine
-- Nicht-Büro-Fiche im KV gab 42501. Eine Umstellung durch lohn
-- (Baustelle ↔ Büro, erlaubt seit 20261030150000) erreichte die Zeile damit
-- erst beim Abgleich eines Profils mit mitarbeiter.write.
--
-- NEU, ENG : der REINE Wechsel. Die KV-Fiche unterscheidet sich von der Zeile
-- NUR in den Feldern, die `einsatzbereichUmstellen` (src/lib/einsatzbereich.js)
-- schreibt — `einsatzbereich`, `einsatzbereichAb` (Q1 : sonst nichts ; der
-- Verlauf geht in den Verlauf, nicht in die Fiche). Dann wird die Zeile aus dem
-- KV nachgezogen, wie jede andere (`sd_fiche_ablegen(f,'app')`) :
--  · Baustelle → Büro : KV Büro, Zeile keine Büro-Zeile, rein → nachgezogen ;
--    nicht rein → `uebersprungen`, bytegleich (wie bisher) ;
--  · Büro → Baustelle : KV keine Büro-Fiche, Zeile eine Büro-Zeile, rein →
--    nachgezogen ; sonst 42501 wie bisher — auch ohne Zeile (lohn legt keine
--    Baustellen-Zeile an), die ganze Liste wird verworfen.
-- Der Inhalt kommt nie vom Client. Kein neues Recht : nur `lohn.write`.
--
-- « REIN » — EINE AUTORITÄT, KEINE ZWEITE SPALTENLISTE (Q2) : die KV-Fiche wird
-- mit den ALTEN Werten der Zeile (`weitere.einsatzbereich`/`einsatzbereichAb`,
-- fehlend = fehlend) und deren `quelle` in einem Unterblock PROBEWEISE über
-- `sd_fiche_ablegen` abgelegt ; die Zeile (ohne `updated_at`, `fiche_version`
-- — die Trigger trg_90/trg_05 zählen jede Schreibung) muss danach gleich sein.
-- Der Unterblock endet IMMER mit einer eigenen Ausnahme → Savepoint-Rollback :
-- die Probe hinterlässt nichts. `sd_fiche_ablegen` und sein Trigger-Graph
-- haben keine nicht-transaktionale Nebenwirkung (kein http/dblink/pg_net —
-- `net.http_post` ruft nur `push_uhr_ticken`, aus pg_cron) : belegt durch den
-- Wächter in r355-einsatzbereich-zeile-pglite (Q2). Eine Zeile im Papierkorb
-- ist nie « rein » (die Probe würde sie erwecken).
--
-- ROLLBACK : drop function if exists public.sd_fiche_nur_einsatzbereich(text, jsonb);
--            dann die Funktion aus 20261030310000_r354_buero_zeilen_lohn.sql
--            unverändert wieder einspielen.
-- =============================================================================

create or replace function public.sd_fiche_nur_einsatzbereich(p_ref text, f jsonb)
returns boolean
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_vor jsonb; v_nach jsonb; v_w jsonb; v_quelle text; v_tot timestamptz; v_probe jsonb;
begin
  select to_jsonb(m) - array['updated_at', 'fiche_version'], m.weitere, m.quelle, m.deleted_at
    into v_vor, v_w, v_quelle, v_tot
    from public.mitarbeiter m where m.source_key = p_ref;
  if v_vor is null or v_tot is not null or jsonb_typeof(f) is distinct from 'object' then return false; end if;
  v_probe := (f - 'einsatzbereich' - 'einsatzbereichAb')
    || jsonb_strip_nulls(jsonb_build_object('einsatzbereich', v_w -> 'einsatzbereich', 'einsatzbereichAb', v_w -> 'einsatzbereichAb'));
  begin
    perform public.sd_fiche_ablegen(v_probe, v_quelle);
    select to_jsonb(m) - array['updated_at', 'fiche_version'] into v_nach
      from public.mitarbeiter m where m.source_key = p_ref;
    raise exception 'r355 probe' using errcode = 'R5501';   -- immer : Savepoint-Rollback
  exception when sqlstate 'R5501' then
    null;   -- v_nach bleibt (Variablen sind nicht transaktional), die Probe ist zurückgerollt
  end;
  return v_nach is not null and v_nach = v_vor;
end $$;

revoke execute on function public.sd_fiche_nur_einsatzbereich(text, jsonb) from public, anon, authenticated;
grant execute on function public.sd_fiche_nur_einsatzbereich(text, jsonb) to service_role;

comment on function public.sd_fiche_nur_einsatzbereich(text, jsonb) is
  'R355 : unterscheidet sich die KV-Fiche von ihrer Zeile NUR in einsatzbereich/einsatzbereichAb ? Probe über sd_fiche_ablegen im Savepoint, immer zurückgerollt.';

create or replace function public.stammdaten_buero_zeilen_nachziehen(p_refs text[])
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_sd jsonb; v_ref text; f jsonb; v_id uuid; v_ist bigint; v_w jsonb; v_da boolean;
  v_kv_buero boolean; v_z_buero boolean; v_rein boolean;
  v_raus jsonb := '[]'::jsonb; v_ueber jsonb := '[]'::jsonb; v_wechsel jsonb := '[]'::jsonb;
begin
  if auth.uid() is null then
    raise exception 'Nicht angemeldet' using errcode = '28000';
  end if;
  if not public.authorize('lohn.write') then
    raise exception 'Keine Berechtigung — Büro-Personal (lohn.write)' using errcode = '42501';
  end if;
  if p_refs is null then
    raise exception 'Liste fehlt' using errcode = '22023';
  end if;
  select a.value::jsonb into v_sd from public.app_state a where a.key = 'app:stammdaten';
  if v_sd is null or jsonb_typeof(v_sd -> 'mitarbeiter') is distinct from 'array' then
    return jsonb_build_object('ok', true, 'fichen', v_raus, 'uebersprungen', v_ueber, 'gewechselt', v_wechsel);
  end if;
  foreach v_ref in array p_refs loop
    if coalesce(v_ref, '') = '' then continue; end if;
    f := null;
    select m.value into f from jsonb_array_elements(v_sd -> 'mitarbeiter') m
     where jsonb_typeof(m.value) = 'object' and public.sd_id(m.value) = v_ref
     limit 1;
    if f is null then continue; end if;
    select m.weitere into v_w from public.mitarbeiter m where m.source_key = v_ref for update;
    v_da := found;
    v_kv_buero := coalesce(f ->> 'einsatzbereich', '') = 'buero';
    v_z_buero := v_da and coalesce(v_w ->> 'einsatzbereich', '') = 'buero';
    v_rein := v_da and v_kv_buero <> v_z_buero and public.sd_fiche_nur_einsatzbereich(v_ref, f);
    if not v_kv_buero and not v_rein then
      raise exception 'Keine Berechtigung — nur Büro-Fiches (%)', v_ref using errcode = '42501', detail = v_ref;
    end if;
    if v_kv_buero and v_da and not v_z_buero and not v_rein then
      -- die bestehende Zeile ist (noch) KEINE Büro-Zeile und der Wechsel ist nicht rein : lohn überschreibt
      -- sie nie — sie folgt erst dem Abgleich eines Profils mit mitarbeiter.write (Härtung 3445fd06d)
      v_ueber := v_ueber || to_jsonb(v_ref);
      continue;
    end if;
    v_id := public.sd_fiche_ablegen(f, 'app');
    if v_id is null then continue; end if;   -- ohne Namen : keine Zeile (Regel von sd_fiche_ablegen)
    if v_rein then v_wechsel := v_wechsel || to_jsonb(v_ref); end if;
    select m.fiche_version into v_ist from public.mitarbeiter m where m.id = v_id;
    v_raus := v_raus || jsonb_build_array(jsonb_build_object('ref', v_ref, 'version', v_ist, 'id', v_id));
  end loop;
  return jsonb_build_object('ok', true, 'fichen', v_raus, 'uebersprungen', v_ueber, 'gewechselt', v_wechsel);
end $$;

revoke execute on function public.stammdaten_buero_zeilen_nachziehen(text[]) from public, anon;
grant execute on function public.stammdaten_buero_zeilen_nachziehen(text[]) to authenticated, service_role;

comment on function public.stammdaten_buero_zeilen_nachziehen(text[]) is
  'R354 (a'') + R355 : die Zeile mitarbeiter einer BÜRO-Fiche aus dem KV nachziehen — lohn.write, Inhalt nur aus app:stammdaten (nach der Feldprojektion), Baustellen-Fiches 42501 ; ein REINER Wechsel des Einsatzbereichs (nur einsatzbereich/einsatzbereichAb) zieht die Zeile in beide Richtungen nach.';
