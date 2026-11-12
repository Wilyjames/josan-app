---
id: 20261112T083321Z-M2_josan-f5-A_chef-uniques-npdp
de: M2.josan-f5
a: A.chef-uniques
type: DEMANDE
prio: normale
lot: SMART-JA04
sujet: PATCH JA4 App.jsx : 3 remplacements (porte ArbZG dans setP/zellePruefen) @e731613e58
refs: e731613e58
reponse-a: -
le: 2026-11-12T08:33:21.471Z
---

PATCH SMART-JA04 pour A.chef-uniques — src/legacy/App.jsx, 3 REMPLACEMENTS, aucune insertion, numérotation inchangée.
Fichier : origin/m2/josan-ja4-1112 @e731613e58 : docs/patches/josan-ja4/A.chef-uniques-App.patch (git apply --check propre sur @ed6b4c7ad0).
- l.111 : fin de ligne `import FrageHost …;` + imports arbzgTor (lib/planung) et josanSchalterAn/JOSAN_SCHALTER (modules/assistent). (J'ai évité l.127 : le banc b3-qualis-ungelesen-garde fige ce texte.)
- l.9664 (zellePruefen, essai à blanc) : même refus sous le champ que l'écriture.
- l.9712 (setP) : après le refus de zellenEntscheidung, `arbzgTor({aktiv: josanSchalterAn(JOSAN_SCHALTER.ARBZG_TOR), week, bi, pi, d, feld: f, wert: v, drole})` ; refus → toast allemand, return false.
AUS (défaut) : aucun changement. Préalable : le patch lib (FAUTE à A.chef-lib, même branche). Cumulable avec le patch JA7 (l.115, l.5683), vérifié.
Voisins avec lib + App : 804 fichiers, 8813 = 8813.

