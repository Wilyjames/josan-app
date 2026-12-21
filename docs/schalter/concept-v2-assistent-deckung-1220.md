# concept:v2_assistent_deckung_1220 — V2 · Assistent « Personal einstellen? » : la semaine dans le geste et les Folgewochen lues (compte 3, 20.12.2026, concept 15.3 l. 1178, 15-30 et 15-32)

**Clé** : `read_from["concept:v2_assistent_deckung_1220"] = "an"` — AUS par défaut (absente). Lue par `src/modules/v2/anschluss/assistentDeckung1220.js` (`deckungAn`). Aucune migration, aucune écriture, aucun appel réseau.

**Retour** : clé absente, illisible ou ≠ "an" → `folgewochenLesen` rend null (`folgewochen: null` comme avant) et `deckungMit` rend la réponse reçue, le MÊME objet : l'Assistent est identique à l'octet.

**Profil** : jedes Profil, das die Ansicht „plan“ hat ; les semaines suivantes sont lues avec les droits du profil courant (même filtre que la semaine montrée).

## Pourquoi
15.3, exemple « Dois-je recruter 53 personnes ? » : « Le bouton proposé ouvre le contrôle commun avec la semaine sélectionnée » (15-30) et « Si les semaines suivantes sont illisibles, la conclusion sur un besoin durable reste ouverte » (15-32). Avant : le geste ne disait pas la semaine, et `folgewochen: null` était passé en dur, donc la conclusion était TOUJOURS ouverte.

## Ce que fait la clé
- **15-30** : le geste « Gemeinsame Prüfung der Woche ab TT.MM.JJJJ öffnen » et toute ligne qui mène au contrôle commun portent la semaine (`montag`, `weekTag` dans le ziel) ; semaine illisible → le geste d'avant. Limite dite : le saut de l'hôte (`go(view, {anker})` dans App.jsx, épinglé) ne relaie pas encore `weekTag` ; la semaine est dans le geste et dans son texte.
- **15-32** : les semaines suivantes PRÉSENTES avec leurs blocs dans l'état de l'Assistent (3 au plus) sont calculées par le même moteur ; une ligne par semaine lue (« Folgewoche ab TT.MM.JJJJ : n von m Schichten nicht gemeinsam besetzbar » ou « alle m Schichten gemeinsam besetzbar »). Au moins une semaine lue → la conclusion n'est plus « ouverte » et « Folgewochen nicht gelesen » disparaît des données manquantes. Aucune semaine suivante lue → « Folgewochen nicht gelesen », conclusion ouverte.
- **Hors lot** : « Deckung je Funktion » (15-29, déficit par fonction) : non traité ici, l'hôte ne fournit pas `welt.deckung` (« Deckung je Funktion nicht gelesen » reste).
- Aucun nom, aucun montant, aucune paie, aucune ville, aucun motif d'absence, rien exécuté.

## Empfehlung
**Empfehlung: an** (Lesen ohne Schreiben), avec `concept:v2_assistent_1218`.

## Rückweg
Clé retirée → même réponse qu'avant.

## À allumer avec
`concept:v2_assistent_1218`, `concept:v2_echte_daten_1217`.

## Fichiers
`src/modules/v2/anschluss/assistentDeckung1220.js` (neuf), `src/modules/v2/anschluss/assistent.js` (1 import, 4 points dans `einstellenV2`), `src/modules/v2/anschluss/__tests__/c3-assistent-deckung-1220.test.js`.

## Bancs
`c3-assistent-deckung-1220.test.js` : AUS = JSON identique à la prod 437ee538df (3 questions × 1 et 2 semaines, référence calculée à l'exécution) ; AN = semaine dans le geste, Folgewoche lue, illisible = ouverte.

## Standardwerte
Keine einstellbaren Werte: die Clé schaltet nur ein oder aus. Horizon : 3 Folgewochen.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.**
