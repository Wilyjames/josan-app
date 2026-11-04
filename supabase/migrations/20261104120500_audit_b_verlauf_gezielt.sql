-- =============================================================================
-- AUDIT 04.11.2026 · LOT B · AUD-D08-421 — DAS ENCART « ERFAHRUNG » DES LN
-- LAS DIE GANZE FENSTER-HÄLFTE DES VERLAUFS (≈ 20 × verlauf_seite, ≈ 1 Mo).
-- =============================================================================
-- BEFUND (g3b, Staging) : die Wahl einer Baustelle im LN-Postfach = 20 ×
--  rpc/verlauf_seite ≈ 1 Mo. Ursache : src/lib/erfahrung/lesen.js:69
--  erfahrungsQuellenLesen → verlaufListe() (die ganze Fenster-Hälfte, Seite
--  für Seite, src/lib/verlaufTabelle.js tabelleLesenRoh) ; die Leser des
--  Encarts nehmen davon nur die geschlossenen Aktions-Codes
--  (ARCHIV_AKTIONEN, src/lib/erfahrung/lesen.js:95) und die ids, die die
--  Lehren zitieren — dieselbe Auswahl, die das Archiv seit W2 P16 schon
--  gezielt liest (verlaufArchivGezielt).
--
-- WAS : public.verlauf_gezielt(p_aktionen, p_ids, p_von, p_bis, p_max) —
--  SECURITY INVOKER : sie blättert SERVERSEITIG durch public.verlauf_seite
--  (dieselbe Leseregel, Wort für Wort, denn sie IST verlauf_seite : Rechte,
--  Masken der Beträge/Fixgehalt, eigene Zeilen des MA) und gibt nur die
--  Zeilen zurück, deren aktion in p_aktionen oder deren id in p_ids steht.
--  Antwort { zeilen: [...], abgeschnitten } (abgeschnitten, wenn p_max
--  Zeilen GELESEN wurden, wie TABELLE_LESE_MAX im Client). Eine Anfrage statt
--  zwanzig ; nur die passenden Zeilen über das Netz.
--
-- NICHT GEÄNDERT : verlauf_seite, event_log, keine Policy, kein Recht ; der
--  Client fällt bei fehlender Tür (PGRST202/42883) auf die heutige Lesung
--  zurück und filtert dort genauso.
--
-- ROLLBACK : drop function if exists public.verlauf_gezielt(text[], text[], timestamptz, timestamptz, integer);
-- Bank : src/__tests__/audit-b/b-verlauf-gezielt-pglite.test.js
-- =============================================================================
create or replace function public.verlauf_gezielt(
  p_aktionen text[] default '{}', p_ids text[] default '{}',
  p_von timestamptz default null, p_bis timestamptz default null, p_max integer default 5000)
returns jsonb
language plpgsql
stable
security invoker
set search_path = public, pg_temp
as $$
declare
  v_akt    text[] := coalesce(p_aktionen, '{}');
  v_ids    text[] := coalesce(p_ids, '{}');
  v_max    int := least(greatest(coalesce(p_max, 5000), 1), 50000);
  v_gelesen int := 0;
  v_n      int;
  v_vor_am timestamptz;
  v_vor_id bigint;
  v_aus    jsonb := '[]'::jsonb;
  v_seite  jsonb;
  v_limit  int;
begin
  if cardinality(v_akt) > 200 or cardinality(v_ids) > 5000 then
    raise exception 'verlauf_gezielt : au plus 200 actions et 5000 ids' using errcode = '22023';
  end if;
  if cardinality(v_akt) = 0 and cardinality(v_ids) = 0 then
    return jsonb_build_object('zeilen', '[]'::jsonb, 'abgeschnitten', false);
  end if;
  loop
    v_limit := least(500, v_max - v_gelesen);
    if v_limit <= 0 then
      return jsonb_build_object('zeilen', v_aus, 'abgeschnitten', true);
    end if;
    select coalesce(jsonb_agg(to_jsonb(s) order by s.ts desc, s.server_id desc), '[]'::jsonb), count(*)
      into v_seite, v_n
      from public.verlauf_seite(null, p_von, p_bis, null, v_vor_am, v_vor_id, v_limit) s;
    v_gelesen := v_gelesen + v_n;
    v_aus := v_aus || coalesce((select jsonb_agg(z.value order by z.n)
                                  from jsonb_array_elements(v_seite) with ordinality z(value, n)
                                 where z.value ->> 'aktion' = any (v_akt) or z.value ->> 'id' = any (v_ids)), '[]'::jsonb);
    if v_n < v_limit then
      return jsonb_build_object('zeilen', v_aus, 'abgeschnitten', false);
    end if;
    v_vor_am := (v_seite -> (v_n - 1) ->> 'ts')::timestamptz;
    v_vor_id := (v_seite -> (v_n - 1) ->> 'server_id')::bigint;
  end loop;
end $$;
revoke all on function public.verlauf_gezielt(text[], text[], timestamptz, timestamptz, integer) from public, anon;
grant execute on function public.verlauf_gezielt(text[], text[], timestamptz, timestamptz, integer) to authenticated, service_role;
comment on function public.verlauf_gezielt(text[], text[], timestamptz, timestamptz, integer) is
  'AUD-D08-421 (04.11.2026) : die Zeilen von verlauf_seite (gleiche Leseregel, serverseitig geblättert), deren aktion oder id gesucht ist ; { zeilen, abgeschnitten }.';
