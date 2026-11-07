# M4 · LES CELLULES SANS-SOURCE DE KRAFTSTOFF — rangées (07.11.2026)

**Pour K4** (`TABLEAU/K4.md`, ENTREE-QUI-DECRIT du 15.10 : « kraftstoff (69
cellules, 3 gabarits SANS-SOURCE) — aucune porte productrice nommable depuis le
registre seul ; attend la décision de M4 »). Base `39f14f7cc`, Drehbuch relu
aussi sur la tête de K4 `c289b35f8`.

```
node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/kraftstoff-sans-source.mjs                     # Drehbuch du socle
node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/kraftstoff-sans-source.mjs --drehbuch <dossier> # celui de K4
```

Code nu **0** sur les deux têtes : **zéro cellule non rangée**. Aucun chiffre
ci-dessous n'est tapé à la main ; ils sortent de cette course.

## LE PÉRIMÈTRE, ET POURQUOI JE NE M'ARRÊTE PAS À 69

« 69 » n'est écrit nulle part avec sa liste. Le registre actuel
(`src/diagnose/gate-sweep.json`, train 24) porte **127** cellules kraftstoff
`BLOCKED` « l'entrée décrit sa donnée » dont la valeur n'est QUE le nom d'un
champ (11 gabarits), et le Drehbuch en porte **122** (116 de premier rang, 6
dans `baustellen[0]`). 69 est la somme de trois de ces gabarits (`{belegId}` 28
+ `{rueckzahlungId}` 22 + `{transaktionId}` 19). Je range **toutes** les cellules :
les 69, quels qu'ils soient, sont dedans.

## LA DÉCOUVERTE QUI CHANGE LA LECTURE

**La mesure du registre est antérieure au résolveur qui lit ces gabarits.** Les
`BEWEIS-BANC-*.jsonl` sont de la course 10, sur `6088c0dc1` (05.11 20:54). Le
résolveur des gabarits d'entrée, `scripts/v10/lauf4/gabarit-aufloesen.mjs`
(lot S2, `4e94247a0`, 05.11 18:00), **n'est pas dans `6088c0dc1`**. Le motif
cité par chaque cellule (« le magasin de la porte ne la rend pas ») est celui
de l'ANCIENNE voie. Le résolveur nomme, champ par champ, la collection du
Leitstand et l'état où l'écran offre le bouton, chacun à sa ligne.

Preuve ① de l'outil : `gabaritImMonde` appelé sur chaque cellule du Drehbuch,
dans un monde vide. **101 cellules ont une règle** (elles cherchent, et le monde
vide n'a rien). **6 sont résolues sans monde** (`clientRequestId`). **15 sont
HORS-RESSORT** (`dateiId`), parce qu'aucune règle n'existe pour elles.

## LE TABLEAU DE DÉCISION

Registre / Drehbuch = nombre de cellules. **K4 n'a rien à écrire** sauf à la
ligne DREHBUCH.

| porte · champ | reg. | dreh. | case | la source, à sa ligne | la productrice au Drehbuch |
|---|---|---|---|---|---|
| `ablehnen` · anfrageId | 0 | 7 | **SOURCE** | `gabarit-aufloesen.mjs:240`, Anfrage « eingereicht » | `einreichen`, gestes v3 du 26.11 (06:34-06:36) |
| `annehmen` · anfrageId | 5 | 6 | **SOURCE** | `:239`, « eingereicht » | idem |
| `anfrageWiederOeffnen` · anfrageId | 11 | 7 | **SOURCE** | `:241`, « abgelehnt » | `…\|passage\|…ablehnen#kontrolle` 21:31, déjà dans `nach` |
| `belegEinreichen` · transaktionId | 4 | 5 | **SOURCE** | `:250`, Beleg « fehlt » | `annehmen` (crée transaction et Beleg « fehlt », `repository.js:1261`) |
| `belegErgaenzen` · transaktionId | 6 | 5 | **SOURCE** | `:251`, Beleg ≠ « fehlt » | `…\|passage\|…belegEinreichen#kontrolle` 18:30. L'heure ordonne déjà ; `nach` est absent, et le poser est permis, pas requis |
| `belegverlustErfassen` · transaktionId | 9 | 6 | **SOURCE** | `:249`, Beleg « fehlt » | `annehmen`, v3 du 26.11 |
| `pruefungWiederOeffnen` · belegId | 11 | 7 | **SOURCE** | `:258`, « geprueft » | `…belegPruefen#kontrolle`, déjà dans `nach` |
| `tankbelegDirektLoeschen` · belegId | 9 | 6 | **SOURCE** | `:261`, direct non supprimé | `…tankbelegDirektAnlegen#kontrolle`, déjà dans `nach` (voir la ligne `dateiId`) |
| `tankbelegWiederherstellen` · belegId | 7 | 7 | **SOURCE** | `:262`, au Papierkorb | `…tankbelegDirektLoeschen#kontrolle`, déjà dans `nach` |
| `tankbelegDirektAnlegen` · belegId (RÜCKWEG) | 1 | 0 | **SOURCE** | `:261` | le Beleg que le geste vient de poser |
| `einreichen` · clientRequestId | 4 | 6 | **SOURCE** | `:675` `formularSchluessel` | la clef du formulaire, par geste. **Résolue même dans un monde vide** |
| `einreichen` · schichtId | (2) | 6 | **SOURCE** | `:684` `schichtAufloesen` | la Schicht au plan (homme, chantier, `schichtInfo.datum`) |
| `einreichen` · `baustellen[0].schichtId` | — | 6 | **INSTRUMENT** | — | le banc ne résout que le premier rang (`aufrufer.mjs:3951`) ; « {schichtId} » arrive tel quel à la porte, qui le relit (`repository.js:418`) |
| `rueckzahlungErledigen` · id | 11 | 7 | **INSTRUMENT** | `:289`, « offen » | `…rueckzahlungAnfordern#kontrolle` 18:56. **Elle ne peut pas passer** : le résolveur garde `rueckzahlungAnfordern` à `angenommen` (`:243`), alors que l'écran l'offre dès `istGenehmigt` (`logic.js:1802`, `:1132`). L'Anfrage nr 5 de M09 est « beleg_erhalten » au 28.11. **0 Rückzahlung dans les 29 instantanés** |
| `rueckzahlungWiederOeffnen` · id | 11 | 7 | **INSTRUMENT** | `:290`, « erledigt » | en cascade de la ligne d'au-dessus |
| `bewegungStornieren` · bewegungId | 11 | 7 | **INSTRUMENT** | `:267` | `…vorschussFehlend#kontrolle` 18:59. **Garde fausse** : le résolveur exige grund `vorschuss_fehlend`, la porte n'accepte que `storno_vorschuss` (`repository.js:2134`), et c'est ce que `vorschussFehlend` écrit (`:1516`). Le résolveur ne trouvera **jamais** de candidat |
| `vorschussFehlend` · bewegungId (RÜCKWEG) | 1 | 0 | **INSTRUMENT** | `:267` | même garde |
| `tankbelegDirektAnlegen` · dateiId | 6 | 5 | **INSTRUMENT** | **aucune règle** | l'écran frappe la clef (`BaustellenPostfach.jsx:346/439/489`, `uid()`). « {dateiId} » arrive tel quel ; le dédoublonnage par `dateiId` (`repository.js:861`) rend alors au geste suivant le Beleg du premier, sans juger |
| `belegEinreichen` / `belegErgaenzen` · dateiId | (10) | 10 | **INSTRUMENT** | aucune règle | `MeineAnfragen.jsx:70-73` et `:282-333`, `dateiIds()`, `uid()` |
| `doppelbelegFreigeben` · versuchId | 10 | 6 | **DREHBUCH** | `:282`, « offen » | **AUCUNE** : un « Tankbeleg abgewiesen » ne naît que d'un dépôt refusé DOPPELBELEG (`repository.js:3395`). Aucun geste du Drehbuch n'attend ce refus, et les 29 instantanés n'ont aucun `doppelVersuche` |
| `doppelVersuchVerwerfen` · versuchId | 10 | 6 | **DREHBUCH** | `:283` | même manque |

Entre parenthèses : la cellule du registre cite deux champs à la fois
(`transaktionId = … ; dateiId = …`, `clientRequestId = … ; schichtId = …`). Elle
est comptée à sa première colonne.

**Aucun défaut d'app.** Chaque porte refuse ou accepte ici selon son contrat.
Aucune ligne n'entre à la part d'app de `FILE-DES-DEFAUTS.md`.

## CE QUE CHACUN FAIT

- **K4** :
  - les lignes SOURCE et INSTRUMENT ne demandent **rien**. Le gabarit `{champ}`
    est la forme JUSTE : le résolveur le lit au monde, comme l'écran clique la
    carte ;
  - **une seule ligne te revient, la ligne DREHBUCH** : `doppelbelegFreigeben`
    et `doppelVersuchVerwerfen`. Pose avant elles une productrice : un second
    dépôt du MÊME Beleg (même transaction, même pièce), refusé `DOPPELBELEG`,
    puis nomme ce geste avec un verbe que `DIT_PRODUCTRICE` reconnaît. Une
    productrice posée deux fois suffit aux deux portes : l'une libère, l'autre
    écarte ;
  - `nach` vers `belegEinreichen` sur `belegErgaenzen` : permis, pas requis.
- **Le propriétaire de l'instrument** (`gabarit-aufloesen.mjs`, lot S2) a quatre
  manques, de une ligne chacun. Je ne les écris pas : l'instrument est figé
  pour le rejeu unique de K2 (décision ① du 14.10), et ce fichier n'est pas à
  moi. La coordination décide quand :
  1. `INS-RESOLVEUR-BEWEGUNG-GRUND`, `:267` : `vorschuss_fehlend` doit devenir
     `storno_vorschuss` ;
  2. `INS-RESOLVEUR-RUECKZAHLUNG-GENEHMIGT`, `:243` : `angenommen` doit devenir
     `istGenehmigt(a.status)` ;
  3. `INS-RESOLVEUR-DATEIID` : pas de règle pour la clef de fichier frappée
     par l'écran. À poser à côté de `formularSchluessel`, `:675`, avec une clef
     par geste et par rang ;
  4. `INS-BANC-PREMIER-RANG` : `aufrufer.mjs:3951` ne descend pas dans
     `baustellen[]`.
- **K2, au rejeu unique** : les 68 cellules SOURCE du Drehbuch (67 au
  registre) sont à **confirmer** au monde vivant. Si l'une reste `BLOCKED`
  après le rejeu, elle revient chez moi, sous son nom.
