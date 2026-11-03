-- =============================================================================
-- PERF 03.11.2026 — DIE RLS VON public.app_state : JEDES URTEIL EINMAL,
-- DIE ROLLEN EINMAL JE TRANSAKTION, role_permissions ÜBER EINEN INDEX.
-- =============================================================================
-- BEFUND (Prod, 03.11., lesend : pg_stat_statements + EXPLAIN ANALYZE unter
-- der Rolle authenticated) :
--  · app_state_schreibbar 11,6 ms je Aufruf (Staging 4 ms) ; die Policies
--    app_state_aendern prüfen sie in USING UND in WITH CHECK → ≈ 23 ms je
--    Schreibung, der Großteil der 24 ms eines PATCH. app_state_lesbar
--    1,2 ms je Zeile, authorize() 0,68 ms, app_state_matrix_urteil 5,5 ms.
--  · In den CASE von schreibbar/lesbar laufen app_state_matrix_urteil,
--    app_state_luecken_urteil, app_state_lese_urteil, app_state_ma_lese_urteil
--    ZWEIMAL (« is not null », dann der Wert) ; app_state_grundschluessel bis
--    zu sechsmal.
--  · Jedes authorize() rechnet aktuelle_rollen() neu (profiles, app_config,
--    rolle_aus_drole) und filtert « rp.rolle::text = any (…) » : kein Index
--    trägt das (der PK ist (rolle, permission)) → role_permissions 368 k
--    Seq Scans, 115 M gelesene Tupel.
--  · app_state_ma_sitzung() (5 Auslöser je Schreibung) filtert ebenso mit
--    dem Cast.
--  Prod = Staging = Repo für alle berührten Funktionen (pg_get_functiondef,
--  03.11., lesend verglichen).
--
-- WAS (Signaturen, Rechte, Volatilität und URTEILE unverändert) :
--  ① Index role_permissions (permission, rolle).
--  ② aktuelle_rollen() merkt sich ihr Ergebnis JE TRANSAKTION in der GUC
--    josan.rollen (set_config(…, true) : is_local, stirbt mit COMMIT/ROLLBACK
--    und mit dem ROLLBACK eines Savepoints). Der Merker gilt nur, wenn seine
--    Signatur passt : md5 von auth.uid() + request.jwt.claims (der GANZE
--    Text) + der Fassung (ctid, xmin) der profiles-Zeile des Nutzers und der
--    app_config-Zeile rechte_nur_aktives_profil — genau die Eingaben von
--    rollen_von (rolle_aus_drole ist immutable, jwt_rolle liest nur den JWT).
--    Anderer Nutzer, anderer JWT, geändertes Profil oder Schalter (auch in
--    derselben Transaktion, auch von einer anderen committet) → andere
--    Signatur → neu gerechnet, wie vorher. Der Merker eines anderen Nutzers
--    wird nie gelesen, nur überschrieben. Eine einzige GUC (nicht eine je
--    uid), damit ein gepoolter Anschluss keine Variable je Nutzer ansammelt.
--    Kosten des Treffers : EINE Abfrage (zwei PK-Zugriffe) statt rollen_von.
--  ③ Vertrauen : wer set_config aufrufen kann, kann auch request.jwt.claims
--    setzen ; der Merker öffnet nichts, was der JWT nicht schon öffnet.
--  ④ aktuelle_rollen_enum() : dieselben Rollen als public.rolle[] — nur die
--    Werte, die es im Enum gibt (genau die, die « rolle::text = any » treffen
--    konnte). authorize() und app_state_ma_sitzung() vergleichen damit OHNE
--    Cast : Indexbedingung (permission, rolle) bzw. PK (rolle, …), das Array
--    einmal je Aufruf gerechnet.
--  ⑤ app_state_schreibbar : plpgsql, dieselben Zweige in derselben
--    Reihenfolge, jedes Teilurteil einmal in einer Variable (grundschluessel
--    einmal ; matrix_urteil, luecken_urteil je einmal).
--    app_state_lesbar bleibt sql, derselbe CASE (die Reihenfolge der
--    benannten Zweige bewacht t2-app-state-lesen-sensible-schluessel) ; die
--    zwei letzten Zweige « when U is not null then U » werden EIN
--    coalesce(ma_lese_urteil, lese_urteil, true) — dasselbe Urteil, und
--    coalesce rechnet jedes Argument höchstens einmal.
--    authorize wird ebenfalls plpgsql (das Rollen-Array als Parameter : einmal
--    gerechnet, nie je Zeile von role_permissions). Sprache sql → plpgsql
--    ändert weder Signatur noch Schnappschuss (STABLE bleibt STABLE).
--  ⑥ STABLE : alle bleiben STABLE (sie waren es) ; c15_e16_dokp_beteiligt
--    bleibt absichtlich VOLATILE (r3638, Schnappschuss der Garde) — nicht
--    berührt. Neue Funktion aktuelle_rollen_enum : STABLE.
--
-- WELTEN : jede Funktion wird nur ersetzt, wenn die Basis die Prod-Fassung
-- (oder schon diese) trägt — eine Basis OHNE eine Vorgänger-Migration (Bänke
-- « ROUGE sans la migration », EXT13_OHNE_FIX …) behält ihren Körper, wie in
-- 20261029140000 / 20261031160300 (Notice statt Fehler).
-- REJOUABLE : create index if not exists, create or replace. Keine Policy,
-- keine Tabelle, kein Auslöser, kein GRANT an neue Empfänger.
-- Beweis : src/__tests__/perf-0311/rls-app-state-pglite.test.js.
-- ROLLBACK (die Körper von vorher = Prod 03.11., wörtlich aus
--   20261028030000 aktuelle_rollen, 20261026200600 authorize,
--   20261030130300 app_state_ma_sitzung, 20261029140000 app_state_schreibbar,
--   20261031160300 app_state_lesbar) :
--   -- die fünf Funktionen aus den genannten Dateien neu einspielen
--   -- (create or replace, ihre Abschnitte), dann :
--   drop function if exists public.aktuelle_rollen_enum();
--   drop index if exists public.role_permissions_permission_rolle_idx;
-- =============================================================================

-- ① ---------------------------------------------------------------------------
create index if not exists role_permissions_permission_rolle_idx
  on public.role_permissions (permission, rolle);

-- ② ---------------------------------------------------------------------------
do $do$
begin
  if not (to_regprocedure('public.rollen_von(uuid)') is not null
      and (position('public.rollen_von(auth.uid())' in coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.aktuelle_rollen()')), '')) > 0
           or position('''josan.rollen''' in coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.aktuelle_rollen()')), '')) > 0)) then
    raise notice 'PERF 03.11 : aktuelle_rollen unveraendert (diese Welt traegt nicht die Prod-Fassung)';
    return;
  end if;
  execute $fn$
create or replace function public.aktuelle_rollen()
returns text[]
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_uid  uuid := auth.uid();
  v_sig  text;
  v_memo text := current_setting('josan.rollen', true);
  v_out  text[];
begin
  -- Die Signatur : wer (auth.uid), welcher JWT (der ganze Text), und die
  -- FASSUNG der beiden Zeilen, die rollen_von liest (ctid + xmin : jede
  -- Änderung, auch in derselben Transaktion, schreibt eine neue Fassung).
  select md5(coalesce(v_uid::text, '-') || '|'
             || coalesce(current_setting('request.jwt.claims', true), '') || '|'
             || coalesce((select p.ctid::text || p.xmin::text from public.profiles p where p.id = v_uid), '-') || '|'
             || coalesce((select c.ctid::text || c.xmin::text from public.app_config c
                           where c.key = 'rechte_nur_aktives_profil'), '-'))
    into v_sig;
  if v_memo is not null and left(v_memo, 33) = v_sig || '|' then
    return substr(v_memo, 34)::text[];
  end if;
  -- wörtlich 20261028030000 :
  v_out := public.rollen_von(v_uid);
  if v_out is null then
    v_out := coalesce(array_remove(array[public.jwt_rolle()], null), '{}');
  end if;
  perform set_config('josan.rollen', v_sig || '|' || v_out::text, true);
  return v_out;
end;
$$
$fn$;
end
$do$;
revoke all on function public.aktuelle_rollen() from public, anon;
grant execute on function public.aktuelle_rollen() to authenticated, service_role;

-- ④ ---------------------------------------------------------------------------
create or replace function public.aktuelle_rollen_enum()
returns public.rolle[]
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_r text[] := public.aktuelle_rollen();
begin
  return array(select e from unnest(enum_range(null::public.rolle)) e where e::text = any (v_r));
end;
$$;
revoke all on function public.aktuelle_rollen_enum() from public, anon;
grant execute on function public.aktuelle_rollen_enum() to authenticated, service_role;
comment on function public.aktuelle_rollen_enum() is
  'PERF 03.11.2026 : aktuelle_rollen() als public.rolle[] (nur Enum-Werte) — Vergleich ohne Cast, über den Index.';

do $do$
begin
  if not (position('any (public.aktuelle_rollen())' in coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.authorize(text)')), '')) > 0
      or position('aktuelle_rollen_enum()' in coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.authorize(text)')), '')) > 0) then
    raise notice 'PERF 03.11 : authorize unveraendert (diese Welt traegt nicht die Prod-Fassung)';
    return;
  end if;
  execute $fn$
create or replace function public.authorize(p_permission text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_r public.rolle[] := public.aktuelle_rollen_enum();
begin
  return exists (
    select 1
      from public.role_permissions rp
     where rp.permission = p_permission
       and rp.rolle = any (v_r));
end;
$$
$fn$;
end
$do$;
grant execute on function public.authorize(text) to authenticated, service_role;

do $do$
begin
  if not (position('v_rollen := public.aktuelle_rollen();' in coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.app_state_ma_sitzung()')), '')) > 0
      or position('v_rollen := public.aktuelle_rollen_enum();' in coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.app_state_ma_sitzung()')), '')) > 0) then
    raise notice 'PERF 03.11 : app_state_ma_sitzung unveraendert (diese Welt traegt nicht die Prod-Fassung)';
    return;
  end if;
  execute $fn$
create or replace function public.app_state_ma_sitzung()
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_claims text := coalesce(current_setting('request.jwt.claims', true), '');
  v_rollen public.rolle[];
begin
  if v_claims = '' then return false; end if;
  if coalesce(v_claims::jsonb ->> 'role', '') = 'service_role' then return false; end if;
  -- EXT-13 : une fois, pas une par ligne de role_permissions (PERF : sans cast, par le PK)
  v_rollen := public.aktuelle_rollen_enum();
  return not exists (select 1 from public.role_permissions rp
                      where rp.rolle = any (v_rollen));
end $$
$fn$;
end
$do$;
revoke all on function public.app_state_ma_sitzung() from public, anon, authenticated;

-- ⑤ ---------------------------------------------------------------------------
do $do$
begin
  if not (to_regprocedure('public.app_state_matrix_urteil(text)') is not null and to_regprocedure('public.app_state_luecken_urteil(text)') is not null and to_regprocedure('public.app_state_feld_oeffnet(text)') is not null
      and position('schreiben.lohnkosten_ablage' in coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.app_state_schreibbar(text)')), '')) > 0) then
    raise notice 'PERF 03.11 : app_state_schreibbar unveraendert (diese Welt traegt nicht die Prod-Fassung)';
    return;
  end if;
  execute $fn$
create or replace function public.app_state_schreibbar(p_key text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_gk text := public.app_state_grundschluessel(p_key);
  v_u  boolean;
begin
  if v_gk = 'app:ui' then return public.authorize('anzeige.write'); end if;
  if v_gk = 'state:verwaltung' then return public.authorize('verwaltung.write'); end if;
  if v_gk = 'state:lohnklaerung' then
    return public.authorize('lohn.write') or public.authorize('lohnklaerung.antworten');
  end if;
  if v_gk = 'state:woerterbuch' then return public.authorize('woerterbuch.write'); end if;
  -- 27.10.2026 R3.3 Inhaber-Entscheid : l'agrégat Lohnkosten par son droit nommé.
  if v_gk = 'state:lohnkosten' then return public.authorize('schreiben.lohnkosten_ablage'); end if;
  if public.app_state_ist_lohn(p_key) then return public.authorize('lohn.write'); end if;
  v_u := public.app_state_matrix_urteil(p_key);
  if v_u is not null then return v_u or public.app_state_feld_oeffnet(p_key); end if;
  -- 27.10.2026 (rebase sur R3.1) : la branche des lacunes (20261027110000) reste.
  v_u := public.app_state_luecken_urteil(p_key);
  if v_u is not null then return v_u or public.app_state_feld_oeffnet(p_key); end if;
  return public.app_state_lesbar(p_key);
end;
$$
$fn$;
end
$do$;
grant execute on function public.app_state_schreibbar(text) to authenticated, service_role;

do $do$
begin
  if not (to_regprocedure('public.app_state_ma_lese_urteil(text)') is not null and to_regprocedure('public.app_state_lese_urteil(text)') is not null and to_regprocedure('public.c15_tuer_zu(text)') is not null and to_regprocedure('public.app_state_lohn_enger(text)') is not null
      and position('rentabilitaet.select' in coalesce((select prosrc from pg_proc where oid = to_regprocedure('public.app_state_lesbar(text)')), '')) > 0) then
    raise notice 'PERF 03.11 : app_state_lesbar unveraendert (diese Welt traegt nicht die Prod-Fassung)';
    return;
  end if;
  execute $fn$
create or replace function public.app_state_lesbar(p_key text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select case when public.c15_tuer_zu('e20') and public.app_state_grundschluessel(p_key) = 'state:finanzen'
                   then public.authorize('rentabilitaet.select')
                    and coalesce(public.app_state_ma_lese_urteil(p_key),
                                 public.app_state_lese_urteil(p_key), true)
              when public.app_state_grundschluessel(p_key) = 'state:lohnsaetze'
                   then public.authorize('lohnsatz.select') and public.app_state_lohn_enger(p_key)
              when public.app_state_grundschluessel(p_key) = 'state:lohnkosten'
                   then public.authorize('lohn.select') or public.authorize('personalkosten.select')
              when public.app_state_ist_lohn(p_key)
                   then public.authorize('lohn.select') and public.app_state_lohn_enger(p_key)
              when public.app_state_ist_personal(p_key) then public.authorize('personal.select')
              -- r35 : die MA-Sitzung liest ihre Projektion (app_state_eigen_lesen) ; sonst das
              -- Leseurteil ; sonst offen. PERF 03.11 : vorher « when X is not null then X » je
              -- Urteil (jedes ZWEIMAL gerechnet) — coalesce hält am ersten Nicht-NULL an : gleiches
              -- Urteil, jedes Teilurteil höchstens EINMAL.
              else coalesce(public.app_state_ma_lese_urteil(p_key),
                            public.app_state_lese_urteil(p_key), true) end;
$$
$fn$;
end
$do$;
grant execute on function public.app_state_lesbar(text) to authenticated, service_role;
