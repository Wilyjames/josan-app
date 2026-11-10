-- =============================================================================
--  LOT J · 11.11.2026 — GELD-SICHT ① : DEUX DROITS NOMMÉS, SEMÉS À PARITÉ.
-- =============================================================================
--  CE QUE FAIT CETTE MIGRATION : elle AJOUTE deux droits à role_permissions.
--  Elle ne retire rien à personne, ne redéfinit aucune fonction, n'arme rien.
--
--  ① material.miete_geld — voir les montants du Mietmaterial (prix, frais
--     annexes, Kaution, coût final, Mietschein). Jusqu'ici une liste de profils
--     écrite dans le code (src/modules/material/miete.js, MIETE_GELD_ROLLEN =
--     master, chefin, lohn, material, einsatzleiter — dette notée dans
--     scripts/rechte/rollen-inventar-bestand.json). Semé pour EXACTEMENT les
--     mêmes profils (table rolle_aus_drole : master → administrator, chefin →
--     geschaeftsfuehrung, material → materialwirtschaft) :
--       administrator, geschaeftsfuehrung, lohn, materialwirtschaft, einsatzleiter.
--     Parité prouvée : banc src/__tests__/lot-j-geld-sicht/geld-sicht-pglite.test.js
--     (les rôles du droit, ramenés en profils, = MIETE_GELD_ROLLEN).
--
--  ② antraege.vorschuss_betrag_sehen — voir le MONTANT d'un Vorschuss d'un
--     AUTRE (le demandeur voit toujours le sien : règle « *fremd » de
--     state:sonstige_antraege, 20261027040770). Modèle : 20261027040785
--     (antraege.vorschuss_entscheiden). Semence : administrator,
--     geschaeftsfuehrung, lohn — les trois rôles qui portent aujourd'hui
--     lohn.betraege_lesen, le droit qui masque déjà ce montant côté serveur.
--     Tant que l'interrupteur geld_sicht.vorschuss est AUS (20261111109100),
--     ce droit ne décide de RIEN au serveur ; il ne fait que préparer.
--
--  UNE SEULE FOIS : la semence ne tombe que si AUCUN rôle ne porte encore le
--  droit. Un second passage ne rend donc pas à un rôle ce que le propriétaire
--  lui aurait retiré entre-temps dans l'écran des droits.
--
--  RISQUE : nul pour la lecture et l'écriture d'aujourd'hui (aucun juge serveur
--  ne lit ces deux droits avant la bascule). VERROU : insert de 8 lignes dans
--  role_permissions (verrou de ligne, instantané).
--  ROLLBACK :
--    delete from public.role_permissions
--     where permission in ('material.miete_geld', 'antraege.vorschuss_betrag_sehen');
-- =============================================================================

insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, 'material.miete_geld'
  from unnest(array['administrator', 'geschaeftsfuehrung', 'lohn', 'materialwirtschaft', 'einsatzleiter']) as r(rolle)
 where not exists (select 1 from public.role_permissions x where x.permission = 'material.miete_geld')
on conflict do nothing;

insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, 'antraege.vorschuss_betrag_sehen'
  from unnest(array['administrator', 'geschaeftsfuehrung', 'lohn']) as r(rolle)
 where not exists (select 1 from public.role_permissions x where x.permission = 'antraege.vorschuss_betrag_sehen')
on conflict do nothing;
