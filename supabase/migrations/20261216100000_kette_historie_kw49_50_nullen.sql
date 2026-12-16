-- =============================================================================
-- 20261216100000 · FIX-CHIFFRES 16.12.2026 (audit 1, B1) — clé hotfix:kette_historie_1216.
-- =============================================================================
-- Constat (prod, lecture seule, audit 1 du 16.12) : zwilling_kette_woche porte Durchgeführt / Nachgewiesen / Freigegeben = 0
-- pour KW 49 (lundi 2026-11-30) et KW 50 (lundi 2026-12-07), écrits lundi à 00:00 avant toute saisie (state:ist 0 et 1
-- ligne, state:durchfuehrung 0 ligne). Ces 0 veulent dire « pas encore saisi » : ils deviennent null (« nicht gemessen »).
-- ÉCRITE, JAMAIS APPLIQUÉE PAR LA SESSION FIX-CHIFFRES : REPRISE l'applique, avec le contrôle de paie.
--  · INERTE clé AUS : le bloc ne fait rien si read_from["hotfix:kette_historie_1216"] n'est pas « an » au moment où il
--    tourne (allumer la clé d'abord, puis appliquer).
--  · Ne touche QUE les maillons 4, 5, 6 de ces deux lundis, et seulement s'ils valent exactement 0. Un chiffre saisi
--    depuis (≠ 0) n'est jamais touché. Maillons 1–3 et 7 : jamais.
--  · Chaque ligne changée laisse sa trace dans zwilling_kette_woche_verlauf (vorher 0, nachher null, von null = le serveur,
--    grund 'FIX-CHIFFRES 1216 B1: 0 vor jeder Erfassung -> nicht gemessen'), comme zwilling_kette_woche_korrigieren.
--  · Aucun DELETE, aucun DROP, aucune table créée, aucune donnée de paie lue ou écrite. Rejouée : idempotente.
-- INVERSE : supabase/rollback/20261216100000_kette_historie_kw49_50_nullen_inverse.sql (remet 0 là où cette migration a
-- mis null, d'après sa trace, et trace le retour).
-- =============================================================================

do $fix1216$
declare
  r record;
begin
  if not coalesce((select c.value ->> 'hotfix:kette_historie_1216' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise notice 'hotfix:kette_historie_1216 ist aus: nichts geändert';
    return;
  end if;
  for r in
    select w.montag, w.glied from public.zwilling_kette_woche w
     where w.montag in (date '2026-11-30', date '2026-12-07') and w.glied in (4, 5, 6) and w.stunden = 0
     for update
  loop
    update public.zwilling_kette_woche set stunden = null, geschrieben_am = now(), geschrieben_von = null
     where montag = r.montag and glied = r.glied;
    insert into public.zwilling_kette_woche_verlauf (montag, glied, vorher, nachher, von, grund)
    values (r.montag, r.glied, 0, null, null, 'FIX-CHIFFRES 1216 B1: 0 vor jeder Erfassung -> nicht gemessen');
  end loop;
end
$fix1216$;
