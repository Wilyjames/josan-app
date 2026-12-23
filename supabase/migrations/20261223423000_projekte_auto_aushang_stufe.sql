-- =============================================================================
-- 20261223423000 · P3-PROJEKT-AUTO, lot 4 (23.12.2026) — D2.anschlaege.erinnern : niveau 2 au serveur (hier 1, simple signal).
-- Une ligne « Aushang noch nicht von allen bestätigt » dans « Aufträge des Zwillings », sans exécuteur : le rappel reste un geste
-- humain. Sans elle : l'ordre est refusé (22023), rien ne s'affiche. À poser APRÈS 20261223421000 (même table de sauvegarde).
-- Mêmes règles : AUTO-MAX AUS ou absent → aucune donnée ; un niveau réglé par une personne n'est jamais relevé. Aucun droit.
-- Inverse exact : supabase/rollback/20261223423000_projekte_auto_aushang_stufe_inverse.sql (AVANT celui de 421000).
-- =============================================================================
do $pa$
begin
  if to_regclass('public.zwilling_ablauf_deckel') is null or to_regprocedure('public.vernetzung_auto_max_an()') is null then
    raise notice 'Projekte-Automatik : AUTO-MAX absent — aucune donnée écrite';
    return;
  end if;
  if not public.vernetzung_auto_max_an() then
    raise notice 'Projekte-Automatik : clé vernetzung:auto_max_1217 AUS — aucune donnée écrite';
    return;
  end if;
  insert into public.zwilling_projekte_auto_vorher (art, id, vorher)
  select 'deckel', v.id, (select to_jsonb(d) from public.zwilling_ablauf_deckel d where d.ablauf_id = v.id)
    from (values ('D2.anschlaege.erinnern', 2)) v(id, deckel) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  union all
  select 'stufe', v.id, (select to_jsonb(s) from public.zwilling_ablauf_stufe s where s.ablauf_id = v.id)
    from (values ('D2.anschlaege.erinnern', 2)) v(id, deckel) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (art, id) do nothing;
  insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene)
  select v.id, v.deckel, 'projekte'
    from (values ('D2.anschlaege.erinnern', 2)) v(id, deckel) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (ablauf_id) do update set deckel = excluded.deckel, domaene = excluded.domaene;
  update public.zwilling_ablauf_stufe s set stufe = d.deckel
    from public.zwilling_ablauf_deckel d, (values ('D2.anschlaege.erinnern', 2)) v(id, deckel)
   where d.ablauf_id = v.id and s.ablauf_id = v.id and (s.stufe > d.deckel or (s.gesetzt_von is null and s.stufe < d.deckel));
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)   -- aucune ligne : sans elle, le Bereich « projekte » (départ 2) décide
  select v.id, v.deckel, 'eigen', null, now(), 'Projekte-Automatik (23.12.): Stufe = Grenze des Codes'
    from (values ('D2.anschlaege.erinnern', 2)) v(id, deckel) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (ablauf_id) do nothing;
end $pa$;
