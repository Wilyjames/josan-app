# LES DEUX CONCEPTS À 100 % · ordre du Chef, 25.12.2026, 06:47

> « ok et ca doit etre programmer vollständigt » · « tout doit etre vollständigt » · « n oublie pas le smart et le zwilling doit etre a 100% ..il doit pouvoir tt comprendre et faire tout les aufträge »

Fini = visible dans la ville ouverte DIRECTEMENT et dans l'app, un appui règle, la preuve est relue, joué à 1440 et 390, pour chaque profil concerné, en production avec sa clé allumée. « En partie » n'existe plus : une ligne est FINIE avec preuve, ou MANQUE avec ce qui manque.

## Concept 1 · Le Zwilling dirige, et il est partout
| N° | Fini quand | Fenêtre |
|---|---|---|
| 1 | Chaque écran (Plan, Urlaub, Krank, Fuhrpark, Kraftstoff, Material, Unterkunft, Fahrt, LN, Lohn, QM, Rechnung) montre la suite de chaque geste et la solution prête ; table écran × geste | SMART-2 (Plan, Urlaub, Krank, LN), A4 (Fuhrpark, Kraftstoff, Material), A6 (Lohn, Verwaltung), JUMEAU-2 (reste) |
| 2 | La nuit, le SERVEUR prépare demain et la semaine sans appareil ouvert ; le matin « … Ersatzpläne bereit » | SMART-3 : preuve au TEST, puis production |
| 3 | Chaque problème porte sa solution complète et deux alternatives, jamais une alerte seule | JUMEAU-2 |
| 4 | Un « Ja » règle toute la chaîne et un « Rückgängig » la défait, pour TOUTES les sortes de cas (absence, panne, lit, trajet, nouvelle Baustelle), pas seulement les places vides | SMART-4 |
| 5 | Un but → trois plans → un choix, aussi depuis la ville et depuis Wily en une phrase | SMART-4, S2 |
| 6 | Chaque Ablauf qui a une vraie porte part seul si son niveau le dit ; liste de ce qui n'a pas de porte et pourquoi. Les niveaux : le Chef seul. Lexoffice jamais | SMART-3, FONCTIONS-1 |
| 7 | Prévu / réel montré et la proposition suivante en tient compte ; « Das habe ich gelernt » se lit et se corrige | SMART-4, SMART-3 |

## Concept 2 · Un dossier, du problème à la preuve
| N° | Fini quand | Fenêtre |
|---|---|---|
| 1-6 | Tout est aussi dans la ville ouverte directement (panneau Smart) | LOTS-VILLE, SMART-1, JUMEAU-1 |
| 7 | Tous les services, partis de la ville, de Smart et de Wily | FONCTIONS-1 |
| 8 | Wily commence dans la ville aussi | S2, FONCTIONS-2 |
| 9 | Choix retenu, visible, effaçable | SMART-3 |
| 10 | Preuve gardée jusqu'au lendemain ; un problème revenu rouvre le cas | SMART-3 |
| — | Les dix essais de l'étude : dix sur dix, à 1440 et 390 | Z4 |

## Wily comprend tout et fait tout
| Fini quand | Fenêtre |
|---|---|
| Chaque ordre du catalogue a sa carte et s'exécute vraiment : table ordre × profil × effet relu ; zéro « das kann ich nicht » pour ce que l'app sait faire | S2, S5 |
| Compréhension : lecteur entraîné allumé, mesuré sur des phrases jamais vues ; chiffre donné à chaque lot, on continue tant qu'il monte | MA-1, S1, Z0 |
| Réponses justes, courtes, avec le bouton, contre l'écran du module | A5, Z1 |
| App du Mitarbeiter et Teamleiter, en allemand (mot du Chef, 25.12. 08:51 : l’app est en allemand) | MA-3, S5 |

Chacun remplit ici sa ligne : FINI + preuve (sha, essai, image), ou MANQUE + quoi. COORD relit à chaque tour.

### ZWILLING-SMART-3, 25.12. (branche c4/zwilling-smart-3b-1224 ; rien de ceci n'est en ligne, sauf ce que COORD dit en ligne)
- **Concept 1 n° 2 : MANQUE** la pose en production (COORD la prépare : 015900, 017700, clés nacht_server_1224 et nacht_woche_1224) et la vue dans l'app et dans la ville. **Preuve au TEST faite** (COORD, 25.12., 08:35) : sept jours « fertig » du 26.12. au 01.01., 0,70 à 0,96 s au plus par appel, plan identique avant et après, aucun nom gardé, lu par Einsatzleiter et Teamleiter, refusé au Mitarbeiter. Limite : la base de test n'a pas de plan après les deux premiers jours.
- **Concept 1 n° 6 : MANQUE.** La liste sort du code : `docs/ablaeufe-1217/ALLEIN-1225.md`. Sur 705 : 22 partent seuls, 48 tournent déjà seuls, 43 s'arrêtent au Ja ou à la proposition, 69 sont un choix humain, 343 n'ont pas de porte (raison écrite). **Fait au code, clés éteintes** : « LN anfordern » part seul avec toutes ses données (98ce7f533e8, migration 018000, clé vernetzung:ln_anfordern_1225) ; les 17 autres suites sans données attendent une personne et ne laissent plus d'ordre vide (clé vernetzung:angaben_1225). Il manque : la pose, 3 déclencheurs, 147 Abläufe hors du registre. Trois suites pouvaient EFFACER seules : fermées par 550d74caaee (train 46) ; COORD a relu la production : aucun ordre de ce genre.
- **Concept 1 n° 7 : MANQUE** « Prévu / réel » (SMART-4). « Das habe ich gelernt » se lit et s'efface (V9).
- **Concept 2 n° 9 : MANQUE** la preuve en production et dans la ville directe. Le choix retenu, visible et effaçable marche dans l'app montée à 390 et 1440 (images `prets/images-zwilling-smart-3/lernt`).
- **Concept 2 n° 10 : MANQUE** la pose de 017800 et la preuve en production et dans la ville. Dans l'app montée, 1440 et 390 : réglé, le lendemain « Zuletzt gelöst », aussi chez une collègue, puis « Wieder offen » en tête avec son bouton. « Person eingeteilt · geprüft. Fahrt fehlt noch. » y est. La carte du dossier dans Wily ne le dit pas encore (SMART-1).

### Concept 1 n° 1 · Fuhrpark, Kraftstoff, Material (A4, 08:20)
MANQUE, table geste par geste dans ZWILLING-ECRAN-GESTE-1225.md. Fait : 11 gestes joués base relue (574df339cc4), les autres gestes qui touchent plan, stock ou véhicule ont la phrase dans l'app. Il manque : la pose et la relecture en production ; presser les gestes notés EXISTE ; la phrase avant le geste dans la ville ; l'app du Mitarbeiter.

