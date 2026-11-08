-- =============================================================================
-- R354 (a') · 28.10.2026 — DIE ZEILE EINER BÜRO-FICHE FOLGT AUCH DER
-- LOHNBUCHHALTUNG (Koordinator #25 6472911533 ; Inhaber : lohn verwaltet das
-- Büro-Personal vollständig ; Leitstand-Vergabe 20261030310000–319999).
-- =============================================================================
-- BEFUND : `stammdaten_fichen_lesen` / `stammdaten_fiche_schreiben` verlangen
-- `mitarbeiter.write` (20261010140000, 20261026231000). lohn trägt es nicht ;
-- seit R353 fragt der Client sie deshalb nicht mehr (0× 42501) — eine von lohn
-- angelegte / geänderte Büro-Fiche stand danach NUR im KV `app:stammdaten`,
-- die Zeile `mitarbeiter` lief bis zum nächsten Profil mit mitarbeiter.write
-- (fichenAbgleichen) hinterher.
--
-- DIE TÜR, ENG : `stammdaten_buero_zeilen_nachziehen(p_refs)`.
--  · nur mit `lohn.write` ;
--  · der INHALT kommt NIE vom Client : die Fiche wird aus dem KV gelesen, so
--    wie er NACH der Schreibung steht — also nachdem die Feldprojektion
--    (trg_17, 20261030150000 « falls Büro ») sie geprüft hat. Die Zeile ist
--    damit genau das KV (Parität), und lohn kann über diese Tür nichts
--    schreiben, was es im KV nicht schreiben durfte ;
--  · nur BÜRO-Fiches (`einsatzbereich = 'buero'`) — eine Baustellen-Fiche
--    → 42501, die ganze Liste wird verworfen ;
--  · eine ref ohne Fiche im KV : nichts zu tun (kein Fehler) ;
--  · eine BESTEHENDE Zeile, die keine Büro-Zeile ist (`weitere.einsatzbereich`
--    ≠ 'buero'), wird nie überschrieben — auch wenn lohn die Fiche im KV auf
--    Büro gekippt hat (erlaubt, 150000) oder eine Büro-Fiche mit ihrer ref
--    angelegt hat : sie wird als `uebersprungen` gemeldet, ohne 42501, und
--    folgt erst dem Abgleich eines Profils mit mitarbeiter.write ;
--  · abgelegt über `sd_fiche_ablegen` — derselbe Weg wie Übernahme und
--    Abgleich (« der Block gewinnt und kehrt in die Zeilen zurück »).
--  Kein neues Recht, keine Rechte-Zeile, `mitarbeiter.write` unverändert ;
--  das Lesen der Zeilen (PIN, Paie) bleibt den bisherigen Profilen.
--
-- ROLLBACK : drop function if exists public.stammdaten_buero_zeilen_nachziehen(text[]);
-- =============================================================================

create or replace function public.stammdaten_buero_zeilen_nachziehen(p_refs text[])
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_sd jsonb; v_ref text; f jsonb; v_id uuid; v_ist bigint; v_w jsonb;
  v_raus jsonb := '[]'::jsonb; v_ueber jsonb := '[]'::jsonb;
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
    return jsonb_build_object('ok', true, 'fichen', v_raus);
  end if;
  foreach v_ref in array p_refs loop
    if coalesce(v_ref, '') = '' then continue; end if;
    select m.value into f from jsonb_array_elements(v_sd -> 'mitarbeiter') m
     where jsonb_typeof(m.value) = 'object' and public.sd_id(m.value) = v_ref
     limit 1;
    if f is null then continue; end if;
    if coalesce(f ->> 'einsatzbereich', '') <> 'buero' then
      raise exception 'Keine Berechtigung — nur Büro-Fiches (%)', v_ref using errcode = '42501', detail = v_ref;
    end if;
    select m.weitere into v_w from public.mitarbeiter m where m.source_key = v_ref for update;
    if found and coalesce(v_w ->> 'einsatzbereich', '') <> 'buero' then
      -- die bestehende Zeile ist (noch) KEINE Büro-Zeile : lohn überschreibt sie nie — sie folgt erst
      -- dem Abgleich eines Profils mit mitarbeiter.write (Leitstand 15:59Z, Sicherheitsfrage)
      v_ueber := v_ueber || to_jsonb(v_ref);
      continue;
    end if;
    v_id := public.sd_fiche_ablegen(f, 'app');
    if v_id is null then continue; end if;   -- ohne Namen : keine Zeile (Regel von sd_fiche_ablegen)
    select m.fiche_version into v_ist from public.mitarbeiter m where m.id = v_id;
    v_raus := v_raus || jsonb_build_array(jsonb_build_object('ref', v_ref, 'version', v_ist, 'id', v_id));
  end loop;
  return jsonb_build_object('ok', true, 'fichen', v_raus, 'uebersprungen', v_ueber);
end $$;

revoke execute on function public.stammdaten_buero_zeilen_nachziehen(text[]) from public, anon;
grant execute on function public.stammdaten_buero_zeilen_nachziehen(text[]) to authenticated, service_role;

comment on function public.stammdaten_buero_zeilen_nachziehen(text[]) is
  'R354 (a'') : die Zeile mitarbeiter einer BÜRO-Fiche aus dem KV nachziehen — lohn.write, Inhalt nur aus app:stammdaten (nach der Feldprojektion), Baustellen-Fiches 42501.';
