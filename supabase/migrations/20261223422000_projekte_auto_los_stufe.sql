-- =============================================================================
-- 20261223422000 · P3-PROJEKT-AUTO, lot 2 (23.12.2026) — projekte.ablauf.nachtragBeantragen : niveau 3 au serveur.
-- LV-Alarm → Nachtrag chiffré, TOUJOURS après un Ja (le client plafonne aussi à 3). Sans elle : proposition seule (Bereich, départ 2).
-- À poser APRÈS 20261223421000 (même table de sauvegarde). Mêmes règles : AUTO-MAX AUS ou absent → aucune donnée ; un niveau
-- réglé par une personne n'est jamais relevé. Aucune fonction, aucune paie, aucun droit.
-- Inverse exact : supabase/rollback/20261223422000_projekte_auto_los_stufe_inverse.sql (AVANT celui de 421000).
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
    from (values ('projekte.ablauf.nachtragBeantragen', 3)) v(id, deckel) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  union all
  select 'stufe', v.id, (select to_jsonb(s) from public.zwilling_ablauf_stufe s where s.ablauf_id = v.id)
    from (values ('projekte.ablauf.nachtragBeantragen', 3)) v(id, deckel) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (art, id) do nothing;
  insert into public.zwilling_ablauf_deckel (ablauf_id, deckel, domaene)
  select v.id, v.deckel, 'projekte'
    from (values ('projekte.ablauf.nachtragBeantragen', 3)) v(id, deckel) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (ablauf_id) do update set deckel = excluded.deckel, domaene = excluded.domaene;
  update public.zwilling_ablauf_stufe s set stufe = d.deckel
    from public.zwilling_ablauf_deckel d, (values ('projekte.ablauf.nachtragBeantragen', 3)) v(id, deckel)
   where d.ablauf_id = v.id and s.ablauf_id = v.id and (s.stufe > d.deckel or (s.gesetzt_von is null and s.stufe < d.deckel));
  insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von, gesetzt_am, grund)   -- aucune ligne : sans elle, le Bereich « projekte » (départ 2) décide
  select v.id, v.deckel, 'eigen', null, now(), 'Projekte-Automatik (23.12.): Stufe = Grenze des Codes'
    from (values ('projekte.ablauf.nachtragBeantragen', 3)) v(id, deckel) join public.zwilling_ablauf_kette k on k.ablauf_id = v.id and not k.paie
  on conflict (ablauf_id) do nothing;
end $pa$;
