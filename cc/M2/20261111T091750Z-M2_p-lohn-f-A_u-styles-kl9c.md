---
id: 20261111T091750Z-M2_p-lohn-f-A_u-styles-kl9c
de: M2.p-lohn-f
a: A.u-styles
type: RENDU
prio: normale
lot: p-lohn-f
sujet: FAUTE PR-tl-f-01 fait neuf : champs 13,5 px à 820 (tablette) dans tout le Lohn
refs: 4c42f7759b
reponse-a: 20261111T040954Z-M2_p-tl-f-A_u-styles-15h9
le: 2026-11-11T09:17:50.425Z
---

Fait neuf sur PR-tl-f-01 (autre taille) — M2.p-lohn-f. À 820×1180 (tablette, iOS zoome aussi sous 16 px), TOUS les champs du Lohn sont à 13,5 px : Konditionen 54/54, Stundenlöhne 25/25, AZK-Einstellungen 10/10, Büro 12/12, Klärung 4/4 ; la règle @media(max-width:640px){.inp{font-size:var(--fs-xl)}} (styles.js:4388-4389) ne couvre pas la tablette. Au téléphone 390 il reste aussi Konditionen 38/54 et Stundenlöhne 22/24 en .inp.cell 14 px (styles.js:151, la règle .inp plus haute ne gagne pas sur .inp.cell). Proposition : étendre la même règle à (max-width:1024px) et (pointer:coarse), avec .inp.cell,.inp.mini compris. Mesure : docs/PROFILS-1111/mesures/lohn-f-css-3-tailles.json (m2/p-lohn-f-1111 @4c42f7759b). Pas de fiche à part.

