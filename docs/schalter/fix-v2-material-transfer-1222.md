# fix:v2_material_transfer_1222 — Material: zwischen zwei Baustellen wird Zeit für Rückgabe, Prüfung und Transport gerechnet (Konzept §7.8, R49)

**Clé** : `read_from["fix:v2_material_transfer_1222"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration, aucun serveur.
Lue par `src/modules/v2/ressourcen/transfer1222.js`, appelé par `src/modules/v2/ressourcen/material.js`.

**Profil** : kein eigener Bildschirm. Wirkt für Disposition, Einsatzleitung und Geschäftsführung überall, wo die V2 das Material prüft (Lage, Wochenplan, Neue Baustelle, Planspiel). Ein Mitarbeiter-Konto sieht nichts Neues.

**Rückweg** : clé absente, illisible ou ≠ « an » → le calcul d'avant, sortie identique à l'octet. Rien n'est écrit en base : retirer la clé suffit.

**Empfehlung: an** — lecture seule. Corrige un matériel annoncé « bereit » alors qu'il est encore sur une autre Baustelle.

## Pourquoi (recette des 60 cas, D7)
Deux Schichten du plan ne se disputaient un article que si leurs heures se recouvrent : une radio rendue à 6 h sur A était « bereit » à 6 h
sur B. Le véhicule, lui, comptait déjà son retour. Concept §7.8 : une radio de retour n'est utilisable qu'après contrôle et transfert.

## Ce que fait la clé AN
- Une ligne garde ses pièces **60 minutes** de plus pour toute **autre** Baustelle (`NACHLAUF_MIN` de `kalender.js`, déjà utilisé par `resilienz/modell.js`).
- Sur la même Baustelle, la Schicht suivante les prend tout de suite.
- Si le manque vient seulement du transfert, la raison le dit : « wird direkt davor oder danach auf einer anderen Baustelle gebraucht — für
  Rückgabe, Prüfung und Transport fehlt die Zeit ». Le verdict est « nicht möglich », comme pour un véhicule.
- Un engagement protégé passe d'abord ; sinon, qui a les pièces les garde jusqu'au bout.

Limite : les réservations de l'app (module Material) sont datées au jour, sans heure de retour. Elles gardent leur fin d'avant.

## Standardwerte
60 minutes, valeur existante du code. À confirmer par le Chef si le trajet entre deux Baustellen demande plus.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/ressourcen/__tests__/transfer-1222.test.js`.

Lohn/Projekte : manuell, auf Wunsch des Chefs (ce correctif n'y touche pas).
