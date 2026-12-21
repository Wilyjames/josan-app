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

## Seconde fusion
- `git merge origin/coord/train-ecrans-5` @b8f4157fed (train 30 en prod) → 79abc11cda. Seul conflit : le registre ; union à trois voies refabriquée (le train change 20261111106200, le lot G ajoute 107000/107100) ; `node scripts/db-manifest.mjs vergleich` → exit 0, « 0 écart(s) (64 accepté(s)) ». Migrations 107000/107100 : `git diff` nul.

## POINT D'ARRÊT (M1.lot-k, 09:57Z — transmission à M2, PROTOCOLE §9)
**Arrêt sur ordre de sauvegarde.** Tête : voir `git log -1`.
- Fait : 2 fusions du train (ede7988a28, 79abc11cda), klaerung.js résolu, registre refabriqué, banc neuf `klaerung-nummer-zwei-quellen` (rouge avant / 4 verts après), bancs ciblés verts (45 fichiers / 535 tests ; e3 + lot-g 11 / 112), build exit 0 (sur ede7988a28), `echtzeit-karte.mjs --check` → aktuell.
- Bancs NON joués : banc entier du lot G (rien) ; bancs ciblés et build pas rejoués après la 2e fusion (79abc11cda).
- RESTE : ① `git merge` de la tête du train (annoncée fddbebab1e), registre à refabriquer si conflit (même méthode : partir du train, appliquer les changements du lot G contre la base, vergleich à 0) ; ② `npm run build` + banc entier (6 tranches) ou au moins `src/__tests__/lot-g-1111 src/modules/lohn src/modules/dokumentation src/modules/projekte src/lib src/components src/data` ; ③ RENDU wagon à A (adresse annuaire/A.md ; sujet « lot-g », signé M1.lot-k), copie au chef.
- Patchs en attente non commités : **aucun**. Messages du bus du lot G non traités : aucun reçu.

## REPRISE M2 (M1.lot-k, 11:00Z) — en cours
- `git merge origin/coord/train-ecrans-5` @fddbebab1e → sans conflit (registre non touché par 30b). `node scripts/db-manifest.mjs vergleich` → exit 0, 0 écart (64 accepté(s)). Migrations 107000/107100 : `git diff eb8976231b` nul.
- `npm run build` → exit 0. `npx vitest run src/__tests__/lot-g-1111 src/modules/lohn src/modules/dokumentation src/modules/projekte src/lib src/components src/data --maxWorkers=3` → exit 1 (1009 fichiers, 11120 tests, **1 rouge**) : `src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js` « aucune table créée après la photographie ne reste sans classe » — `nummern_domaenen`, `nummern_zaehler`, `nummern_vergaben` (migration 20261111107000) n’ont pas de classe de sortie d’usine ; la garde (196f9d3ec3, septembre) exige la ligne DANS la migration qui crée la table. Vert sur le train 30b. Rouge du lot G depuis sa naissance (jamais joué).
- (levé) BLOQUÉ : la correction réécrit 107000 (registre : `ausstehend`, donc non posée) alors que la consigne dit « 107000/107100 inchangées ». Question posée à M2 ; RENDU G suspendu.
- (ancien) attendre la réponse ; si oui → ajouter dans 107000 l’insert de classe des 3 tables (motif écrit), rejouer wache1 + lot-g-1111 + vergleich, puis RENDU G à A.

## WAGON G « MIG 107000 107100 » (RENDU à A, train 32)
- Décision M2 11:34Z : **107000 modifiée avant pose : +3 lignes de classe** (insert dans `tabellen_klassen` en fin de fichier : nummern_domaenen referenz, nummern_zaehler et nummern_vergaben betrieb), commit e2161cf148 ; rien d'autre dans 107000 ; 107100 intacte. Vérifié avant push : 107000 absente de a/train-31-assemblage, a/train-32-assemblage, coord/train-ecrans-5, main.
- Fusions : train 31 @d39850566f (conflit projekte/repository.js : les deux changements gardés sur les mêmes 2 lignes, 827 lignes) ; express 31b @05b3aff10f (conflit registre : 106200 posée, retirée ; 107000/107100 gardées). merge-tree propre, 0 derrière.
- Registre : `ausstehend` = 20261105030100, 20261111107100, 20261111107000 ; `node scripts/db-manifest.mjs vergleich` → exit 0, 0 écart.
- Interrupteur : `nummern_server` (read_from), AUS par défaut. Aucun calcul de paie changé.
- Bancs : 24 fichiers (lot-g-1111 dont nummer-ziehen-pglite, wache1, wache2, werksreset, gate-sweep, paie-e3-klaerung, bancs manifest/migration) → exit 0, 314 tests ; `npm run build` → exit 0. Bancs ciblés larges (lohn, dokumentation, projekte, lib, components, data ; 1009 fichiers) avant la classe : 1 rouge = wache1, levé depuis.
- POINT D'ARRÊT : RENDU envoyé à A ; plus rien en cours sur le lot G.

## POINT D'ARRÊT FINAL (M1.lot-k, 11:55Z — poste clos, demandé par M2)
- Tête finale : `git log -1` de ce rapport (wagon rendu à A @f7edf0aeb5, bus …e4o2 ; ce commit n'ajoute que le rapport).
- Pour A : 107000 modifiée avant pose (+3 lignes de classe, décision M2 11:34Z) ; poser 107000 puis 107100 ; interrupteur read_from["nummern_server"] AUS ; retirer leurs lignes `ausstehend` après la pose.
- Reste ouvert : banc entier 6 tranches du lot G non joué (bancs ciblés + gardes + build verts). Patch non commité : aucun.

## PORTEUR LOT G pour le train 32 (réouverture M2 12:01Z, demande A.chef-train …ktva)
- `git merge origin/coord/train-ecrans-5` @e7cd763130 (express 31c) → sans conflit → f6f8104414. `git diff origin/coord/train-ecrans-5 HEAD` : 35 fichiers, tout le diff du lot (storage.js, klaerung.js, projekte/repository.js, supabase.js, 107000 +classe, 107100, registre). vergleich → exit 0, 0 écart.
- Bancs sur f6f8104414 (TMPDIR/BANK_TMP neufs par tranche, TZ=Europe/Berlin) : bancs du lot G (15 fichiers : lot-g-1111, wache1, wache2, werksreset, gate-sweep, paie-e3) → exit 0, 214 tests.
- Lecteurs de src/lib/storage.js (`grep -rl "lib/storage" src --include=*.test.*` = 1771 fichiers, en 4 parts) : part 00 (528 fichiers, 5646 tests) → exit 1, 4 rouges : `audit-schirm-rendu` ×3 = rouges AUSSI sur le train e7cd763130 seul (base, pas le lot) ; `perf-0311/lesen-und-schreiben` ×1 = vert rejoué seul (charge). Parts 01–03 en cours.
- Lecteurs, suite (codes lus dans le json, `success`) : part 01 (453 fichiers, 5690 tests) → exit 1, 1 rouge `w2-datenschicht` « la carte générée est identique » = rouge AUSSI sur e7cd763130 seul (base 31c ; `echtzeit-karte.mjs --check` aktuell sur les deux) ; part 02 (406 fichiers, 4476 tests) → exit 0 ; part 03 (384 fichiers, 4042 tests) → exit 0.
- Bilan : 1771 lecteurs joués sur 1771 trouvés (1975 cités par A), 19 854 tests ; 5 rouges, 0 dû au lot G (4 de base sur le train, 1 de charge vert seul).
- POINT D'ARRÊT : RENDU porteur envoyé à A.chef-train (…w7t9 + complément) ; plus rien en cours. Patch non commité : aucun.
- Express 31d @eadc4e6a19 fusionné (sans conflit, aucun fichier du lot touché). Rejoué après ce dernier commit de code : bancs du lot G + audit-schirm-rendu + w2-datenschicht + perf-0311/lesen-und-schreiben → exit 0 (556 tests ; les rouges de base sont levés par 31d). vergleich → 0 écart. Tête finale : `git log -1`.
