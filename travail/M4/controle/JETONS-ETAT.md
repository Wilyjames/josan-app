# JETONS — état tenu par CTRL (délégation M4 du 14.11 ~09:54Z)

Référence : travail/M4/JETONS.md (ordre). Ici : qui a le jeton, et les demandes reçues.
Règle : tour donné dans l'ordre écrit, une fenêtre à la fois par fichier, seulement quand la fenêtre dit « PRÊT » (branche verte sur le gel + liste des lignes). Jeton repris au RENDU. Hors ordre ou conflit → M4 tranche.
Aucun tour n'est donné avant le message de M4 « gel 39 = <commit> ».

## Jeton en cours
| fichier | train | détenteur | depuis (UTC) | branche@commit | lignes |
|---|---|---|---|---|---|
| App.jsx | — | personne | — | — | — |
| roles.js | — | personne | — | — | — |
| backup.js | — | personne | — | — | — |
| styles.js | — | personne | — | — | — |

## Demandes reçues (pas encore PRÊT : réponse « file publiée, demande le tour au moment PRÊT »)
| reçu | item | fenêtre | fichier(s) | train | dans la file ? |
|---|---|---|---|---|---|
| 09:43Z | P3 P18 | M3.plan-b | App.jsx, backup.js | 40 | oui (App n°5, backup n°2) |
| 09:44Z | P3 P22 | M3.plan-b | App.jsx | 40 | oui (n°6) |
| 09:44Z | P3 P33 | M3.ma-b | App.jsx (8 l.) | 40 | oui (n°7) |
| 09:43Z | P3 P67 | M3.ma-a | App.jsx (3 zones) | 41 | oui (n°9) |
| 09:43Z | P3 P68 | M3.rech | App.jsx (8 l.) | 41 | oui (n°9, après P20) |
| 09:44Z | P3 P64 | M3.ma-b | App.jsx (6 l.) | 41 | **NON → M4** |
| 09:44Z | P3 P37 | M3.plan-b | App.jsx, styles.js | 41 | **NON → M4** |
| 09:44Z | P3 P39 | M3.plan-b | App.jsx, styles.js | 41 | **NON → M4** |
| 09:44Z | P3 P44 | M3.plan-b | App.jsx | 41 | **NON → M4** |
| 09:44Z | P3 P46 | M3.plan-b | App.jsx | 41 | **NON → M4** |
| 09:44Z | P3 P47 | M3.plan-b | App.jsx, **roles.js** | 41 | **NON → M4** (la file dit « roles.js : rien au 41 hors GF-04 ») |
| 09:45Z | P3 P48 | M3.plan-b | App.jsx | 41 | **NON → M4** |
| 09:44Z | P1 P39 | M3.lu | App.jsx | 41 | **NON → M4** |
| 09:44Z | P1 P41 | M3.lu | App.jsx | 41 | **NON → M4** |
| 09:45Z | P1 P42 | M3.lu | App.jsx, styles.js | 41 | **NON → M4** |
| 09:45Z | P1 P45 | M3.lu | App.jsx | 41 | **NON → M4** (ne pas confondre avec P3 P45 plan-a, qui est dans la file) |

## Journal des tours
| date UTC | fichier | train | de → à | preuve |
|---|---|---|---|---|
