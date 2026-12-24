# MA-TELEFON : reprise (24.12.2026, 22:05)

## Mission
Tout ce que le Mitarbeiter fait au téléphone : 360 × 780, processeur lent, 4G, coupures. Coordination et mise en ligne : COORD.

## Branches (ni clé neuve, ni migration, ni montant)
| Branche | sha | État |
|---|---|---|
| c4/ma-schlange-1224 | dffd2504fa7 | dans zug5 |
| c4/ma-nacht-berlin-1224 | 882382f54e7 | dans zug15 : la nuit de Heute à l'heure de Berlin |
| c4/ma-lohn-wege-b-1224 | 84d6f3bf65b | dans zug15 : les trois chemins du Lohn d'ABNAHME-2. Remplace c4/ma-lohn-wege-1224 |
| c4/ma-au-wort-1224 | 7249823611a | dans zug15 : « AU » pour une Krankmeldung seulement ; contient la précédente |
| c4/ma-blatt-ende-1224 | 83e9418a15b | dans zug15 : Krankmeldung et Abweichung, clavier ouvert |
| c4/ma-blatt-ende-b-1224 | c3714b929c7 | dans zug15 : Tag nachmelden, Reklamieren, Tank, Verlust, Urlaub ; contient la précédente |
| c4/ma-josan-telefon-1224 | 113ae56a2a2 | dans zug17 et après : micro et fenêtre de Josan au téléphone, réuni avec zug17 (b8fbc83b411) et MA-3 (02c4fa300c6) |
| c4/ruhe-telefon-1224 | 8ee584e7568 | la ville calme au téléphone, prise par LOTS-VILLE |
| c4/ma-ruhe-mein-b-1224 | 577dd7a75c4 | dans zug26 : « Mein digitaler Zwilling » calme, clé zwilling:ruhe_1224 |
| c4/ma-bester-plan-b-1224 | b4d287022b9 | repris par FONCTIONS-1 (5f92d6ed473) : ne plus poser |
| c4/ma-premium-telefon-1224 | f20d38b26cf | dans zug28 : huit écrans refaits au téléphone |
| c4/ma-wily-telefon-1224 | 8c82df28105 | contenu dans la suivante |
| c4/ma-tasten-telefon-1224 | 1d46a88b613 | dans zug30 : Wily au téléphone, micro, « Folgen », Anträge, Neue Baustelle |
| c4/ma-tasten2-telefon-1224 | 4f85e6e706f | dans zug31 : « Drei Pläne », sur smart-4 |
| c4/ma-fenster-telefon-1224 | 7916e6bfd57 | dans zug32 : Kraftstoff, Zeiterfassung, Kompass, Zahlen-Cockpit, connexion ; sur zug30-stand-1805 |
| c4/ma-ln-ruecklauf-b-telefon-1224 | 46e5189eb42 | dans zug32 : carte « Rücklauf », sur buero-jumeau3-karten |
| c4/ma-profile-telefon-1224 | d07e34bfc02 | dans zug34 : suite de 90f3c52de96 (pris au train 33) |
| c4/ma-wochenplan-telefon-1224 | 1b0d6870bc0 | dans zug36 : une carte par personne dans la Schicht |
| c4/ma-buero-telefon-1224 | d1b1b125a2e | 2c1f8c97e03 dans zug37 ; la suite est dans la branche suivante |
| c4/ma-lohntabelle-1224 | 560f5f0bf1c | « À poser », train 40 : tout le bureau au téléphone, Lohn-Monat en tableau |
| c4/ma-knoepfe-1224 | 64e7514243d | « À poser » : un bouton par chose qui attend le Mitarbeiter, sur zug40-stand-2306 |

Déjà en ligne (zug3) : f44706a2f92, bb675646ca2, 5661b96ba88, a8b3d83c40d.

## Relevé des feuilles, clavier ouvert (780 → 440)
Fait à 360 et 390 : Heute, Plan, Stunden, Tank, Material, LN, Anträge, Profil, Chat. Dans chaque feuille avec un champ, le bouton final se voit, clavier ouvert.
Les pages qui ne sont pas des feuilles (Tausch, Vorschuss, Chat, formulaires du Profil) défilent ; le navigateur y amène lui-même le champ, ce que mon clavier simulé ne montre pas.
Les fenêtres `.modal-bg` (Übergabe, Verlust, QR) viennent aussi de S5 : e0b95d7121d. Aucun fichier commun.

## Reste
Attendre et juger à 360 et 390 : la vraie page de LOTS-VILLE avec les boutons du Zwilling, Z3 (« Scheine »), JUMEAU-3 (l32 et l33 après la retouche).
Ouvert : « Aufgabe erledigt » et « Aushang gelesen » en un appui depuis Heute ; donner alors le nom de la fonction à MA-3.
Au téléphone, un tableau large reste un tableau qui glisse, pas de cartes (COORD, 24.12. 22:27).

## Pièges
- Une série de 1 000 essais, le relevé et un build ensemble dépassent la mémoire : « Target crashed », « STACK_TRACE_ERROR ». Rejouer seul avant de croire un rouge.
- `weekIndexForDate` convertit déjà à l'heure de Berlin : lui donner midi du bon jour, jamais une heure déjà convertie.
- `vergleich.basis-fermeture-1219.tmp.js` est suivi par git et un essai peut l'effacer : regarder `git status` avant `git add src`.

## Pas prouvé
Un vrai téléphone, Safari. Le mot « Dokument » de Meine Anträge n'a pas été regardé à l'écran.
