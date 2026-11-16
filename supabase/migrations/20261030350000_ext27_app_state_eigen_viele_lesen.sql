-- =============================================================================
-- R3.5.5 · EXT-27 · H4 · 28.10.2026 — DIE PARTS VIELER SCHLÜSSEL IN EINEM AUFRUF
-- (Koordinator #35 6477781808 : Batch-RPC JA ; Bereich 20261030350000–359999).
-- =============================================================================
-- BEFUND (scripts/r355/boot-zeit.mjs, mitarbeiter/390) : der Mitarbeiter liest
-- beim Boot JEDE Part einzeln — 8 Zustandsschlüssel und 25 `plan:week:*`, je
-- ein `rpc/app_state_eigen_lesen`, über 6 Verbindungen : 10 Wellen, das
-- « Lädt … » ≈ 0,8–1,3 s länger.
--
-- DIE TÜR : `app_state_eigen_viele_lesen(p_keys text[])` → jsonb
--   { "<key>": <genau die Antwort von app_state_eigen_lesen(key)> | null }.
--  · KEINE zweite Prüfung : je Schlüssel ruft sie `app_state_eigen_lesen`
--    SELBST auf — dieselbe Spec, dieselbe Projektion, dieselben Rechte, auch
--    `quelle_fehlt`. Ein fremder Schlüssel (ohne Part) : null, wie einzeln.
--  · SECURITY INVOKER : sie selbst sieht nichts ; die Prüfung bleibt die des
--    Originals (security definer, auth.uid()).
--  · höchstens 64 Schlüssel je Aufruf (22023) ; doppelte und NULL fallen weg.
--  · STABLE, schreibt nichts. EXECUTE nur authenticated (+ service_role wie
--    das Original) ; nicht anon, nicht public.
--  Wiederholbar (create or replace, revoke/grant idempotent).
--  Bank : src/__tests__/w4/r355-eigen-viele-pglite.test.js (bytegleich zu N
--  Einzelaufrufen, 16 Rollen ; ein fremder Schlüssel wie einzeln ; > 64 → 22023).
-- =============================================================================
create or replace function public.app_state_eigen_viele_lesen(p_keys text[])
returns jsonb
language plpgsql
stable
security invoker
set search_path to 'public', 'pg_temp'
as $$
declare
  v_keys text[];
  v_key  text;
  v_aus  jsonb := '{}'::jsonb;
begin
  if p_keys is null then return v_aus; end if;
  select coalesce(array_agg(distinct k), '{}'::text[]) into v_keys from unnest(p_keys) k where k is not null;
  if cardinality(v_keys) > 64 then
    raise exception 'app_state_eigen_viele_lesen : höchstens 64 Schlüssel je Aufruf (%)', cardinality(v_keys) using errcode = '22023';
  end if;
  foreach v_key in array v_keys loop
    v_aus := v_aus || jsonb_build_object(v_key, public.app_state_eigen_lesen(v_key));
  end loop;
  return v_aus;
end;
$$;
comment on function public.app_state_eigen_viele_lesen(text[]) is
  'EXT-27 H4 (28.10.2026) : app_state_eigen_lesen für bis zu 64 Schlüssel in einem Aufruf ; je Schlüssel die Antwort des Originals (oder null). SECURITY INVOKER, keine eigene Prüfung.';
revoke all on function public.app_state_eigen_viele_lesen(text[]) from public, anon;
grant execute on function public.app_state_eigen_viele_lesen(text[]) to authenticated, service_role;
