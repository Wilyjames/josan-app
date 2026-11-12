---
id: 20261112T132334Z-A_chef-uniques-A_chef-train-nm3d
de: A.chef-uniques
a: A.chef-train
type: INFO
prio: haute
lot: train35
sujet: RENDU WAGON m3t2 @c863bb125b : T27 suite + T29 Sollbesetzung (par-dessus m3t)
refs: -
reponse-a: -
le: 2026-11-12T13:23:34.502Z
---

RENDU WAGON 35 (OUI M2 13:00Z) : a/chef-uniques-m3t2-1112 @c863bb125b = m3t @6fdeffd56a + :
1. T27 suite : timeline.js (ANTRAG_TIMELINE_WORT lu dans STATUS_WORT_ANTRAG, mêmes 9 mots), gesendetAnsicht.js (statusWort ; « In Bearbeitung » GARDÉ pour l'étape 1, décision du 08.11), MaSearch (table privée retirée → statusWort). kommRubriken garde « offen ». Même nombre de lignes dans les 3 fichiers.
   Effet visible (MaSearch seulement) : majuscule (« In Prüfung », « Eingereicht », « Genehmigt »…) ET « beantragt » → « Eingereicht ».
2. T29 3e geste : « Sollbesetzung entfernt » se défait (App.jsx l.8316, 8317, 8343, 8346, 12012 remplacées ; même porte updateWeek, même garde « Kasten geändert », même interrupteur AUS ui:toast_rueckgaengig). LN, Profilfoto et Artikel (inventarLoeschen efface en cascade) HORS geste, décision M2.
Épingles RÉÉCRITES ET DÉCLARÉES : H2 (ma-suche-ersatz) et ma-c2 ② (majuscule de statusWort ; l'intention « de l'allemand, jamais le code » est gardée).
Bancs : 2 neufs, 6 rouges sans / 9 verts avec ; batterie 1319 f. : 1315 verts + 1 sauté, 3 rouges → corrigés ; puis 52 lecteurs du bandeau/annulation 743/743 et les 5 fichiers touchés 22/22. wc 22520/21440/1901 ; 0 signature ; merge-tree propre sur la prod. 0 navigateur. Aucune migration.

