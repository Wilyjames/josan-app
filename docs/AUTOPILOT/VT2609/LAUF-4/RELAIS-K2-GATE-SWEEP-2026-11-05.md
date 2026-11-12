# Relais gate-sweep → K2 (05.11.2026)

Branche : `claude/epic-hamilton-bfiuy1`. Tout est poussé, rien n'est resté hors du dépôt.
Le mandat du propriétaire (le propriétaire) : tout vert. Cela veut dire :

- Gate Sweep à 0 rouge, avec seulement des `ohne` motivés ;
- Seiten-Abdeckung à 100 % ;
- banc et écran rejoués sur le code neuf.

Règles :

- Les correctifs produit vont dans des commits à part.
- Seule zen-hamilton (session_013TyqLHuXUJpDXrya9fJyLp) fusionne et déploie. Lui envoyer un ÉTAT à chaque livraison.
- L'écran ne vise que les copies figées (staging), jamais la production.

## Où j'en suis

1. **Course 4 (28 jours) installée** (7120cc731).
   - Banc : 3004 PASS / 49 FAIL (59 avant), `rot` 0.
   - La liste des 49 se lit dans `src/diagnose/gate-sweep.json` (cellules `kontrollen[k].banc.stand === "FAIL"`).

2. **Correctifs produit**, fusionnés, un commit chacun :
   - `ff7670385` Kraftstoff : la demande porte son motif (`grund`) au journal.
   - `56f21ad2a` AZK `zuruecknehmen` : une ligne de Monatsentscheid (`monat`, pas `ab`) respecte le mois clos.
   - `af7328f98` Ablage `korrekturAnfordern` : la garde de l'art « manager » était inerte (porte dans `ohneWache`). Elle a désormais sa propre garde, `wacheManager`.
   - `53ddac151` :
     - koordination `todoStatus` : un même statut rejoué ne fait pas de doublon ;
     - Lohn : une re-Freigabe retire les anciennes cloches ;
     - Zeiger : chaque fait retire la cloche de son contraire.

3. **Banc, commit `0c639d356`** (EN COURS). Il fusionne aussi `18e08856d`, qui contient la graine de DOUBLE CLICK et le compte remplacé par la personne dans l'objet.
   - **Adaptateurs** (`scripts/v10/lauf4/banc/aufrufer.mjs`) :
     - `datenTor` prend l'acteur de la session d'abord ;
     - nouveaux adaptateurs : `kanalRepository.senden` (vonName/vonRolle/vonId de la session) et `dokumentAblage.nachfuehren` (l'Akte se tire de la prose B0x) ;
     - `kraftstoff.einreichen` : `fahrzeugId` lu depuis le Kennzeichen ;
     - `backup` : passe `rolle` ;
     - `akten.konsolidieren` : les `schreibRechte` vivants (absent, pas null) ;
     - `unterkunft.freigeben` : la Belegung de l'homme nommé, dans la bonne maison ;
     - identité : la forme « Nom (Mnn) » est reconnue (`personVon`).
   - **Juge** (`pruefer.mjs`) :
     - NOTIFICATION : une porte de retrait est jugée sur ce qui disparaît ; `glocke: []` donne PASS ;
     - RÜCKWEG : un aller sans effet donne NS ;
     - IDEMPOTENCE : NS sous D3/D5 ;
     - `monatDes` lit aussi le jour ISO sous `tag`.
   - **Fiches** (`kontrollen.mjs` FAKTEN) :
     - `bedingung` / `wirkung: retrait` / `audit.wenn` sur empfangBestaetigen, vorschlagBestaetigen, alleDurchgefuehrt, erklaerungZurueckziehen, mitarbeiterEntfernt, praesenzSetzen et dokumentTypenDublettenZusammenfuehren ;
     - `keinInverse` sur umhaengen et zeigerSetzenViele ;
     - `ansicht` d'entscheidungAblehnen ;
     - `schichtStatus` pour durchgefuehrtSetzen ;
     - belegungId de unterkunft.belegen ;
     - Entscheid 40 (Nachtrag GF après clôture → M2) ;
     - retrait de `wer: "Fuhrpark-Manager"` et de `von: "Qualitätsmanagement VT2609"`.
   - **Drehbuch 2026-12-06** : t11-5 devient `2026-12-06|gf|t11-5-stellungnahme|M13#v3`. La Stellungnahme se pose sous la GF, puisque le compte MA n'écrit pas dans la Notation.

## À faire, dans l'ordre

1. **Régénérer la chaîne.** Ma passe a été interrompue en cours ; les artefacts sont partiellement régénérés et `LIENS-LAUF-4.json` a été pris côté branche au merge. Chaîne : `kontrollen.mjs` ×3 → `liens.mjs` (+ `--plan`, `--tabellen`, `--ancres`) → `profil-tage` → `joubar --still` → `ecran/leseplan` → `leser-anker` (3 lots) → `leser-anker-poser` → `liens --plan --controle` → `refus-motif-leer`.
2. **Relancer la course complète** :

   ```bash
   TZ=Europe/Berlin node scripts/v10/lauf4/course.mjs --aus <dir>
   ```

   Compter environ 50 min. Copier ensuite les `BEWEIS-BANC-*.jsonl` dans `docs/AUTOPILOT/VT2609/LAUF-4/`, puis lancer : chaîne → `ERZEUGEN=1 TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js` → chaîne.
3. **Les 32 tests rouges du dernier passage** (lauf4 + modules) :
   - **Épingles d'un rouge maintenant réparé**, à réécrire pour documenter la réparation, comme je l'ai fait pour gs0-d2 ③, gs0-d2 kanal ③ et gs0-d3 QM ④ :
     - gs0-d1 dix-cellules ①② (comptes 51/11·10·30) ;
     - gs0-d1 le-droit-se-demande ④ (backup `rolle`) ;
     - gs0-d1 le-motif-sappelle-motiv ① (grund au journal) ;
     - gs0-d1 un-caractere-de-moins ④ ;
     - gs0-d1 un-dossier-en-prose ③ (adaptateur nachfuehren) ;
     - gs0-d2 une-annotation ③④ ;
     - gs0-d3 le-rueckweg-choisit ① ;
     - gs0-d3 un-avis-repose ② ;
     - gs0 la-copie-du-rejeu ⑥ ;
     - gs0 la-garde-ecartee ②④ ;
     - `dokument.ablage-wache-doublon` ① (il exige exactement deux gardes ; il y en a maintenant trois).
   - **À vérifier, peut-être un vrai effet** :
     - `banc-spielen` A①/A② (covoiturage, `aktualitaetPruefen`) et « conduite des chantiers » A① : `datenTor` session d'abord. Il faut sans doute épingler le nom de session, sinon revenir à « geste puis session » et ne forcer la session que pour distanz.
     - `t10-gs-notifications` ② (zeigerWiederOeffnen : un Zeiger confirmé).
     - `profile.test` ⑦ : le droit `korrekturAnfordern` manager.
   - **Artefacts régénérés**, à revoir après l'étape 1 : kontrollen ①⑦, liens ⑦⑨, profil-tage ⑤, leser-anker-poser ⑬, sceaux-morts ②, m4-rejeu.
4. **Rouges probablement encore ouverts après la course** :
   - DOUBLE CLICK : `dokumentAblaufMelden` (« 832 → 826 avis ») et `unterkunftVertrag.anlegen`, à confirmer avec la graine.
   - `todo.aufgabeErinnerungenSenden` : il faut une tâche due au monde.
   - Geste 12-03 `lohn|nachweise-erzeugen` (`maenner: 15`) : geste de masse sans adaptateur.
   - `zeitbefund.abrechnungNachtragen` : essai `einsatzleiter|veraltet` (refus normal : réservé à la GF).
5. **Écran** :
   - Copie figée `/root/JosanV10/lauf4-kopie/index-C0rKbYKK`, construite depuis 8773a967b, identique au staging. Elle porte les ancres Büro et Material.
   - Le rejeu des 28 jours se fait avec `scripts/v10/lauf4/ecran/spielen.mjs --tag <jour> --kanal chromium --ohne-trace --fortsetzen --kopie <copie>`, la copie servie par `kopie.mjs servieren --port 4609`.
   - Ce rejeu tournait dans mon conteneur : il est à relancer.
   - Puis Seiten-Abdeckung : les lignes non vertes viennent des anciennes campagnes LAUF-2/3.
