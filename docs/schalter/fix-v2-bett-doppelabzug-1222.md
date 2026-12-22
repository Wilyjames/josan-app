# fix:v2_bett_doppelabzug_1222 — Unterkunft: dasselbe Bett wird nie zweimal abgezogen (Konzept §7.8)

**Clé** : `read_from["fix:v2_bett_doppelabzug_1222"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration, aucun serveur.
Lue par `src/modules/v2/ressourcen/bettAbzug1222.js`, appelé par `ressourcen/betten.js` et `teamUnterkunft1219/naechteJePerson.js`.

**Profil** : kein eigener Bildschirm. Wirkt für Disposition, Einsatzleitung und Geschäftsführung überall, wo die V2 die Betten prüft (Lage, Wochenplan, Team-Unterkunft, Neue Baustelle). Ein Mitarbeiter-Konto sieht nichts Neues.

**Rückweg** : clé absente, illisible ou ≠ « an » → le calcul d'avant, sortie identique à l'octet (banc, cas par cas). Rien n'est écrit en base : retirer la clé suffit.

**Empfehlung: an** — lecture seule. Corrige des lits annoncés manquants à tort, et des lits annoncés « nachgewiesen » à tort.

## Pourquoi (concept §7.8)
« Pour chaque nuit locale …, affecter au plus un occupant par lit disponible. » « Elle ne consomme pas une deuxième fois le lit … En cas
d'identité ambiguë, demander le rapprochement. »

## Ce que fait la clé AN
- La même personne sur deux Schichten la même nuit, sans Belegung : **un** lit libre retiré, plus deux.
- Deux Belegungen de la même personne dans la même maison la même nuit : **un** lit pris.
- Plus de personnes nommées que de lits : celles sans lit nommé ne sont plus « nachgewiesen » (« Mehr Personen als Betten eingetragen — Abgleich nötig »). Un lit nommé, porté par une seule personne, reste prouvé.
- La même personne dans deux maisons : « zu bestätigen » (« … welches Bett gilt »), plus jamais « bereit ».
- Une réservation sans nom ni Baustelle alors qu'un lit manque : elle reste comptée (prudent) et la ligne demande l'Abgleich.
- Une Belegung au statut storniert ne tient plus de lit (même règle que l'écran Team).

Nombre de lits inconnu dans la fiche de la maison → rien n'est jugé « trop plein ».

## Matériel à numéro d'inventaire
Déjà tenu par le moteur (`szenario/modellRessourcen.js` : une unité prise par un engagement est réservée pour les suivants ; un numéro en double compte
une fois). Prouvé dans le même banc, sans code neuf. Limite : ce moteur ne juge
que les unités saisies dans une variante. Les numéros du module Material (`einheitNr`) sont jugés dans la ville, bâtiment Material (`planspiel:innen_modell_1222`). Le stock par quantité relève de `fix:v2_material_doppelabzug_1222`.

## Standardwerte
Aucune valeur à régler.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/ressourcen/__tests__/bett-abzug-1222.test.js`.

Lohn/Projekte : manuell, auf Wunsch des Chefs (ce correctif n'y touche pas).
