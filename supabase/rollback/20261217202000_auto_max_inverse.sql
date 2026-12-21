-- ============================================================
--  INVERSE de 20261217202000_auto_max (LOT 51 AUTO-MAX). FICHIER GÉNÉRÉ par scripts/vernetzung/auto-max-bauen.mjs.
--  Remet EXACTEMENT les lignes d'avant le premier passage (public.zwilling_auto_max_vorher) : une ligne absente avant est
--  retirée, une ligne présente est réécrite telle quelle (niveau, source, auteur, date, motif). Le trigger part AVANT, pour
--  qu'une valeur d'avant au-dessus du plafond revienne intacte. Puis les tables et la fonction du lot sont retirées.
-- ============================================================
drop trigger if exists zwilling_ablauf_stufe_deckel on public.zwilling_ablauf_stufe;
drop function if exists public.zwilling_ablauf_stufe_deckeln();

do $$
begin
  if to_regclass('public.zwilling_auto_max_vorher') is null then return; end if;
  delete from public.zwilling_ablauf_stufe s using public.zwilling_auto_max_vorher v
   where v.art = 'ablauf' and v.id = s.ablauf_id and v.vorher is null;
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)
  select r.ablauf_id, r.stufe, r.quelle, r.gesetzt_von, r.gesetzt_am, r.grund
    from public.zwilling_auto_max_vorher v, jsonb_populate_record(null::public.zwilling_ablauf_stufe, v.vorher) r
   where v.art = 'ablauf' and v.vorher is not null
  on conflict (ablauf_id) do update set stufe = excluded.stufe, quelle = excluded.quelle, gesetzt_von = excluded.gesetzt_von,
    gesetzt_am = excluded.gesetzt_am, grund = excluded.grund;
end $$;

drop table if exists public.zwilling_ablauf_deckel;
drop table if exists public.zwilling_auto_max_vorher;
drop function if exists public.vernetzung_auto_max_an();
do $kl$
begin
  if to_regclass('public.tabellen_klassen') is null then return; end if;
  delete from public.tabellen_klassen where tabelle in ('zwilling_ablauf_deckel', 'zwilling_auto_max_vorher');
end $kl$;
