-- =============================================================================
-- 20261223150100 · C2-EINSTELLEN K2 (23.12.2026, compte 2) — DEUX CLOCHES DU SERVEUR NOMMENT UN ÉCRAN QUI EXISTE.
-- ÉCRITE SEULEMENT : COORD2 la pose.
-- CONSTAT : « Check-in fehlt » (20261214140100) part à l'Einsatzleitung avec { view: "dispo" }, la Sammelmeldung (20261216300000) avec
--   { view: "notifications" } : aucun écran ne porte ces noms, le clic tombait sur Finanzen ou Monat (74 et 51 clics possibles en 30 jours).
-- CORRECTIF : « dispo » → « durchfuehrung », avec la semaine et le Kasten de la Schicht ; « notifications » → « todos ».
--   Une seule expression change dans chaque fonction ; le reste de son corps est repris de la base, au caractère.
-- CE QUI NE CHANGE PAS : qui reçoit, quand, le texte, les droits, les lignes déjà écrites (l'app les comprend : notifications/glockeWeg.js).
-- INVERSE : supabase/rollback/20261223150100_glocke_ziele_1223_inverse.sql. Rejouable. Aucune table, aucune donnée.
-- CONTRÔLE (deux fois « true ») :
--   select strpos(pg_get_functiondef('public.autopilot_terrain_1214_lauf_b(timestamptz)'::regprocedure), '/* 150100 */') > 0,
--          strpos(pg_get_functiondef('public.signale_v2_digest_zustellen()'::regprocedure), '{"view":"todos"}') > 0;
-- BANC : src/__tests__/c2-einstellen-1223/glocke-ziele-pglite.test.js
-- =============================================================================
do $greffe$
declare
  r record;
  v_def text;
begin
  for r in select * from (values
      ('public.autopilot_terrain_1214_lauf_b(timestamptz)',
       $a$jsonb_build_object('view', case when v_ziel = 'sakra' then 'heute' else 'dispo' end)$a$,
       $n$case when v_ziel = 'sakra' then jsonb_build_object('view', 'heute') else jsonb_build_object('view', 'durchfuehrung', 'weekTag', (regexp_match(r.zref, '^(.+):\d+:\d+:[^:]+$'))[1], 'bi', (regexp_match(r.zref, ':(\d+):\d+:[^:]+$'))[1]::int) end /* 150100 */$n$),
      ('public.signale_v2_digest_zustellen()', $a$'{"view":"notifications"}'::jsonb$a$, $n$'{"view":"todos"}'::jsonb$n$)) x(fn, alt, neu)
  loop
    if to_regprocedure(r.fn) is null then raise exception '20261223150100 : % fehlt', r.fn using errcode = 'P0001'; end if;
    v_def := pg_get_functiondef(to_regprocedure(r.fn));
    if strpos(v_def, r.neu) > 0 then continue; end if;   -- déjà posée
    if (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt) <> 1 then
      raise exception '20261223150100 : unbekannte Fassung von %, nichts geändert', r.fn using errcode = 'P0001';
    end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$greffe$;
