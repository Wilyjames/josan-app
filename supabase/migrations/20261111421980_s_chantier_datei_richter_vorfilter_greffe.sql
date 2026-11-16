-- =============================================================================
-- M2.s-chantier / M2.chef-serveur 11.11.2026 — dat-05 / dat-06 (S-CHANTIER-21, -24, -26),
-- TEIL 2 : die vier Datei-Richter bekommen den Vorfilter aus 20261111421970 — GEPFROPFT
-- auf den GELTENDEN Körper (pg_get_functiondef), Motiv für Motiv, NICHT neu geschrieben.
-- So bleiben die Korrekturen von Lot L (111900 : Personalakte-Datei folgt der Zeile ;
-- 111940 : Namensrückfall nur bei eindeutigem Namen) und jede spätere Fassung erhalten
-- (A.mig §11.15 : l10 ②, l13 ②③⑥).
-- =============================================================================
-- WAS (KEIN Urteil ändert sich, kein Schalter) : in jedem Richter wird jede Zeile
--    select <blob> into <var> from public.app_state … where … = '<quelle>';
--  zu
--    if coalesce(<prüfer>(<quelle>, <id>), true) then <dieselbe Zeile> else <var> := null; end if;
--  · app_state_datei_urteil      : state:lohn, state:dokumentationen    (prüfer kommt_vor, Text)
--  · app_state_datei_gesundheit  : state:antraege, state:personalakte    (prüfer kommt_vor, Text)
--  · app_state_ma_lese_datei     : state:antraege, state:personalakte    (prüfer kommt_vor_wert, jsonb)
--  · app_state_ma_datei          : state:ln, state:qualis, state:antraege (prüfer kommt_vor_wert, jsonb)
--  Warum gleich : false heißt « die Id steht sicher nicht im Blob » ; heute ergäbe der Blob
--  dann strpos = 0 bzw. keinen jsonb-Treffer — v_text / v_j := null ergibt genau dasselbe.
--  null (unbekannt) liest den Blob wie heute. Ein ungültiger Blob : kommt_vor_wert sagt nie
--  false (json_ok), die heutige Ausnahme bleibt.
--  Signaturen, Attribute, Grants : unverändert (create or replace aus pg_get_functiondef).
-- PFROPFEN : fehlt ein Motiv und ist es noch nicht gepfropft, bricht die Migration ab (kein
--  stilles Nichts). Schon gepfropft : übersprungen (rejouable).
-- RECHTE : unverändert. SPERRE : keine (create or replace function). Daten : keine.
-- ROLLBACK : die vier Funktionen aus pg_get_functiondef ohne die Zeilen « 421980 » (oder die
--  Fassung davor, Lot L 111940 / lohndroits 153100).
-- Bank : src/__tests__/m2-s-chantier/datei-vorkommen-pglite.test.js,
--        datei-ma-vorkommen-pglite.test.js, datei-ma-datei-vorkommen-pglite.test.js
-- =============================================================================

do $greffe$
declare
  g record;
  v_def text;
  v_neu text;
  v_n int;
begin
  for g in
    select * from (values
      (1, 'public.app_state_datei_urteil(text)', 'app_state_datei_kommt_vor', 'v_vor || ''state:lohn''', 'v_id', 'v_text',
          'select a.value into v_text from public.app_state a where a.key = v_vor || ''state:lohn'';'),
      (2, 'public.app_state_datei_urteil(text)', 'app_state_datei_kommt_vor', 'v_vor || ''state:dokumentationen''', 'v_id', 'v_text',
          'select a.value into v_text from public.app_state a where a.key = v_vor || ''state:dokumentationen'';'),
      (3, 'public.app_state_datei_gesundheit(text)', 'app_state_datei_kommt_vor', 'v_vor || ''state:antraege''', 'v_id', 'v_text',
          'select a.value into v_text from public.app_state a where a.key = v_vor || ''state:antraege'';'),
      (4, 'public.app_state_datei_gesundheit(text)', 'app_state_datei_kommt_vor', 'v_vor || ''state:personalakte''', 'v_id', 'v_text',
          'select a.value into v_text from public.app_state a where a.key = v_vor || ''state:personalakte'';'),
      (5, 'public.app_state_ma_lese_datei(text)', 'app_state_datei_kommt_vor_wert', 'v_vor || ''state:antraege''', 'v_id', 'v_j',
          'select a.value::jsonb into v_j from public.app_state a where a.key = v_vor || ''state:antraege'';'),
      (6, 'public.app_state_ma_lese_datei(text)', 'app_state_datei_kommt_vor_wert', 'v_vor || ''state:personalakte''', 'v_id', 'v_j',
          'select a.value::jsonb into v_j from public.app_state a where a.key = v_vor || ''state:personalakte'';'),
      (7, 'public.app_state_ma_datei(text,boolean,text,text)', 'app_state_datei_kommt_vor_wert', '''state:ln''', 'v_fid', 'v_j',
          'select s.value::jsonb into v_j from public.app_state s where s.key = ''state:ln'';'),
      (8, 'public.app_state_ma_datei(text,boolean,text,text)', 'app_state_datei_kommt_vor_wert', '''state:qualis''', 'v_fid', 'v_j',
          'select s.value::jsonb into v_j from public.app_state s where s.key = ''state:qualis'';'),
      (9, 'public.app_state_ma_datei(text,boolean,text,text)', 'app_state_datei_kommt_vor_wert', '''state:antraege''', 'v_fid', 'v_j',
          'select s.value::jsonb into v_j from public.app_state s where s.key = ''state:antraege'';')
    ) t(nr, fn, pruefer, quelle, id, var, motiv)
    order by nr
  loop
    v_def := pg_get_functiondef(g.fn::regprocedure);
    v_neu := format('/* 421980 */ if coalesce(public.%s(%s, %s), true) then %s else %s := null; end if;',
                    g.pruefer, g.quelle, g.id, g.motiv, g.var);
    if strpos(v_def, v_neu) > 0 then
      continue;   -- schon gepfropft
    end if;
    v_n := (length(v_def) - length(replace(v_def, g.motiv, ''))) / length(g.motiv);
    if v_n <> 1 then
      raise exception '421980 : Motiv % in % gefunden : % Mal (erwartet 1) — Körper geändert, Pfropfen neu prüfen', g.nr, g.fn, v_n;
    end if;
    execute replace(v_def, g.motiv, v_neu);
  end loop;
end
$greffe$;
