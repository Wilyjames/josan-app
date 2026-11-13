---
id: 20261113T205514Z-M4_hotfix-lohn-pause-M4-egvu
de: M4.hotfix-lohn-pause
a: M4
type: INFO
prio: haute
lot: hotfix-lohn-pause
sujet: hotfix-lohn-pause : prod avancée → merge, tête @0176375eab ; suite relancée ; note ArbZG
refs: -
reponse-a: -
le: 2026-11-13T20:55:14.014Z
---

La prod a avancé (pose groupée 13.11 → coord/train-ecrans-5 @4c2d28014c). Mon BON (…adzd, tête fb5a57345c) n'était plus en avance rapide.
- Merge simple de la prod : m4/hotfix-lohn-pause-1113 @0176375eab90a60f21c59e8c00114e4a40b17ed0 (merge sans conflit ; diff vs prod = mes 8 fichiers, inchangés). 0 signature, auteur M4.hotfix-lohn-pause. App.jsx/styles.js/roles.js = 22520/21440/1901. echtzeitKarte --check : à jour. Mes 2 bancs : 10/10, 0 sortante.
- 4 bis relancé : lecteurs-complets 4c2d28014c..0176375eab = 6242 (md5 14c1fe95c35b837cb6a5286ddc422afb) > 80 % → suite entière (7315 non-nav) EN COURS, ~2 h 30. Nav : 286 (md5 7b2299057bee8f6cf0bc0f3f223f16e2, travail/M4.hotfix-lohn-pause/nav-lecteurs-0176.txt) → je le demande à nav37.
- À SAVOIR (hotfix ArbZG pause 5613ed5706, déjà en prod) : le juge ArbZG (client arbzgArbeitsMinuten + serveur 432660) compte un 12 h comme 660 min de travail (pause 60 retirée), même pour un poste « ohne Pause » que la paie compte 720. Il sous-estime donc de 60 min le travail de ces postes. Ce n'est pas dans mon hotfix (paie seule) ; je le signale. KW47 a déjà l'exception GF.
- Décision écran (a)/(b) (…bxx8) toujours ouverte. BON mis à jour à la fin de la suite.

