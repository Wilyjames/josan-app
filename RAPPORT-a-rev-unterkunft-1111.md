# RAPPORT — revue 46 « unterkunft » (branche a/rev-unterkunft-1111)

## REPRISE M1.r28 (11.11, 04:40Z–09:05Z) — POINT D'ARRÊT (sauvegarde §8)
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
- **Reste à faire, côté Wilfrid :** poser la migration 20261111305000 (staging d'abord) et trancher les deux points de la section « Décisions ».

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
| P069-03, porte « Ändern » | mineure | TRANCHÉ selon la recommandation (délégation de Wilfrid du 10.11) : « Ändern » refuse une période de Vertrag inversée avant d'écrire, saisie gardée | f1cda8e2f2 |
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
- **NON POSÉE.** Le code reste correct avant comme après la pose. La pose est un geste de Wilfrid, staging d'abord.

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
- **Porte « Ändern », période de Vertrag inversée :** TRANCHÉ selon la recommandation (délégation de Wilfrid du 10.11). Elle est refusée avant d'écrire ; une correction qui ne touche pas les dates passe toujours ; aucune donnée réécrite (f1cda8e2f2, ddcb0478e3).
- **P029-2 :** variante prudente. Un paiement enregistré avant le bail garde son mois visible.

## Fautes hors périmètre (à router)
- **P027-2, parties non unterkunft :**
  - `src/modules/fahrgemeinschaft/repository.js:625` (`mitfahrTextFuer`) : la date de l'avis est en ISO → la passer en TT.MM.JJJJ (correction exacte dans docs/PARCOURS-1111/027.md, ligne P027-2).
  - `src/lib/audit/nichtkonformitaeten.js:736` : `m.frist` en ISO → TT.MM.JJJJ (même source).
- **P049-F2 :** `src/legacy/App.jsx:18973`, à router au Lot C.

## POUR WILFRID
- **Poser `20261111305000`**, staging d'abord.
- **« + Neue Zuordnung » :** il reste caché en lecture seule (P019-F4 / P079-04), alors que l'audit voulait le garder pour tout profil. À confirmer.
- **« ⏰ Noch aktuell » :** il reste visible pour tous (état de la base). Le cacher en lecture seule est à décider.
