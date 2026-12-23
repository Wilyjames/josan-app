# S6-PLANEN : ce qui existe, ce qui manque (code lu le 23.12., tête c8df5beecde)

**En une phrase : le brouillon de la semaine marche et juge les pièces, le repos et les heures, mais ni le véhicule, ni le trajet, ni le lit ; la Prüfung de la paie montre et range les écarts, mais ne propose aucun geste et ne répond à aucune question.**

FAIT = code monté dans l'écran et alimenté. MANQUE = tout le reste. **Preuves du 23.12. : lecture du code. L'image de chaque FAIT vient avec le lot qui touche son écran ; avant elle, FAIT reste à confirmer à l'écran.**
Fichiers : volet `src/modules/einsatzsteuerung/components/PlanungsPanel.jsx` (P, monté `src/legacy/App.jsx:11322`), brouillon `src/lib/planung/wochenVorschlag.js` (W), variantes `wochenLots.js` (L), phrase `planSatz.js` (S), paie `src/modules/lohn/pruefassistent.js` (R) et `components/PruefassistentPanel.jsx` (RP, monté `LohnBereich.jsx:1048`).

## La règle de faisabilité (la même que le Planspiel)
**ÉTAT D'AVANT. Tout ce qui est MANQUE ci-dessous est livré depuis, clé éteinte, sauf ce que la fiche `prets/S6-PLANEN.md` nomme sous « Reste ».**
**Lot 1 livré, clé éteinte : véhicule, trajet, lit jugés dans le brouillon, l'Ersatz, les variantes, « Was wäre wenn » et le jour. Le tableau dit l'état d'avant.**

| Ce qui est jugé avant de proposer quelqu'un | État |
|---|---|
| Porte unique, Nachweis, 60 Std. par semaine, repos | FAIT (W, boucle des candidats) |
| **Véhicule** (places, atelier, TÜV, conducteur avec permis) | **MANQUE** |
| **Trajet** (arrive-t-il, trop loin pour rentrer) | **MANQUE** : la distance classe, elle n'écarte jamais |
| **Lit** (aucun lit pour quelqu'un qui ne peut pas rentrer) | **MANQUE** |
| Même règle pour Ersatz, variantes, « Was wäre wenn », candidats du jour | **MANQUE** : tous passent par W |

## §7.4 Planungsassistent
| Demande | État |
|---|---|
| « Zu tun » rangé par jour, Baustelle, fonction | FAIT (`zuTunGruppen.js`) |
| Raisons d'une proposition | En partie : Meldung, Nachweis, repos. MANQUE : les km, le lit, le véhicule, « Warum A und nicht B? » |
| Pourquoi quelqu'un est écarté | FAIT pour Nachweis, repos, semaine ; MANQUE pour le reste |
| Stratégies avec leur phrase | FAIT ; « depuis quand » : FAIT aussi (bandeau « Reihenfolge der Vorschläge », `baremAnzeige`), corrigé à la relecture |
| Matrice des distances, sources, causes | FAIT ; MANQUE : les personnes derrière un nombre, et la question « Wie weit ist … von …? » |
| Unterkunft-Fälle « nicht beurteilbar » | MANQUE : un nombre, les causes seulement au survol (`App.jsx:11717`) ; pas groupés par donnée manquante, ni qui la saisit |
| Plan / Ist | MANQUE : ne dit pas à qui est l'écart, aucun « Ist anfordern » |
| Phrases | « Plane … » pour UN jour (S). MANQUE : plusieurs jours, « Fülle », « Dupliziere », « Tausche », « Such Ersatz », « Kopiere Woche », changer de stratégie |
| Comparer deux variantes | Heures et équité de la semaine : FAIT. Km et nuits : MANQUE, écrit « nicht berechnet » (`PlanungsVergleich.jsx:66`). MANQUE aussi : coûts, équité du mois, variantes gardées |
| Beifahrer | FAIT (`lib/smart/beifahrerPlan.js`) |

## §7.5 Prüfassistent
| Demande | État |
|---|---|
| Phrase de tête, écarts groupés par cause ou personne, responsable, saut au bon endroit | FAIT (R `pruefGruppen`, `beifahrerKopf`) |
| Mois mélangés, « Wie kommt der Betrag zustande? » | FAIT |
| Mémoire « Kommt wieder » | Par personne : FAIT (R `pruefGedaechtnis`). Par Baustelle et Kunde, leçon proposée : MANQUE |
| Un geste par cause (rappeler la Bestätigung, demander l'Ist ou le Beleg, « Schick das an … ») | **MANQUE** : on regroupe et on saute, rien de plus |
| Poser une question (§7.5.4) | **MANQUE** : pas de champ |
| Vorschau dès le 25 : « Monat wird nicht abschließbar » | **MANQUE** |
| Simulation sans les points ouverts, « Was war im August anders? » | **MANQUE** |
| Saisie guidée du Stundensatz | **MANQUE** |

## Ordre des lots
1. Le juge du moteur dans le brouillon, l'Ersatz, les variantes et le jour ; raisons avec les km. 2. §7.4 : cas groupés avec personnes et responsable, Plan / Ist, comparaison. 3. Phrases. 4. §7.5 : gestes, questions. 5. §7.5 : Vorschau, mémoire, simulation, saisie guidée.
