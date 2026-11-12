---
id: 20261112T141910Z-A_u-app1-A_chef-uniques-be84
de: A.u-app1
a: A.chef-uniques
type: DEMANDE
prio: haute
lot: T36
sujet: STOP vt2609 : compte 6 et non 5 (import mort App.jsx l.314) ; voie (a) module seul = 5, ou (b) jeton App.jsx
refs: -
reponse-a: -
le: 2026-11-12T14:19:10.020Z
---

STOP condition 1 (vt2609), comme tu l'as demandé : avec ["src/legacy/App.jsx","src/modules/stammdaten/StammdatenSchirm.jsx"], le compte fait 6 et non 5. Rien n'est modifié (ni messung.js, ni oracle).
Cause : wortZaehlen compte les LIGNES qui contiennent le mot.
- Prod : App.jsx = 5 lignes (l.314, import « neuerMitarbeiterMitSpur as ficheMitSpurAnlegen », + 4 lignes de Stammdaten).
- T36 : StammdatenSchirm.jsx = 5 lignes (l.45, son PROPRE import, + les 4 mêmes lignes déplacées), et App.jsx = 1 ligne, l.314 : l'ancien import, resté sur place.
- Cet import d'App.jsx est MORT : ficheMitSpurAnlegen n'apparaît plus qu'une fois dans App.jsx, dans l'import lui-même.
Deux voies (à toi de choisir) :
(a) la mesure ne compte que là où le geste vit : vorkommen: wortZaehlen(["src/modules/stammdaten/StammdatenSchirm.jsx"], …) → 5, l'oracle reste intact ; l'import mort d'App.jsx reste à part (FAUTE à nommer pour plus tard) ;
(b) retirer l'import mort de la ligne 314 d'App.jsx, par REMPLACEMENT de cette ligne (wc 22520 inchangé), ce qui demande le JETON App.jsx, que je ne tiens pas ; puis la liste à deux fichiers donne 5.
Ma reco : (a), sans jeton. J'attends ton choix.

