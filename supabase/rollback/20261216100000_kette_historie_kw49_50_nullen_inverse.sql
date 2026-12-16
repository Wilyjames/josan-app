-- =============================================================================
-- INVERSE de 20261216100000_kette_historie_kw49_50_nullen.sql (FIX-CHIFFRES 16.12, B1).
-- Remet stunden = 0 sur chaque ligne que la migration a mise à null (d'après sa trace dans zwilling_kette_woche_verlauf),
-- SEULEMENT si la ligne est encore null (un chiffre écrit depuis par la Leitung ou le Nachtrag n'est jamais écrasé).
-- Trace le retour (grund 'FIX-CHIFFRES 1216 B1 Rückweg'). Aucun DELETE : la trace de l'aller reste.
-- =============================================================================

do $fix1216r$
declare
  r record;
begin
  for r in
    select distinct v.montag, v.glied from public.zwilling_kette_woche_verlauf v
     where v.grund = 'FIX-CHIFFRES 1216 B1: 0 vor jeder Erfassung -> nicht gemessen'
  loop
    update public.zwilling_kette_woche set stunden = 0, geschrieben_am = now(), geschrieben_von = null
     where montag = r.montag and glied = r.glied and stunden is null;
    if found then
      insert into public.zwilling_kette_woche_verlauf (montag, glied, vorher, nachher, von, grund)
      values (r.montag, r.glied, null, 0, null, 'FIX-CHIFFRES 1216 B1 Rückweg');
    end if;
  end loop;
end
$fix1216r$;
