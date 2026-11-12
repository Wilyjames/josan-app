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

LES CHIFFRES VALENT AUSSI À LA TÊTE SUIVANTE DU SOCLE, et c'est mesuré, pas espéré. Le socle a
avancé de `981c50234` à `5d009d0d8` (train 38) pendant la rédaction de ce rapport. Le registre y est
IDENTIQUE À L'OCTET, sha256
`2a4cfe60b6740cdc68c2c5b777958d8a20516c4960ab741370cd7cdbb1fc88d5` aux deux têtes, mêmes colonnes
(`banc` pass 2 098, fail 859, blockiert 2 825, nichtGespielt 1 610) et même `erzeugtAm`
`2026-10-13T05:26:44.329Z`. Tout ce que ce rapport affirme du registre tient donc tel quel à
`5d009d0d8`. Il cessera de tenir au premier rejeu du balayage, et il faudra alors recompter plutôt
que recopier.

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

| Famille | Sur le motif de la PREUVE | Sur le motif du REGISTRE | Instrument qui la tranche |
|---|---|---|---|
| une autre garde a mordu d'abord | 296 | 311 | l'ordre des gardes, chez le décideur d'ordre |
| objet absent | 188 | 189 | le montage du geste, chez le lot qui tient le corpus |
| témoin manquant | 99 | 100 | une lecture du journal et de la cloche |
| à nommer à la main | 74 | 54 | une lecture à la main, voir section 4 bis |
| double appel et idempotence | 69 | 71 | une lecture du compteur d'effets |
| refus attendu, « ok » obtenu | 46 | 46 | la contre épreuve de la section 3 |
| le verrou du mois jamais atteint, l'entrée refuse d'abord | 36 | 37 | aucun instrument neuf, voir section 4 bis |
| relecture d'écran en échec | 22 | 22 | l'écran nommé par l'ancre |
| le bon acteur n'est pas le bon | 14 | 14 | aucun instrument neuf, voir section 4 bis |
| le retour ne rend pas l'état d'avant | 11 | 11 | le diff que la ligne porte déjà |
| le témoin a parlé quand il ne devait pas | 4 | 4 | une lecture du journal et de la cloche |

**DEUX COLONNES, ET C'EST LA SECONDE QUI ÉTAIT PUBLIÉE CE MATIN.** La section 4 ter dit pourquoi :
le registre et les preuves du dépôt sont de DEUX GÉNÉRATIONS, et classer sur le motif du registre
range 20 lignes d'après un symptôme périmé. Les chiffres qui comptent sont ceux de la colonne
« preuve ». La famille « refus attendu, « ok » obtenu » vaut 46 dans les deux, donc la correction de
la section 3 ne dépend pas de ce choix.

Les cinq dernières ont été ajoutées au second passage (section 4 bis) ; les six premières sont celles
du premier. **Et les 859 lignes portent 730 gestes distincts** : une ligne est une case porte plus
contrôle, pas un résultat de banc, et la section 4 bis dit où est le gonflement et pourquoi.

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
le propriétaire du 24.09.2026 nommée « droit étroit » (`roles.js:1213` :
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

## 4 bis. Les 142 « à nommer à la main », nommées, et le tas en gestes et non en lignes

Le premier passage laissait 142 lignes sans famille. Lues une par une, leurs 58 formes de motif
tombent dans cinq causes, et deux de ces cinq ne demandent AUCUN instrument neuf parce qu'elles sont
des instances de causes déjà nommées ailleurs dans la campagne.

| Famille ajoutée | Nombre | Instrument |
|---|---|---|
| le verrou du mois jamais atteint, l'entrée refuse d'abord | 37 | aucun instrument neuf : c'est la famille « le refus juge l'entrée » des 407 |
| relecture d'écran en échec | 22 | l'écran nommé par l'ancre, chez le lot qui tient l'écran |
| le bon acteur n'est pas le bon, la porte lit un droit plus étroit | 14 | aucun instrument neuf : c'est la cause des dix lignes de la contre épreuve |
| le retour ne rend pas l'état d'avant | 11 | le diff que la ligne porte déjà, puis le RÜCKWEG de la porte |
| le témoin a parlé quand il ne devait pas | 4 | une lecture du journal et de la cloche |

« À nommer à la main » passe de 142 à 54. Les cinq familles sont posées À LA FIN de la liste, seule
place sûre puisque la recherche est au premier motif qui correspond, et l'instrument le VÉRIFIE au
lieu de le promettre : il reclasse chaque ligne avec les cinq familles d'origine seules et refuse de
rendre un chiffre si l'une des nouvelles en avait pris une. Aucun effectif n'est écrit en dur, la
preuve se refait à chaque exécution. Les cinq familles d'origine sont inchangées : 311, 189, 100, 71,
46.

Trois corrections faites à la main avant de publier ces chiffres, parce que la première passe de ce
second classement les avait mal rangées :

1. Trois lignes que la famille des droits prenait disent « (ohne Rolle) », c'est à dire que
   l'argument `rolle` n'a PAS été passé. La porte n'a jamais jugé un droit, elle a refusé un appel
   incomplet. Elles vont à l'entrée. C'est le défaut que j'ai commis quatre fois moi même dans ce
   lot, et le confondre avec un droit trop étroit enverrait le lot chercher une matrice de droits là
   où il manque un argument. La famille des droits passe de 17 à 14, celle de l'entrée de 34 à 37.
2. La famille des droits contient DEUX mécanismes distincts, et il faut le dire parce que le
   correctif est le même mais la lecture ne l'est pas : soit la porte exige un rôle nommé plus
   étroit que le domaine (« Nur die Materialverwaltung darf… »), soit la sonde a déduit le MAUVAIS
   domaine (`distanzRepository.setzen` est dans « Einsatztabelle », pas dans « Unterkunft »).
3. Pour les 11 lignes du RÜCKWEG, la preuve est dans le MOTIF, qui porte le diff clef par clef, et
   non dans `geschrieben`, que ce contrôle ne remplit pas. Et la porte de la LIGNE est l'ALLER
   tandis que la porte nommée dans le motif est le RETOUR : le correctif ne se pose donc pas
   forcément sur la fonction que la ligne nomme.

**Et le tas compté en gestes et non en lignes.** Une ligne du registre est une case porte plus
contrôle, pas un résultat de banc. Mesuré : les 859 lignes portent **730 gestes distincts**, répartis
en 669 gestes d'une ligne, 45 de deux, 9 de trois, 4 de dix et 3 de onze.

Le gonflement est donc étroit, et il a une cause exacte. Quand la preuve du banc ne porte AUCUNE
liste de contrôles, l'appel principal du geste ayant échoué tout net, le registre estampille le
verdict GLOBAL du geste sur CHAQUE case de contrôle de cette porte. Vérifié sur la preuve de
`chatRepository.dispoSenden` au 16.12 : `kontrollen` y est un tableau VIDE, et le registre en tire
onze lignes FAIL portant toutes le motif global `l'oracle attend « ok », le banc obtient « refus » :
keinRecht`.

Les 93 lignes « contrôle absent de la preuve » sont exactement cet ensemble : 73 sur les sept gestes
qui portent dix lignes ou plus, 20 ailleurs (18 sur des gestes d'une ligne, 2 sur un geste de deux).
**Une ligne de cet ensemble n'est pas une mesure du contrôle qu'elle nomme.** Qui corrigerait
« IDEMPOTENCE » sur `chatRepository.dispoSenden` poursuivrait un contrôle que le banc n'a jamais joué
sur cette porte.

LES SEPT GESTES SONT DONC LES SEPT CORRECTIFS LES MOINS CHERS DU TAS, chacun libérant dix ou onze
lignes :

| Geste | Lignes | Porte | Cause lue dans le motif |
|---|---|---|---|
| `2026-12-16\|gf\|urlaub-entscheiden\|M04#woche3` | 11 | `abwesenheitTor.entscheiden` (`abwesenheit/repository.js:132`) | relecture d'écran : zéro ligne au compte de congés |
| `2026-12-16\|mitarbeiter\|urlaub-antrag\|M14#woche3` | 11 | `abwesenheitTor.erfassen` (`abwesenheit/repository.js:97`) | relecture d'écran : état vu `beantragt`, attendu `offen` |
| `2026-12-16\|lohn\|chat-antwort\|M01#woche3` | 11 | `chatRepository.dispoSenden` (`chat/repository.js:784`) | `keinRecht` là où l'oracle attend « ok » |
| `2026-12-12\|k10-material-refus-datencenter-…bearbstatussetzen#deckung` | 10 | `datencenterRepository.bearbStatusSetzen` (`datencenter/repository.js:284`) | refus attendu depuis l'écran |
| `2026-12-11\|k10-material-refus-datencenter-…dokumentsetzen#deckung` | 10 | `datencenterRepository.dokumentSetzen` (`datencenter/repository.js:135`) | refus attendu depuis l'écran |
| `2026-11-28\|mitarbeiter\|rueckweg\|materialRepository.uebergabeBestaetigen#kontrolle` | 10 | `materialRepository.annahmeKorrigieren` (`material/repository.js:2317`) | « Nur die Materialverwaltung darf eine Buchung korrigieren » là où l'oracle attend « ok » |
| `2026-12-06\|k10-mitarbeiter-refus-profil-…savepushsubscrip#deckung` | 10 | `notificationsRepository.savePushSubscription` (`notifications/repository.js:1469`) | « ok » là où l'oracle attend « refus », sans sous motif |

Un recoupement utile : `datencenterRepository.bearbStatusSetzen` est l'une des deux portes que mon
rapport des 55 droits avait signalées comme ABSENTES de `FAKTEN` dans l'instrument de K4. La même
porte revient ici par un autre chemin.

## 4 ter. LE REGISTRE ET LES PREUVES SONT DE DEUX GÉNÉRATIONS

Trouvé en vérifiant une anomalie mineure, et c'est le fait qui encadre tous les autres.

Le registre range chaque ligne avec un pointeur `datei:zeile` vers la preuve du banc et une copie du
motif de cette preuve. Le POINTEUR EST JUSTE, et c'est mesuré et non supposé : sur les 859 lignes,
l'`id` de la ligne pointée est exactement le geste que le registre nomme, 859 sur 859, zéro
désalignement. Ce n'était pas acquis, et la vérification valait d'être faite avant toute autre.

Mais le CONTENU de ces lignes a changé depuis que le registre a été bâti. Mesuré ligne par ligne, en
comparant le motif que le registre a copié à celui que la preuve porte aujourd'hui :

| Le registre contre la preuve qu'il désigne | Nombre |
|---|---|
| le registre et la preuve disent la même chose | 704 |
| motif DIFFÉRENT, les deux disant FAIL | 136 |
| la preuve dit PASS | 15 |
| la preuve dit MONDE | 2 |
| la preuve dit FEHLER | 1 |
| la preuve dit NICHT_SPIELBAR | 1 |

**155 lignes sur 859 portent dans le registre un motif que la preuve ne dit plus, et 19 d'entre
elles ne sont plus un échec du tout.** Le registre annonce 859 FAIL ; les preuves du dépôt en
confirment 840.

Les 19 ont trois formes, et aucune n'est un défaut d'app :

1. **15 où le banc PASSE.** Treize portent le code `M2` au registre et leur motif est la branche
   PASS de la sonde (`scripts/v10/lauf4/banc/pruefer.mjs:303`) : « M2 : la porte n'écrit ni date ni
   montant, elle écrit encore après la clôture ». Pour un port déclaré M2, écrire après la clôture
   EST le comportement attendu, et le banc l'approuve. Deux autres portent `G0` sur MISSING REASON,
   même logique. Elles touchent `nichtkonformitaetenRepository` (9), `notationRepository` (4) et
   `koordinationRepository` (2).
2. **2 où le banc dit MONDE** (`bestaetigungRepository.antwort`, DOUBLE CLICK et IDEMPOTENCE) :
   « la semaine 07.12-13.12.26 n'existe pas au plan ». C'est une absence du monde, pas un échec de
   garde.
3. **1 où le banc dit FEHLER** (`planungRepository.writeWeekZusammengefuehrt`, AUDIT) :
   « l'eingabe ne se construit pas : index.includes is not a function ». Un plantage au montage de
   l'entrée, avant toute garde.

**CE QUE CELA CHANGE À CE RAPPORT, ET JE LE DIS AU LIEU DE LE CORRIGER EN SILENCE.** Ce même
instrument classait ce matin les familles sur le motif du REGISTRE. Il lit désormais celui de la
PREUVE, le registre étant gardé à côté dans chaque ligne (`motifRegistre`,
`familleSelonRegistre`) pour que l'écart reste visible. Vingt assignations de famille changent, et
la section 1 porte maintenant les deux colonnes. Le déplacement est modeste parce que la plupart des
136 écarts gardent la même forme de motif en changeant un compte ou un nom d'objet.

**LA CORRECTION DE LA SECTION 3 NE DÉPEND PAS DE CE CHOIX**, et c'est la première chose que j'ai
vérifiée : la famille « refus attendu, « ok » obtenu » vaut 46 sur les deux motifs, et la contre
épreuve rend exactement les mêmes 34 plus 10 plus 2. La conclusion sur « garde absente » tient donc
aux deux générations.

**CE QUE CELA CHANGE POUR QUI TRAVAILLE LE TAS.** Un chiffre tiré du registre décrit l'état du banc
au moment où le registre a été bâti, pas celui des preuves qui sont dans le dépôt. Les deux ne sont
pas interchangeables, et joindre l'un à l'autre, ce que fait cet instrument, mélange deux
générations : il faut donc dire laquelle on lit. Ce rapport lit le registre pour SÉLECTIONNER les
lignes et les preuves pour les JUGER, et c'est dit ici plutôt que laissé à deviner.

## 4 quater. SEULS QUATRE DES ONZE CONTRÔLES RELÈVENT L'ÉCRITURE

Limite du registre, mesurée, et elle borne la doctrine même que ce rapport applique. « Une garde se
regarde à son geste » suppose que l'instrument RELÈVE le geste. Sur ce registre, la plupart des
contrôles ne le relèvent pas.

| Contrôle | Lignes FAIL | Relève l'écriture ? | Détail du relevé |
|---|---|---|---|
| CLOSED MONTH | 234 | oui | 208 rien écrit, 5 écriture mesurée, 21 contrôle absent |
| STALE VERSION/CAS | 178 | **non, jamais** | 170 sans le champ, 8 contrôle absent |
| MISSING REASON | 163 | en partie | 149 sans champ mesure, 5 rien écrit, 9 contrôle absent |
| AUDIT | 92 | **non, jamais** | 84 sans le champ, 8 contrôle absent |
| DOUBLE CLICK | 43 | **non, jamais** | 35 sans le champ, 8 contrôle absent |
| IDEMPOTENCE | 42 | **non, jamais** | 34 sans le champ, 8 contrôle absent |
| NOTIFICATION | 30 | **non, jamais** | 23 sans le champ, 7 contrôle absent |
| LIVE RIGHT REMOVED | 21 | oui | 6 rien écrit, 8 écriture mesurée, 7 contrôle absent |
| GOOD ACTOR | 20 | **non, jamais** | 13 sans champ mesure, 7 contrôle absent |
| WRONG ACTOR | 18 | oui | 12 rien écrit, 2 écriture mesurée, 4 contrôle absent |
| RÜCKWEG | 18 | **non**, mais son diff est dans le motif | 12 sans le champ, 6 contrôle absent |

Vérifié plutôt que déduit de l'absence : la mesure d'une ligne STALE VERSION/CAS
(`abschlussRepository.oeffnen`) porte `{erste, zweite, motif, zweiteEingabe}`, c'est à dire les
verdicts de deux appels, et aucune clef de dépôt.

**CONSÉQUENCE.** Pour les sept contrôles qui ne relèvent jamais l'écriture, l'absence de preuve
d'écriture n'est PAS une preuve d'absence d'écriture, et l'échelon qui a démoli la famille « garde
absente » n'est pas applicable. Le RÜCKWEG est le cas particulier utile : il ne remplit pas
`geschrieben`, mais son motif porte le diff clef par clef, donc ses lignes sont étayées ailleurs.

**LE FILTRE POUR QUI VEUT LES LIGNES QUI SONT DE VRAIES MESURES.** Dans
`K3-859-FAIL.json`, une ligne est une mesure du contrôle qu'elle nomme si et seulement si `schrift`
ne vaut pas « contrôle absent de la preuve ». Cela donne **766 lignes sur 859**. Les 19 lignes dont
la preuve ne dit plus FAIL (section 4 ter) sont déjà toutes dans les 93 écartées, par construction :
le classement n'appelle « contrôle présent » qu'un contrôle dont le verdict est FAIL. Le champ
`istNochFAIL` est gardé dans chaque ligne pour que ce soit vérifiable d'un coup d'œil, mais il
n'ajoute rien à ce filtre, et l'écrire comme une seconde condition serait redondant.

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
`_859-klassieren.mjs` à la tête `d543c5783`, les preuves du dépôt n'en confirment que 840 (155
lignes portent au registre un motif que la preuve ne dit plus, dont 19 qui ne sont plus un échec),
15 portent une écriture mesurée et les 859 lignes portent 730 gestes distincts ; la famille annoncée « garde absente : 46 » est fausse, et après contre
épreuve à la main par `_46-gegenprobe.mjs` elle vaut 34 lignes sans aucune écriture, 10 lignes où
l'oracle éprouve un droit que la garde ne lit pas, et 2 lignes à trancher par un banc témoin ; les
142 lignes sans famille sont tombées à 54, dont 51 ne sont que 5 gestes, et 7 gestes en tout portent
73 lignes parce que le registre estampille un verdict global sur chaque case de contrôle.
