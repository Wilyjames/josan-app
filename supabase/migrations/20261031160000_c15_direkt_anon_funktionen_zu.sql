-- =============================================================================
-- B-07 · K1E-03 · C15 direkt · E22/38-10 — DIE ANONYME TÜR, ZWEITER RIEGEL:
-- KEINE FUNKTION VON public IST FÜR anon AUSFÜHRBAR, AUCH NICHT ÜBER PUBLIC.
-- =============================================================================
-- Entscheid: docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md, K1E-03 (b)
-- („E22/38-10: geprüft wird, dass tankbeleg_doppel_sha für anon zu ist; das
-- sollte seit R3 gelten"). Inhaber QCM C15 a (QCM-2026-10-30.md:63): „Tout
-- fermer en un lot, en commençant par l'accès anonyme".
--
-- GEMESSEN (PGlite, alle Migrationen bis 20261031150000, Supabase-Standard):
-- es gilt NICHT. 20261031123720_c15_anon_tuer_zu.sql nimmt `anon` das Usage
-- am Schema und `revoke all on all functions … from anon` — aber das
-- EXECUTE einer Funktion liegt in Postgres standardmäßig bei PUBLIC, und
-- PUBLIC trägt auch das Usage am Schema public (=U/pg_database_owner). `anon`
-- erbt beides. Ergebnis: `set role anon; select tankbeleg_doppel_sha('…')`
-- liefert die sha256 jeder Datei (security definer, an der RLS vorbei).
-- Dasselbe gilt für die neun Funktionen, die nach w477 (20261008110000)
-- angelegt wurden, ohne dessen Muster zu übernehmen.
--
-- DER GRIFF ist genau das Muster von w477 (20261008110000), Funktion für
-- Funktion: `revoke execute … from public, anon` und `grant execute … to
-- authenticated, service_role`. `authenticated` behält also genau, was es
-- heute über PUBLIC hatte; der Trigger ruft als Eigentümer. KEIN Recht eines
-- angemeldeten Profils wird entzogen, keine Zeile von role_permissions ändert
-- sich.
--
-- Rejouable : revoke/grant sind idempotent, fehlende Funktionen werden
-- übersprungen (notice).
-- Banc : src/__tests__/rechte/c15/c15-38-10-tankbeleg-sha-anon-pglite.test.js.
--
-- ROLLBACK (öffnet exakt wieder, was hier zugeht) :
--   grant execute on function <jede der zehn unten> to public;
-- =============================================================================

do $$
declare
  f text;
  p regprocedure;
  rest text[];
  fehlt text[] := '{}';
begin
  foreach f in array array[
    'public.tankbeleg_doppel_sha(text)',
    'public.tankbeleg_doppel_gelesen(jsonb, text)',
    'public.tankbeleg_doppel_zahl(jsonb)',
    'public.app_state_ma_namensschluessel(text)',
    'public.app_state_ma_karte_norm(jsonb)',
    'public.app_state_ma_leer(jsonb)',
    'public.kv_aenderungen(text, text, text)',
    'public.kv_eintraege(text, text)',
    'public.kv_lesbar(text, text)',
    'public.ext28_dokument_kette_wurzel(text, jsonb)'
  ] loop
    p := to_regprocedure(f);
    if p is null then fehlt := fehlt || f; continue; end if;
    execute format('revoke execute on function %s from public, anon', p);
    execute format('grant execute on function %s to authenticated, service_role', p);
  end loop;

  if array_length(fehlt, 1) is not null then
    raise notice 'C15 38-10 : fonctions absentes de ce monde, sautees : %', fehlt;
  end if;

  -- DIE RELECTURE : die Funktion aus 38-10 ist zu — sonst bricht die Migration.
  if has_function_privilege('anon', 'public.tankbeleg_doppel_sha(text)', 'EXECUTE') then
    raise exception 'C15 38-10 : tankbeleg_doppel_sha bleibt fuer anon ausfuehrbar';
  end if;
  -- und nennt jede andere, die in dieser Welt noch offen wäre (ohne zu brechen:
  -- eine Funktion, die nur in einer Welt existiert, ist kein Grund, die
  -- Migration dort scheitern zu lassen).
  select array_agg(pr.oid::regprocedure::text order by 1) into rest
    from pg_proc pr join pg_namespace n on n.oid = pr.pronamespace
   where n.nspname = 'public'
     and has_function_privilege('anon', pr.oid, 'EXECUTE')
     and not exists (select 1 from pg_depend d where d.objid = pr.oid and d.deptype = 'e');
  if rest is not null then
    raise notice 'C15 38-10 : weiter fuer anon ausfuehrbar : %', rest;
  end if;
end $$;
