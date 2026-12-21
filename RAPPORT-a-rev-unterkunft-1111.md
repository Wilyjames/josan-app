# RAPPORT — revue 46 « unterkunft » (branche a/rev-unterkunft-1111)

## Reprise 13:23Z (A : « ne pousse rien sans le dire sur le bus ») — POINT D'ARRÊT : PR-dispo-c-09/10/11 RENDUS @6cbd1a2355 (code)
- **PR-dispo-c-09** (6f1af09529, 6cbd1a2355) : `belegen` rend `platzWarnung` (« Haus voll: n/p Plätze in diesem Zeitraum », `platzBelegung` = maximum de séjours déjà là une même nuit, horizon 62 nuits sans `bis`) et `selbstWarnung` (« Wohnt in diesem Zeitraum schon hier. ») ; l'écran les dit en toast warn via `ergebnis` du befehl (src/lib intouché). TRANCHÉ : ALERTE, pas refus — règle 15 (« alerte, jamais blocage ») et S53 ⑥b ; le refus essayé faisait rougir S53 ③b/⑥b, PAIRE ×2, s98 ②. Banc 4/4 (avant : 3 rouges).
- **PR-dispo-c-10** : `hausAenderungGegenBasis(basis, frisch, neu)` (anlegenMitVertrag.js) ; « Ändern » prend la photo à l'ouverture (`aendern.basis`) ; champ changé des deux côtés vers deux valeurs → KOLLISION_MELDUNG + formulaire rechargé. Banc 5/5 (le cas U4 montre l'ancien calcul : 2 champs, Plätze remis à 4).
- **PR-dispo-c-11** : « auszieht heute » sous `einmal` ; `freigeben` rend `true` sans écrire si la fin est déjà posée à la même date. Banc 3/3 (avant : 1 rouge).
- Banc module + voisins + audit-kosten + einsatzsteuerung : 390 fichiers / 4556 tests, seuls rouges befunde-01 ×3 (gate-sweep.json périmé sur la branche). Train d'essai (e7cd763130 + revert du revert + 6cbd1a2355 ; étape 3 : repository.js 126/127, logic.js 1/1, aufenthaltEntfernen.js 1/1 ; étape 4 point fixe 2 passages) : liens 0/0/0, refus-motif-leer 0, kontrollen + kontrollen-motif + liens + befunde-01 + gate-sweep 78/78 EXIT 0.
- Reste : S-CHANTIER-16/17, F22b, P039-1 ; cloche avec KW + noms (migration) ; bascule baustellenOrt.

## HOTFIX-FLOTTE Unterkunft + Buchhaltung (ordre d'A 12:23Z, Proprietaire 12:15Z) — POINT D'ARRÊT : écrans de base RENDUS @3627e72d7a
Lecture seule, aucune écriture neuve, aucun droit touché, aucune migration neuve, aucune donnée réelle dans les bancs.
- `src/modules/unterkunft/buchhaltung.js` (pur) : `unterkunftNaechte` (une nuit par personne et par jour de séjour ; le Soll du mois — `sollKostenMonat` — est réparti sur les nuits-personnes du mois ; un mois sans nuit = Leerstand nommé ; Soll au prorata de la période ; Ist = échéances + legacy), `gruppieren` (woche/monat/baustelle/haus/person : nuits, personnes, lits = maximum par nuit, coût, €/nuit, €/personne), `prognoseGegenIst` (nuits du plan avec besoin × prix moyen mesuré, sinon `regeln.prognosePreisNacht` « geschätzt »), `wochenBedarf` (semaine + suivante par Baustelle : personnes, nuits, lits, gedeckt/offen, adresse), `unterkunftSuche` (sur `haeuserInDerNaehe` : km injectés ou `entfernungKm`, minutes estimées à 50 km/h, places libres sur la période, prix mois / nuit-lit, route, dans le rayon), `radiusSuchLink`, `buchhaltungCsv`, `prognoseCsv`.
- Écrans : `UnterkunftBuchhaltung.jsx` sous l'onglet « Verträge & Zahlungen » (mois, axe, tableau, Leerstand, prévision contre réel, deux exports CSV) ; `WochenBedarfTafel` en tête de l'onglet « Bedarf » (deux semaines, recherche par rayon pour chaque Baustelle non couverte). Aucun onglet neuf (les registres d'écran fabriqués ne bougent pas).
- Cloche (point 1) : EXISTE (`glocken.js` `bedarfGlocken` → dispo:unterkunft + dispo:einsatzleiter, id stable `uk-bedarf:<rôle>:<baustelle>`, retirée quand c'est couvert). TRANCHÉ : son texte n'est PAS changé — la règle serveur `_uk_bedarf_soll` (305000) le dit mot pour mot (banc de parité ②) ; ajouter la KW et les noms demande une migration neuve, ce sera un lot suivant.
- Bancs : `hotfix-flotte-uk-buchhaltung.test.js` 12/12 (données fictives). Module + 108 voisins + audit-schirm-rendu + i18n : 3327 tests, rouges = befunde-01 ×3 (lit gate-sweep.json, artefact PÉRIMÉ sur la branche ; vert dans le train d'essai après l'étape 4) et les 2 du banc hotfix joué pendant une édition (verts après). Train d'essai (e7cd763130 + revert du revert + 3627e72d7a, étapes 3 et 4) : kontrollen + kontrollen-motif + befunde-01 + gate-sweep 67/67 EXIT 0. `npm run build` 0. eslint 0.
- Reste au hotfix : basculer sur `src/lib/baustellenOrt.js` dès qu'A.chef-lib la pousse (les appelants passent aujourd'hui `einsatzAdresse`) ; texte de cloche avec KW et noms (migration).

## REPRISE M1.r28 n°3 (compte A, 11.11, ~12:55Z) — POINT D'ARRÊT : wagon r28-2 RENDU (MIG, train 32) @81e43971de ; suite = HOTFIX Unterkunft + Buchhaltung (ordre A 12:23Z)
Verdict d'A (20261111T101128Z-A-M1_r28-s9kd) : r28 @37d6294bc6 SORTI du train 31 (revert d57540dc9a), motif `unterkunftVertragRepository.stornieren#CLOSED MONTH` sans bloc `monat` → kontrollen ②bis/③, sceau BEWEIS-BANC-12-04:454 (cité, non pris).

### Cause mesurée
Le commit 5 de l'audit fait appeler `_zahlungenNeu.planAbgleichen` par `stornieren` ; ce corps porte `monatSperrePruefen` (try/catch qui SAUTE un mois clos, sans refus). Le balayage, régénéré au train, passe CLOSED MONTH de `ohne M2` à `gruen` (l. de planAbgleichen) alors que la fiche n'a qu'un essai « ohne M2 » : ②bis (contrôle vert neuf sans bloc) puis ③ (stand). Sur la branche seule, ②bis/③ sont verts (gate-sweep.json périmé) : le rouge n'existe qu'après l'étape 4.

### Correction (d71aae540)
- `repository.js` `stornieren` : `if (v) for (const m of anlegenMonate({ von: v.von, bis: v.bis })) await monatSperrePruefen(m, "Vertrag stornieren")`, derrière le motif, avant `vertragStornoFehler` (comme « Zahlung löschen », consigne d'A). TRANCHÉ : la garde est RÉELLE, pas cosmétique — le mois COURANT se clôt (abschluss, `zukunftFehler` : seul le futur est refusé), donc un bail qui commence plus tard dans ce mois a déjà un mois clos et le storno retire son Soll ; l'essai « ohne M2 » de la fiche (« aucun mois de ce contrat n'a pu être clos ») était faux sur ce point.
- `scripts/v10/lauf4/kontrollen.mjs`, fiche `unterkunftVertragRepository.stornieren` : `ohne["CLOSED MONTH"]` retiré, bloc `monat` écrit (contrat de vt2609-uk-03, von 30.11, refusé le jour du mois clos ; motif repository.js:70). Aucun fichier BEWEIS, drehbuch, JOURS-BANC ou JOUBAR touché.
- Banc neuf `src/modules/unterkunft/__tests__/r28-t32-stornieren-mois-clos.test.js` : avant 1/3 rouge (①), après 3/3.

### Train d'essai (worktree jetable, rien de poussé) : train-ecrans-5 @e7cd763130 + revert du revert d57540dc9a + merge d71aae540
- Seul conflit : `manifest-abweichungen.json` (côté train : tout posé sauf 030100 ; résolu = fichier du train + `ausstehend."20261111305000"`). `db-manifest.mjs vergleich` → 0.
- Étape 3 : `recale-un-passage.mjs` repository.js (118 remaps / 119, reste :1717 = signature `erfassen` changée par PR-verw-c-05) et aufenthaltEntfernen.js (1/1).
- Étape 4 : gate-sweep (ERZEUGEN=1) puis `kontrollen.mjs` point fixe en 2 passages.
- kontrollen.test.js + kontrollen-motif.test.js + gate-sweep.test.js : EXIT 0, 55/55 (②bis, ③, ⑦ verts).
- Chaîne : liens.mjs 0 · --plan 0 · --plan --controle 0 · refus-motif-leer 0.
- Banc lauf4 (kontrollen, kontrollen-motif, liens, gate-sweep) : EXIT 0, 4 fichiers / 66 tests — les 4 rouges liens.test.js du point d'arrêt précédent étaient la péremption de l'artefact.
- Banc module + voisins (src/modules/unterkunft, mod-unterkunft-1111 dont uk-bedarf-soll-ohne-doppel-pglite ④ pose + rejeu, ma-heute-srv/uk-bedarf-server-pglite, w2/m02-manifest-rekonstruktion-pglite, w2/migrationen-selbstnennung, statistik, abschluss, buecher, 108 bancs hors module qui lisent modules/unterkunft) : EXIT 1, 417 fichiers / 4657 tests, 11 rouges :
  - 8 dans mon lot (PR-verw-c-05, 08a474a9c) : PAIRE-second-clic ③ (témoin « 1800 pour 900 » : maintenant refusé) et ⑤ ×2 (fenêtre de 1400 car. trop courte), RESIDU-reponse-perdue ① ×5 (cumul sans confirmation) → réalignés aussi stricts (81e43971de), rejoués dans le train d'essai : 26/26 EXIT 0.
  - 3 dans audit-schirm-rendu.test.js (Papierkorb `keepPreviousData` du mock react-query, Verwaltung, Fuhrpark/LN « lecteur sans droit ») : rouges À L'IDENTIQUE sur origin/coord/train-ecrans-5 @e7cd763130 nu (3/311) → propriétaire : le train, pas r28.
- eslint (fichiers touchés) 0 ; App.jsx / styles.js / roles.js : diff vide.

### merge-tree
- Brut `git merge-tree --write-tree origin/coord/train-ecrans-5 d71aae540` : 3 conflits (RAPPORT, UnterkunftHaeuser.jsx, manifest) — tous dus au revert d57540dc9a (PIÈGE DU REVERT) ; NE PAS fusionner le 31 dans la branche (option a).
- Après le revert du revert : manifest seul.

### Reste à faire (inchangé, après le rendu)
PR-dispo-c-09/10/11, S-CHANTIER-16/17 (repository.js:61 et :1700), F22b (après fonte), P039-1 part unterkunft.

## REPRISE M1.r28 n°2 (11.11, 09:20Z–09:56Z) — POINT D'ARRÊT (transmission à M2, ordre de M1.chef-revues 09:54Z)
**Tout est committé et poussé. Aucun patch en attente hors commit. Aucun processus laissé.**

### Fait
- `git merge origin/coord/train-ecrans-5` @fddbebab1e (train 30 + express 30b) → c257fd359. Conflit `supabase/baseline/manifest-abweichungen.json` : gardé l'entrée du train `20261111106200` ET `20261111305000` (ordre numérique, JSON valide).
- **P039-3 (majeur)** 5144cbbe5 : `einsatzAdresse(kastenAdr, buch, baustelle)` dans `kwBelegung.js` (Kasten complet PLZ+Ort, sinon registre complet, sinon ce qu'on a — règle du registre « Eine Adresse je Baustelle, für die ganze App ») ; employée dans `ukBedarf.js`, `kwBelegung.js`, `pruefung.js` (faelleAusPlan). Banc `p039-3-kastenadresse-ohne-plz.test.js` rouge→vert (renommé sans `.rouge`).
- **P039-4 (mineur)** 6d98125f4 : `UnterkunftHaeuser.jsx` : colonne Monat, puce de paiement, dates de séjour en lecture seule et boîte « Aufenthalt entfernen » passent par `datumDe`. Banc `p039-4-zahlung-datum-de.test.jsx` rouge→vert ; `agenten-bau-r6-die-miete-und-der-auszug-kommen-zurueck.test.js` réaligné (`/01\.06\.2026/`, `/07\.2026/`, même rigueur).
- **PR-verw-c-05 (haute, argent)** 08a474a9c : `unterkunftZahlungRepository.erfassen` reçoit `erwartetIst` (refus « Zahlung wurde inzwischen erfasst — bitte neu laden. », code `zahlung_veraltet`) et refuse une échéance déjà soldée sans `ueberzahlungBestaetigt` (« Diese Fälligkeit ist bereits bezahlt — bitte neu laden. », code `bereits_bezahlt`) ; les deux gardes viennent APRÈS la clef du geste (un rejeu reste muet). Écrans : `UnterkunftVertraege.jsx` et `UnterkunftHaeuser.jsx` (`einzahlen`) envoient l'Ist affiché et demandent « Bereits bezahlt — trotzdem erfassen? » avant de forcer (rien n'est retiré à un profil : la surpaye reste possible, nommée). Banc neuf `pr-verw-c-05-miete-zweimal-kassiert.test.js` : avant 2/3 rouges (Ist 1800), après 3/3. Réalignés aussi stricts : `agenten-axe-r13-…` ② (surpaye = confirmation + refus sans), `agenten-szenario-s54-…` KETTE (deux épingles : la branche → `einzahlen(faellig.id, +zahlung.betrag`, et `einzahlen` → `erfassen(zid, basis, akteur)`).
- **PR-verw-c-06 (haute)** 08a474a9c : `unterkunftRepository.loeschen` écrit la liste des maisons EN DERNIER (après Zuordnungen et Entscheidungen) : un rejeu après collision retrouve la maison et finit la cascade. Banc neuf `pr-verw-c-06-haus-loeschen-kollision.test.js` : avant 1/3 rouge (maison 0, Zuordnung 1), après 3/3.
- **F12d-k341** (demande M1.c-einsatz) 08a474a9c : mocks de `k341-der-gemessene-weg-bleibt.test.js` complétés de `geocodeMitGrund` (sens inchangé). → à dire à M1.c-einsatz sur le bus : poussé.

### Bancs (`--maxWorkers=4`)
- Banc large (src/modules/unterkunft + mod-unterkunft-1111 + audit-kosten + k1-ukn + liens.test.js), joué PENDANT les corrections : 185 fichiers / 1595 tests, 6 rouges = r13 ② et s54 KETTE (réalignés ENSUITE, puis verts : 5 fichiers / 41 tests EXIT 0) + liens.test.js ①②⑦⑧.
- liens.test.js ①②⑦⑧ : lignes de `repository.js` déplacées → péremption de l'artefact FABRIQUÉ (`LIENS-LAUF-4.json`, `LIENS-PLAN.json`), comme ⑧ au wagon r28-1. `liens.mjs`, `--plan`, `--plan --controle` → 0/0/0 ; le rejeu de liens.test.js sur l'artefact refabriqué a été INTERROMPU par l'ordre d'arrêt (non conclu) ; artefacts restaurés (`git checkout --`), rien de fabriqué n'est committé.
- `npx eslint src/modules/unterkunft` : 0 erreur, 3 avertissements (inchangés).
- Ciblés verts : p039-3, p039-4, agenten-bau-r6, k322, k1-ukn/ukn-bedarf (13 fichiers / 139 tests EXIT 0).

### Reste à faire (dans l'ordre)
1. Rejouer le banc complet du module sur 08a474a9c+ et liens.test.js sur artefact refabriqué (puis restaurer).
2. **WAGON r28-2** à M1.chef-revues (bus + send_message) : P039-3, P039-4, PR-verw-c-05, PR-verw-c-06, k341 ; refaire `git fetch` + devant/derrière + `git merge-tree --write-tree` juste avant.
3. **PR-dispo-c-09 (MAJEUR)** `belegen` (repository.js ~l.352-356) : même tête déjà dans CETTE maison sur une période qui recoupe → refus ; capacité `u.plaetze` dépassée → avertissement `haus_voll` (bancs m2/p-dispo-c-1111 @d0464bdefd).
4. **PR-dispo-c-10 (MAJEUR)** `UnterkunftHaeuser.jsx` ~l.352-353 : patch contre la photo d'ouverture (`aendern.basis`), collision → `KOLLISION_MELDUNG`.
5. **PR-dispo-c-11 (mineur)** serrure par geste sur « Speichern » / « auszieht heute » ; `freigeben` : `if (clean(b.bis).slice(0,10) === ende) return true;` avant l'écriture.
6. **S-CHANTIER-16/17** (m2/s-chantier-1111 @ad31b56d3, `uk-n1-lectures-ecritures.test.js`) : `monateSperrePruefen` (une lecture) ; `planErzeugen` en une écriture.
7. F22b (après la fonte de a/q-f22b-1111) ; P039-1 part unterkunft (`gefahr: false` : UnterkunftVertraege.jsx, UnterkunftZuordnungen.jsx, UnterkunftHaeuser.jsx).

### Messages du bus (boîte M1.r28)
- Acquittés : les 5 INFO « SANS WAGON » (v04 r6gs, v14 w3fc, v06 orub, v10 3t0f, v16 3h5b) → « dans le wagon r28-1 @37d6294bc6 ».
- NON acquittés (traités mais pas encore rendus, ou à faire) : …084735Z-M1_r16a-…-gwnx (P039-3/4 faits, P039-1 à faire) · …041509Z-…-035y (PR-verw-c-05 fait) · …041513Z-…-jpk6 (PR-verw-c-06 fait) · …092149Z-M1_c-einsatz-…-zett (k341 fait, à dire « poussé ») · …090857Z-…-2or0, …090859Z-…-oo7z, …090901Z-…-e8yf (PR-dispo-c-09/10/11 à faire) · …093525Z-M2_s-chantier-…-sepn (S-CHANTIER-16/17 à faire) · …040416Z-A_q-f22b-…-45w6 (F22b, après fonte).

### Migrations
Aucune neuve. 20261111305000 (de l'audit) toujours non posée.

---

## REPRISE M1.r28 (11.11, 04:40Z–09:05Z) — historique
**Arrêt ordonné par M1.chef-revues (relève) à 08:59Z. Tête du code inchangée : `37d6294bc6` + ce commit WIP (2 bancs rouges voulus + ce rapport). Aucune source de l'app modifiée.**

### Fait (rejoué sur la tête 37d6294bc6, `--maxWorkers=4`)
- `git merge origin/coord/train-ecrans-5` (@ac82d59cc9) : « Already up to date » ; devant/derrière sur le train : 40 / 0.
- Banc complet (src/modules/unterkunft + src/__tests__/mod-unterkunft-1111 + src/modules/statistik + m02 + buecher + tous les bancs hors module qui lisent `modules/unterkunft`) : **EXIT=0**, 370 fichiers, 4238 tests.
- `src/modules/dokumentation/__tests__/buecher.test.js` : **EXIT=0** (vert : 78a8e01ea3 est dans la base ; aucune cause dans ce module).
- `src/__tests__/lauf4/liens.test.js` : **EXIT=1**, 10/11, rouge ⑧ seul : « unterkunftVertragRepository.stornieren>kv:state:unterkunft_zahlungen : ni ouvert par un geste ni rendu dans sansGeste ».
  - **Cause nommée :** `src/modules/unterkunft/repository.js:1605` (`stornieren` → `_zahlungenNeu.planAbgleichen`, écrit `state:unterkunft_zahlungen`, commit 0d0bcf1d3 de l'audit) : lien neuf et voulu, absent du registre FABRIQUÉ `docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json` / `LIENS-PLAN.json`. Ce n'est pas une faute de code : c'est la péremption de l'artefact, que seule l'étape 4 du train refabrique (`.claude/skills/lauf4-train/SKILL.md` l.201-208 et 238-243 : aucun lot ne le pose).
  - **Preuve rejouée :** `node scripts/v10/lauf4/liens.mjs` → 0 ; `--plan` → 0 ; `--plan --controle` → 0 ; puis liens.test.js → **EXIT=0**, 11/11. Les deux fichiers ont été restaurés (`git checkout --`), rien de fabriqué n'est committé.
  - **Verdict : la tête est VERTE pour un wagon** ; liens ⑧ verdit à la refabrication du train (à dire dans le RENDU).
- `npx eslint src/modules/unterkunft` : 0 erreur, 3 avertissements (UnterkunftWaechter.jsx:213, :258, :291, exhaustive-deps).

### Prochain pas (dans l'ordre)
1. **P039-3 (MAJEUR)** — banc rouge prêt : `src/modules/unterkunft/__tests__/p039-3-kastenadresse-ohne-plz.rouge.test.js`. Correction décidée (règle du registre « Eine Adresse je Baustelle, für die ganze App », BaustellenAdressenPanel.jsx:93) : ajouter dans `kwBelegung.js` un `export function einsatzAdresse(kastenAdr, buch, baustelle)` (Kasten complet PLZ+Ort d'abord ; sinon registre complet ; sinon ce qu'on a) et l'employer aux trois lecteurs : `ukBedarf.js:127`, `kwBelegung.js:120`, `pruefung.js:181`. Puis renommer le banc sans `.rouge`.
2. **P039-4 (mineur)** — banc rouge prêt : `…/p039-4-zahlung-datum-de.rouge.test.jsx`. `UnterkunftHaeuser.jsx` : l.622 `{datumDe(z.monat)}` ; l.633 `{datumDe(z.monat)}: {euro(z.betrag)} ({datumDe(z.bezahltAm) || "—"})` ; l.568, l.573, l.586 (dates de séjour en lecture seule et boîte « Aufenthalt entfernen ») avec `datumDe` (celui de `../logic.js`, déjà importé, lit aussi « AAAA-MM »). Banc existant à réécrire aussi strict : `agenten-bau-r6-die-miete-und-der-auszug-kommen-zurueck.test.js:146-147` → `/01\.06\.2026/` et `/07\.2026/`.
3. **P039-1 (part unterkunft)** — `gefahr: false` : UnterkunftVertraege.jsx:149, :169, :198, :209, :233 ; UnterkunftZuordnungen.jsx:133 ; UnterkunftHaeuser.jsx:597 (banc a/parcours-039-1111 `plausibel-frage-ohne-muelleimer.rouge.test.jsx`).
4. **PR-verw-c-05 (haute, argent)** — repository.js:1750-1756 + UnterkunftVertraege.jsx:162 : `erwartetIst` (banc m2/p-verw-c-1111 @a785372c31 `verw-c-05-…rouge.test.js`).
5. **PR-verw-c-06 (haute)** — repository.js:182/190/221 : Zuordnungen écrites avant la liste des maisons (banc `verw-c-06-07-…rouge.test.js`).
6. **F22b eslint** — 8 erreurs dans 6 bancs (`/* global process */` en double) : À NE FAIRE QU'APRÈS la fonte de a/q-f22b-1111.
7. RENDU (wagon) : M2.v04, v06, v10, v14, v16 signalent que P019-F3/F4, P027-2, P029-1/2/5, P049-F1/F3, P069-03/10, P079-03/04/05 sont vertes ici mais SANS WAGON → rendre la tête dès 1–2 faits.

### Messages du bus reçus, NON acquittés (boîte M1.r28)
20261111T084735Z-M1_r16a-…-gwnx (P039-3/4/1) · 20261111T041509Z-M2_p-verw-c-…-035y (PR-verw-c-05) · 20261111T041513Z-M2_p-verw-c-…-jpk6 (PR-verw-c-06) · 20261111T040416Z-A_q-f22b-…-45w6 (F22b) · INFO « SANS WAGON » : …-r6gs (v04), …-w3fc (v14), …-orub (v06), …-3t0f (v10), …-3h5b (v16).

### Signalement §7
38 commits déjà poussés de cette branche (avant cette reprise) portent une ligne « Co-Authored-By » : laissés tels quels (aucune réécriture, aucun force-push). Les commits de cette reprise n'en portent pas.

---

Tête du code : `c07813c99a` (ce fichier est le seul ajout du commit suivant).
Audit fusionné : `a/mod-unterkunft-1111` @ `6862ede809`. Base fusionnée : `claude/coord-trains-27-28-pamhni` @ `ac82d59cc9` (train 29).

## État
- **FINI.** Rien d'inachevé, aucun WIP : tout est committé et poussé.
- **Reste à faire, au train :** refabriquer les artefacts LAUF 4 pour que liens ⑧ passe au vert (voir « Bancs »).
- **Reste à faire, côté Proprietaire :** poser la migration 20261111305000 (staging d'abord) et trancher les deux points de la section « Décisions ».

## Corrections (commit par faute)
| id | gravité | ce qui change | hash |
|---|---|---|---|
| REV-1 | moyenne | « Haus zuordnen » depuis la recherche : après une panne réseau, le second clic ne pose plus un second séjour (la clé ne s'efface qu'au succès) | 15dc742707 |
| REV-2 | faible | Un chevauchement de quelques minutes ne s'écrit plus « überschneiden sich um 0 h » | b7adda834d |
| P019-F3 = P079-03 | majeure | Le dossier de décision se date sur le prochain Einsatz, plus sur un Einsatz passé | 415dd8af30 |
| P019-F4 = P079-04 | mineure | « + Neue Zuordnung » n'est plus offert à un profil en lecture seule | 948f75ba94 |
| P027-2 (partie unterkunft) | mineure | Les avis de Zuordnung et d'Entscheidung écrivent « 09.11.2026 » et « Unterkunft » / « Fahrt » | fa1c5e3c86 |
| P079-05 | mineure | Dates TT.MM.JJJJ dans les Zuordnungen et dans le bail « aus Hausdaten » | 69b4c2be37 |
| P069-03 | majeure | Un Vertrag « bis avant von » est refusé avant d'écrire la maison, saisie gardée | 3c3f086475 |
| P069-10 | mineure | La carte écrit « 5,5 km » | c71c8242f1 |
| P069 (Startadresse) | mineure | Neue Anfragen dit « Startadresse ergänzen » quand c'est l'adresse de départ qui manque | 9264f14364 |
| P069-03, porte « Ändern » | mineure | TRANCHÉ selon la recommandation (délégation de Proprietaire du 10.11) : « Ändern » refuse une période de Vertrag inversée avant d'écrire, saisie gardée | f1cda8e2f2 |
| Audit, commit 12 | moyenne (argent) | Un versement corrigé après un échec (900 → 950) n'encaisse plus l'ancien montant sur un mois à deux baux | e82408c214 |
| Fusion | bloquante | Import `datumDe` en double (l'écran des Zuordnungen ne se compilait plus) ; banc mod1111 ① aligné sur P019-F4 | 29cb3c9065 |
| Migration | — | Renommée 20261111246000 → 20261111305000 | a83de9ef6f |
| P049-F1 = P029-1 | majeure | `unterkunftFehler` refuse un Vertrag inversé : aucune maison écrite. À `aendern`, la garde ne joue que si la correction touche les dates : une fiche ancienne reste modifiable | ddcb0478e3, banc P029-1 6abddf8fdc |
| P049-F3 | mineure | Le bail de la carte s'écrit « 20.11.2026 → 31.12.2026 » | 89cb0db356 |
| P099-06 | mineure | La Fahrtregel écrit « 5,5 l/100 km » | a808de09f1 |
| P029-2 | majeure | Avec un `vertragsBeginn`, une personne logée avant ne fait plus naître de loyer « offen ». Un paiement déjà enregistré reste visible ; aucun montant modifié | b2b731172b |
| P029-5 | mineure | La carte écrit « ab 01.11.2099 » ; un nom très long passe à la ligne | c07813c99a |

## Verdict sur les commits de l'audit
- **Commits 1 à 4 :** BONS.
- **Commits 5 à 11 et 13 à 17 :** BONS (bancs joués, diffs relus, parties risquées contrôlées de près).
- **Commit 12 :** CORRIGÉ par e82408c214 (voir le tableau).
- **Commit 18 :** pour « + Neue Zuordnung », je n'ai pas suivi sa décision. Je le garde caché en lecture seule, comme le demandent P019-F4 et P079-04 ; la porte refuse de toute façon ces profils, donc aucun droit n'est retiré.
- **Bancs existants réécrits, chacun aussi strict qu'avant :**
  - `r34-u4b` ③ : le refus provoqué est maintenant un mois clos (`Monat 2026-01 ist geschlossen`), au lieu de la période inversée qui est refusée plus tôt.
  - `mod1111-schirm-rendu` ① : le formulaire est présent pour unterkunft et verwaltung, absent pour teamleiter.
  - `r34-u3-u4-miete-und-vertrag` ① : attend « ab 01.11.2099 ».

## Migration 20261111305000_uk_bedarf_soll_ohne_doppel.sql (de l'audit)
- **Ce qu'elle fait :** elle redéfinit `public._uk_bedarf_soll`, la règle serveur de la cloche « Unterkunft-Bedarf offen », sur deux points :
  - la copie identique d'une Zuordnung vivante ne compte plus dans les places prévues ;
  - le texte dit « 1 Person » au singulier.
- **Comparée à sa dernière définition (20261108250800) :** signature, `stable`, `security definer`, `search_path = ''` et le `revoke` sont identiques. Aucune table ni donnée n'est touchée, et le fichier est neuf (aucune migration posée n'est réécrite).
- **Manifeste :** inscrite sous `ausstehend`. `node scripts/db-manifest.mjs vergleich` → 0 écart.
- **NON POSÉE.** Le code reste correct avant comme après la pose. La pose est un geste de Proprietaire, staging d'abord.

## Bancs (`--maxWorkers=4`)
- **Passage complet** (`src/modules/unterkunft` + `src/__tests__/mod-unterkunft-1111` + les bancs hors module qui lisent `modules/unterkunft` + `src/modules/statistik` + m02 + buecher + liens) : **EXIT=1**. 355 fichiers, 4104 tests, 4103 verts, 1 rouge : liens ⑧.
- `src/modules/dokumentation/__tests__/buecher.test.js` : **EXIT=0**. Il était rouge **sans** cette branche : l'attendu Ⓒ a changé au train 29 (`78a8e01ea3`), et il est vert depuis la fusion de la base. Aucun calcul changé.
- `src/__tests__/lauf4/liens.test.js` ⑧ : **EXIT=1**.
  - **Cause :** un lien neuf et légitime (commit 5 de l'audit : le storno d'un bail écrit dans `kv:state:unterkunft_zahlungen`), absent du registre fabriqué `docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json`, que les lots n'ont pas le droit de committer.
  - **Preuve :** `node scripts/v10/lauf4/liens.mjs` (sortie 0), puis `node scripts/v10/lauf4/liens.mjs --plan` (sortie 0), puis liens.test.js → **EXIT=0**, 11/11. Les fichiers ont été restaurés ensuite.
  - **À faire au train :** lancer ces deux commandes.
- `src/__tests__/w2/m02-manifest-rekonstruktion-pglite.test.js` : **EXIT=0**.
- `npx eslint` sur les fichiers touchés : **0**.
- `npm run build` : **0**, 133 fichiers (limite 140).
- `git diff --numstat` sur `src/legacy/App.jsx`, `src/styles.js` et `src/lib/roles.js` : vide.

## Décisions tranchées
- **Porte « Ändern », période de Vertrag inversée :** TRANCHÉ selon la recommandation (délégation de Proprietaire du 10.11). Elle est refusée avant d'écrire ; une correction qui ne touche pas les dates passe toujours ; aucune donnée réécrite (f1cda8e2f2, ddcb0478e3).
- **P029-2 :** variante prudente. Un paiement enregistré avant le bail garde son mois visible.

## Fautes hors périmètre (à router)
- **P027-2, parties non unterkunft :**
  - `src/modules/fahrgemeinschaft/repository.js:625` (`mitfahrTextFuer`) : la date de l'avis est en ISO → la passer en TT.MM.JJJJ (correction exacte dans docs/PARCOURS-1111/027.md, ligne P027-2).
  - `src/lib/audit/nichtkonformitaeten.js:736` : `m.frist` en ISO → TT.MM.JJJJ (même source).
- **P049-F2 :** `src/legacy/App.jsx:18973`, à router au Lot C.

## POUR PROPRIETAIRE
- **Poser `20261111305000`**, staging d'abord.
- **« + Neue Zuordnung » :** il reste caché en lecture seule (P019-F4 / P079-04), alors que l'audit voulait le garder pour tout profil. À confirmer.
- **« ⏰ Noch aktuell » :** il reste visible pour tous (état de la base). Le cacher en lecture seule est à décider.
