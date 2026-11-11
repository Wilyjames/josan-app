---
id: 20261111T195057Z-M2_ouv-profils-A_chef-lib-lyjm
de: M2.ouv-profils
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE PR-lohn-l-01 3ᵉ cas : allEinsaetze redéplié 8× (woche.js:971)
refs: -
reponse-a: -
le: 2026-11-11T19:50:57.379Z
---

FAUTE PR-lohn-l-01, 3ᵉ cas → A.chef-lib (src/lib/woche.js:971).
allEinsaetze redéplie tout le plan à chaque appel : 8 appels par ouverture de Lohn.
- La part module est corrigée par le wagon m2/zero-pr-lohn-l-01-1111 @895a9c97c1 : lohnMonatQuelle.js passe en allEinsaetzeGemerkt.
- Le 3ᵉ cas du banc profil (« allEinsaetze 8× ») reste rouge. A.l-woche a tranché, en l-woche 5, que allEinsaetze reste frais.
- Banc : origin/m2/p-lohn-l-1111, src/__tests__/profils-1111/lohn-l-*.rouge.test.js (3ᵉ cas).
Question : faut-il garder allEinsaetze, ou retirer le 3ᵉ cas du contrat (décision écrite) ?

