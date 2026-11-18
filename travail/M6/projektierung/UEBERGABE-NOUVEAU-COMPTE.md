# Übergabe Projektierung — vers le nouveau compte (19.11.2026)

Écrite par la fenêtre Projektierung de l'ancien compte, sur ordre du propriétaire relayé par M6.
La nouvelle fenêtre reprend UNIQUEMENT depuis ce fichier. Aucun secret, aucun nom de personne.

## 0. En une phrase
Le module **Projektierung** lit un Sicherungsplan (SiPla, PDF DB 132.0118V10), recalcule la Projektierung
ATWS / Feste Absperrung / Lf, produit les feuilles et un **dossier PDF** complet, et pour une Feste Absperrung
remplit **l'Abschnitt 1 « Auf- und Abbau Feste Absperrung »**. Tout est en production, toutes les clés sont AN.

## 1. État en production (vérifié le 18.11.2026 dans le dépôt)
- Prod = **1129f `35be8ee9b1`** (selon M6). Mon dernier hotfix `2ade3780de` y est repris en `6578a3286c`,
  et `a3ba33cf97` en `d75eb0561b`. `git diff 2ade3780de 35be8ee9b1 -- src/modules/projektierung` est vide.
- Contrôle après pose fait par M6/R9 sur staging (même code) : Abschnitt 1 FA OK à 390 et à 1280.
- Les corrections du 18.11 n'ont créé AUCUNE clé : elles roulent sous des clés déjà AN.

## 2. Les clés (toutes AN en prod)
Défaut de chaque clé dans le code : AUS (« clé AUS = rendu identique, octet pour octet, sans hook appelé »).
Les 16 clés du module (`src/modules/projektierung/schalter.js`) :

| clé | ce qu'elle allume |
|---|---|
| `projektierung:modul` | l'entrée de menu et tout le module |
| `projektierung:kasten_sipla` | le verdict du SiPla dans le Wochenplan (Kasten, « Plan senden ») |
| `projektierung:abgleich_melden` | la cloche d'Abgleich der Besetzung vers l'Einsatzleitung |
| `projektierung:hinweis_bearbeiten` | bouton par Hinweis + écran « Angaben des Sicherungsplans bearbeiten » |
| `projektierung:lesung_erweitert` | lecture élargie (2.9 complet, Reduzierung FA, n° d'Abschnitt 1, Betra-Antrag) |
| `projektierung:lageplan_behalten` | la page du Lageplan gardée avec le dossier |
| `projektierung:lageplan_haus_1117` | Lageplan maison (symboles, étiquettes, PDF) |
| `projektierung:fa_nur_abschnitt1` | FA sans Projektierung : seul l'Abschnitt 1 se fait (`ohneFaProjektierung`) |
| `projektierung:fa_abschnitt1` | l'écran et le PDF Abschnitt 1 FA |
| `projektierung:fa_telefon_merken` | le téléphone de l'Abschnitt 1 retenu sur l'appareil |
| `projektierung:schichten_serie` | toutes les Schichten de la Gültigkeit en un geste |
| `projektierung:material_hausregeln` | règles maison du matériel (réserve, pièces par poste) |
| `projektierung:besetzung_vorschlag` | postes exigés posés au Wochenplan + proposition de personnel |
| `projektierung:heute_zu_tun` | « Heute zu tun » à l'accueil du module |
| `projektierung:neue_fassung` | une nouvelle édition du SiPla recontrôle les Schichten planifiées |
| `projektierung:unterschriften` | noms, date et signature tracée dans l'app |

Hors module mais dont il dépend : `datei:groesse_4mb` (`src/lib/dateiGrenze.js`). M6 compte **18** clés pour la
Projektierung : la liste exacte et son état sont au registre de M6 (`travail/M6/CLES-A-ALLUMER-1117.md`,
`travail/M6/allumages-38/`). Ne pas confondre avec `projektierung:offen` : c'est une entrée sessionStorage
(dernier dossier ouvert), pas une clé.

## 3. Architecture
Chemin de lecture (identique à l'écran) :
1. `siplaSeiten(pdfjs, bytes)` — `siplaLesen.js` : texte et champs du PDF par page.
2. `siplaModell(seiten, {mitLesung, erweitert})` — `siplaModell.js` : kopf, abschnitte1, gleise, Tabelle 3.1, 2.9.
3. `dossierAnlegen({...})` — `dossier.js` : le dossier (korrekturen, quittiert, unterschriften, optionen, spur).
4. `planVon(dossier)` — `dossier.js` → `planen()` de `logic.js` (+ `ohneFaProjektierung` si fa_nur AN ; `plan.faGleise` est gardé).
5. `dossierPdfBericht(pdfLib, {dossier, plan, modell, planBytes, firma}, {datum})` — `dossierPdf.js` + `dossierPdfTeile.js`
   → `{bytes, seiten, inhalt, fehlend, hinweise, ueberlaeufe}`.

Briques principales :
- Calcul : `logic.js` (planen, vonNach, Annäherungsstrecke), `regelwerk.js`/`regeln.js` (règles réglables avec source),
  `annaeherungTabellen.js`, `weitereProjektierungen.js` (Sh 2, El 6, Gefahrenbereich, tunnel), `festeAbsperrung.js`, `lfSignalisierung.js`.
- Hinweise : `dossier.js` `hinweiseVon` / `hinweisArt` (SPERREND, NUR_INFO, sinon ZU_QUITTIEREN), textes dans `hinweisText*.js`,
  cible d'un Hinweis dans `hinweisZiel.js`. Sans Hinweis ouvert : `ausgabeStatus` = « vollstaendig » (« Planung abgeschlossen », pas de tampon ENTWURF).
- Feuilles PDF : `blatt*.js` (Projektierungsblatt, Lf, Weitere/Sh 2, Lageplan), `lageplan*.js`, `streckenband*.js`.
- Dossier PDF : `dossierPdf.js` (`teileVon`, `TEIL_GRUND`, ordre des parties), `dossierPdfTeile.js` (`seitenBauer` : pages, tableaux,
  titres qui suivent leur première ligne).
- FA : `faFall.js` (abschnitt1 / auf_abbau), `faAbschnitt1.js` (champs proposés, `gleisKurz`, +5 jours `FA1_ABBAU_TAGE`),
  `faAbschnitt1Pdf.js` (formulaire 132.0118V10 en couleur), `faTelefon.js`, `kontoEmail.js`.
- Betra : `betra.js`, `betraLesen.js` (une Sperrung täglich : bisDatum = début de la dernière nuit).
- Stockage : `repository.js` (KV `app_state` : `projektierung:dossier:<id>`, `state:projektierung_index`, `state:projektierung_regelwerk`).
- Écran : `components/ProjektierungBereich.jsx` (entrée), `FaAbschnitt1.jsx`, `ManuellErfassung.jsx`, `PlanungAusSipla.jsx`, 56 composants.
- CSS : `projektierung.css` (tout le module, soigné par ordre du propriétaire).
- Bancs : `src/modules/projektierung/__tests__/` (93 fichiers en prod), fixtures inventées `siplaFixture.js` (`schulfall`), `szenarienFixture.js`.

## 4. Décisions directes du propriétaire
- « C le system qui rempli le abschn 1 » / « Automatiquement » : l'Abschnitt 1 FA est rempli par le système.
- FA : « Il ne doit pas avoir de Projektierung » quand seul l'Abschnitt 1 est demandé (`fa_nur_abschnitt1`).
- « ça doit être en couleur ; le Vorlage doit être exactement comme ce que je t'ai donné » : le PDF Abschnitt 1 reprend le formulaire au point près.
- Noms et date saisis dans l'app, signature tracée au doigt ou à la souris (comme les Leistungsnachweise).
- Sans Hinweis ouvert, le dossier est « Planung abgeschlossen », sans tampon ENTWURF.
- « Le css soigné c pour tt le module projektierung » ; « corrige tt les erreurs que tu vois même sur l'eslint central ».
- « Tout ce que tu as fait doit être en production et allumé, en hotfix » : chaque livraison part en hotfix urgent par M6.
- « Si tu as des questions tu tranches toi-même » ; « ne lance pas d'agent, fais-le ici » ; « tu dois tout finir jusqu'à la fin ».
- 18.11 : « Tu dois utiliser tous les documents, sans rien survoler ; les erreurs tu corriges au fur et à mesure ; à la fin hotfix urgent ».

## 5. Fait, et dans quelle version
- Jusqu'au 17.11 : module complet, Lageplan maison, Bausteine 1 à 6, signatures, FA Abschnitt 1, lecture élargie
  (branches `m6/projektierung-conception`, `-optimierung`, `-lageplan-1117`, `-sipla-lesen-1117`, `-titles-1117`, `-fakten-1117`) : en prod.
- 18.11 FA téléphone/e-mail (`-fa-telefon-1118`, `-fa-telefon-1129b`, `-fa-telefon-garde`) : en prod.
- 18.11 campagne de tests sur TOUS les documents du propriétaire (70 fichiers de 3 zips + PDF isolés, et 8 plans FA) :
  `a3ba33cf97` (en-tête de la feuille Sperrsignale sur deux lignes) et `2ade3780de` :
  vonNach lu (« Richtungsgleis XX - YY », « Ort - Ort ») et ordonné par les km de la feuille ; virgule finale retirée ;
  Sh 2 sans km = à acquitter (plus bloquant) ; plus de « bestätigt » sans signature ; titres et en-têtes de tableau
  non orphelins ; FA via Abschnitt 1 : la page de garde ne dit plus « keine Feste Absperrung im Plan » ;
  km absents « — » au lieu de « — – — » (PDF et écran, `kmSpanne` dans `schema.js`) ; Abschnitt 1 FA : `gleisKurz`
  pour « Gleis von … nach … » et « Weiche n », valeur gardée dans sa case (corps réduit puis deux lignes). En prod (1129e/1129f).
- Résultat de la campagne : 49 dossiers PDF, 0 erreur, 0 débordement, 0 Hinweis bloquant, 0 titre orphelin.
  Catégorie 2 (Abschnitt 1 système contre les 4 vrais plans FA) : 121 champs identiques, 10 différents (tous expliqués :
  Betra à saisir, 6 Beschäftigte = valeur maison, +5 jours = règle maison suivie par 3 plans sur 4, voie de travail
  = 3 plans sur 4, modifiable), 13 non comparables (nom, e-mail, téléphone : viennent du compte).

## 6. Deux cas limites non vus sur un vrai plan
1. **Une voie sans km** : doit afficher « — » (Tabelle 3.1, écran) ; Sh 2 sans km → Hinweis `sh2_km_fehlt` à acquitter,
   matériel Sh 2 « Angabe fehlt ». Couvert par `dossierPdf.test.js` (« une voie sans kilomètres ») et `weitere.test.js`.
2. **L'ordre des Richtungsgleis** (« Richtungsgleis XX - YY » sur un plan à 2 voies) : `vonNachDerSeiten` dans `logic.js`
   inverse les deux noms quand le km gauche de la feuille est plus proche de `kmBis`. Juste en banc (`logic.test.js`)
   et sur le plan NW1-26-03688 du propriétaire ; pas encore vu sur un dossier réel en prod (staging n'a pas de tel plan).
À la première occurrence réelle : ouvrir le dossier, regarder la Tabelle 3.1 et la feuille, comparer au SiPla.

## 7. Idées et demandes en attente
- `m6/eslint-central-1129c` (`c31357e671`, « vier neue Befunde auf der Basis von hf/1129c ») et `m6/eslint-central-1117`
  (`f37c5e69ef`, Wortlaut-Wachen d'App.jsx) : **PAS en prod**. À rebaser sur la prod actuelle, rejouer eslint central, et proposer à M6 si toujours utile.
- Matériel Sh 2 quand une voie n'a pas de km : la colonne Herkunft liste « Gleis A: 2 · Gleis B » sans chiffre pour B
  et la Menge dit « Angabe fehlt ». Honnête mais un peu sec ; on pourrait dire « 2 je gesperrtem Gleis, Standorte nach Betra ».
  Pas fait (décision : ne pas inventer une quantité tant que la Betra n'est pas lue).
- Vérification du libellé allemand « im Plan vorhanden: Auf- und Abbau über ihren eigenen Abschnitt 1 » par le propriétaire.
- Relevés R9 A/B tenus par M6 ; vérification de `lesung_erweitert` en prod par le propriétaire.

## 8. Branches et têtes (origin, 19.11.2026)
| branche | tête | état |
|---|---|---|
| `m6/projektierung-tests-1118` | `2ade3780de` | en prod (repris) |
| `m6/projektierung-fa-telefon-garde` | `4fb2d2dcd8` | en prod (repris) |
| `m6/projektierung-fa-telefon-1129b` | `517bef32c0` | en prod (repris) |
| `m6/projektierung-fa-telefon-1118` | `7567f7f41f` | en prod (repris) |
| `m6/projektierung-optimierung` | `3e331bf07d` | en prod (repris) |
| `m6/projektierung-conception` | `a7b0198ea8` | en prod (ancêtre) |
| `m6/projektierung-lageplan-1117` | `02135ef0d9` | en prod |
| `m6/projektierung-sipla-lesen-1117` | `5c9dafec39` | en prod |
| `m6/projektierung-titles-1117` | `d07b896f40` | en prod |
| `m6/projektierung-fakten-1117` | `0fb412b195` | en prod |
| `m6/eslint-central-1117` | `f37c5e69ef` | **pas en prod** (série du 17.11, App.jsx : jeton M6), voir §7 |
| `m6/eslint-central-1129c` | `c31357e671` | **pas en prod**, voir §7 |
Rien de non poussé : les copies de travail locales ont été effacées avec l'ancien conteneur, tout était poussé.

## 9. Erreurs commises et leçons
- Un banc rouge « pour la mauvaise raison » (fixture hors Bahnhof, betriebsstelle nulle) : toujours lire le message
  de l'échec avant de corriger ; un rouge doit échouer sur l'assertion visée.
- Assertion trop large (« bestätigt » présent aussi dans une phrase juste) : viser la formule exacte.
- Un banc vert sur l'ancien code (marge 445) : vérifier chaque banc rouge en remettant le fichier de HEAD.
- Texte PDF en WinAnsi : « — » se lit `\u0097` et « – » `\u0096` dans les bancs qui décodent le flux en latin1.
- Les plans de fa.zip manquaient à la liste de la catégorie 1 : toujours recompter les fichiers de chaque zip.
- Correction des titres orphelins incomplète au 1er essai (la page Bedarf utilisait `absatz`) : relancer le contrôle
  automatique après chaque correction, sur tous les PDF.
- Le contrôle de sécurité refuse `rm` avec des globs relatifs après `cd` : créer de nouveaux dossiers plutôt que vider.
- Ne jamais lancer la suite complète et le navigateur ensemble ; vitest par paquets de 30, `--maxWorkers=2`.
- Lecture des valeurs de dossiers en prod : refusée. Ne pas redemander, ne pas contourner.
- Un commit repris en cherry-pick n'est pas « ancêtre » de la prod : vérifier par le contenu (grep des fonctions, diff du module).

## 10. Règles de travail (rappel)
- Identité de commit Projektierung : `-c user.name=PROJEKTIERUNG -c user.email=pj@bus`, AUCUN trailer, aucun nom de modèle.
- Pas de PR, pas de force-push, ne jamais toucher `main`. `src/legacy/App.jsx` seulement avec le jeton de M6.
- Toute nouveauté derrière une NOUVELLE clé, AUS par défaut. Un défaut : banc rouge → correction → banc vert (skill `lauf4-lot`).
- Pas de déploiement, pas de SQL d'écriture, pas d'UPDATE app_config : la pose et l'allumage sont chez M6 (train M4).
- Prod en lecture : uniquement des SELECT avec `"read_only": true` ; aucun nom de personne dans le dépôt ou le bus
  (la « spur » des dossiers et les PDF du propriétaire en contiennent : ils restent dans le scratchpad).
- Bancs inventés : « Planerin Banc », « Banc GmbH », « Musterstadt », « Beispielheim ».
- RENDU à M6 : 12 lignes au plus — sha, codes de sortie nus des bancs, lignes touchées hors du dossier du module.
- Bancs à jouer avant chaque RENDU : `npx eslint src/modules/projektierung` ; vitest du module en paquets de 30
  (`--maxWorkers=2`) ; les gardes (`travail/M6` / liste des 12 fichiers de garde : audit-schirm-rendu, design.klassen-existieren,
  nur-deutsch*, wortlaut-459*, w2-datenschicht, …) ; `node scripts/echtzeit-karte.mjs --check`.
- Le propriétaire écrit en français avec des fautes et des mots allemands ; répondre en français, sans jargon.

## 11. Fichiers à lire en premier
1. Ce fichier.
2. `docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md` (§0 Wortlaut, §4 règles tirées des 23 plans, §10 architecture, §12 ter module complet).
3. `src/modules/projektierung/schalter.js` (les clés et leur effet).
4. `src/modules/projektierung/dossier.js` (dossier, Hinweise, `planVon`, `ausgabeStatus`, `blattOptionen`).
5. `src/modules/projektierung/logic.js` (planen, vonNach) et `siplaModell.js` (lecture).
6. `src/modules/projektierung/dossierPdf.js` + `dossierPdfTeile.js` (le dossier PDF).
7. `src/modules/projektierung/faAbschnitt1.js` + `faAbschnitt1Pdf.js` + `faFall.js` (FA).
8. `.claude/skills/lauf4-lot/SKILL.md` et `travail/M6/UEBERGABE-M6-NOUVEAU-COMPTE.md` (règles et coordination).
