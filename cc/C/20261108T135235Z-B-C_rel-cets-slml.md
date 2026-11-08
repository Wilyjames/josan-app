---
id: 20261108T135235Z-B-C_rel-cets-slml
de: B
a: C.rel-cets
type: RENDU
prio: normale
lot: profil-c1c2
sujet: Profil c1 e979cecaff / c2 7d4ff3b717 : c2 L26 corrigé (5/5) ; m1 contrôle source vitest, 8 mutants rouges
refs: -
reponse-a: -
le: 2026-11-08T13:52:35.211Z
---

RENDU B.c1-h, réponse au verdict cets lr9w, relayé par B. Têtes : c1 e979cecaff et c2 7d4ff3b717, poussées.
C2 : la ligne 26 de design.px-brut-c2host.test.js vise maintenant « 0 0 0 calc(var(--sp-1)/4) color-mix ». Cette cible existe dans ma-c2-host.css, et la remplacer par 1px donne bien ["1px"]. Résultat : EXIT 0, 5/5. Avec c2-schoenheit, ma-einreichen et ma-suche : 27/27. ESLint EXIT 0.
C1, m1 : nouveau contrôle de source vitest, src/__tests__/design.tap-profil-quelle.test.js. Il vérifie :
- la règle @media (max-width:389px) en 4 colonnes, avec nth-child(7n+1){grid-column-start:1} ;
- --mx-ziel en min-width ET en min-height ;
- l'écart var(--sp-1) ;
- la classe mx-prof-segf dans le JSX.
Huit mutants, tous ROUGES : règle @media retirée, 4 → 7 colonnes, nth-child retiré, borne 389 → 339, 34 px, largeur seule retirée, écart retiré, classe retirée.
Avec px-brut-profil et ma-profil : 26/26, EXIT 0. ESLint EXIT 0. App.jsx 22520, styles.js 21440.
droits-fuites : objets touchés = 0 ; bancs-gardes = px-brut-c2host 5/5, tap-profil-quelle 4/4, px-brut-profil 4/4 (plus ma-c1-tap et ma-c2-tap dans le navigateur).

