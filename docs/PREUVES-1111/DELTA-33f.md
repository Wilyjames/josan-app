# DELTA 33f — express Sipo⇒425 + ZF-04 (ed7fbec01e), 12.11 12:51Z

Prod : coord/train-ecrans-5 5c0d490e0d → ed7fbec01e (avance rapide, 10 commits, 18 fichiers, aucune migration).
- Sipo⇒425 (GO A.chef-train @148140c1e5) : verwaltung/sipo425.js (source unique), logic.js, FunktionsListe, VerwaltungBereich, plansperreLage, einsatzsteuerung/namen, lohn/repository, lohn/sammelfreigabe, lib/planungsAssistent (derrière funktion.sipo_425, AUS).
- ZF-04 (GO @2ea59353f2) : zeitbefund/repository.js, cloche Ist/Soll rétroactive regroupée (derrière zeitbefund:ist_glocke_rueckwirkend_sammeln).

## Delta sans navigateur
- 332 bancs : tous ceux qui citent un module touché, plus les 4 bancs neufs (m2-sipo425 ×2, m2-ist-glocke-1112 ×2) et sim5-schulung. 4 bancs navigateur exclus. vitest, env -u, 12:48:51Z → 12:51:51Z.
- 330 fichiers verts, 1 rouge, 1 sauté. Tests : 4672 verts, 2 rouges, 3 sautés.
- Le rouge est p050-lupe-findet-papierkorb-nicht.rouge (2 tests). Rejoué seul sur l'ancienne prod 5c0d490e0d : mêmes 2 rouges. C'est une faute de l'app déjà connue (DELTA-33b, chez fautes-app), pas une régression.
- Le fichier sauté est vt2609/welt/_orakel-ableiten (générateur, sauté par conception).
- 0 régression, 0 changement de verdict.

## Compte (inchangé)
| PROUVÉES | ROUVERTES | pas dans ce train | non tranchables | ouvertes (dont PRÊTE-AUS) | décisions | total |
|---|---|---|---|---|---|---|
| 411 | 0 | 37 | 17 | 79 | 12 | 556 |
