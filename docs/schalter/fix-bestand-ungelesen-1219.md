# fix:bestand_ungelesen_1219 — Unbekannter Lagerbestand bleibt „nicht gelesen“, nie 0 und nie „bereit“ (HOTFIX PROD, compte 3, 19.12.2026)

**Clé** : `read_from["fix:bestand_ungelesen_1219"] = "an"` — **livrée AUS** (absente). **Empfehlung: an** (lecture seule, rien n'est écrit).
Lue au client seulement par `src/modules/v2/ressourcen/bestand1219/ungelesen.js` (`ungelesenAn`). Aucune migration, aucun serveur, aucune paie.
Base : prod eaab7a5d4b (ordre n°14 de COORD2, hotfix en tête de file). Même correctif que le lot concept K-BESTAND-NULL (`c3/bestand-null-1219`),
sans la vue commune (`bestandGemeinsam.js`, absente de la prod).

**Profil** : kein eigener Bildschirm. Wirkt für die Disposition (Einsatzleiter, Teamleiter) und Material überall, wo die V2 Material prüft
(Verdikt je Schicht im echten Wochenplan, Machbarkeitsnachweis). Ein Mitarbeiter-Konto sieht nichts Neues.

## Ce que fait la clé AN (concept §6.2 l.394 « Inconnue : tiret, motif » ; §7.3 l.498 « une donnée obligatoire absente empêche prêt »)

- `ressourcen/lesen/materialLesen.js:19` : sans `artikelStand`, une quantité absente ou illisible donne `imLager = null` (avant : 0).
  Une quantité LUE à 0 reste 0. Une lecture ratée du stock (inventaire ou mouvements non lus) donne déjà « Lagerbestand nicht gelesen ».
- `ressourcen/material.js` (`materialPruefen`) : un article dont le stock est inconnu n'est pas compté ; sa ligne est « nicht_gelesen »,
  motif `MAT_BESTAND_NICHT_GELESEN` « <Artikel>: Bestand nicht gelesen » ; le verdict est au mieux « zu bestätigen », jamais « bereit »,
  et aucun « fehlen » n'est inventé.

## Standardwerte

- Quantité lue = nombre fini (virgule admise) ; vide, absente, texte, booléen → non lue. Aucun autre réglage.

Lohn/Projekte : manuell, auf Wunsch des Chefs (ce correctif n'y touche pas).

## AUS

Clé absente, illisible ou ≠ « an » : `lagerZahl(v)` = `Number(v) || 0` et le lecteur garde `zahl(a.bestand) || 0` — sorties identiques à la prod
eaab7a5d4b (banc `bestand-ungelesen-hotfix-1219.test.js` : copies des fichiers de la prod chargées à côté, mêmes entrées, mêmes sorties ; sources =
prod + lignes complétées, aucune ligne ajoutée). Contre-épreuve AN dans le même banc.

## Rückweg

Remettre la clé à « aus » (`read_from["fix:bestand_ungelesen_1219"] = "aus"`) : effet immédiat, rien à défaire.
Retrait complet : supprimer `bestand1219/ungelesen.js` et rendre aux deux fichiers leurs lignes d'avant.
