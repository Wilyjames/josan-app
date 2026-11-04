-- =============================================================================
-- AUDIT 04.11.2026 · AUD-BACK-G6-020 — app_state_datei_meta LIEST DEN GANZEN
-- BASE64-WERT ALS JSONB, UM DEN NAMEN ZU FINDEN.
-- =============================================================================
-- BEFUND (Staging, pg_stat_statements) : 3 Aufrufe, Ø 1 921 ms, max 2 115 ms.
--  251 Pièces file:% = 36 MB in app_state ; der Körper (20261030390000:39)
--  macht `s.value::jsonb` für jede Pièce — bis 3,4 MB data-URL je Wert werden
--  geparst, um name / type / sha256 und die Länge von data zu lesen.
--
-- WAS : derselbe Vertrag (key, name, typ, groesse, sha256 ; SECURITY INVOKER,
--  200 Schlüssel, die RLS von app_state entscheidet). Neu :
--  public.audit_g6_datei_kopf(text) schneidet den Inhalt von "data" heraus,
--  BEVOR geparst wird — auf den OCTETS (textsend / position / substring auf
--  bytea : ohne das zeichenweise Zählen von substr(text, n), das bei 2 MB
--  teurer war als das jsonb selbst — gemessen). Nur der Rest (einige hundert
--  Octets) wird jsonb. Eine data-URL trägt weder '"' noch '\' und ist ASCII :
--  groesse = Octets = Zeichen = length(wert ->> 'data') wie bisher. Steht
--  "data" nicht oben im Objekt (ein anderes Feld hiess so, ein Sonderzeichen
--  im Inhalt, eine andere Form), fällt die Zeile auf das alte volle Parsen
--  zurück : das Ergebnis ist immer dasselbe (Bank ①).
--
-- NICHT GEÄNDERT : Signatur, Rechte, Rückgabe, Client (src/supabase.js:970).
--
-- ROLLBACK : die Fassung aus 20261030390000_ext32_datei_meta.sql erneut einspielen ;
--   drop function if exists public.audit_g6_datei_kopf(text);
-- Bank : src/__tests__/audit-g6/g6-datei-meta-pglite.test.js
-- =============================================================================

create or replace function public.audit_g6_datei_kopf(p_wert text, out wert jsonb, out laenge bigint)
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  x    bytea;
  a    int;
  rest bytea;
  l    int;
  k    jsonb;
begin
  x := textsend(p_wert);
  a := position('\x2264617461223a22'::bytea in x);   -- "data":"
  if a > 0 then
    rest := substring(x from a + 8);
    l := position('\x22'::bytea in rest) - 1;        -- das schliessende "
    if l >= 0 and position('\x5c'::bytea in substring(rest from 1 for l)) = 0 then   -- kein \ im Inhalt
      begin
        k := convert_from(substring(x from 1 for a + 7) || substring(rest from l + 1), 'UTF8')::jsonb;
      exception when others then k := null;
      end;
      if jsonb_typeof(k) = 'object' and k ->> 'data' = '' then
        wert := k; laenge := l;
        return;
      end if;
    end if;
  end if;
  wert := p_wert::jsonb;
  laenge := length(wert ->> 'data');
end $$;
revoke all on function public.audit_g6_datei_kopf(text) from public, anon;
grant execute on function public.audit_g6_datei_kopf(text) to authenticated, service_role;

create or replace function public.app_state_datei_meta(p_keys text[])
returns table (key text, name text, typ text, groesse bigint, sha256 text)
language sql
stable
security invoker
set search_path = public, pg_temp
as $$
  select s.key, j.wert ->> 'name', j.wert ->> 'type', j.laenge, j.wert ->> 'sha256'
    from public.app_state s
   cross join lateral public.audit_g6_datei_kopf(s.value) j
   where s.key = any ((coalesce(p_keys, '{}'::text[]))[1:200])
     and s.key like 'file:%'
     and s.value is not null
     and jsonb_typeof(j.wert) = 'object';
$$;

comment on function public.app_state_datei_meta(text[]) is
  'EXT-32 (28.10.2026, audit P08) : métadonnées des pièces file:% (name, type, longueur, sha256) sans les octets. '
  'SECURITY INVOKER : la RLS de app_state (app_state_lesbar) décide, comme pour un GET. 200 clés au plus. '
  'AUD-BACK-G6-020 (04.11.2026) : data est découpé (octets) avant le parsing jsonb.';
revoke all on function public.app_state_datei_meta(text[]) from public, anon;
grant execute on function public.app_state_datei_meta(text[]) to authenticated, service_role;
