---
name: navigation-tue-la-recette
description: "« Execution context was destroyed » : une page qui navigue tuait la recette entière et faisait inscrire BLOCKED tout ce qu'elle n'avait pas jugé — 19 rouges d'une seule cause"
metadata: 
  node_type: memory
  type: project
  originSessionId: ac1b5fb5-4b85-4cfd-b983-3a701b91bea9
  modified: 2026-09-12T19:20:39.787Z
---

Au rejeu des 28 et 29.09.2026, **dix-neuf des vingt-deux rouges** remontaient à une seule phrase : « Execution context was destroyed, most likely because of a navigation ». Dix en direct, plus neuf en cascade.

Le mécanisme est toujours le même. Une recette recharge (`page.reload({ waitUntil: "domcontentloaded" })` rend la main dès le DOM parsé), l'app redémarre et redirige, et l'un des `page.evaluate` lancés pendant ce redémarrage meurt avec son contexte. L'exception remonte jusqu'au `catch` de `probe.joue`, la recette s'arrête ENTIÈRE, et le balayage inscrit BLOCKED tout ce qu'elle n'avait pas encore jugé. **Le rouge qu'on lit n'est pas celui qu'on a causé** : il est quinze rangs plus loin, sur des gestes que personne n'a joués.

Les cascades trompent doublement. Sur `material`, le geste 0 est mort ainsi et les trois suivants ont rendu « caméra : bouton « 📷 Scannen » introuvable » — pour un bouton rendu SANS CONDITION (MaterialVerfolgung.jsx:755) : la page n'était simplement plus là. Sur `fahrgemeinschaft`, `rz-fg-team` est mort avant de confirmer et six étapes aval ont constaté, honnêtement, que la Fahrgemeinschaft n'existait pas.

Corrigé à UN endroit — les recettes portent 4711 `page.evaluate`, les réécrire une par une serait le vrai risque : `scripts/v10/schirm/kontext-ueberleben.mjs`, posé par `schirm.mjs` sur chaque page. Deux reprises au plus, après avoir attendu que la page soit revenue à elle, et JAMAIS silencieuses (`ligne.mesures.kontext_zerstoert`). « Target closed » n'en fait pas partie : le navigateur est mort, rejouer n'y changerait rien. Banc `v10.eine-navigation-toetet-keine-rezeptur.test.js`.

**Why:** sans cela, un instant de navigation coûte une journée de voie, et le diagnostic part dans la mauvaise direction — la caméra, la Fahrgemeinschaft — pendant des heures.

**How to apply:** devant une volée de BLOCKED sur une même voie, chercher d'abord le PREMIER rouge et voir s'il est une exception ; le reste est probablement sa cascade. Une reprise entre deux gestes ne doit rien SUPPOSER : vérifier que l'écran est encore le bon, sinon le retrouver. Voir [[gel-cdp-aleatoire]], [[port-ouvert-navigateur-mort]].
