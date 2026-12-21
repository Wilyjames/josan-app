-- ============================================================
--  INVERSE de 20261217202100_auto_max_katalog (LOT 51b). FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs.
--  Remet EXACTEMENT les lignes zwilling_autonomie d'avant le premier passage (absente → retirée ; présente → réécrite telle
--  quelle : niveau, date, auteur), puis retire la table de sauvegarde. À jouer AVANT l'inverse de 20261217202000.
-- ============================================================
do $$
begin
  if to_regclass('public.zwilling_auto_max_katalog_vorher') is null then return; end if;
  delete from public.zwilling_autonomie a using public.zwilling_auto_max_katalog_vorher v
   where v.katalog_id = a.katalog_id and v.vorher is null;
  insert into public.zwilling_autonomie (katalog_id, stufe, geaendert_am, geaendert_von)
  select r.katalog_id, r.stufe, r.geaendert_am, r.geaendert_von
    from public.zwilling_auto_max_katalog_vorher v, jsonb_populate_record(null::public.zwilling_autonomie, v.vorher) r
   where v.vorher is not null
  on conflict (katalog_id) do update set stufe = excluded.stufe, geaendert_am = excluded.geaendert_am, geaendert_von = excluded.geaendert_von;
end $$;
drop table if exists public.zwilling_auto_max_katalog_vorher;
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  delete from public.tabellen_klassen where tabelle = 'zwilling_auto_max_katalog_vorher';
end $kl$;
