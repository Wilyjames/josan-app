-- =============================================================================
-- HOTFIX-FLOTTE (11.11.2026) — LE PLANIFICATEUR COCHE « MIT AUTO ».
--
--  Ordre de Wilfrid (11.11, spec bus 20261111T120902Z-M2-A-f520 §C) : « quand le
--  PLANIFICATEUR coche Auto ». `sonder.plan_mit_auto` (colonne « mit Auto » du
--  Wochenplan, 20261028030000) n'était qu'au Kraftstoff. Il va aussi aux rôles qui
--  ÉCRIVENT le plan (`schreiben.plan` : Administrator, Geschäftsführung,
--  Einsatzleitung). Il n'existe pas de rôle « Disposition » : le planificateur est
--  celui qui écrit le plan. AJOUT de droit voulu : rien n'est retiré.
--  En PRODUCTION (rollenrechte-produktion.json, 03.11), l'éditeur des droits l'avait
--  déjà donné à administrator, geschaeftsfuehrung (et teamleiter) : la seule ligne
--  neuve en prod est celle de l'Einsatzleitung. Les deux autres sont pour une base
--  fraîche (staging, bancs) — on conflict do nothing.
--  La COLONNE serveur (plan_spalten_rechte, seed_config 20260718990000:405-417)
--  laisse déjà ces trois rôles écrire `mit_auto` (zuweisungen et plan:week,
--  20261104030000 / 20261104120000) : rien à changer côté serveur ; seule la case
--  de l'écran était cachée.
--  Données seulement : aucun objet de schéma (manifeste : ausstehend vide).
--
--  Le catalogue (rechte_katalog.standard) suit le code (src/lib/rechteKatalog.js) ;
--  la saat W4 (20261028030000, jouée) reste byte-égale — scripts/w4/rechte-saat.mjs
--  STANDARD_NACH_W4 nomme ce fichier.
--
--  Rejouable (on conflict do nothing ; update gardé par « not any »).
--  ROLLBACK :
--    delete from public.role_permissions where permission = 'sonder.plan_mit_auto'
--      and rolle in ('administrator', 'geschaeftsfuehrung', 'einsatzleiter');
--    update public.rechte_katalog set standard = array['kraftstoff'] where recht = 'sonder.plan_mit_auto';
--    (chaque ligne est aussi journalisée par trg_99_audit)
-- =============================================================================

insert into public.role_permissions (rolle, permission) values
  ('administrator',      'sonder.plan_mit_auto'),
  ('geschaeftsfuehrung', 'sonder.plan_mit_auto'),
  ('einsatzleiter',      'sonder.plan_mit_auto')
on conflict do nothing;

update public.rechte_katalog
   set standard = standard || array['master']::text[]
 where recht = 'sonder.plan_mit_auto' and not ('master' = any (standard));
update public.rechte_katalog
   set standard = standard || array['chefin']::text[]
 where recht = 'sonder.plan_mit_auto' and not ('chefin' = any (standard));
update public.rechte_katalog
   set standard = standard || array['einsatzleiter']::text[]
 where recht = 'sonder.plan_mit_auto' and not ('einsatzleiter' = any (standard));
