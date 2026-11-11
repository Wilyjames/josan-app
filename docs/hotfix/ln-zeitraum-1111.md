# HOTFIX LN-ZEITRAUM — 11.11.2026 (M2.hotfix-ln-zeitraum)

Branche `m2/hotfix-ln-zeitraum-1111`, partie de la prod 32b `@59df7dbdb8`, puis fusion de la prod 32c `coord/train-ecrans-5 @145305cc56`.
Sans migration. Deux interrupteurs, AUS par défaut. Aucun droit retiré. Aucun geste en staging ni en prod.

## 1. Diagnostic

### 1.1 Où naissent les LN vorbereitet, Checklisten et Kontrollen

| Endroit | Déclencheur | Ce qui naît |
|---|---|---|
| `src/lib/dokument/planFolger.js:296` (`planFolgenDurchgang`, boucle sur `checklisteGrappen`), appelé par `src/legacy/App.jsx:1379-1381` (`planFolgenAufGeraet`, profil Disposition, à **chaque changement du plan** et au chargement) | automatique, Wochenplan | LN (`planAbleiten` → `lnwPlanFassung` → `lnwVorbereiten`) et Checklisten (`checklisteEntwurf`), rangés par `ablage.nachfuehren` (`planFolger.js:288`) |
| `src/lib/dokument/planFolger.js:171` | (même passage) | **une Checkliste par A-Nummer** (Wortlaut 246) |
| `src/modules/phasec/PhaseCSchirme.jsx:329` (`checklisteMitAkte`, appelé l. 311 à la création d'une Akte) | automatique, effet de « Akte anlegen » | une Checkliste |
| `src/modules/phasec/PhaseCSchirme.jsx` (useEffect « checklisteLive ») | écran Checkliste ouvert | **aucune naissance** : seule une chaîne existante suit le plan (nouvelle version) |
| `src/modules/ln/components/LnwTab.jsx` / `LnwVorbereitung.jsx` (« Vorbereitung anlegen ») | bouton | LN, un par période (la commande existe déjà) |
| `PhaseCSchirme.jsx:542` (`kontrolleVorbereitenGeste`) | bouton | Baustellenkontrolle. Elle n'est **jamais** dérivée du plan en prod (décision 456). La « Kontrolle par Schicht » n'existe que dans la démo (`lib/demo/kontrolle.demodata.js:37`). |

**Pourquoi « 7 pour 7 jours », mesuré sur des cas fictifs.** `lnwVorbereiten` (`lib/lnw.js:941`, clause 237) fait **déjà 1 LN par grappe**, sur tout le Leistungszeitraum (sonde : 7 jours donnent 1 LN). La multiplication vient de trois mécanismes :
1. **Checkliste : une par A-Nummer** (`planFolger.js:171`). Sur le terrain, chaque Schicht porte souvent sa propre A-Nummer : 7 jours donnent **7 Checklisten** (mesuré : « anr je Tag » → CKL 7).
2. **Une version neuve à chaque changement du plan** (R3.4, `planFolger.js` `fuehreNach`). Un chantier planifié jour après jour empile les versions du même LN. Chacune est rangée entière, d'où le stockage.
3. **Le LN « classique » du LN-Management est par jour** : la coche `ln` de chaque cellule (`dossier.js:308` `lnTagGedeckt`) et une box par Kasten-semaine (`${weekTag}|${bi}`). Ce n'est pas un document, mais c'est ce que l'écran compte.

Le réglage par Baustelle traite (1) et donne la main sur (2) et sur le nombre de pièces. L'interrupteur « sur commande » arrête la naissance automatique.

### 1.2 Affectation Tankbeleg / LN / Rechnungsnummer : ce qui limitait la période

- Les **portes d'écriture acceptent déjà toute durée** : clés de Kasten de n'importe quelle semaine, bornes ISO, chaque mois demandé, mois clos noté sans refus (L-B1) :
  `managementRepository.js:1224` `tankbelegMehrfachZuordnen`, `:698` `boxManuellZuordnen`, `rechnungRepository.js:237` `zeitraumZuordnen`, `dossier.js:525` `rechnungAbgleich` (chevauchement ISO, multi-mois OK).
- **La limite est la SÉLECTION, bornée à une semaine** : `management.js:764` `kaestenImZeitraum(week, vonD, bisD)` et `rechnung.js:402` `baustellenImZeitraum(week, …)` prennent des **indices de jour 0..6 d'une seule semaine**. Elles sont utilisées par `hooks.js:1246/1286` (Rechnung) et `LnManagementView.jsx:1678` (Tankbeleg). Un Leistungszeitraum de 6 semaines ou 2 mois devait donc s'affecter semaine par semaine.
- Aucune règle « même jour » ni « même mois » n'a été trouvée dans les portes.

## 2. Ce qui change

| Fichier | Changement |
|---|---|
| `src/lib/lnZeitraum.js` (neuf) | Réglage `LN-Zeitraum` : standard, tag, baustelle, woche, zwei_wochen, monat, zwei_monate, frei. Stockage `stammdaten.lnZeitraeume[nom normé]`, comme `baustellenAdr`, **sans migration**. `lnZeitraumPerioden` découpe aux bornes du calendrier, qui restent fixes quand le plan s'allonge. Chaque période a `art:"gewaehlt"` et donc sa propre chaîne. Contient aussi `kaestenImLeistungszeitraum` (multi-semaines, ISO), `periodeFuerTag`, `monateDerPeriode` et l'inventaire `menageInventar` (lecture). |
| `src/lib/lnw.js` | `lnwVorbereiten({ lnZeitraum })`. Sans réglage, ou avec « Baustelle » : `lnwPerioden` comme avant. |
| `src/lib/lnwPlanEingaben.js` | La grundlage porte `lnZeitraum` : même découpe pour l'écran et le planFolger. |
| `src/lib/checkliste.js` | `checklisteEntwurf(…, { sammelAnr })` : la Checkliste d'une période couvre ses A-Nummern. C'est une info, sans blocage. |
| `src/lib/dokument/planFolger.js` | Avec un réglage : 1 Checkliste par période. Ajout de l'interrupteur `ln:auf_kommando` (`planFolgerAufKommando`) : avec EIN, aucune naissance (`keineGeburt`) ; les chaînes existantes suivent le plan. |
| `src/lib/dokument/ablage.js` | `nachfuehren` : un `keineGeburt: true` reçu (lu dans `arguments[0]`, la signature gardée par r355 ne change pas) rend « unveraendert » avant toute naissance. |
| `src/modules/phasec/PhaseCSchirme.jsx` | `checklisteMitAkte` ne fait plus rien quand `ln:auf_kommando` est EIN. |
| `src/modules/ln/components/LnZeitraumEinstellung.jsx` (neuf), `LnwTab.jsx`, `LnwVorbereitung.jsx`, `LnManagementView.jsx` | Panneau « LN-Zeitraum » sur la Baustelle choisie (LN-Management › LNW-Vorbereitung), avec aperçu du nombre de LN. Écriture par `mutiereStammdaten` (porte CAS de l'hôte). Les cartes de période et leur bouton « Vorbereitung anlegen » suivent le réglage. |
| `src/modules/ln/leistungszeitraumZuordnung.js` (neuf) | `tankbelegImLeistungszeitraum`, `rechnungImLeistungszeitraum` (avec la Nr. posée dans le plan de chaque semaine), `lnImLeistungszeitraum` : sélection sur toutes les semaines de la Baustelle, puis **les mêmes portes** qu'avant. |
| `src/lib/dokument/menage.js` (neuf) | `menageArchivieren` : interrupteur `ln:menage` (AUS) + `bestaetigt === true` + nouveau contrôle de chaque id. **Archive** par la porte `archivieren`, ne supprime jamais. Aucun écran ne l'appelle encore : à A de décider. |
| `scripts/ln-menage-inventar.mjs` (neuf) | Inventaire en lecture seule, à partir de fichiers d'export : nombre, octets, ids. Ni réseau, ni écriture. |
| `docs/schalter/ln-auf-kommando.md`, `docs/schalter/ln-menage.md` | Fiches d'interrupteur (umlegen / zurück). |
| `scripts/hotfix/ln-zeitraum-sonde.cjs` | Sonde Playwright locale. |

Ce qui ne change pas en prod tant que rien n'est réglé : aucun réglage = fassung identique, prouvée octet pour octet (banc ③-1). Interrupteurs absents = appels à la porte identiques (banc ①-2).

## 3. Migration

**Aucune.** Le réglage vit dans le blob `app:stammdaten`, déjà écrit par `stammdatenSchreiben`, qui garde les clés inconnues (`normSd` : `{...sd}`). Les interrupteurs sont des clés de `app_config.read_from`, lues par `schalterAn`.

## 4. Interrupteurs (AUS par défaut)

- `read_from["ln:auf_kommando"] = "an"` : le Wochenplan et l'Akte ne font plus naître ni LN ni Checkliste. Création sur commande uniquement. Voir `docs/schalter/ln-auf-kommando.md`.
- `read_from["ln:menage"] = "an"` : ouvre l'archivage confirmé des pièces automatiques jamais utilisées. Voir `docs/schalter/ln-menage.md`.

## 5. Bancs

Nouveaux : `src/__tests__/hotfix-ln-zeitraum-1111/` — **33/33 verts**
- `ln-zeitraum.test.js` (17) : périodes pures. 7 jours : 1 par défaut (chemin d'avant), 7 avec « Tag », 1 avec « Baustelle » ou « Woche ». 2 semaines. 1 mois. 2 mois à cheval sur fin de mois et fin d'année (01.12.2026 → 31.01.2027 = 1 LN). Bornes stables. Période libre et son reste. Stammdaten. planAbleiten : sans réglage, fassung identique (JSON égal) ; « Woche » = 1 LN + 1 Checkliste pour 7 A-Nummern.
- `kommando-menage-zuordnung.test.js` (16) : interrupteur AUS = appels identiques ; EIN = aucune naissance. Porte réelle : `keineGeburt` passe avant `neuesDokument`. Akte. La commande crée 1 LN + 1 Checkliste pour la période. Inventaire sans aucune écriture. Archivage AUS / sans confirmation / avec confirmation (la pièce signée n'est pas touchée). Longue période sur 50 jours, 6 semaines, 2 mois et 2 années : Tankbeleg du **jour 40** (09.01.2027) → LN de la période janvier, Rechnung, LN-box de chaque semaine, refus seulement pour un Zeitraum vide ou inversé.

Bancs existants : 795 fichiers ciblés (LN, Checkliste, planFolger, Dokument, PhaseC, Kontrolle, Kraftstoff, Rechnung, Zeitraum, Wochenplan, i18n, Stammdaten), lancés sur la branche et comparés à la prod 32c. La suite entière (6 772 fichiers) n'a pas fini en 30 min et a été arrêtée.
- Premier passage : 3 rouges neufs, tous corrigés **sans toucher aux bancs** :
  - `sim5-ln-garder…` et `w2-die-vorbereitung…` gardent le nombre de lignes de `LnwVorbereitung.jsx` : mes ajouts sont devenus des remplacements de lignes ;
  - `r355-planfolger-geburt-ausnahme` garde la signature de `nachfuehren` : elle est restaurée à l'identique.
- Restent deux cas qui ne viennent pas du hotfix :
  - `lauf4/kontrollen.test.js` est **rouge aussi en prod 32c** (déjà connu) ;
  - `corr-verwaltung/dokumente-schirm-browser` et `lot-f-lesen/dokumente-seit-pglite` échouent seulement sous charge. Seuls, ils sont verts sur la branche (2 passages sur 2) comme en prod. `dokumente-seit` est déjà signalé instable sur le bus (→ A.t32).
- **Build vert** (`npm run build`).
- **gate-sweep 40/40**, comme en prod : aucun rouge neuf.
- Aucune assertion affaiblie, aucun skip.

Sonde Playwright locale (`docs/hotfix/ln-zeitraum-1111/sonde.json`, captures `sonde-bureau.png` et `sonde-telephone.png`), démo `?dev=dispo`, réseau bloqué hors 127.0.0.1 :
- bureau 1280×900 : panneau présent ; « Je Tag » fait passer de 1 à 3 LN ; enregistré (3 cartes de période) ; retour « Standard » à 1. Pas de défilement horizontal, aucune erreur de page.
- téléphone 390×844 (toucher) : idem, panneau de 370 px de large, `scrollWidth` = 390.

## 6. Limites connues (à décider)

- Les écrans d'affectation existants (Tankbeleg « per Zeitraum », RechnungAbgleich) choisissent toujours des jours de la semaine affichée. Les portes multi-semaines (`leistungszeitraumZuordnung.js`) sont prêtes et testées, mais **pas encore branchées sur un bouton**. C'est un ajout d'écran, à valider par A.
- 2 semaines et 2 mois sont ancrés sur le premier jour planifié de la Baustelle. Si un jour plus ancien est ajouté, les bornes se déplacent.
- Période libre : les jours hors période vont sur la chaîne standard (« Rest »).
- `menageArchivieren` n'a pas encore d'écran.
