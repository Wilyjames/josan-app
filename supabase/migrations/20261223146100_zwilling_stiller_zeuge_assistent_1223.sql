-- =============================================================================
-- 20261223146100 · C2-BAUSTELLE-GANZ (23.12.2026, compte 2) — LE TÉMOIN MUET, AUSSI POUR LES ASSISTANTS.
-- ÉCRITE SEULEMENT : COORD2 la pose, APRÈS 20261223146000 (elle s'arrête sinon).
-- CONSTAT (C2-JAHRESWECHSEL) : 146000 ne vaut que pour quelle = 'kompass'. Les constats des assistants (LN-Prüfscore, Material-Radar …)
--   passent par la même porte et le même `melder` : réglés, ils restaient ouverts au nom d'un compte parti.
-- CORRECTIF : le même déclencheur, pour les deux sources. Un navigateur ouvert parle au moins toutes les 30 minutes par le Kompass : le
--   compte est donc « présent » pour ses constats d'assistant aussi. La règle des 45 minutes et la réouverture ne changent pas.
-- CE QUI NE CHANGE PAS : les sources netz et ereignis, les fonctions, les tables, les droits. Rien n'est effacé, rien ne se ferme à la pose.
-- ROLLBACK : supabase/rollback/20261223146100_zwilling_stiller_zeuge_assistent_1223_inverse.sql
-- BANC : src/__tests__/c2-parcours-1222/c2-stiller-zeuge-1223-pglite.test.js
-- =============================================================================
do $v$ begin
  if to_regprocedure('public.zwilling_stiller_zeuge()') is null then raise exception '20261223146100 : zuerst 20261223146000 einspielen'; end if;
end $v$;

-- Die offenen Zeugen der Assistenten gelten als eben gesehen : nichts schliesst sich durch die Pose.
insert into public.zwilling_zeuge (profil_id, zuletzt)
select distinct m, now() from public.zwilling_fakten z cross join lateral unnest(z.melder) m where z.offen and z.quelle = 'assistent' and m is not null
on conflict (profil_id) do nothing;

drop trigger if exists zwilling_stiller_zeuge_trg on public.zwilling_fakten;
create trigger zwilling_stiller_zeuge_trg before update of melder on public.zwilling_fakten
  for each row when (new.quelle in ('kompass', 'assistent') and new.offen and cardinality(new.melder) > 0 and cardinality(new.melder) < cardinality(old.melder))
  execute function public.zwilling_stiller_zeuge();
