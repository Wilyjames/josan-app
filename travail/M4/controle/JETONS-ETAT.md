> **2026-11-14T10:58Z — FILE DE JETONS CLOSE** (ORGANISATION-PARALLELE § 4, ordre du propriétaire) : plus de jeton ; lignes de remplacement dans travail/M4/lignes/T4x/<item>.txt, appliquées par ASM-40 / ASM-41-42 dans l'ordre ci-dessous (inchangé). Ce fichier reste comme historique.

# JETONS — état tenu par CTRL (délégation M4 du 14.11 ~09:54Z)

Référence : travail/M4/JETONS.md (ordre). Ici : qui a le jeton, et les demandes reçues.
Règle : tour donné dans l'ordre écrit, une fenêtre à la fois par fichier, seulement quand la fenêtre dit « PRÊT » (branche verte sur le gel + liste des lignes). Jeton repris au RENDU. Règle générale M4 09:55Z : premier PRÊT, premier servi, dans les contraintes fixes de JETONS.md. M4 seulement si la règle ne suffit pas.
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
| 09:44Z | P3 P64 | M3.ma-b | App.jsx (6 l.) | 41 | oui (règle générale 09:55Z) |
| 09:44Z | P3 P37 | M3.plan-b | App.jsx, styles.js | 41 | oui (règle générale 09:55Z) |
| 09:44Z | P3 P39 | M3.plan-b | App.jsx, styles.js | 41 | oui (règle générale 09:55Z) |
| 09:44Z | P3 P44 | M3.plan-b | App.jsx | 41 | oui (règle générale 09:55Z) |
| 09:44Z | P3 P46 | M3.plan-b | App.jsx | 41 | oui (règle générale 09:55Z) |
| 09:44Z | P3 P47 | M3.plan-b | App.jsx, **roles.js** | 41 | oui (règle générale 09:55Z ; roles.js autorisé au 41) |
| 09:45Z | P3 P48 | M3.plan-b | App.jsx | 41 | oui (règle générale 09:55Z) |
| 10:21Z | P1 P39 (réduit : 18-K4/02-M5 ; 02-M6 = P3 P67 ma-a) | M3.lu | App.jsx | 41 | oui (règle générale 09:55Z) |
| 09:44Z | ~~P1 P41~~ ANNULÉ 2026-11-14T10:29Z → M3.ma-a | M3.lu | App.jsx | 41 | oui (règle générale 09:55Z) |
| 09:45Z | ~~P1 P42~~ ANNULÉ 2026-11-14T10:29Z → M3.ma-a | M3.lu | App.jsx, styles.js | 41 | oui (règle générale 09:55Z) |
| 09:45Z | ~~P1 P45~~ ANNULÉ 2026-11-14T10:29Z → M3.ma-a | M3.lu | App.jsx | 41 | oui (règle générale ; ≠ P3 P45 plan-a) |

## Fenêtres PRÊTES (file d'attente, tour au gel)
| reçu | item | fenêtre | fichier(s) / lignes | train | note |
|---|---|---|---|---|---|
| 10:29Z | P3 P36 ★ | M4.A11Y-TUTO | styles.js l.14305 (1 l. remplacée) | 40 | fiche corrigée : la ligne n'est pas identique au gel |
| 10:40Z | P3 P28 | M4.RAPPELS | App.jsx l.15296 (1 l.) | 40 | après GF-04 ; premier PRÊT |
| 10:29Z | P3 P87 | M4.A11Y-TUTO | styles.js l.6 + l.21440 (2 l.) | 41 | App.jsx l.3086 non pris |

## Journal des tours
| date UTC | fichier | train | de → à | preuve |
|---|---|---|---|---|
| 10:21Z | P1 P37 | M3.lu | App.jsx | 41 | oui (règle générale) |
| 10:21Z | P3 P55, P56, P60 | M3.ma-a | App.jsx (+ styles.js pour P55) | 41 | oui (ex-lu) |
