# Interrupteur `read_from["datum:klartext_gespeicherte_texte_1121"]` — n°211 (nuit 21.11.2026, M8.projektierung)

Code : `src/lib/datumKlartext1121.js` (`textTag`). Banc : `src/__tests__/m8-nuit-1121/datum-iso-211.test.js`.

## Ce que c'est
Les dates encore écrites en AAAA-MM-JJ dans des TEXTES ENREGISTRÉS :
- la cloche « Kraftstoff-Anfrage abgelehnt: TÜV abgelaufen » (`kraftstoff/repository.js`) ;
- les problèmes de Fahrgemeinschaft (`fahrgemeinschaft/logic.js` fgAktualitaet, `fahrgemeinschaft/repository.js`, `maDesign2/plan/planGesten.js`, `ma-profil/ProfilMaquette.jsx`).

Changer leur forme rendrait « nouveau » (non lu) un avis renvoyé sous le même id : d'où la clé.
Les affichages purs du même lot (six écrans, plausibilité Kraftstoff) passent à `anzeigeTag` sans clé.

## AUS (défaut : absente, "", "aus", "ein", true, "AN", carte illisible)
Le jour reste « 2026-11-18 », comme aujourd'hui.

## AN (la seule valeur "an")
Le jour s'écrit « 18.11.2026 ». Ce qui n'est pas une date passe tel quel.

## Qui perd quoi
Rien. Au premier renvoi après l'allumage, une cloche à id fixe dont seul le jour change de forme peut redevenir non lue une fois.
