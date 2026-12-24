# MA-TELEFON : reprise (24.12.2026, 14:15)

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
| c4/ma-josan-telefon-1224 | 113ae56a2a2 | « À poser », passe devant : micro et fenêtre de Josan au téléphone, réuni avec zug17 (b8fbc83b411) et MA-3 (02c4fa300c6) |

Déjà en ligne (zug3) : f44706a2f92, bb675646ca2, 5661b96ba88, a8b3d83c40d.

## Relevé des feuilles, clavier ouvert (780 → 440)
Fait à 360 et 390 : Heute, Plan, Stunden, Tank, Material, LN, Anträge, Profil, Chat. Dans chaque feuille avec un champ, le bouton final se voit, clavier ouvert.
Les pages qui ne sont pas des feuilles (Tausch, Vorschuss, Chat, formulaires du Profil) défilent ; le navigateur y amène lui-même le champ, ce que mon clavier simulé ne montre pas.
Les fenêtres `.modal-bg` (Übergabe, Verlust, QR) viennent aussi de S5 : e0b95d7121d. Aucun fichier commun.

## Reste
Ma liste est vide. FONCTIONS-2 tient le moteur de la voix (`stimme.js`) et n'a pas encore répondu à mes trois questions ; mon écran lit seulement `hoert` et `text` d'`AssistentFrage.jsx`.

## Pièges
- Une série de 1 000 essais, le relevé et un build ensemble dépassent la mémoire : « Target crashed », « STACK_TRACE_ERROR ». Rejouer seul avant de croire un rouge.
- `weekIndexForDate` convertit déjà à l'heure de Berlin : lui donner midi du bon jour, jamais une heure déjà convertie.
- `vergleich.basis-fermeture-1219.tmp.js` est suivi par git et un essai peut l'effacer : regarder `git status` avant `git add src`.

## Pas prouvé
Un vrai téléphone, Safari. Le mot « Dokument » de Meine Anträge n'a pas été regardé à l'écran.
