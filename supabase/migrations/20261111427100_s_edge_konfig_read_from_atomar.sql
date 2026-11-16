-- =============================================================================
-- M2.s-edge · 11.11.2026 · S-EDGE-16 (= PR-gf-c-04, M2.p-gf-c) — EINE BASCULE
-- VON read_from LÖSCHT NICHT DIE BASCULE EINES KOLLEGEN.
-- =============================================================================
-- BEFUND : konfig (`setzen`) las die Karte `read_from` GANZ, setzte ihre Domäne
--  und schrieb die Karte GANZ zurück (upsert). Zwei Administratoren, zwei
--  Domänen, derselbe Moment : der zweite Upsert löschte die Bascule des ersten,
--  und beide sahen « ✓ Gespeichert ».
--
-- WAS : public.konfig_read_from_setzen(p_domain, p_wert, p_uid) setzt EINEN
--  Schlüssel der Karte in EINER Anweisung (jsonb ||, Zeilensperre des Upserts)
--  und gibt die Karte zurück, wie sie danach IST (beide Bascules).
--  Prüft selbst : p_uid trägt sonder.vollzugriff und ist ein aktives
--  Dispositions-Konto (dieselbe Regel wie die Funktion konfig). Nur
--  service_role (konfig ruft mit ihrem Dienstschlüssel, nach dem JWT).
--  Die Liste der erlaubten Domänen / Werte bleibt in der Funktion (sie ändert
--  sich mit ihr) ; hier nur die Form (Token, Wert aus kv | dual | tables | storage).
--
-- REIHENFOLGE : beliebig. konfig 2026-11-11.2 ruft die RPC ; fehlt sie
--  (Migration noch nicht gesetzt), nimmt die Funktion den alten Weg.
-- ROLLBACK : drop function if exists public.konfig_read_from_setzen(text, text, uuid);
-- Bank : src/__tests__/m2-s-edge/konfig-read-from-atomar-pglite.test.js
-- =============================================================================

create or replace function public.konfig_read_from_setzen(p_domain text, p_wert text, p_uid uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_karte jsonb;
begin
  if p_uid is null or coalesce(p_domain, '') !~ '^[a-z][a-z0-9_:.-]{0,59}$'
     or coalesce(p_wert, '') not in ('kv', 'dual', 'tables', 'storage') then
    raise exception 'konfig_read_from_setzen : ungültige Angaben' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles p
                  where p.id = p_uid and p.role = 'disposition' and coalesce(p.aktiv, true))
     or not coalesce(public.hat_recht_fuer(p_uid, 'sonder.vollzugriff'), false) then
    raise exception 'konfig_read_from_setzen : keine Berechtigung' using errcode = '42501';
  end if;
  insert into public.app_config as c (key, value, geaendert_von, geaendert_am)
  values ('read_from', jsonb_build_object(p_domain, p_wert), p_uid, now())
  on conflict (key) do update
     set value = (case when jsonb_typeof(c.value) = 'object' then c.value else '{}'::jsonb end)
                 || jsonb_build_object(p_domain, p_wert),
         geaendert_von = p_uid,
         geaendert_am = now()
  returning c.value into v_karte;
  return v_karte;
end $$;
revoke all on function public.konfig_read_from_setzen(text, text, uuid) from public, anon, authenticated;
grant execute on function public.konfig_read_from_setzen(text, text, uuid) to service_role;

comment on function public.konfig_read_from_setzen(text, text, uuid) is
  'S-EDGE-16 / PR-gf-c-04 : setzt EINEN Schlüssel von app_config.read_from atomar und gibt die Karte danach zurück. Nur service_role (konfig).';
