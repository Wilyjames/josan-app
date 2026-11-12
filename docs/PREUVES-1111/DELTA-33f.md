# DELTA 33f — express Sipo⇒425 + ZF-04 (ed7fbec01e), 12.11 12:51Z

Prod : coord/train-ecrans-5 5c0d490e0d → ed7fbec01e (avance rapide, 10 commits, 18 fichiers, aucune migration).
- Sipo⇒425 (GO A.chef-train @148140c1e5) : verwaltung/sipo425.js (source unique), logic.js, FunktionsListe, VerwaltungBereich, plansperreLage, einsatzsteuerung/namen, lohn/repository, lohn/sammelfreigabe, lib/planungsAssistent (derrière funktion.sipo_425, AUS).
- ZF-04 (GO @2ea59353f2) : zeitbefund/repository.js, cloche Ist/Soll rétroactive regroupée (derrière zeitbefund:ist_glocke_rueckwirkend_sammeln).

## Delta sans navigateur
- 332 bancs : tous ceux qui citent un module touché, plus les 4 bancs neufs (m2-sipo425 ×2, m2-ist-glocke-1112 ×2) et sim5-schulung. 4 bancs navigateur exclus. vitest, env -u, 12:48:51Z → 12:51:51Z.
- Brut : 330 fichiers verts, 1 rouge, 1 sauté (4672 tests verts, 2 rouges, 3 sautés).
- CORRECTION 13:25Z (fautes-app …abnh, M2 d'accord) : le rouge était p050-lupe-findet-papierkorb-nicht.rouge.test.js, une COPIE PÉRIMÉE non suivie qui traînait dans mon arbre t33a. Elle n'est pas dans la prod (git ls-files : absente). Ses rouges sont « ReferenceError: menueZentrale is not defined ». Les vrais bancs de la prod, p050-lupe-findet-papierkorb-nicht.test.js et -schirm.test.js, sont VERTS sur ed7fbec01e : 2/2 fichiers, 5/5 tests.
- Net, sur les 331 fichiers suivis : 330 verts, 1 sauté, 0 rouge.
- Leçon : la liste d'un delta se prend désormais par git ls-files, jamais par find dans l'arbre.
- Le fichier sauté est vt2609/welt/_orakel-ableiten (générateur, sauté par conception).
- 0 régression, 0 changement de verdict.

## Compte (inchangé)
| PROUVÉES | ROUVERTES | pas dans ce train | non tranchables | ouvertes (dont PRÊTE-AUS) | décisions | total |
|---|---|---|---|---|---|---|
| 411 | 0 | 37 | 17 | 79 | 12 | 556 |
