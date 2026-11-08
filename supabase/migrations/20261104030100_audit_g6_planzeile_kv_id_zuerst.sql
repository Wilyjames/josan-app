-- =============================================================================
-- AUDIT 04.11.2026 · AUD-BACK-G6-003 — DIE PLANZEILE ZEIGT AUF DIE AUSGETRETENE
-- NAMENSGLEICHE STATT AUF DIE FICHE IHRER kv_id.
-- =============================================================================
-- BEFUND (Staging, nur lesend) : 20 schicht_zeilen.gemeldet_mitarbeiter_id und
--  20 abgerechnet_mitarbeiter_id ≠ Fiche ihrer kv_id — alle auf eine Zeile
--  aktiv = false GLEICHEN NAMENS (6 Personen, 26.10–01.11) ; 38 Zeilen mit
--  bekannter kv_id und uuid NULL. Stunden und Lohn hängen an der falschen
--  Person. Ursache : plan_woche_schreiben_kern (20261103120600:388-395) und
--  uebernahme_plan_woche (20261011140000:341-348, 595-600) lösen NUR über den
--  Namen auf — `… namens_schluessel(m.name) = … and m.deleted_at is null
--  limit 1` : ohne kv_id (v_pz ->> 4 / ->> 5), ohne aktiv, ohne Ordnung.
--
-- WAS :
--  ① public.plan_zeile_ma_aufloesen(p_kv_id, p_name) : ZUERST die kv_id (dieselbe
--     Verknüpfung wie mitarbeiter_profil_link_trg : source_key = kv_id, 'ma:' ||
--     kv_id, id::text) ; sonst der Name — die EINE aktive Fiche dieses Namens ;
--     keine aktive : die eine (ausgetretene) Fiche dieses Namens (vergangene
--     Wochen) ; mehrdeutig → NULL statt einer zufälligen (limit 1).
--  ② die beiden Funktionen werden aus ihrer GELTENDEN Fassung umgeschrieben
--     (pg_get_functiondef, nur die zwei Unterabfragen ; Marke aud_g6_003) — der
--     übrige Körper (Lose kollision/cpu/w1h) bleibt Wort für Wort.
--
-- NICHT GEÄNDERT : keine bestehende Zeile (Nachzug vorbereitet, NICHT ausgeführt :
--  20261104030200, audit_g6_planzeilen_ma_nachziehen) ; keine Policy, kein Recht.
--
-- ROLLBACK : die Fassungen aus 20261103120600 (plan_woche_schreiben_kern) und
--  20261011140000 (uebernahme_plan_woche) erneut einspielen ;
--  drop function if exists public.plan_zeile_ma_aufloesen(text, text);
-- Bank : src/__tests__/audit-g6/g6-planzeile-kv-id-pglite.test.js
-- =============================================================================

create or replace function public.plan_zeile_ma_aufloesen(p_kv_id text, p_name text)
returns uuid
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  with k as (select nullif(btrim(coalesce(p_kv_id, '')), '') kv, nullif(btrim(coalesce(p_name, '')), '') name)
  select coalesce(
    (select m.id from public.mitarbeiter m, k
      where k.kv is not null and m.deleted_at is null
        and (m.source_key = k.kv or m.source_key = 'ma:' || k.kv or m.id::text = k.kv)
      order by (m.source_key = k.kv) desc, m.created_at limit 1),
    (select case
              when count(*) filter (where coalesce(m.aktiv, true)) = 1
                then (array_agg(m.id) filter (where coalesce(m.aktiv, true)))[1]
              when count(*) filter (where coalesce(m.aktiv, true)) = 0 and count(*) = 1
                then (array_agg(m.id))[1]
            end
       from public.mitarbeiter m, k
      where k.name is not null and m.deleted_at is null
        and public.namens_schluessel(m.name) = public.namens_schluessel(k.name)))
$$;
revoke all on function public.plan_zeile_ma_aufloesen(text, text) from public, anon, authenticated;
grant execute on function public.plan_zeile_ma_aufloesen(text, text) to service_role;
comment on function public.plan_zeile_ma_aufloesen(text, text) is
  'AUD-BACK-G6-003 (04.11.2026) : Fiche einer Planzeile — kv_id zuerst, dann der eindeutige (aktive) Name, sonst NULL.';

do $$
declare
  v_fn   text;
  v_def  text;
  v_neu  text;
  -- die Unterabfrage, mit oder ohne vorangestellte Leer-Prüfung des Namens
  v_muster constant text :=
    '\(select m\.id from public\.mitarbeiter m\s+where (nullif\(btrim\(coalesce\(v_pz ->> %s, ''''\)\), ''''\) is not null\s+and )?public\.namens_schluessel\(m\.name\) = public\.namens_schluessel\(v_pz ->> %s\)\s+and m\.deleted_at is null limit 1\)';
begin
  foreach v_fn in array array['plan_woche_schreiben_kern(text,jsonb,jsonb)', 'uebernahme_plan_woche(text)'] loop
    if to_regprocedure('public.' || v_fn) is null then
      raise notice 'AUD-BACK-G6-003 : % fehlt — übersprungen', v_fn;
      continue;
    end if;
    v_def := pg_get_functiondef(('public.' || v_fn)::regprocedure);
    if position('aud_g6_003' in v_def) > 0 then continue; end if;   -- schon umgeschrieben (rejouiert)
    v_neu := regexp_replace(v_def, format(v_muster, 1, 1),
               'public.plan_zeile_ma_aufloesen(v_pz ->> 4, v_pz ->> 1) /* aud_g6_003 */', 'g');
    v_neu := regexp_replace(v_neu, format(v_muster, 2, 2),
               'public.plan_zeile_ma_aufloesen(v_pz ->> 5, v_pz ->> 2) /* aud_g6_003 */', 'g');
    if v_neu = v_def or v_neu ~ 'namens_schluessel\(m\.name\) = public\.namens_schluessel\(v_pz ->> [12]\)' then
      raise exception 'AUD-BACK-G6-003 : die Namensauflösung in % hat nicht die erwartete Form — nichts geändert', v_fn;
    end if;
    execute v_neu;
  end loop;
end $$;
