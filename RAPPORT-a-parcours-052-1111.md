# RAPPORT — a/parcours-052-1111 (Lohnbuchhaltung · Leistungsnachweise et heures)

Rapport complet : `docs/PARCOURS-1111/052.md`.

## Fini
- Parcours joué au bureau (1366×768) et au téléphone (390×844), en local (build de prod, monde de banc PGlite, réseau coupé hors 127.0.0.1).
- 6 fautes : 052-1 MAJEUR (Büro-Korrektur : von/bis changés, heures gardées), 052-2 MAJEUR (Präsenz-Kontrolle fermable sur une Schicht future), 052-3 mineur (« Trotzdem speichern » avant un refus certain), 052-4 MAJEUR (Stundenzettel : ligne Grundlohn qui ne se recalcule pas avec un taux explicite), 052-5 mineur (Ventilation au téléphone sans libellés €), 052-6 mineur (saisie Büro hors ligne sans retour).
- Aucun fichier existant modifié ; App.jsx / styles.js / roles.js : `git diff --numstat` vide.

## Inachevé / reste à faire
- Non joué : deux onglets sur la même saisie, minuit / fin de mois simulés, mois Büro clos puis rouvert, validation par un second compte Lohn, téléchargement des PDF du Nachweis, Ist-Zeiten fausses dans la Präsenz-Kontrolle.
- Décisions propriétaire : réécrire aussi strict `agenten-lns-002` ④ pour 052-4 ; libellé « vom SAKRA gemeldet » après un geste de la paie.

## Bancs (codes nus)
- `npx vitest run src/__tests__/parcours-052-1111 --maxWorkers=4` → 1 (voulu : 6 rouges, 5 garde-fous verts)
  - p052-1-buero-korrektur-von-bis.rouge.test.js : 1 rouge, 1 vert
  - p052-2-praesenz-zukunft.rouge.test.js : 2 rouges, 1 vert
  - p052-3-buero-rueckfrage-vor-dem-refus.rouge.test.js : 2 rouges, 2 verts
  - p052-4-nachweis-grundlohn-zeile.rouge.test.js : 1 rouge, 1 vert
- `npx eslint src/__tests__/parcours-052-1111/` → 0

## Fautes hors périmètre
- Monde de banc : dates après le 25.10 décalées d'un jour (`scripts/r33/boot-bank/welt.mjs:103`, déjà signalé par 058).
