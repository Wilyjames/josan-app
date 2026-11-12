# RAPPORT — a/lot-k-paie-reste-1111 (M1.lot-k, n°20 Lot K, 11.11.2026)

## Fait (reprise à 762f613780, 03:40Z)
- **Train fusionné** : `git merge origin/coord/train-ecrans-5` @ac82d59cc9 → 71e0fbd82 (merge, propre, aucun conflit).
- **WIP confirmé** (P058-3, P058-5, P088-1, P059-2, P059-5) : 437 fichiers de banc rejoués (tous les bancs dont le chemin contient « lohn », `src/modules/dokumentation`, `parcours-058-1111`, `parcours-059-1111`) → 4440 tests, **1 rouge** : `src/__tests__/n467-die-lohnschirme-trugen-keine-anker.test.js` ②.
  - Cause : le WIP P058-5 (ac5edfc35) avait allongé la balise du bouton « Lohn freigeben » ; `onClick={onFreigeben}` sortait de la fenêtre de 220 caractères que le banc n°467 lit après l'ancre `lohn-freigeben`. **Corrigé** (cd562af01) : le geste remonte juste après l'ancre — même bouton, mêmes attributs. Banc n°467 : vert.
- **P059-5** : banc de comportement écrit — `src/__tests__/parcours-059-1111/p059-5-wochenstunden-ueber-168.test.jsx` (12 tests). **Rouge avant** (arbre à part sur 9d7684a035 : 4 rouges sur 12, exit 1), **vert après** (exit 0). 7c017938c.
- **P053-5 CORRIGÉE** (cd562af01) : Lohn › Abzüge signe du NOM de qui tranche. `src/modules/lohn/abzugBearbeiter.js` : ① `wer` passé par l'hôte, ② la personne de la session (`verlaufAkteur`, même source que la Freigabe), ③ le mot « Lohnbuchhaltung » en repli seulement. LohnBereich.jsx l. 489 et l. 2799 (nombre de lignes inchangé). Banc `src/__tests__/parcours-053-1111/abzug-bearbeiter-name.test.jsx` (5 tests, repris du rouge de `a/parcours-053-1111`). La faute est corrigée SANS App.jsx (la session porte le nom) ; le `wer={…}` de App.jsx:5891 (chez le lot C) devient un confort, plus une condition.
- **P053-1, partie écran, CORRIGÉE** (a40946821) : sur le refus « Monat M ist abgeschlossen … », `ok()` de LohnabzuegeTab demande « Abzug auf <Folgemonat> buchen? » et, sur un oui, rappelle la porte avec `monat: folge` (`src/modules/lohn/abzugFolgeMonat.js`). Banc `src/__tests__/parcours-053-1111/abzug-vorschlag-vor-monatsschluss-schirm.test.js` (7 tests, vraie porte kraftstoff en mémoire).
  - **Tranché sans interrupteur, et pourquoi** : aucun CALCUL de paie ne change. Le montant est celui de la proposition (plafonné à la dette par la porte, inchangé) ; rien n'est écrit dans le mois clos (le verrou `monatsTor` tient, prouvé par le banc) ; rien ne part sans un second oui explicite de la personne. Par analogie avec S52 (la proposition sur un mois clos nomme le mois suivant) et avec la décision de le propriétaire du 10.11 (tank M4 : sur un mois libéré, la retenue est reportée au mois suivant). C'est un geste de saisie de plus, pas une règle de calcul.
  - Non fait (pas mes fichiers) : la partie PORTE (`src/modules/kraftstoff/repository.js:1886`, le refus qui nomme le mois suivant) est chez Correctifs G3 ; l'écran lit le mois dans le refus actuel ET dans le refus futur (banc). Le REFUS (« Ablehnen ») d'une retenue d'un mois clos reste verrouillé (Gate Sweep ④) : non touché.
- **P059-6, partie module, FAITE** (8c24643b1) : `stundenlohnTabelle.js` tient la marque d'une écriture en cours ; `src/modules/lohn/stundenlohnFeld.js` (TarifFeld + marque) garde la saisie visible et dit « ⏳ wird gesendet » sans réseau. Rien n'est écrit avant `lesen()` : la porte des mois clos n'est pas contournée (prouvé). Banc `src/__tests__/parcours-059-1111/p059-6-stundenlohn-wartet.test.js` (5 tests, vert).
  - **RENDU « FAUTE P059-6 App.jsx:14141 (+619, 14185, 14195) » envoyé à A** (bus, id `20261111T035347Z-M1_lot-k-A-y3ja`, copie au chef) : 4 remplacements une ligne pour une, texte exact avant/après. Banc **rouge voulu** poussé : `src/__tests__/parcours-059-1111/p059-6-stundenlohn-wartet-app.rouge.test.js` (4 rouges + 1 témoin vert « 22520 lignes »). Tant que A n'a pas remplacé, l'écran se comporte comme avant (aucune régression).

## R4 — cause (vt-lns-lohn-klaerung-freigabe.test.js, 2 rouges sur 21)
- **Ni banc daté, ni ordre des tests, ni horloge** : rouge de façon déterministe sur 9d7684a035 (rejoué seul, 03:52Z : exit 1, les 2 mêmes tests), **vert sur la tête fusionnée** (seul : exit 0 ; dans le lot de 437 fichiers : 21/21).
- **Cause** : le commit `0c32fdfa4` du 10.11 (« Hotfix Sperre : Bahnarzt et Psycho ne bloquent plus Helfer, Bahnerder (BAE) et SAS ») a donné des fonctions au motif du Pflichtdokument « Psychologische Untersuchung ». `lohnRepository.dokumentSperre` (`src/modules/lohn/repository.js`) passait ce motif tel quel à `lohnDokumentSperrText`, qui ajoutait la queue « — nicht planbar als SA W, ARB W, MO LF, HBÜP » : la phrase de la Lohn-Sperre ne disait plus le texte signé d'ORAKEL-LOHN. Le test 2 est une conséquence du test 1 (son scénario s'arrête avant de donner la Freigabe de nw02).
- **Déjà corrigé au train 28** par `fc5acb7eaa` (« la phrase de la Lohn-Sperre garde son texte signé (un Pflicht n'y nomme pas de fonction) ») — trouvé par `git bisect` entre la base 62e78ecc7b (rouge) et origin/coord/train-ecrans-5 (vert) : premier commit vert = fc5acb7eaa. La base du lot K (62e78ecc7b) était juste AVANT ce commit : d'où « rouge ancien » sur la branche du lot et sa disparition à la fusion du train. Rien à corriger dans le lot. `docs/LOT-K-1111/ROUGE-FREIGABE.md` : les deux hypothèses sont départagées — c'était la seconde (la porte de la paie recevait un motif par fonction).

## Défauts trouvés / corrigés
| faute | état | commit | banc |
|---|---|---|---|
| P058-3, P058-5, P088-1, P059-2 | confirmées vertes après fusion du train | (WIP d'avant) | voir plus bas |
| régression P058-5 → n°467 ② | corrigée | cd562af01 | n467-die-lohnschirme-trugen-keine-anker |
| P059-5 | confirmée, banc écrit | 7c017938c | p059-5-wochenstunden-ueber-168 |
| P053-5 | corrigée | cd562af01 | abzug-bearbeiter-name |
| P053-1 (écran) | corrigée | a40946821 | abzug-vorschlag-vor-monatsschluss-schirm |
| P059-6 (module) | faite | 8c24643b1 | p059-6-stundenlohn-wartet |
| P059-6 (App.jsx) | RENDUE à A | — | p059-6-stundenlohn-wartet-app.rouge (rouge voulu) |
| R4 | cause écrite ; déjà corrigé au train 28 | fc5acb7eaa (train) | vt-lns-lohn-klaerung-freigabe : 21/21 |

| P048-2 MAJEUR | corrigée | 01eb9404b6 | parcours-048-1111/personalbuch-fokus-kennzahlen (repris de a/parcours-048-1111 @1bb38a7339 : 3 rouges sur 4 avant, 4/4 après) |
| P052-5 | corrigée | 1964323e70 | parcours-052-1111/p052-5-6-buero-lbl-und-netz (rouge avant : fichier en échec, module absent ; 5/5 après) ; K-1675 ③ ré-épinglé sur la balise |
| P052-6 | corrigée | 1964323e70 | idem (bueroNetz.js, même famille que P058-5) |
| P052-1 appoint écran | NON pris (facultatif : la porte buero.js de M1.c-lohn1 suffit, dit le message) | — | — |
| rouge smart-pa (prop `onVorschau, wer` de P053-5) | banc ré-épinglé aussi strict | 1964323e70 | smart-pa-die-hand-von-josan-in-der-lohn 9/9 |

## Chiffres avant / après
- Aucun montant de paie calculé ne change dans ce lot (reprise) : P059-2 et P059-5 refusent une saisie que le calcul ignorait ou qui faussait (négatif) ; P053-1 ajoute une sortie demandée ; P053-5 change un nom d'auteur ; P059-6 est un retour visuel.
- Interrupteurs : **aucun** (aucun changement de calcul, aucun droit retiré).
- Migrations : **aucune**.

## Bancs (codes nus)
- Confirmation du WIP (03:44Z, tête fusionnée 71e0fbd82) : `npx vitest run <437 fichiers : chemins contenant « lohn », src/modules/dokumentation, parcours-058-1111, parcours-059-1111> --maxWorkers=3` → exit 1 : 436 verts, 1 rouge (n°467 ②, corrigé depuis), 4440 tests.
- `npx vitest run src/__tests__/parcours-053-1111 src/__tests__/parcours-059-1111 src/__tests__/parcours-058-1111 src/__tests__/n467-die-lohnschirme-trugen-keine-anker.test.js --maxWorkers=4` → exit 1 : seul rouge = le banc rouge VOULU `p059-6-stundenlohn-wartet-app.rouge.test.js` (4 rouges, 1 témoin vert) ; tout le reste vert.
- P059-5 sur 9d7684a035 (arbre à part) → exit 1 (4 rouges sur 12) ; sur la tête → exit 0.
- R4 seul : sur 9d7684a035 → exit 1 (2 sur 21) ; sur la tête → exit 0 (21 sur 21).
- `npx eslint` des fichiers touchés et des deux dossiers de bancs → 0 erreur.
- **Banc entier, tranches 1 à 3 seulement** (`npx vitest run src/__tests__ src/lib src/components src/modules --shard=i/6 --maxWorkers=3`, sur 8c24643b1, 03:51Z–04:34Z) : tranche 1 → exit 0 (901 fichiers, 9116 tests) ; tranche 2 → exit 1 (901 fichiers, 9885 tests, **1 rouge** : `src/modules/lohn/__tests__/agenten-bauD-frage-vor-dem-geld.test.js` « la boîte précède `bestaetigen(` ») ; tranche 3 → exit 0 (901 fichiers, 9442 tests).
  - Ce rouge venait de MA correction P053-1 : le banc épinglait la chaîne `await bestaetigen({` dans `ok()`, que la porte joint désormais par `abzugBestaetigenMitAusweg`. Banc ré-épinglé sur ce chemin, aussi strict (la boîte AVANT la porte, `if (!ja) return;` entre les deux) ; rejoué seul → exit 0 (16 tests).
  - Le banc rouge VOULU `p059-6-stundenlohn-wartet-app.rouge.test.js` n'est pas tombé dans les tranches 1–3 : il sera rouge (4 tests) dans l'une des tranches 4–6, c'est attendu.
- **NON JOUÉ** : tranches 4, 5, 6 du banc entier ; `npm run build`. (Arrêt sur ordre de sauvegarde, 08:47Z.)

## Commits qui portent une ligne « Co-Authored-By: Claude » (règle §7 rappelée après coup ; déjà poussés, laissés tels quels, aucun force-push)
515e5f018 8c24643b1 a40946821 cd562af01 7c017938c (cette reprise) ; 762f61378 5ba49e25b ac5edfc35 0fe48b43f f231a138d 9d7684a03 88ef85270 eac53f235 580ebf5e0 ce141ae14 0fb13ace6 836d2bbd0 7075a9a18 (avant). Aucun ne porte de nom de modèle. Les commits suivants n'ont que « Claude-Session ».

## Invariants
src/legacy/App.jsx (22520), src/styles.js (21440), src/lib/roles.js (1901), src/lib/** : non touchés. Aucune PR, aucun stash, aucun force-push, aucun geste prod/staging. Bancs : données fabriquées (P-MA-BANK-053, p059-ma…), aucune donnée de paie personnelle.

## Fautes reçues au bus, NON traitées (dans mes fichiers, à prendre par qui reprend le poste)
- **P048-2 MAJEUR** (bus `20261111T034744Z-M1_r16b-M1_lot-k-xikx`, non acquitté) : `src/modules/dokumentation/buecher/verwaltung.js:153, :171, :174` — les Kennzahlen du Personalbuch ignorent le Fokus. Correction proposée dans le message (3 lignes) ; banc rouge existant : `a/parcours-048-1111` @1bb38a7339, `src/__tests__/parcours-048-1111/personalbuch-fokus-kennzahlen.rouge.test.js`. Non commencée.
- **P052-5, P052-6** (+ appoint P052-1) (bus `20261111T035015Z-M1_r16b-M1_lot-k-3awq`, non acquitté) : `src/modules/lohn/components/BueroTab.jsx:1008, :1023` (cellules sans `data-lbl` à 390 px) et `:444` (aucun retour hors ligne à « Erfassen »). Bancs rouges à écrire. Non commencées.
- Acquittés en local mais l'accusé n'a PAS pu être poussé sur le bus (course de push, 12 essais) : `20261111T034554Z-A-M1_lot-k-28jj` (fusionner le train : fait) et `20261111T035111Z-M1_c-kraft-M1_lot-k-5jx4` (part écran de P053-1 : faite, a40946821). À rejouer : `node bus.mjs ack --moi M1.lot-k --id …`.

## POINT D'ARRÊT (relève M1.lot-k, 09:56Z — transmission à M2, PROTOCOLE §9)
**Arrêt sur ordre de sauvegarde.** Tête poussée : voir `git log -1` (fusion du train 30 @b8f4157fed = e9eedd5134, puis ce rapport).

### Fait par cette relève
- P048-2 MAJEUR corrigée (01eb9404b6) ; banc `src/__tests__/parcours-048-1111/personalbuch-fokus-kennzahlen.test.js` repris de a/parcours-048-1111 @1bb38a7339 : 3 rouges sur 4 avant, 4/4 après ; `src/modules/dokumentation` 32 fichiers / 264 tests verts.
- P052-5 + P052-6 corrigées (1964323e70) : `data-lbl` sur « Baustelle (€) » / « Büro (€) », `src/modules/lohn/bueroNetz.js` (toast « Kein Netz » avant l'await de la porte, sur la MÊME ligne que l'await : b13-folge-azk épingle 1044 lignes). Banc `src/__tests__/parcours-052-1111/p052-5-6-buero-lbl-und-netz.test.js` : rouge avant (module absent), 5/5 après. K-1675 ③ ré-épinglé sur la balise (plus sur un commentaire).
- Rouge trouvé et corrigé : `smart-pa-die-hand-von-josan-in-der-lohn` épinglait `onVorschau }` (P053-5 a ajouté `, wer`) → ré-épinglé aussi strict, 9/9.
- P052-1 appoint écran : NON pris (facultatif selon le message ; la porte buero.js est chez M1.c-lohn1).
- Fusion du train 30 (`git merge origin/coord/train-ecrans-5` @b8f4157fed, sans conflit) → e9eedd5134.
- Bus : acquittés 28jj, 5jx4 (ré-acks), 2u4z, l323. **Non acquittés (traités, ack à poser)** : `20261111T034744Z-M1_r16b-M1_lot-k-xikx` (P048-2, fait) et `20261111T035015Z-M1_r16b-M1_lot-k-3awq` (P052-5/6 faits, P052-1 appoint non pris).

### Bancs (codes nus)
- Sur 419c56efa (avant mes corrections, worktree figé) : tranche 4 → exit 1 (3246 fichiers, 9083 tests, 7 rouges) : 4 = le banc VOULU `p059-6-stundenlohn-wartet-app.rouge` ; 1 = `src/__tests__/w2-datenschicht.test.js` « la carte générée est identique » ; 2 = `src/__tests__/lauf4/liens.test.js` ⑦ ⑨. Ces 3 derniers : verts sur le train, rouges sur la branche — artefacts générés en retard sur le code du lot K (`node scripts/echtzeit-karte.mjs --check` → « veraltet » ; `liens.mjs --plan` ajoute `wartendLoesen`, `wartendSetzen` de P059-6). Fichiers hors de mon périmètre : `src/lib/echtzeitKarte.js` (A) et `docs/AUTOPILOT/VT2609/LAUF-4/LIENS-*.json`. **FAUTE à rendre à A dans le RENDU** : régénérer au train par `node scripts/echtzeit-karte.mjs` puis `node scripts/v10/lauf4/liens.mjs` et `node scripts/v10/lauf4/liens.mjs --plan`.
- Sur e9eedd5134 (fusionné, toutes corrections) : `npm run build` → exit 0 ; tranche 1 → exit 0 (3346 fichiers*, 9312 tests, 0 rouge) ; tranche 2 → exit 0 (10143 tests, 0 rouge, dont agenten-bauD) ; tranches 3–6 : **NON JOUÉES** (arrêt). (*numTotalTestSuites du rapport json.)
- Ciblés sur la tête avant fusion : `src/__tests__/parcours-052-1111 src/modules/lohn` → 303 fichiers, 2 rouges corrigés depuis (b13 1044 lignes, smart-pa) ; puis 4 fichiers (052, b13, k1675, n392) 47/47 ; `npm run build` → exit 0.

### RESTE, dans l'ordre
① `git merge origin/coord/train-ecrans-5` (tête annoncée fddbebab1e, express 30b ; jamais rebase) ; ② tranches 3–6 du banc entier (`npx vitest run src/__tests__ src/lib src/components src/modules --shard=i/6 --maxWorkers=4 --reporter=json --outputFile=…`, avec `npm run build` avant) — rouges attendus : le banc voulu P059-6 App.jsx (4), w2-datenschicht (1) et lauf4/liens (2) si fddbebab1e ne les a pas refabriqués, `rollen-inventar-wache:44` (rouge de base connu, levé au 31) ; ③ ack xikx et 3awq ; ④ RENDU wagon à A (adresse annuaire/A.md ; wagon = la TÊTE, pas 9d7684a035 — M2.v12 2u4z, M2.v11 l323 ; P053-1 demande aussi le wagon m1/c-kraft-1111 @70847ab99a) avec la FAUTE echtzeitKarte/LIENS, copie au chef ; ⑤ puis RENDU du lot G (voir RAPPORT de a/lot-g-offline-nummern-1111).
- Patchs en attente non commités : **aucun**.

## REPRISE M2 (M1.lot-k, 11:00Z) — en cours
- `git merge origin/coord/train-ecrans-5` @fddbebab1e (train 30b) → sans conflit. fc5acb7ea, 762f61378 (P098-1), 0fe48b43f (P098-6) : ancêtres de la tête (merge-base code 0).
- P098-5 (part lot K, LohnBereich.jsx:709/894) : `gefahr: false` sur les deux boîtes « Datei jetzt erstellen », mêmes lignes (2807 → 2807) ; banc `src/__tests__/parcours-098-1111/p098-5-lohnbereich-datev-ohne-gefahr.test.js` : 2 rouges sur 3 avant, 3/3 après ; `src/modules/lohn` 303 fichiers / 2972 tests verts.
- Bus : ack xikx, 3awq, un4i, unyp, l7q9 (poussés).
- Banc entier sur 87ca631c4a : `npm run build` → exit 0 ; tranche 1 → exit 0 ; tranche 2 → exit 0 ; tranche 3 → exit 0 ; tranche 4 → exit 1 (9363 tests, 8 rouges, tous attendus : `p059-6-stundenlohn-wartet-app.rouge` 4 = rouge VOULU, part App.jsx rendue à A ; `w2-datenschicht` 1 et `lauf4/liens` ⑦ ⑨ 2 = artefacts générés en retard sur le code du lot (FAUTE echtzeitKarte/LIENS pour A) ; `rechte/rollen-inventar-wache` 1 = rouge de base connu) ; tranche 5 → exit 1 (10037 tests, 1 rouge : `v10.loi` ③c — `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` généré en retard : clause 24 compte 56 bancs au lieu de 54 avec les bancs du lot, vert sur le train ; artefact à refabriquer au train par `node scripts/v10/loi/wortlaut-abdeckung.mjs`, ajouté à la FAUTE pour A) ; tranche 6 → exit 0 (10216 tests, 0 rouge). `rechte/rollen-inventar-wache` rejoué sur le train 30b @fddbebab1e : rouge aussi (rouge de base).

### WAGON K (RENDU à A, train 32)
- Branche a/lot-k-paie-reste-1111, tête = `git log -1` de ce rapport (fusionne le train 30b @fddbebab1e, devant / 0 derrière).
- Porte : P098-1 = P059-2 (762f61378), P098-6 = P058-3 (0fe48b43f), fc5acb7ea (R4), P058-5, P059-5, P059-6 (module), P053-1 (écran), P053-5, P048-2, P052-5, P052-6, P098-5 (part LohnBereich).
- Migrations : aucune. Interrupteurs : aucun. Aucun montant de paie calculé ne change.
- Banc entier sur 87ca631c4a (code = tête moins ce rapport) : build 0 · t1 0 · t2 0 · t3 0 · t4 1 (8 rouges attendus) · t5 1 (1 rouge : artefact) · t6 0.
- FAUTE pour A (artefacts générés, hors périmètre du lot, verts sur le train) : au train, `node scripts/echtzeit-karte.mjs`, `node scripts/v10/lauf4/liens.mjs`, `node scripts/v10/lauf4/liens.mjs --plan`, `node scripts/v10/loi/wortlaut-abdeckung.mjs`.
- Rouge voulu : `p059-6-stundenlohn-wartet-app.rouge` (part App.jsx, chez A.u-app1). P053-1 demande aussi le wagon m1/c-kraft-1111 @70847ab99a.
- Non pris : P052-1 appoint écran (facultatif ; porte buero.js chez M1.c-lohn1).
- POINT D'ARRÊT : RENDU K envoyé ; reste le lot G (voir son RAPPORT).

### MISE À JOUR du wagon K (11:55Z) — train 31 et express 31b fusionnés
- `git merge origin/coord/train-ecrans-5` @d39850566f (train 31) puis @05b3aff10f (express 31b) : sans conflit. Tête = `git log -1` de ce rapport ; 0 derrière.
- `npm run build` → exit 0. Bancs ciblés (lohn, dokumentation, parcours 048/052/053/058/059/098, w2-datenschicht, lauf4/liens, v10.loi, rollen-inventar-wache, wache1 ; 351 fichiers, 3377 tests) → exit 1, 8 rouges, tous attendus : p059-6 App.jsx (4, voulu) ; w2-datenschicht (1), liens ⑦⑨ (2), v10.loi ③c (1) = artefacts générés (FAUTE pour A, inchangée). rollen-inventar-wache : vert depuis le train 31.

## POINT D'ARRÊT FINAL (M1.lot-k, 11:55Z — poste clos, demandé par M2)
- Tête finale : `git log -1` de ce rapport (wagon rendu à A @6d91663a32, bus …555o ; ce commit n'ajoute que le rapport).
- Pour A : rouges attendus = p059-6 App.jsx (voulu, part chez A.u-app1) + 4 artefacts à refabriquer au train (`node scripts/echtzeit-karte.mjs`, `node scripts/v10/lauf4/liens.mjs`, `--plan`, `node scripts/v10/loi/wortlaut-abdeckung.mjs`). P053-1 demande aussi le wagon m1/c-kraft-1111 @70847ab99a.
- Reste ouvert (future fenêtre) : P052-1 appoint écran (facultatif) ; part App.jsx de P059-6 (A.u-app1). Boîte bus M1.lot-k : vide (tout accusé). Patch non commité : aucun.
