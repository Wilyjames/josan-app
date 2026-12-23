# fix:naechte_voll_1222 — Unterkunft und Machbarkeit: alle Nächte zählen (RECETTE-60, D1)

**Clé** : `read_from["fix:naechte_voll_1222"] = "an"` — **livrée AUS** (absente). Client seulement, aucune migration, aucun serveur.
Lue par `src/lib/naechteVoll1222.js`, appelé par `src/modules/unterkunft/entscheidung.js`, `src/modules/unterkunft/planFreigabe.js`, `src/modules/unterkunft/ukBedarf.js` et `src/lib/zwilling/machbarkeit.js`.

**Profil** : kein eigener Bildschirm. Wirkt in « Machbarkeit prüfen » (Projekte) und in den Unterkunft-Dossiers.

**Rückweg** : clé absente, illisible ou ≠ « an » → le calcul d'avant. Rien n'est écrit en base par la clé : la retirer suffit.

**Empfehlung: an** — l'argent affiché était faux au-delà de 62 jours.

## Pourquoi
90 nuits demandées à 50 € : l'écran en comptait 62 sans le dire (3 100 € au lieu de 4 500 €), avec un Erlös compté, lui, sur 90 nuits.

## Ce que fait la clé AN
- Le nombre de nuits n'a plus de borne : 90 nuits = 4 500 €. Même règle pour le dossier Unterkunft et pour la durée couverte par une Buchung.
- « Machbarkeit prüfen » lit au plus 366 nuits et le dit déjà. Au-delà, Erlös, Fahrten, Übernachtung et Ergebnis restent vides, avec la raison
  « Zeitraum zu lang: nicht alle Nächte gelesen, daher kein Preis ». Avant, le prix portait sur une partie des nuits.
- Un Kandidat saisi à la main pour plus de 3 660 jours est refusé : « Zeitraum zu lang: höchstens 3660 Tage. »
- « Bedarf » (Unterkunft) : les lits libres d'une maison sont vérifiés sur tout le séjour, plus seulement sur les 62 premiers jours.

Un dossier qui porte déjà son nombre de nuits le garde : la clé ne réécrit rien.

## Standardwerte
Aucune valeur à régler.

**Banc** : `src/modules/unterkunft/__tests__/naechte-voll-1222.test.js`, `src/__tests__/recette-60-1222/app-1222.test.js` (R07) ; UTC et Europe/Berlin.

Lohn/Projekte : aucun calcul de paie touché.
