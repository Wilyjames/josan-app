-- ============================================================
--  INVERSE de 20261219681900_v2_signal_kreislauf_1219 (K-R4) : retire le déclencheur « qui » et sa fonction, puis les huit
--  colonnes « qui » par état. Le déclencheur des dates (v2_signal_marken_vorwaerts, 20261218595400 F39 B2) n'a jamais été
--  touché : il reste tel quel. Dates, marques et geaendert_von restent (table R4 intacte).
-- ============================================================
drop trigger if exists trg_v2_signal_marken_wer on public.v2_signal_marken;
drop function if exists public.v2_signal_marken_wer();

alter table public.v2_signal_marken
  drop column if exists gelesen_von, drop column if exists gelesen_ma,
  drop column if exists uebernommen_von, drop column if exists uebernommen_ma,
  drop column if exists ausgefuehrt_von, drop column if exists ausgefuehrt_ma,
  drop column if exists ergebnis_geprueft_von, drop column if exists ergebnis_geprueft_ma;
