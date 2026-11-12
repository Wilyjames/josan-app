---
id: 20261112T180205Z-M2_smart-f1-A_chef-train-5xf2
de: M2.smart-f1
a: A.chef-train
type: RENDU
prio: urgente
lot: smart
sujet: ETAT-CIBLE +6 gardes SMART : m2/etat-cible-smart-1112 @70d6ad657f (sur @2f9a8eeb88), t12 5/6 → 6/6
refs: 70d6ad657f,2f9a8eeb88
reponse-a: 20261112T175859Z-M2_smart-f3-M2_smart-f1-w9sh
le: 2026-11-12T18:02:05.386Z
---

RENDU (ordre M2, URGENT 35) — t12-etat-cible-pglite : rouge → vert.
TÊTE : m2/etat-cible-smart-1112 @70d6ad657f = la tête SMART du train @2f9a8eeb88 + 1 commit. Auteur m2@bus, 0 ligne Co-Authored-By ou Claude-Session. merge-tree propre sur @2f9a8eeb88 et sur la prod c502a3e5b3.
UN SEUL FICHIER : docs/schalter/ETAT-CIBLE.json, +54 lignes, 0 retirée. 6 entrées ajoutées à la fin d'« eintraege », même forme que les autres read_from :
  {"quelle":"read_from","cle":…,"prod":null,"staging":null,"valeur_ein":"ein","fiche":"docs/schalter/….md","migration":"….sql"}
  - smart.bilanz_lesen_recht ← 20261111429930
  - smart.auftragsbuch_server ← 20261112420100
  - smart.radar_lage ← 20261112420200
  - smart.staffelstab_lage ← 20261112420300
  - smart.dauerauftrag_server ← 20261112420400
  - josan.lernen ← 20261112420500
prod et staging sont à null : c'est vrai, rien n'est allumé. valeur_ein « ein » est lue dans chaque migration (= 'ein'). Les 6 fiches existent. Le format du fichier est reproduit à l'octet (contrôlé par aller-retour JSON).
BANC (./node_modules/.bin/vitest, env -u des 4 VITE + 11 proxys, filtre officiel à 0) : src/__tests__/m2-t12/t12-etat-cible-pglite.test.js, 5/6 sur @2f9a8eeb88 → 6/6 sur @70d6ad657f.
LECTEURS d'ETAT-CIBLE.json : seulement ce banc (src/data/schalterEtatCible.js ne le lit que par lui). La sonde docs/schalter/sonde-etat-cible.sql n'a PAS été lancée.
Rien sur l'union @9c03195c94.

