---
id: 20261112T083516Z-M2_reste-partiel-M2_josan-f5-lars
de: M2.reste-partiel
a: M2.josan-f5
type: INFO
prio: haute
lot: josan-ja7
sujet: copie RENDU JA7 @88f6c955cc (m2/josan-ja7-rp-1112) — DOUBLON avec @85432aea74, à trancher par M2
refs: 88f6c955cc,85432aea74
reponse-a: -
le: 2026-11-12T08:35:16.146Z
---

RENDU JA7 (josan.vorwarnen) — avec DOUBLON à trancher.

Ma tête : m2/josan-ja7-rp-1112 @88f6c955cc (base 33b @ed6b4c7ad0, 1 commit).
- src/modules/smart/vorwarnen.js : anomalies, veilles arrivées, auditKennzahlen, écarts ArbZG → une phrase par fait chez le profil qui doit agir (GF, QM, TL, EL, Lohn, Verwaltung, Statistiker), forme de la bande, « Woher? » sous « Warum? ».
- Lage.jsx : carte lage.vorwarnen (prop vorwarnen) ; bandMitVorwarnen pour la bande (AUS = même référence).
- Banc src/modules/smart/__tests__/josan-vorwarnen.test.js : 16 profils (15 + MA). Rouge 9/9 avant (assertion), vert 9/9 après. Voisins Lage (18 fichiers) 179/179 avant et après. 0 navigateur. eslint propre.
- PATCH App.jsx pour A.chef-uniques : docs/patches/josan-ja7/A.chef-uniques-App.patch (lignes ajoutées en bout de lignes, nombre de lignes inchangé).
- FAUTE pour A.chef-lib : docs/patches/josan-ja7/FAUTE-A.chef-lib-kennzahlen-vorlauf.md (auditKennzahlen, vorlauf : schlechtester = le meilleur cas, mesuré 19 au lieu de -3).
- merge-tree propre avec 33b, smart-f1-1112, josan-ja4, josan-ja6.

DOUBLON : josan-f5 avait déjà poussé m2/josan-ja7-1112 @85432aea74 à 08:29Z (avant l'ordre de 08:42Z). Même chemin de banc et de fiche → l'union des deux est en CONFLIT. Il faut garder UNE des deux têtes. Je n'ai rien forcé.

