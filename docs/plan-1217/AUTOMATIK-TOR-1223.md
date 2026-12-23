# Réglages pas lus : aucun automate n'écrit (23.12.2026)

Branche `c2/fix-app-config-ungelesen-1223`, base 95cbba9b7a7. Alerte de C4-ABNAHME-3.

## Le défaut
`app_config` répond 503 au démarrage. Toutes les clés paraissent éteintes. Or deux clés allumées RETIENNENT des documents :
`ln:auf_kommando` et `dokument:nachfuehren_auf_kommando`. Lues comme éteintes, l'automate du Wochenplan (`lib/dokument/planFolger.js`, fermé par COORD4 @ 84bcfdff1c5)
posait LN et Checklisten. Les sentinelles envoyaient aussi leurs cloches, au nom de la personne connectée.

## La règle
Une clé non lue n'est pas une clé éteinte. Tant que la première lecture n'a pas abouti, aucun automate n'écrit.
Le geste d'une personne passe toujours. Dès que la carte est lue, l'automate repart seul, sans rechargement.
Une carte déjà lue garde ses valeurs quand une relecture tombe.

Une réponse sans la ligne `read_from` est une lecture : les clés sont alors vraiment éteintes (`konfigHatGeantwortet()`).
En démo et dans un banc sans lecture, rien ne change.

## Où
- `src/lib/automatikTor.js` : la porte (`automatikDarf`, `automatikWarten`, `useAutomatikDarf`, `<AutomatikTor>`).
- `src/data/backendFlag.js` (dernières lignes) : pose le lecteur, annonce la carte.

| Automate | Ce qui le retient quand la carte est lue |
|---|---|
| Wochenplan → LN, Checklisten, Akte | `ln:auf_kommando`, `dokument:nachfuehren_auf_kommando` |
| Checkliste et Baustellenkontrolle qui suivent le plan | `dokument:nachfuehren_auf_kommando` |
| AU manquante | `abwesenheit:waechter_nicht_beim_lesen_1121` |
| Material, Fuhrpark, Führerschein | `fix:lesen_ohne_schreiben_1219` |
| Verbrauch der semaine (cloche) | `kraftstoff:alarm_server` (le serveur mène) |
| Tankbeleg, Unterkunft, Aufgabe sans réponse, LV, Übertrag, Projektierung, Fahrgemeinschaft, Statistik | le droit seul : ils attendent aussi la carte, sinon la cloche part par l'ancien chemin |
| Échéances au démarrage, types de documents, vieux Brett, absences ↔ plan, dossiers, coûts salariaux déposés | le droit seul : ils attendent aussi la carte |
| Zwilling (ordres échus), Autopilot Geld et Ressourcen, bande | leurs clés doivent être allumées : déjà muets ; ils repartent maintenant à l'arrivée de la carte |

Pas concernés : la file de l'appareil (ce qu'une personne a saisi hors ligne), la présence, la mesure des pannes.

## Preuves
- `src/__tests__/c4-abnahme3-1223/app-config-ungelesen.test.js` : 503 au démarrage, retour, 503 en cours d'usage, geste, démo.
- `scripts/automatik-tor-1223/app-config-503.mjs` : app montée, tous les écrans, plusieurs profils.
- `scripts/planspiel-direkt-wege-1223/ohne-schalter.mjs` (branche de C4).

## Reste connu
La relecture de `app_config` a lieu toutes les 5 minutes. Après une panne au démarrage, les automates repartent donc au plus tard 5 minutes après le retour.
Pendant cette panne, un geste d'une personne suit encore l'ancien chemin d'écriture (`kv`) : ce n'est pas nouveau, et ce lot n'y touche pas.
