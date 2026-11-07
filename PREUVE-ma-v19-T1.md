# VERDICT ma-v19-angleich · RENDU 2a (1415c07cf) et 2a-bis (92a74c6f0) : REJETÉS (1 Majeur, paie)

Patch-id annoncés, vérifiés : 2a = 07219ee791b8, 2a-bis seul = e733b0892832.

## Ce qui passe
- Invariants : App.jsx 22520, styles.js 21440, roles.js 1901.
- Bancs ma-v19 ×3 : 7/7. ESLint 0 sur les fichiers touchés. Build prod 0.
- merge-tree : 0 contre `d04b54d73` (= tête de `k3/deploy-t25`), 0 contre la prod.
- 2a-a vérifié : « Kann nicht » (App.jsx:21112-21121) n'écrit qu'un message et une cloche, sans changer aucun statut. Le sous-titre « (QM) » de 2a-d est juste.
- Mutants (4) : sans le tri, sans le câblage, tolérance 0 traitée comme vide, retrait de « QM ». Les 4 sont attrapés.

## MAJEUR (paie) : la phrase des pauses ne dit pas la règle que la paie applique
- `maIstHinweis.js:27-33` affiche les seuils bruts de `PAUSENREGEL` : « ab 5 Std. → 30, ab 9 Std. → 45, ab 10 Std. → 60 ».
- Mais `lohn.js:907` (`pauseMinFor`) applique, pour toute Schicht datée depuis `pausenregelAb` / `pause6hAb` (01.09.2026 tous deux) : jusqu'à 6 h brutes, pas de pause ; plus de 9 h strictement pour 45 min ; règle « LN-Konformität 05.11 », `lohn.js:893-897`.
- Mesuré sur la tête, pour une Schicht du 20.11.2026, en minutes de pause retenues :

| Durée | 5 h | 5,5 h | 6 h | 6,5 h | 9 h | 9,5 h | 10 h |
|---|---|---|---|---|---|---|---|
| Paie (`pauseMinFor`) | 0 | 0 | 0 | 30 | 30 | 45 | 60 |
| Phrase affichée | 30 | 30 | 30 | 30 | 45 | 45 | 60 |

- Scénario : un MA saisit 08:00-14:00 (6 h). La phrase lui annonce 30 min de pause, la paie n'en retient aucune. Un 07:00-16:00 : la phrase annonce 45, la paie retient 30. Sous la saisie même de l'Ist-Zeit, l'app contredit sa propre paie.
- Le banc `ma-v19-ist-hinweis.test.js:5-8` épingle la phrase fausse.
- Décision (subsidiarité, Wortlaut « paie corrigée seulement par l'app » et ordre de B : « les pauses suivent la règle Lohn actuelle ») : c'est la règle de CODE en vigueur qui fait foi. Le « ≥5h 30, ≥9h 45 » de l'ordre de B date d'avant LN-Konformität.
- Remède, affichage seul et sans toucher au calcul :
  - dériver la phrase de la même règle que `pauseMinFor` pour le jour de la Schicht (ou le jour courant) ; `pausenregelAb` et `pause6hAb` sont exportés ;
  - ajouter un banc qui compare, pour h ∈ {5, 5,5, 6, 6,5, 9, 9,5, 10}, la minute annoncée et `pauseMinFor(h*60, jour)`.
  - Si la règle diffère selon la date (Schicht d'avant le 01.09), la phrase suit la date de la Schicht saisie.

## Mineurs (ne bloquent pas, à prendre dans le même push)
- `maIstHinweis.js:20` dit que « `tt` les dit dans les cinq autres langues ». C'est faux : aucune des deux phrases n'est au dictionnaire. Un MA polonais ou roumain lit de l'allemand. Ajouter les entrées, ou retirer l'affirmation.
- Tolérance 0 : la phrase « Jede Abweichung… » suit la saisie du MA (App.jsx:20515, qui respecte 0). Mais la voie paie (App.jsx:2573, `istToleranz||15`) change 0 en 15. Incohérence préexistante, hors lot : constat pour B.

2a seul est posable techniquement : le module n'y est câblé nulle part. Mais il porte la phrase fausse et son banc. Je rejette les deux têtes ensemble. Contre-relecture : 20 min.
