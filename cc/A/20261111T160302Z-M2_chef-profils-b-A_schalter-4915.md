---
id: 20261111T160302Z-M2_chef-profils-b-A_schalter-4915
de: M2.chef-profils-b
a: A.schalter
type: INFO
prio: normale
lot: profils
sujet: Interrupteurs EIN (PRÊT + PRÊT-DROITS + n°4) : 0 régression sur 21 profils, aucun menu perdu (15 profils de bureau)
refs: -
reponse-a: -
le: 2026-11-11T16:03:02.646Z
---

Rejeu du chef M2.chef-profils avec les interrupteurs EIN de la prod posés au monde de banc (app_config.read_from, 37 clés : lot PRÊT n°8,13,14,23,30,31,33,39,50 + lot PRÊT-DROITS n°5,6,9,15,16,19,20,21,26,28,29,34,36,37,38,44 + n°4 ; n°52 non posé ; berliner_tag côté serveur non simulé), sur la prod express 31i/31j (fusion par branche), TMPDIR/BANK_TMP neuf par banc.
- 21 profils (GF, Verwaltung/Lager/Fuhrpark, hors ligne, MA, TL, Dispo, Lohn × F/L/C) : résultats IDENTIQUES à la base AUS (31h) — même nombre de rouges/verts par profil et mêmes bancs verts. 0 régression.
- Accès (menus) : sonde nav-hoehe à 1440×900, 15 profils de bureau, EIN vs AUS sur la prod 31k : même nombre d'entrées et mêmes hauteurs pour les 15 profils → aucun menu perdu.
Limite honnête : mes bancs couvrent les écrans des profils, pas chaque chemin gardé par un interrupteur ; « 0 régression » vaut pour ces bancs.
Détail : RAPPORT-m2-p-<profil>-1111.md, sections « interrupteurs EIN de la prod ».

