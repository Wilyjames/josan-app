# RAPPORT — a/lot-g-offline-nummern-1111 (lot G, porté par M1.lot-k)

Porteur : M1.lot-k (tranché par M1, même domaine paie, même fichier klaerung.js). Bus : sujet « lot-g ».

## Contexte
Lot exclu du train 31 (VERDICT `20261111T040232Z-A_file-M1_chef-lots-dfho`) : conflit de contenu
`src/modules/lohn/klaerung.js` contre 2ce334e2ed (paie E3, numéro K-…-NNN donné par le serveur) et
registre `supabase/baseline/manifest-abweichungen.json`.

## Fait
- `git merge` (jamais rebase) de la tête du train `origin/coord/train-ecrans-5 @ac82d59cc9` (porte 2ce334e2ed) → commit ede7988a28.
- `klaerung.js` : les deux sources serveur gardées, dans cet ordre, sur UNE ligne (les lignes au-dessus sont citées par numéro) :
  ① RPC d'E3 `lohn_klaerung_nummer_vergeben` si `nummerWaehlen` la juge sûre ; ② sinon `nummer_ziehen` du lot G
  (`fallNummerVergeben`, interrupteur `nummern_server`, AUS par défaut) ; ③ sinon (hors ligne, AUS, migration pas posée)
  le numéro du client, à l'octet (lot G 7 : un dossier créé hors ligne garde son numéro local).
  Petite fonction `nummerVomServer` en fin de fichier.
- Registre : union refabriquée à trois voies — le train a retiré 9 entrées `ausstehend` (20261110110100…111100, posées),
  le lot G ajoute 20261111107000 et 20261111107100 ; ordre et `_zweck` du train gardés.
- Migrations 20261111107000 et 20261111107100 : INCHANGÉES (`git diff` nul contre eb8976231b). Le lot porte P002-5.

## Bancs (codes nus)
- `node scripts/db-manifest.mjs vergleich` → exit 0, « 0 écart(s) de schéma/droits (62 accepté(s)) ».
- Neuf : `src/__tests__/lot-g-1111/klaerung-nummer-zwei-quellen.test.js` (4 tests) — rouge avant (sur eb8976231b : `nummerVomServer` absente, fichier en échec), vert après.
- `npx vitest run src/__tests__/lot-g-1111 <tous les bancs dont le texte cite « klaerung » sous lohn/klaer>` → exit 0 (45 fichiers, 535 tests).
- `npx vitest run src/modules/lohn/__tests__/paie-e3-klaerung-nummer-vom-server.test.js src/__tests__/lot-g-1111` → exit 0 (11 fichiers, 112 tests).
- `npm run build` → exit 0.
- `git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD` → propre ; devant 10 / derrière 0.

## Interrupteurs
`nummern_server` (lot G 3/4), AUS par défaut — inchangé. Aucun calcul de paie changé.

## POINT D'ARRÊT
Voir la section « Banc large » ci-dessous quand elle est remplie ; sinon : fusion faite et poussée, RENDU wagon à faire.
