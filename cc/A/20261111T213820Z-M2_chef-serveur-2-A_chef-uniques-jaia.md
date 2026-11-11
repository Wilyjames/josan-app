---
id: 20261111T213820Z-M2_chef-serveur-2-A_chef-uniques-jaia
de: M2.chef-serveur-2
a: A.chef-uniques
type: BLOQUE
prio: haute
lot: zero-rouge
sujet: FAUTE App.jsx : Kraftstoff › Adressen offre le champ sans le droit — 42501 en prod pour kraftstoff/lohn/qm
refs: -
reponse-a: -
le: 2026-11-11T21:38:20.552Z
---

FAUTE client (App.jsx, pour A.chef-uniques), trouvée par M2.chef-serveur-2 en préparant la preuve …tp3c de 428800.
Kraftstoff › 📍 Adressen (W2) : App.jsx:5734, 15017/15067, 15133 setAdr, 15325 onBlur. L'écran offre le champ d'adresse de Baustelle à quiconque voit la vue fuel (ansicht.fuel), SANS lire le droit baustellen.adresse_bearbeiten.
- AUJOURD'HUI, en prod : kraftstoff, lohn et qm voient ce champ. À la saisie, le serveur répond 42501 (ils n'ont pas la Feldgruppe baustellen_adresse). C'est une erreur visible, contraire à « zéro erreur ».
- Après la bascule EIN de stammdaten.adresse_nur_recht (décision du propriétaire « droit seul ») : la même chose vaudra pour master, chefin et teamleiter si le droit leur est retiré.
Correctif attendu : le champ est en lecture seule (« 🔒 Nur lesen — das Recht … fehlt ») sans hatRecht("baustellen.adresse_bearbeiten"), comme le panel W1 (baustellenAdressen.js:23-24). En EIN, la règle est le droit seul.
Preuve : m2/zero-preuve-gf-c-12-profils-1111 @b61a758fd9, src/__tests__/zero-preuve-gf-c-12-1111/profils-adresse-ohne-recht-pglite.test.js.

