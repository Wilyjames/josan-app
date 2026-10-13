# K3 · LES 859 FAIL DU BANC AU REGISTRE DU GATE SWEEP

Lot K3 (L'oracle des 21 jours). Demande de la coordination : structurer le tas AVANT le rejeu, par
corpus, par famille de cause, et en nommant pour chaque famille l'instrument qui la trancherait.
Avec une consigne nommée : surveiller la famille « garde absente », qui valait ZÉRO sur les 424
lignes du VERGLEICH, parce que si elle était non nulle sur les 859 ce serait le fait le plus
important de la campagne.

Elle est non nulle. Et le nom était faux. Ce rapport dit les deux.

## 0. Les têtes, et ce que chacune porte

Trois têtes distinctes entrent dans ces chiffres, et aucune affirmation ne vaut sans la sienne.

| Ce qui est lu | Tête | Instrument |
|---|---|---|
| `src/diagnose/gate-sweep.json` (le registre) | `981c50234` | lecture directe |
| les `BEWEIS-BANC-2026-*.jsonl` (les preuves) | `d543c5783` | lecture directe |
| les sources de l'app (les gardes) | `d543c5783` | lecture directe |
| le classement | `d543c5783` | `src/__tests__/vt2609/welt/_859-klassieren.mjs` |
| la contre-épreuve | `d543c5783` | `src/__tests__/vt2609/welt/_46-gegenprobe.mjs` |

Le nombre n'est pas une propriété du tas, c'est une propriété du couple tas plus tête : à ma tête de
travail le même fichier disait `fail 3 827` sans aucun `blockiert`, à la tête du socle il dit
`fail 859` et `blockiert 2 825`. Les chiffres ci dessous sont ceux de `981c50234`, et d'aucune autre
tête.

## 1. Le tas, par corpus et par famille

859 FAIL dans la colonne banc du registre.

Par corpus, lu dans le champ `quelle` du geste au Drehbuch et non par découpage de l'identifiant :
`kontrolle` 734, `woche3` 48, `v3` 40, `deckung` 32, `stoerung` 5. Vérifié au passage plutôt que
supposé : `quelle` et le suffixe de l'identifiant disent la même chose sur les 859 (gleich 859,
verschieden 0), et aucun geste ne manque au Drehbuch (0).

Par stand du registre : `gruen` 459, sans stand 400.

Par famille de cause, lue dans le motif que le BANC a écrit :

| Famille | Nombre | Instrument qui la tranche |
|---|---|---|
| une autre garde a mordu d'abord | 311 | l'ordre des gardes, chez le décideur d'ordre |
| objet absent | 189 | le montage du geste, chez le lot qui tient le corpus |
| à nommer à la main | 142 | une lecture à la main, famille par famille |
| témoin manquant | 100 | une lecture du journal et de la cloche |
| double appel et idempotence | 71 | une lecture du compteur d'effets |
| refus attendu, « ok » obtenu | 46 | la contre-épreuve de ce rapport |

## 2. L'échelon qui manquait au premier classement

Le premier passage a rendu cette dernière famille sous le nom « garde absente », 46 lignes. Le nom
affirmait une cause. Il ne mesurait qu'un motif, et un motif est un symptôme : il dit ce que le banc
a cru voir, pas ce que l'app a fait.

Une garde se regarde à son GESTE, pas à son nom. Une garde franchie laisse une ÉCRITURE. Le banc
relève cette écriture, dans le champ `geschrieben` de sa mesure, et ce champ n'entrait pas dans le
classement. Il y entre maintenant, sur les 859 :

| Relevé de l'écriture | Nombre |
|---|---|
| champ `geschrieben` absent de la mesure | 358 |
| rien écrit (`geschrieben` relevé et vide) | 231 |
| sans champ `mesure` du tout | 162 |
| contrôle absent de la preuve sous ce nom | 93 |
| écriture mesurée | 15 |

**15 des 859 FAIL portent une écriture mesurée. 844 n'en portent pas.** Ce n'est pas un jugement sur
les 844 : trois de ces quatre catégories disent que le banc n'a pas relevé le geste, pas qu'il n'y
en a pas eu. C'est la portée de ce qui est aujourd'hui prouvable.

## 3. La contre-épreuve à la main des 46

Les 46 lignes ont été reprises une par une, sur deux échelons que le motif ne porte pas.

**Premier échelon, l'écriture mesurée.** 34 des 46 portent `geschrieben: []` : la porte rend « ok »
et n'écrit RIEN. Il n'y a pas d'écriture à protéger, donc aucune garde franchie. Un exemple lu en
entier, `rechnungRepository.bestaetigen` (preuve `BEWEIS-BANC-2026-12-03.jsonl:308`) : la source
place la question de l'idempotence AVANT le verrou du mois, et le dit dans son commentaire du
12.10.2026 (`src/modules/ln/rechnungRepository.js:102-117`), parce qu'un verrou protège une
écriture et qu'il n'y a rien à protéger quand il n'y en a aucune. Le geste rejoué à l'identique rend
l'attribution déjà écrite, sans erreur et sans écrire. Le banc lit « pas de refus » et écrit
« l'écriture passe ». Il n'y avait pas d'écriture.

**Second échelon, le droit que la garde lit vraiment.** 10 des 12 lignes restantes éprouvent un
droit que la garde ne lit pas. Le gabarit est
`seriellesRepository(CLE, _roh, { wache: torWache(DOMAINE, { je: { methode: DROIT } }) })` : la carte
`je` donne à certaines portes un droit NOMMÉ, différent du domaine. Le banc retire le domaine et
conclut que la garde ne mord plus ; la garde lisait l'autre droit, et elle a eu raison de laisser
passer.

Les 10 lignes portent sur 8 portes distinctes : `lnAnfrageRepository.anfordern` et
`lnManagementRepository.dateiLoeschen` y figurent deux fois, une fois sous WRONG ACTOR et une fois
sous LIVE RIGHT REMOVED.

| Porte | Droit que la garde lit | Droit éprouvé par le banc | Source |
|---|---|---|---|
| `lnAnfrageRepository.anfordern` | `ln_anforderung` | `ln` | `ln/anfrageRepository.js:171` |
| `lnAnfrageRepository.erledigen` | `ln_anforderung` | `ln` | `ln/anfrageRepository.js:171` |
| `lnManagementRepository.lnHochladen` | `dateien` | `ln` | `ln/managementRepository.js:1118` |
| `lnManagementRepository.boxManuellZuordnen` | `dateien` | `ln` | `ln/managementRepository.js:1118` |
| `lnManagementRepository.dateiLoeschen` | `dateien` | `ln` | `ln/managementRepository.js:1118` |
| `lnManagementRepository.tankbelegMehrfachZuordnen` | `dateien` | `ln` | `ln/managementRepository.js:1118` |
| `rechnungRepository.aufheben` | `dateien` | `ln` | `ln/rechnungRepository.js:275` |
| `verwaltungRepository.einsatzFreigabeAnfordern` | `abwesenheit` | `verwaltung` | `verwaltung/repository.js:3277` |

Et ce ne sont pas des accidents de code : chacun porte sa décision datée en commentaire. Pour les
deux portes de la réclamation LN, `ln_anforderung` vaut `ln` plus le Teamleiter, par la décision de
Wilfrid du 24.09.2026 nommée « droit étroit » (`roles.js:1213` :
`standard: ["master", "chefin", "lnb", "teamleiter", "qm"]`). Le motif du banc, « accepté sous
teamleiter, qui n'a pas le droit ln », décrit donc exactement le comportement voulu. L'oracle
éprouve le mauvais droit.

**Ce que la contre-épreuve rend :**

| Verdict | Nombre |
|---|---|
| ni refus ni écriture | 34 |
| le banc a éprouvé le mauvais droit | 10 |
| verrou de mois à trancher | 2 |

## 4. Les deux qui restent

Deux lignes survivent aux deux échelons, et la lecture ne les explique plus. Toutes deux sont
CLOSED MONTH, toutes deux portent une écriture mesurée, et sur toutes deux la garde EST en source,
sur le chemin joué, et l'oracle la nomme correctement.

**`fuhrparkRepository.panneMelden`** (`src/modules/fuhrpark/repository.js:1497`, qui délègue à
`kv.panneMelden`, `src/modules/fuhrpark/repository.js:1268`). La porte appelle
`await monatsWache(heuteIso(), "Panne melden")` (ligne 1276). `monatsWache`
(`src/modules/fuhrpark/repository.js:142-150`) coupe les sept premiers caractères de la date et
demande `abschlussRepository.istGeschlossen(monat)`. Au banc, geste
`2026-12-03|mitarbeiter|monat-zu|fuhrparkRepository.panneMelden#kontrolle`, preuve
`BEWEIS-BANC-2026-12-03.jsonl:281`, horloge `2026-12-03T19:17`, donc `heuteIso()` vaut
`2026-12-03` et le mois `2026-12`. La mesure dit que la clôture a réussi
(`"monat":"2026-12","buero":"ok"`), et que `state:fuhrpark` a bougé. Le motif attendu par l'oracle
est mot pour mot celui de cette garde.

**`bueroRepository.konditionSetzen`** (`src/modules/lohn/buero.js:539`). La porte appelle
`await wennOffen(m)` (ligne 542) où `m` vaut le mois nommé, à défaut `laufenderMonat()`
(`src/modules/lohn/buero.js:143`, qui lit `new Date()`, pilotée au banc). `wennOffen`
(`src/modules/lohn/buero.js:162-167`) lit `state:bueroabschluss` et refuse dès que le statut n'est
pas `offen`. Au banc, geste `2026-12-03|lohn|monat-zu|bueroRepository.konditionSetzen#kontrolle`,
preuve `BEWEIS-BANC-2026-12-03.jsonl:312`, horloge `2026-12-03T19:39`, donc `laufenderMonat()` vaut
`2026-12`. La mesure dit que la clôture Büro a réussi (`"buero":"ok"`), et que `state:buerokonfig` a
bougé. Le motif attendu par l'oracle est mot pour mot celui de cette garde.

Une hypothèse a été posée puis abandonnée, et il faut le dire : j'ai d'abord cru que le banc avait
fermé l'autre verrou, parce que `ABSCHLUSS_KEY` et `BUERO_ABSCHLUSS_KEY` sont deux verrous
délibérément distincts (le banc de l'app l'affirme lui même :
`src/modules/abschluss/__tests__/agenten-axe-r05-a5-raender-zeit-kaskaden-gewicht.test.js:274`,
`expect(ABSCHLUSS_KEY).not.toBe(BUERO_ABSCHLUSS_KEY)`). C'est faux : la sonde CLOSED MONTH ferme les
DEUX (`scripts/v10/lauf4/banc/pruefer.mjs:286-289`) et consigne le résultat du second dans
`mesure.buero`, qui vaut `ok`. Une seconde hypothèse, que `alsSitzung` déplacerait l'horloge, est
fausse aussi : elle ne pose que l'acteur du Verlauf (`scripts/v10/lauf4/banc/akteure.mjs:52-56`).

Il reste donc deux explications possibles pour chacune, et aucune ne se tranche à la lecture :
soit le lecteur du verrou a levé une erreur et le `catch { return; }` délibéré de la garde l'a
avalée (`src/modules/fuhrpark/repository.js:147`, dont le commentaire assume que l'absence de donnée
ne devient jamais un refus), soit le lecteur a répondu que le mois n'était pas clos. **Instrument :
un banc témoin sur ces deux portes, qui joue le geste dans le mois clos et dans le mois ouvert et
relève les deux fois l'écriture, plus la réponse du lecteur de verrou.** Ce n'est pas mon lot : je
nomme, je ne corrige pas.

## 5. Ce que ce rapport ne dit pas

La distinction entre une ligne GARÉE et une ligne IMPOSSIBLE n'est pas exprimable sur ce registre :
aucun marqueur du genre `fuerEcran` ne la porte au niveau des contrôles du Gate Sweep. Les lignes
`lesen` et `werte` des preuves du banc en portent un, mais il qualifie une lecture d'écran, pas un
contrôle. Toute affirmation sur cette distinction attendra un registre qui la porte.

Le recoupement avec les 7 FAIL sur 12 qui « ne se posent nulle part » (le crible de K12) n'est pas
fait ici.

## 6. La correction de l'instrument

`_859-klassieren.mjs` a été corrigé, et pas seulement annoté : la famille ne s'appelle plus « garde
absente » mais « refus attendu, « ok » obtenu », qui est ce qu'elle mesure, et le relevé de
l'écriture (`parEcriture`, `ecrituresMesurees`) entre dans sa sortie. Un nom de famille ne doit pas
affirmer une cause que la famille ne mesure pas. Qui relancera l'instrument ne retrouvera pas le
faux nom.

## 7. En une phrase

Sur les 859 FAIL du banc au registre du Gate Sweep à la tête `981c50234`, mesurés par
`_859-klassieren.mjs` à la tête `d543c5783`, 15 portent une écriture mesurée ; la famille annoncée
« garde absente : 46 » est fausse, et après contre épreuve à la main par `_46-gegenprobe.mjs` elle
vaut 34 lignes sans aucune écriture, 10 lignes où l'oracle éprouve un droit que la garde ne lit pas,
et 2 lignes à trancher par un banc témoin.
