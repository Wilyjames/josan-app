# fix:v2_material_doppelabzug_1222 — Material: schon ausgegebene Stücke werden nicht ein zweites Mal vom Lager abgezogen (Konzept §7.8)

**Clé** : `read_from["fix:v2_material_doppelabzug_1222"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration, aucun serveur.
Lue par `src/modules/v2/ressourcen/doppelabzug1222.js`, appelé par `src/modules/v2/ressourcen/material.js`.

**Profil** : kein eigener Bildschirm. Wirkt für Disposition, Einsatzleitung und Geschäftsführung überall, wo die V2 das Material prüft (Lage, Wochenplan, Neue Baustelle, Planspiel). Ein Mitarbeiter-Konto sieht nichts Neues.

**Rückweg** : clé absente, illisible ou ≠ « an » → le calcul d'avant, sortie identique à l'octet (banc). Rien n'est écrit en base : retirer la clé suffit.

**Empfehlung: an** — lecture seule, corrige un manque annoncé à tort.

## Pourquoi (concept §7.8, « Éviter le double retrait »)
« Une réservation réelle rapprochée d'une ligne simulée devient sa preuve. Elle ne consomme pas une deuxième fois le lit, la place ou
l'article. En cas d'identité ambiguë, demander le rapprochement. »
Le lit et la place de véhicule tenaient déjà cette règle (bancs `r-c-ressourcen`, `fahrzeug-doppelt-1220`). L'article non : le Lager ne contient
plus les pièces sorties, et la ligne du plan pour laquelle elles sont sorties était retirée du Lager une deuxième fois.
Exemple : 4 Funkgeräte, 2 déjà sorties sur A et prévues pour A ; B en demande 2 → « 2 gebraucht, 0 frei » alors que 2 sont au Lager.

## Ce que fait la clé AN
- Une réservation du plan prend d'abord les pièces déjà sorties sur SA Baustelle ; seul le reste quitte le Lager.
- Une réservation sans Baustelle, alors que des pièces sont dehors : elle reste comptée au Lager (prudent) et la ligne dit
  « Abgleich nötig … » ; le verdict est « zu bestätigen », jamais « nicht möglich » pour cette seule raison.

## Standardwerte
Aucune valeur à régler.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/ressourcen/__tests__/doppelabzug-1222.test.js`.

Lohn/Projekte : manuell, auf Wunsch des Chefs (ce correctif n'y touche pas).
