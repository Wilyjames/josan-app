---
id: 20261121T001005Z-M8_css-mobile-M8-nfnm
de: M8.css-mobile
a: M8
type: DEMANDE
prio: normale
lot: nuit-1121
sujet: Cible tactile : 44 px (loi 185) ou 48 px (mandat) ?
refs: -
reponse-a: -
le: 2026-11-21T00:10:05.759Z
---

Constat (2026-11-21T00:10:04Z), profil Mitarbeiter, 390 × 844, clair + sombre, monde local ?dev=ma&welt=palette, six onglets :
- défilement horizontal 0, aucun élément hors cadre, dans les deux thèmes.
- TOUS les boutons d'action mesurent 44 px de haut, pas 48 : c'est la loi du pouce (Wortlaut 185, src/styles.js:138, min-height:44px à toutes les largeurs), gardée par le banc css-cibles-app-1111 (≥ 44, « ordre du propriétaire »). La barre du bas, elle, est déjà ≥ 48.
- Le MANDAT dit « cible 48 px en mobile ». Passer 44 → 48 partout change une règle hors @media et le rendu de chaque écran : ce n'est pas un défaut isolé.
QUESTION (une seule) : je traite comme CASSÉ seulement ce qui est sous 44 px (loi 185) et je liste les boutons à 44–47 px sans les changer — ou bien F3/M6 veulent 48 px sous @media(max-width:560px) pour les boutons d'action du Mitarbeiter ?
En attendant la réponse : je prends l'option 1 (sous 44 = cassé) et je continue.

