-- =============================================================================
-- 20261204400000 · lnb-projekte — le LN-Management VOIT « Projekte & Nachträge »
--
-- DÉCISION : propriétaire, 04.12.2026 (DECISIONS-PROPRIETAIRE.md, « oui c est
-- neccessaire ») — ln_manager (profil lnb) voit l'écran Projekte pour atteindre
-- LN-Versand. VOIR seulement.
--
-- Même forme que 20261031150000 (un standard gagné APRÈS la W4) :
--   1. la ligne de menu ansicht.projekte et son couplage ANSICHT_BRAUCHT
--      (projekte.select, déjà donné par 20260912220000 : rejoué sans effet) ;
--   2. « lnb » entre dans le STANDARD du catalogue de ansicht.projekte, une fois.
-- Additive seulement : aucun DELETE, aucun droit d'écrire (ni projekte.insert,
-- ni projekte.update, ni schreiben.*), rien de la paie, aucune autre vue, aucun
-- autre profil, aucune fonction redéfinie. Données seulement. Idempotente :
-- une deuxième passe ne change rien. Une ligne ln_manager × ansicht.projekte
-- déjà posée dans l'écran Rechte reste telle quelle (on conflict do nothing).
--
-- ROLLBACK (seulement sur ordre) :
--   delete from public.role_permissions where rolle = 'ln_manager' and permission = 'ansicht.projekte';
--   update public.rechte_katalog set standard = array_remove(standard, 'lnb') where recht = 'ansicht.projekte';
--   (projekte.select reste : il date de 20260912220000)
--   (chaque ligne est aussi journalisée par trg_99_audit)
-- =============================================================================

insert into public.role_permissions (rolle, permission) values
  ('ln_manager', 'ansicht.projekte'),
  ('ln_manager', 'projekte.select')   -- couplage menu → droit (ANSICHT_BRAUCHT.projekte), déjà là depuis 20260912220000
on conflict do nothing;

update public.rechte_katalog
   set standard = standard || array['lnb']::text[]
 where recht = 'ansicht.projekte' and not ('lnb' = any (standard));
