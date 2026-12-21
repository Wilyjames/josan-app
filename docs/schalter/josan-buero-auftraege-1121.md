# josan:buero_auftraege_1121

- **Clé** : `app_config.read_from["josan:buero_auftraege_1121"]` — allumée : `"an"` (`schalterAn(K) === true` dans un try/catch : `bueroAuftraegeAn`). Absente, `""`, `"aus"`, `"ein"`, `true`, `"AN"` : AUS.
- **Lecteur** : `src/modules/assistent/components/AssistentFrage.jsx` (l'hôte demande l'ajout nommé `buero` à `auftragAusSatz`) ; l'ajout vit dans `src/lib/assistent/grammatik.js` (`ZUSATZ.buero`) et `auftragKatalog.js` (`ZUSATZ_ORDNUNG`, `zielVon`).
- **État à la livraison** : AUS (clé neuve, 21.11.2026, lot 9 de `m3/smart-fin-1121`). Aucune migration.

## Pourquoi
Vu au navigateur (local, démo) et mesuré par JA1 (`josan-16`, « handeln 3/16 — nicht als Auftrag gelesen ») : « Lege den Nachtrag an », « Weise <Name> die Aufgabe zu », « Weise <Name> ein Fahrzeug zu », « Stell die Fahrgemeinschaft für morgen zusammen » ne sont pas des ordres ; Josan cite un manuel ou ne répond pas.

## AUS (défaut)
La lecture et le catalogue d'hier, au caractère près.

## AN
Deux objets de plus sont lus (Aufgabe, Fahrgemeinschaft ; aucun verbe de plus) et quatre ordres s'ajoutent, tous de niveau « zeigen » : Josan **ouvre l'écran où le geste se fait** et n'écrit rien.

| Phrase type | Ordre | Écran ouvert |
|---|---|---|
| « Lege den Nachtrag an », « Lege ein Projekt an » | Projekt oder Nachtrag anlegen | Projekte |
| « Weise <Name> die Aufgabe zu », « Lege eine Aufgabe an » | Aufgabe zuweisen | Aufgaben (`todos`) |
| « Weise <Name> ein Fahrzeug zu » | Fahrzeug zuweisen | Fahrzeugliste |
| « Stell die Fahrgemeinschaft zusammen » | Fahrgemeinschaft zusammenstellen | Fahrgemeinschaft |

Effet voisin, voulu : « zeig / wie … Aufgaben » ouvre les Aufgaben et « zeig / wie … Fahrgemeinschaft » ouvre les Fahrgemeinschaften (hier : Stammdaten ou le plan). Un profil sans la vue reçoit le refus habituel de la navigation. Aucun droit ne change, aucune écriture.

## Limite dite
Ce ne sont pas des ordres « préparés » au sens de JA5 (brouillon, oui, écriture) : la mesure JA1 « handeln » ne monte pas. Une vraie écriture (créer la tâche, affecter le véhicule) demande une porte d'écriture chez l'hôte et une décision de droits.

## Preuve
`src/lib/assistent/__tests__/buero-auftraege-1121.test.js` (sans l'ajout : pas d'ordre, catalogue de base inchangé ; avec : sept phrases → quatre ordres, la bonne vue ; treize phrases d'hier identiques ; aucun verbe ne change ; témoin des cartes ; demande de l'hôte).

## Retour arrière
Retirer la valeur.
