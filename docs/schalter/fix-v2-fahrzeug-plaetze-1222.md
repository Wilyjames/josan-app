# fix:v2_fahrzeug_plaetze_1222 — Fahrzeuge: der Fahrer hat einen Platz, ein Team darf mehrere Fahrzeuge nehmen

**Clé** : `read_from["fix:v2_fahrzeug_plaetze_1222"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration, aucun serveur.
Lue par `src/modules/v2/ressourcen/plaetze1222.js`, appelé par `ressourcen/fahrzeug.js` et `ressourcen/lesen/fahrzeugeLesen.js` et
`fuhrpark/planBedarf.js`.

**Profil** : kein eigener Bildschirm. Wirkt für Disposition, Einsatzleitung und Geschäftsführung überall, wo die V2 die Fahrzeuge prüft (Lage, Planspiel, « Wenn? », Neue Baustelle). Ein Mitarbeiter-Konto sieht nichts Neues.

**Rückweg** : clé absente, illisible ou ≠ « an » → le calcul d'avant, sortie identique à l'octet (banc, cas par cas). Rien n'est écrit en base : retirer la clé suffit.

**Empfehlung: an** — lecture seule. Corrige des Schichten annoncées « nicht möglich » à tort.

## Pourquoi (audit du Chef, AU-4.2e et AU-6.18)
L'app enregistre les places **passagers** (« conducteur non compris », règle du module Fahrgemeinschaft). Le contrôle partagé les lisait comme places
totales : cinq personnes dans une voiture à cinq sièges étaient refusées. Et une équipe plus grande qu'un véhicule était refusée même avec deux
voitures et deux conducteurs.

## Ce que fait la clé AN
- Places du véhicule = places enregistrées **plus celle du conducteur**.
- Le Fahrzeugbedarf du Fuhrpark (`fuhrpark/planBedarf.js`) et la ligne Fuhrpark du plan envoyé (`zwillingRegler/q3/fuhrparkMit.js`) comptent pareil :
  la voiture d'une équipe n'est plus dite trop petite d'une place, et une voiture qui suffit est de nouveau proposée.
- Une équipe trop grande pour un véhicule en prend plusieurs : d'abord ceux qu'elle tient, **un conducteur au permis valable par véhicule**.
- S'il manque quelque chose, la ligne le nomme : « 5 Plätze mit Fahrerplatz für 6 Personen, 1 fehlt » ou « 2 Fahrzeuge nötig, 1 Fahrer fehlt ».
- Un permis non lu donne « zu bestätigen », jamais « bereit ».
- Le véhicule nommé est celui que l'équipe tient déjà, puis le plus petit qui suffit.

Limite : une personne qui vient avec sa voiture privée n'est pas connue de ce contrôle ; sa place reste comptée.

## Standardwerte
Aucune valeur à régler.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/ressourcen/__tests__/plaetze-1222.test.js`.

Lohn/Projekte : manuell, auf Wunsch des Chefs (ce correctif n'y touche pas).
