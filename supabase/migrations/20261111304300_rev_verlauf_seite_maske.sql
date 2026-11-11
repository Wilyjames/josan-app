-- ============================================================================
--  20261111304300 · rev-verlauf-1111 · verlauf_seite, verlauf_richtigstellungen, verlauf_zu_refs : greffe des masques de 20261111304000
--  Décision n° 26 du coordinateur (11.11.2026, sur ordre de Wilfrid) — numéros donnés par le
--  coordinateur (304000 H1, 304100 H2, 304200, 304300 verlauf_seite). NON POSÉE : staging d'abord,
--  interrupteur read_from["verlauf:lohnsatz_maske"] = "an" ensuite (runbook :
--  docs/schalter/verlauf-lohnsatz-maske.md). Interrupteur ABSENT = AUS = comportement d'aujourd'hui,
--  octet pour octet (banc src/modules/verlauf/__tests__/n26-lohnsatz-maske-entwurf-pglite.test.js ①).
--  Idempotente ; aucune donnée touchée ; fonctions redéfinies depuis leur DERNIÈRE définition.
-- ============================================================================

-- 3 · la greffe dans chaque RPC du journal ------------------------------------------------
-- Toute fonction de `public` qui porte le masque d'aujourd'hui (verlauf_seite, verlauf_richtigstellungen,
-- verlauf_zu_refs, …) le reçoit à la place, dans les DEUX branches (v_euro / $n de l'EXECUTE).
do $do$
declare
  r      record;
  v_def  text;
  v_neu  text;
  v_wert constant text := $re$case when (\S+) or coalesce\(l\.aktion, ''\) not in \('buero_kondition', 'buero_kondition_entfernt'\) then l\.(vorher|nachher)\s+else public\.verlauf_ohne_fixgehalt\(l\.\2\) end$re$;
  v_det  constant text := $re$case when (\S+) or coalesce\(jsonb_typeof\(l\.payload -> 'details'\), 'null'\) not in \('object', 'array'\) then l\.payload -> 'details'\s+else public\.verlauf_ohne_betraege\(l\.payload -> 'details'\) end$re$;
  v_n    int := 0;
begin
  for r in select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname = 'public' and p.prosrc like '%verlauf_ohne_fixgehalt(l.%' loop
    v_def := pg_get_functiondef(r.oid);
    v_neu := regexp_replace(v_def, v_wert, $r$public.verlauf_wert_maske(l.aktion, l.\2, l.payload, \1, '\2')$r$, 'g');
    v_neu := regexp_replace(v_neu, v_det, $r$public.verlauf_details_maske(l.aktion, l.payload, \1)$r$, 'g');
    if position('verlauf_ohne_fixgehalt(l.' in v_neu) > 0 or position('verlauf_ohne_betraege(l.' in v_neu) > 0 then
      raise exception 'rev-verlauf n° 26 : % — masque d''aujourd''hui reconnu en partie seulement', r.oid::regprocedure using errcode = 'P0001';
    end if;
    execute v_neu;
    v_n := v_n + 1;
  end loop;
  if v_n = 0 and not exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                              where n.nspname = 'public' and p.prosrc like '%verlauf_wert_maske(l.%') then
    raise exception 'rev-verlauf n° 26 : aucune RPC du journal trouvée' using errcode = 'P0001';
  end if;
end
$do$;
