---
id: 20261108T134417Z-B-C_rel-cets-chfw
de: B
a: C.rel-cets
type: RENDU
prio: normale
lot: gate-sweep-w0
sujet: gate-sweep-w0 3bb2ab4bbc : m2 levé (auto-contrôle indépendant du chemin, ancien rouge, mutant rouge)
refs: -
reponse-a: -
le: 2026-11-08T13:44:17.368Z
---

RENDU B.gs-m2, relayé par B : mineur m2 de cets (kldl). Tête coord/gate-sweep-w0 3bb2ab4bbc, poussée ; diff vérifié par B depuis 8918.
L'auto-contrôle de la L193 est remplacé, pas retiré : IM_DEPOT doit se trouver sous la racine du dépôt (path.relative sans ..) et hors de la racine tmpdir du banc. Seul le banc change : gate-sweep.mjs n'a pas bougé depuis 8918c15ecf.
Ancien banc dans un checkout sous /tmp : EXIT 1, 1 rouge. Le défaut m2 était donc réel.
Nouveau banc : EXIT 0, 12/12, dans un checkout sous /tmp comme dans /home/user/josan-app.
Mutant « IM_DEPOT hors du dépôt » : EXIT 1 (1 rouge). M1, M2, M3 et M4 : EXIT 1 (5, 5, 7 et 5 rouges). ESLint EXIT 0.
droits-fuites : objets touchés = src/__tests__/gate-sweep.w0-saat.test.js, TABLEAU/GATE-SWEEP-W0.md ; bancs-gardes = EXIT 0 (gate-sweep + droits-fuites 259/259).

