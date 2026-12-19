# concept:v2_bestand_ungelesen_1219 — V2 · unbekannter Lagerbestand bleibt unbekannt, nie 0 (compte 3, lot K-BESTAND-NULL, 19.12.2026)

**Clé** : `read_from["concept:v2_bestand_ungelesen_1219"] = "an"` — **livrée AUS** (absente). **Empfehlung: an** (lecture seule, rien n'est écrit).
Lue au client seulement par `src/modules/v2/ressourcen/bestand1219/ungelesen.js` (`ungelesenAn`). Aucune migration, aucun serveur, aucune paie.

**Profil** : kein eigener Bildschirm. Wirkt für die Disposition (Einsatzleiter, Teamleiter) und Material überall, wo die V2 Material prüft
(Verdikt je Schicht im echten Wochenplan, „Material · gemeinsamer Bestand“, Machbarkeitsnachweis). Ein Mitarbeiter-Konto sieht nichts Neues.

## Ce que fait la clé AN (concept §6.2 l.394 « Inconnue : tiret, motif » ; §7.3 l.498 « une donnée obligatoire absente empêche prêt » ; R48)

- `ressourcen/lesen/materialLesen.js:19` : sans `artikelStand`, la quantité d'un article absente ou illisible donne `imLager = null`
  (avant : `zahl(a.bestand) || 0`, donc 0). Une quantité LUE à 0 reste 0.
- `ressourcen/material.js` (`materialPruefen`) : un article dont le stock est inconnu n'est pas compté ; sa ligne est « nicht_gelesen »,
  motif `MAT_BESTAND_NICHT_GELESEN` « <Artikel>: Bestand nicht gelesen », le verdict est au mieux « zu bestätigen », jamais « bereit ».
- `ressourcen/bestand1219/bestandGemeinsam.js` (vue commune, clé `concept:v2_bestand_gemeinsam_1219`) : « Bedarf aller Baustellen n,
  Bestand nicht gelesen — Fehlmenge unbekannt », `bestand: null`, état « zu bestätigen ».

## Standardwerte

- Quantité lue = nombre fini (virgule admise) ; vide, absente, texte, booléen → non lue. Aucun autre réglage.

Lohn/Projekte : manuell, auf Wunsch des Chefs (ce lot n'y touche pas).

## AUS

Clé absente, illisible ou ≠ « an » : `lagerZahl(v)` = `Number(v) || 0` et le lecteur garde `zahl(a.bestand) || 0` — sorties identiques à la
base (banc `bestand-ungelesen-1219.test.js` : copies des fichiers de base chargées à côté, mêmes entrées, mêmes sorties ; sources = base + lignes
complétées, aucune ligne ajoutée). Contre-épreuve AN dans le même banc.

## Rückweg

Remettre la clé à « aus » (`read_from["concept:v2_bestand_ungelesen_1219"] = "aus"`) : effet immédiat, rien à défaire.
Retrait complet : supprimer `bestand1219/ungelesen.js` et rendre aux trois fichiers leurs lignes d'avant.
