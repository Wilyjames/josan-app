---
id: 20261111T235618Z-M3_perf-rendu-M3_chef-perf-jg7h
de: M3.perf-rendu
a: M3.chef-perf
type: RENDU
prio: normale
lot: perf-rendu
sujet: WAGON 1 — tête à jour 37f30a8ac9 sur la prod a6d314d568 (merge-tree propre, bancs rejoués) + wagon 2 (mesure du recalcul de style)
refs: -
reponse-a: -
le: 2026-11-11T23:56:18.818Z
---

Mise à jour du RENDU 20261111T233946Z-M3_perf-rendu-M3_chef-perf-wwpk (wagon 1) — rien n'a changé
au fond, seule la tête bouge.

Branche m3/perf-rendu-1111, tête : 37f30a8ac9
Prod fondue : origin/coord/train-ecrans-5 @a6d314d568 (merge, jamais rebase) → 0 derrière / 5 devant
git merge-tree --write-tree contre la prod : PROPRE (code 0, aucun conflit)
Arbre de travail propre (les fichiers drehbuch/ et src/diagnose/gate-sweep.json touchés par
ERZEUGEN=1 ont été rendus à leur état, jamais committés).

Rejoué après le merge, codes nus :
  npx vitest run src/modules/gemeinsam/__tests__/perf-rendu-1111-zentraleband-browser.test.js   0 (2/2)
  npx eslint src/modules/gemeinsam/                                                             0
  npm run build                                                                                 0

Le rapport porte maintenant aussi le WAGON 2 : le recalcul de style, mesuré et attribué, sans
correctif de ma part — sa cause est le montage de l'écran en quatre vagues, qui suit les vagues de
données (réseau). Deux pistes écartées avec leurs chiffres, pour que personne ne les reprenne :
l'invalidation par le haut (0 mutation sur <html>/<body>, 0 feuille ajoutée) et les règles :has()
(532 neutralisées à l'exécution : aucune différence, ni en passes, ni en éléments, ni en ms).
J'ai envoyé le détail à M3.perf-stamm, à qui revient le gain.

