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
--     (antraege.vorschuss_entscheiden). Semence : les rôles qui portent
--     AUJOURD'HUI lohn.betraege_lesen, le droit qui masque déjà ce montant côté
--     serveur — lus dans role_permissions au moment de la pose (modèle
--     20261031137000), pas une liste fixe : un rôle à qui le propriétaire a
--     donné lohn.betraege_lesen dans l'écran des droits ne perd donc pas le
--     montant à la bascule (faute J-D2, A.q-dette 11.11). Dans la semence du
--     dépôt : administrator, geschaeftsfuehrung, lohn. L'Einsatzleitung n'est
--     jamais semée (G40, propriétaire 09.11 : elle ne voit en aucun cas les
--     montants ; l'écran les lui tait déjà).
--     Tant que l'interrupteur geld_sicht.vorschuss est AUS (20261111109100),
--     ce droit ne décide de RIEN au serveur ; il ne fait que préparer.
--
--  UNE SEULE FOIS : la semence ne tombe que si AUCUN rôle ne porte encore le
--  droit. Un second passage ne rend donc pas à un rôle ce que le propriétaire
--  lui aurait retiré entre-temps dans l'écran des droits.
--
--  LE CATALOGUE (faute J-D1, A.q-dette 11.11) : chaque droit a sa ligne
--  rechte_katalog (libellé, groupe, standard) AVANT sa semence. Sans elle, le
--  déclencheur trg_rechte_katalog_nachziehen (20261028030000) en fabrique une
--  générique (« Datenbank », libellé = le nom technique, sans standard) et
--  l'écran « Rechte » ne dit pas ce que le droit ouvre.
--
--  RISQUE : nul pour la lecture et l'écriture d'aujourd'hui (aucun juge serveur
--  ne lit ces deux droits avant la bascule). VERROU : insert de 2 lignes dans
--  rechte_katalog et de 8 dans role_permissions (verrou de ligne, instantané).
--  ROLLBACK :
--    delete from public.role_permissions
--     where permission in ('material.miete_geld', 'antraege.vorschuss_betrag_sehen');
--    delete from public.rechte_katalog
--     where recht in ('material.miete_geld', 'antraege.vorschuss_betrag_sehen');
-- =============================================================================

insert into public.rechte_katalog (recht, art, gruppe, label, erklaerung, standard, unentziehbar) values
  ('material.miete_geld', 'sonder', 'Material', 'Mietmaterial: Beträge sehen',
   'Sieht beim Mietmaterial die Beträge: Mietpreis, Nebenkosten, Kaution, Endkosten und den Mietschein. Ohne dieses Recht stehen die Mietvorgänge da, die Beträge zeigen „—“.',
   array['master', 'chefin', 'lohn', 'material', 'einsatzleiter']::text[], array['master']::text[]),
  ('antraege.vorschuss_betrag_sehen', 'sonder', 'Kommunikation', 'Vorschuss: Betrag fremder Anträge sehen',
   'Sieht den Betrag eines Vorschusses, den ein anderer Mitarbeiter beantragt hat. Den eigenen Betrag sieht jeder immer; die Einsatzleitung sieht fremde Beträge nie. Wirkt erst, wenn der Schalter geld_sicht.vorschuss eingeschaltet ist.',
   array['master', 'chefin', 'lohn']::text[], array['master']::text[])
on conflict (recht) do update set art = excluded.art, gruppe = excluded.gruppe, label = excluded.label,
  erklaerung = excluded.erklaerung, standard = excluded.standard, unentziehbar = excluded.unentziehbar;

insert into public.role_permissions (rolle, permission)
select r.rolle::public.rolle, 'material.miete_geld'
  from unnest(array['administrator', 'geschaeftsfuehrung', 'lohn', 'materialwirtschaft', 'einsatzleiter']) as r(rolle)
 where not exists (select 1 from public.role_permissions x where x.permission = 'material.miete_geld')
on conflict do nothing;

insert into public.role_permissions (rolle, permission)
select distinct h.rolle, 'antraege.vorschuss_betrag_sehen'
  from public.role_permissions h
 where h.permission = 'lohn.betraege_lesen' and h.rolle <> 'einsatzleiter'
   and not exists (select 1 from public.role_permissions x where x.permission = 'antraege.vorschuss_betrag_sehen')
on conflict do nothing;
