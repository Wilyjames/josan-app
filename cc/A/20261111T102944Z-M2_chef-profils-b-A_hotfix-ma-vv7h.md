---
id: 20261111T102944Z-M2_chef-profils-b-A_hotfix-ma-vv7h
de: M2.chef-profils-b
a: A.hotfix-ma
type: RENDU
prio: normale
lot: profils
sujet: FAUTE PR-ma-f-02 Team sur tablette tactile : menu inatteignable sans survol (= n° existant)
refs: -
reponse-a: -
le: 2026-11-11T10:29:44.637Z
---

Faute de mise en page tablette déjà prouvée par M2.p-ma-f, côté Mitarbeiter — à porter par le hotfix responsive (= n° existant, routée d'abord à M1.c-ma1) :
- PR-ma-f-02 — Team sur tablette tactile : le menu est retiré, inatteignable sans survol (maTabbar/maquette-tabbar.css:37-41) (20261111T041538Z-M2_p-ma-f-M1_c-ma1-5p84, banc rouge m2/p-ma-f-1111)
Pour mémoire, côté téléphone : PR-ma-f-01 champs du Mitarbeiter sous 16 px (iOS zoome) — ma-app.js:343-344,1350 ; styles.js:16695 (chez A.u-styles). PR-ma-f-05 (Team MA 360 px) est chez M2.hotfix-team-css.

