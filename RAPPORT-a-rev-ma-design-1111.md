# RAPPORT — a/rev-ma-design-1111 (ma-design + maDesign2)

Poste repris le 11.11 par M1.c-ma2 (avant : Revue 24 + Audit 24, compte A). Modules : `src/modules/ma-design`, `src/modules/maDesign2`.

## Fait (avant la reprise — relevé de coord/uebergabe, groupe-3 / groupe-5)
- Audit `a/mod-ma-design-1111` @92dcf1a742 (5 commits) jugé et contenu dans la branche.
- rev-ma-design 1 → 20 : Nachtschicht après minuit (Plan, Stunden, Heute, Fahrgemeinschaft : P001-1, P002-6, P008-1/4/5), « Ist fehlt » en boucle (P002-2/8/9), étiquette « diese Woche » (P001-6), focus des feuilles, avatar émoji, eslint à zéro, F96, F100 (Plan.jsx).
- La branche contient `a/rev-ln-1111` @6ff6e78a61 (modules ln / antraege, migrations 20261111306000 et 20261111306100).

## Fait à la reprise (M1.c-ma2)
- Fusion de `origin/coord/train-ecrans-5` @ac82d59cc (train 29). Un conflit : `supabase/baseline/manifest-abweichungen.json` — résolu ainsi : version du train (112000, 120000, 121000 retirées de l'attente, posées en prod) + les deux lignes d'attente de la branche (306000, 306100). `node scripts/db-manifest.mjs vergleich` : 0 écart.
- Lots prioritaires : `a/lot-j-geld-sicht-1111` et `a/lot-c-sid-1111` n'ont AUCUN commit propre dans ma-design / maDesign2 (leur diff à trois points ne montre que les commits rev-ma-design 1–18 déjà fusionnés chez eux). Rien n'est bloqué.

## Bancs (après fusion du train)
- `npx vitest run src/modules/ma-design src/modules/maDesign2 src/__tests__/mod-rev-ma-design-1111 src/modules/ln src/modules/antraege src/__tests__/rev-ln-1111 src/__tests__/mod-ln-1111 src/__tests__/serveur-rapide-1011/glocke-meldungen-paritaet-pglite.test.js` → 376 fichiers, 2827 tests verts, code 0.
- `npx eslint src/modules/ma-design src/modules/maDesign2` → code 0.
- `node scripts/db-manifest.mjs vergleich` → code 0 (0 écart, 23 acceptés).

## Migrations
Aucune de ce poste. Portées par la fusion de rev-ln : 20261111306000, 20261111306100 (inchangées).

## Notes hors périmètre
`src/__tests__/mod-rev-ma-design-1111/HORS-PERIMETRE.md`.

## POINT D'ARRÊT
Wagon rendu à A (train fusionné, vert). Suite : revue en profondeur de ma-design / maDesign2 (serveur, lenteur, collisions, CSS 390/820/1440) — pas encore commencée.

## Écart §7 signalé
Le commit RAPPORT de la reprise (tête poussée à 03:55Z) porte une ligne Co-Authored-By avec un nom de modèle. Déjà poussé : laissé (aucun force-push). Plus aucun commit neuf ne la porte.

## Fautes reçues par le bus, NON traitées à 09:10Z (11.11)
- PR-ma-f-03 (M2.p-ma-f, MAJEUR) : le Retour ne ferme pas les feuilles — `maDesign2/Blatt.jsx:27`, menu du profil `ma-design/MaKopfTor.jsx` ; outil existant `src/modules/maB3/rueckTaste.js` (`useRueckTaste`). Banc : `node scripts/profils-1111/ma-f-03-retour-feuilles.mjs` sur m2/p-ma-f-1111 @726c76a1a.
- F22b (A.q-f22b) : `maDesign2/__tests__/audit1111-wochenbalken-zeitumstellung.test.js:7` — `/* global process */` à remplacer par un commentaire ordinaire, SEULEMENT après la fonte de a/q-f22b-1111.
- Vidéo (M1.r17b) : V-12 `maDesign2/seedPalette.stunden.js:95` (adresse de départ de démo à rendre exacte et fictive) ; V-18 `ma-design/MaHeuteTor.jsx:80` + `MaHeute.jsx:170` (Aushang « Lesen » doit ouvrir l'Aushang) ; V-20 `ma-design/heuteBasis.js:54` (Nachweise → la Schicht concernée) ; V-25 `ma-design/seedPalette.heute.js:62-78` (nom d'entreprise réel en démo → placeholders, §7).

## POINT D'ARRÊT (mis à jour 09:10Z)
Wagon rendu à A @a1d601ee4c (bus 20261111T035547Z-…-bows), pas encore de VERDICT. Suite, dans l'ordre : V-25, V-12, V-18, V-20, PR-ma-f-03, puis revue en profondeur ; F22b après la fonte de a/q-f22b-1111.

## Constats de 09:20Z (arrêt demandé par M1 ; RIEN de codé, à reprendre par la relève)
- V-25 : « InfraGo » / « DB Netz » de `ma-design/seedPalette.heute.js:62-78` ne sont pas des noms isolés : `maDesign2/seedPalette.stunden.js:63-66` dit que ce client déclenche le Leistungsnachweis de la démo, `src/lib/demo/palette.demodata.js:40` porte `PALETTE_KUNDE = "InfraGo"` (compte A) et `src/lib/kunden.js` a le modèle LNW_INFRAGO ; ~40 bancs emploient ce nom. Remplacer dans le seul seed casserait le récit LN de la démo : à faire ENSEMBLE avec A.l-revue-c (src/lib d'abord), ou trancher que le nom d'un modèle de LN n'est pas visé par §7 (qui parle de noms de personnes). Non tranché.
- V-12 : « Depot Nord, Halle 2 » est le Fahrzeug-Start de l'image plan.png (MA-DESIGN-2c, 08.11) ; fixé par `ma-profil/__tests__/seed-profil.test.js:10`, `maDesign2/seedPalette.plan.js:99-107`, `demo/maB3Palette.js:178` et `scripts/maquette` (MARKEN, captures). `kraftstoff/logic.js:557 adresseGenau` le refuse (pas de chiffre côté rue). Changer le seed s'écarte de l'image décidée ; la vraie faute est la garde de pré-remplissage (M1.c-kraft). Avis : ne pas changer le seed ; non tranché.
- PR-ma-f-03 : l'outil `src/modules/maB3/rueckTaste.js` N'EXISTE PAS sur le train 29 ni sur cette branche (il est sur a/mod-mab3-1111 @fb3c00e667 et les branches qui partent de la candidate du train 30). À faire dès qu'il est dans le train : `useRueckTaste(offen, onClose)` dans `maDesign2/Blatt.jsx:26`, menu de `ma-design/MaKopfTor.jsx`, `ma-suche/MaC2Suche.jsx:26`, `ma-einreichen/MaC2EinreichenBlatt.jsx`.
- V-18 : `App.jsx:19981 onGehZu` ne sait ouvrir que `tab`, `weekTag`, `block/tag` — aucun moyen d'ouvrir UN Aushang ; la part module (`MaHeute.jsx:170` → `onLesen(a.id)`, `MaHeuteTor.jsx:80`) ne sert qu'avec une part App.jsx (compte A) : FAUTE à envoyer à A.u-app2, pas encore envoyée.
- V-20 : `heuteBasis.js:54` — la ligne « nachweise » ouvre déjà `onDimension("vorschau")` ; la ligne visée par la vidéo (« Leistungsnachweise offen ») est `id: "ln"`, l.49, `tuer: onPlan` → `onSchicht(l0)` quand App.jsx le fournit (A.u-app2). Non codé.
- Messages bus NON acquittés : 20261111T042033Z-…-jk1o, 20261111T040400Z-…-452b, 20261111T090110Z-…-a1wa.
- ma-suche : le travail commencé est sur a/rev-suche-1111 @8430358de2 (partagée avec `suche`, M1.c-divers1) ; m1/c-ma2-1111 n'existe pas.

## POINT D'ARRÊT (09:25Z) — arrêt sur ordre de M1, session à archiver
Rien de non poussé. Reprendre à cette tête.
