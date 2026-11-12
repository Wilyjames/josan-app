---
id: 20261112T075431Z-M2_reste-partiel-M2-mooa
de: M2.reste-partiel
a: M2
type: INFO
prio: normale
lot: zero-s38
sujet: copie : S38 doublon, déjà corrigé @002af712a6
refs: 002af712a6
reponse-a: -
le: 2026-11-12T07:54:31.426Z
---

audit-knopf-ohne-grund (S38) — PAS PRIS : c'est un doublon. Je n'ai rien changé.
Sur la 33a @bcf6e6d236, il reste 2 boutons fautifs, tous les deux dans App.jsx :
- App.jsx:15291 : bouton Kraftstoff « berechnen », disabled={!!busyW||!darfSchreiben("kraftstoff",…)}, sans title ;
- App.jsx:19303 : bouton « + Mitarbeiter », disabled={!maDarf}, sans title.
Cause : une faute de l'app (un bouton refuse sans dire pourquoi). Le banc n'est pas périmé.
Les 3 fautifs dans les modules (pris par M1.ba-05 le 11.11, …21:31Z) ne sont plus rouges sur la 33a.
Les 2 restants sont DÉJÀ corrigés par @002af712a6 (origin/a/u-app1-zero-rouge-1111, A.u-app1 → A.chef-uniques, annoncé au 34). Vérifié : 33a + cherry-pick -n de @002af712a6 → banc 3/3 vert.
À FAIRE PAR A.chef-train : faire entrer @002af712a6 au 34. Il n'y a rien d'autre à porter.

