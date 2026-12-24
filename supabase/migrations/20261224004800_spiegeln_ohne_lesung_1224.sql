-- =============================================================================
-- 20261224004800 · SRV2 (24.12.2026, compte 4) — « MEIN ZWILLING » S'OUVRE SANS LA LECTURE DONT LA RÉPONSE ÉTAIT JETÉE.
-- ÉCRITE SEULEMENT : COORD la pose. AUCUN DROIT NE CHANGE.
--
-- CONSTAT : zwilling_mein_zwilling_spiegeln appelait tagesbericht_mein_zwilling_lesen en entier, seulement pour ses deux refus ; la réponse
--   était jetée, et l'écran la relisait juste après.
-- CORRECTIF : les deux mêmes refus, dans le même ordre (tagesbericht_konto, puis la clé zwilling:mein_zwilling_1205).
-- INVERSE : supabase/rollback/20261224004800_spiegeln_ohne_lesung_1224_inverse.sql
-- BANC : src/__tests__/audit-serveur-1224/spiegeln-ohne-lesung-pglite.test.js
-- =============================================================================
do $do$
declare
  r record; v_def text; v_n int; v_oid oid;
begin
  for r in select * from (values
    (1, 'public.zwilling_mein_zwilling_spiegeln()', '20261224004800',
     $q$  perform public.tagesbericht_mein_zwilling_lesen();$q$,
     $q$  -- 20261224004800 : les deux refus de tagesbericht_mein_zwilling_lesen, dans leur ordre, sans la lecture entière dont la réponse était jetée
  perform public.tagesbericht_konto();
  if not coalesce((select c.value ->> 'zwilling:mein_zwilling_1205' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Mein digitaler Zwilling ist ausgeschaltet' using errcode = '55000';
  end if;$q$)
  ) w(nr, f, marke, alt, neu) order by nr loop
    v_oid := to_regprocedure(r.f);
    if v_oid is null then raise notice '20261224004800 : % fehlt, nichts zu tun', r.f; continue; end if;
    v_def := replace(pg_get_functiondef(v_oid), E'\r', '');
    if position(r.marke in v_def) > 0 then continue; end if;
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise exception '20261224004800 : Anker % : % mal gefunden (erwartet : 1) in %', r.nr, v_n, r.f; end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$do$;
