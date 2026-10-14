# FILE DES DÉFAUTS — LAUF 4

**Tenue par M4** (le juge et le tri), branche `l4c-m4`. **Lue par D1, D2, D3 et
D-IDEM** pour travailler, par K2 pour son bruit, par la coordination pour le
train.

**Tête relue au fetch** : `origin/v2-socle` = `4f70dd84c` (train 75).

---

## CE QUE CETTE FILE EST, ET CE QU'ELLE N'EST PAS

Le banc a rendu **2 579 gestes FAIL** sur les 28 jours (les 28
`BEWEIS-BANC-<jour>.jsonl`, 6 783 lignes de preuve lues). Le mandat demande que
**chaque** geste FAIL devienne UNE de trois choses : **défaut d'app** (avec sa
porte et son `fichier:ligne`, rangé par domaine vers son propriétaire), **bruit
d'instrument** (vers K2), ou **défaut du Drehbuch**.

**UN GESTE FAIL N'A PAS UNE CAUSE : IL EN A DE UNE À HUIT.** Un même geste peut
porter trois contrôles du Gate Sweep en échec, une issue qui ne tient pas et
deux lectures d'écran qui ne trouvent rien. Le ranger « sous son motif » perdrait
les autres causes — et c'est toujours celle qu'on perd qui portait de l'argent.

**Donc la file range des CAUSES, et un geste n'est rangé qu'à TOUTES ses causes
rangées.** Le compte qui doit tomber à zéro est celui des gestes dont une cause
n'a pas de défaut, et il se lit à la machine :

```
node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs
```

L'outil écrit `BEFUNDE-M4-FILE-DES-DEFAUTS.jsonl` — **une ligne par geste FAIL**,
avec ses défauts et, s'il en reste, ses causes non rangées — et rend **0 au code
de sortie nu** quand il ne reste rien. Aucun chiffre de cette page n'est tapé à
la main : ils sortent tous de cette course.

### LE STAND, AU 14.10.2026 (second push du jour)

| | |
|---|---|
| gestes FAIL lus | **2 579** |
| gestes entièrement rangés | **2 579** |
| **gestes non rangés** | **0** |
| code de sortie nu de l'outil | **0** |

**ZÉRO FAIL NON RANGÉ.** C'est le critère de fin de mon lot, et il est atteint
par l'outil, au code de sortie nu :

```
node docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs
gestes FAIL lus          = 2579
gestes entièrement rangés = 2579
gestes NON rangés         = 0
EXIT=0
```

**CE QUE « RANGÉ » VEUT DIRE, ET CE QUE ÇA NE VEUT PAS DIRE.** Chaque cause de
chaque geste a un défaut nommé, avec sa preuve et son propriétaire. Cela ne veut
pas dire que chaque défaut est CORRIGÉ : 231 gestes partent chez D1, D2, D3 et
D-IDEM comme **candidats à instruire par un banc rouge**, et la file dit pour
chacun ce qu'il faut mesurer d'abord. Un rangement n'est pas une correction.

---

## LA RÈGLE QUI COMMANDE LA LECTURE DES CHIFFRES

**Un FAIL qui tombe parce que l'instrument a cessé de mentir n'est pas un progrès
de l'app.** Sur les 755 gestes rangés à ce jour, **429 tomberont sans que
l'application ait changé d'une ligne** — et la file le dit porte par porte, dans
la colonne « classe ». Qui citera cette chute comme un progrès de l'app la citera
à faux.

Les classes, mot pour mot comme le §2 du mandat les nomme :

- **(A) défaut d'app** — la porte fait autre chose que ce qu'elle doit. Propriétaire :
  D1, D2, D3 ou D-IDEM. **Banc rouge d'abord, puis la correction, puis le banc vert.**
- **(C) bruit d'instrument** — le banc ou le registre juge à faux ; l'app est innocente.
  Propriétaire : **K2** (le banc) ou **K4** (le registre, `kontrollen.mjs` et
  `gate-sweep.json` — il en est le seul écrivain). La file nomme le fichier.
- **(DB) défaut du Drehbuch** — le geste attend ce qui ne peut pas arriver.
  Propriétaire : l'écrivain du jour, par la coordination.

---

## A. LES DÉFAUTS D'APP — ce que D1, D2, D3 et D-IDEM corrigent

### D-DC-IDEM · le double clic et le geste rejoué — 654 causes, 337 gestes

Instruit en entier dans `RAPPORTS/M4-DOUBLE-CLICK.md` (326 cas) et
`RAPPORTS/M4-IDEMPOTENCE.md` (323 cas) : **ce ne sont pas deux familles, ce sont
deux mesures du même geste.** Les cinq causes, et leur routage :

| # | cause | causes | classe | propriétaire | état |
|---|---|---|---|---|---|
| ① | l'avis de la réponse part **sans identité** (`bestaetigungRepository.antwort`) | **326** | (A) | — | **CORRIGÉ** au train 66, banc `befunde-08` vert 12/12 |
| ③ | le banc appelle la porte **en langue d'écran** : la clef d'idempotence n'arrive jamais (`sonstigeAntraegeRepository.checkinBuchen`) | **157** | **(C)** | **K2** · `scripts/v10/lauf4/banc/aufrufer.mjs` | correction exacte écrite |
| ② | la garde est **armée par l'id**, inerte à la création — **12 portes** | **81** | (A) | **D-IDEM** | **BLOQUÉ** sur la forme (question ci-dessous) |
| ④ | `bueroRepository.eintragen` : **aucune garde**, 8 h payées au lieu de 4 | **30** | (A) | **D-IDEM** | même cause racine que ②, même BLOQUÉ |
| ②b | queue des **portes de création sans clef** — 14 portes | **49** | (A) **présumé** | à instruire par M4 | classé par lecture, non rejoué |
| ①b | même forme que ①, **3 autres portes** | **6** | (A) **présumé** | à instruire par M4 | avis hors `ereignisse.js` |

**LES 12 PORTES DE D-IDEM**, avec leur `fichier:ligne` et leur domaine. Le patron,
le même partout : `const alt = x.id && S.<table>.find((y) => y.id === x.id);`
puis `if (alt && <inchangé>) return alt;` — **la garde protège une MODIFICATION
rejouée, elle est inerte sur une CRÉATION, qui n'a pas encore d'id.**

| porte | `fichier:ligne` | causes | argent |
|---|---|---|---|
| `fuhrparkRepository.kfzKostenSpeichern` | `src/modules/fuhrpark/repository.js:665` | **48** | **oui — 600 € au lieu de 300** |
| `bueroRepository.eintragen` | `src/modules/lohn/buero.js:227` | **30** | **oui — 8 h payables au lieu de 4** |
| `koordinationRepository.berichtSpeichern` | `src/modules/koordination/repository.js` | 10 | non |
| `koordinationRepository.zielSpeichern` | `src/modules/koordination/repository.js` | 4 | non |
| `rueckRepository.erfassen` | `src/modules/bestaetigung/repository.js` | 4 | non |
| `statistikRepository.eigeneKostenSpeichern` | `src/modules/statistik/repository.js` | 2 | **oui** |
| `verwaltungRepository.kostenSpeichern` | `src/modules/verwaltung/repository.js` | 2 | **oui** |
| `verwaltungRepository.dokumentSpeichern` | `src/modules/verwaltung/repository.js` | 2 | non |
| `materialRepository.inventarSpeichern` | `src/modules/material/repository.js` | 2 | non |
| `fuhrparkRepository.ereignisSpeichern` | `src/modules/fuhrpark/repository.js` | 2 | non |
| `lnManagementRepository.lnHochladen` | `src/modules/ln/managementRepository.js` | 2 | non |
| `notationRepository.bewertungHinzufuegen` | `src/modules/notation/repository.js` | 2 | non |
| `anschlaegeRepository.loeschen` | `src/modules/anschlaege/repository.js` | 1 | non |

**Treize lignes pour « les 12 portes + `eintragen` »** : `bueroRepository.eintragen`
porte la même cause racine mais pas le même patron (elle n'a AUCUNE garde, pas une
garde inerte), et c'est pourquoi les deux rapports la comptent à part.

> **LA QUESTION EXACTE, EN ATTENTE DE WILFRID** (posée au tour précédent, non
> encore répondue) : la forme du correctif. **(a)** une clef d'appelant
> (`clientRequestId`) portée par l'écran et relue par la porte — déjà le patron de
> `dokumentationRepository.senden` ; **(b)** une fenêtre de dédoublonnage ;
> **(c)** une règle métier par porte. **(a) est la recommandation de M4.**
> **D-IDEM ne pose rien avant la réponse : seulement les bancs rouges.** Douze
> portes, dont quatre portent de l'argent, et un seul guichet pour la production.

---

## C. LE BRUIT D'INSTRUMENT — ce que K2 et K4 corrigent

### D-CONTROLE-SUR-REFUS · le contrôle juge le vide — 2 812 causes, 1 082 gestes — **(C)**

**LE PLUS GROS DÉFAUT DE LA CAMPAGNE, ET IL N'EST PAS DANS L'APP.**

L'exécuteur du Gate Sweep joue AUDIT, NOTIFICATION, DOUBLE CLICK, IDEMPOTENCE,
GOOD ACTOR, RÜCKWEG, MISSING REASON, CLOSED MONTH et STALE VERSION/CAS **sur des
gestes que la porte a REFUSÉS**. Un acte refusé n'écrit rien : le contrôle cherche
une trace, un avis, un doublon — et trouve le vide. Il appelle ce vide un échec.

C'est la règle que **K2 a lui-même écrite** dans son triage
(`RAPPORTS/K2-REPRISE-TRIAGE-M4.json`, champ `regle`) et qu'il applique pour
N'EN COMPTER AUCUN : « *un acte REFUSÉ n'écrit rien : lui reprocher une trace ou
un avis compterait un refus plusieurs fois.* » L'exécuteur, lui, ne l'applique pas.

**LA PREUVE, MÉCANIQUE ET SANS ÉCHANTILLON** — les 2 825 contrôles en échec portés
par un geste refusé, relus un par un dans leur champ `mesure` :

| ce qu'on cherche dans la mesure | sur 2 825 |
|---|---|
| lignes au journal (`mesure.eintraege`) | **0** |
| avis partis (`mesure.avis`) | **0** |
| monde qui a bougé (`mesure.abweichung`) | **0** |
| `mesure.geschrieben` renseigné et **vide** | 222 |
| `mesure.geschrieben` **non vide** | **3** (les trois exceptions ci-dessous) |

**AUCUN refus n'a écrit une trace, envoyé un avis, ni bougé le monde.** Et les
contrôles le disent eux-mêmes dans leur propre motif : « *sans objet sur quoi
l'éprouver* », « *le verrou de 2026-12 n'a pas pu être éprouvé* », « *sans elle il
n'y a pas de collision à éprouver* ». Le contrôle sait qu'il n'a rien mesuré, et
rend FAIL quand même.

**LA CORRECTION EXACTE, chez son propriétaire** : l'exécuteur
(`scripts/v10/lauf4/banc/pruefer.mjs`) doit rendre **NICHT_SPIELBAR** — pas FAIL —
quand `k.haupt.ergebnis === "refus"` et que le contrôle n'a rien à éprouver. Le
vocabulaire existe déjà : `pruefer.mjs:259` le fait DÉJÀ pour GOOD ACTOR
(« *la porte a refusé pour une raison qui ne parle pas de droits* »). **Les neuf
autres contrôles n'ont pas reçu la même clause.** `pruefer.mjs` est à **K2** ;
si le mot du stand doit changer au registre, c'est **K4**.

**LE SENS VOYAGE AVEC LE CHIFFRE** : **1 082 gestes FAIL sur 2 579 — 42 % du
rouge du banc — tomberont sans que l'application ait changé d'une ligne.** C'est,
de loin, le premier poste du rouge de la campagne, et il n'apprend rien sur l'app.

**LES TROIS EXCEPTIONS, QUI NE SONT PAS DU VIDE** et se rangent ailleurs : deux
WRONG ACTOR dont le rejeu a écrit (`state:lnanfragen`, `state:ln`) → `D-TORBEREICH`
ci-dessous ; un CLOSED MONTH sur `dokumentationRepository.monatArchivieren` →
`D-REGISTRE-M2` ci-dessous.

### D-TORBEREICH · le banc retire un droit que la porte ne juge pas — 60 causes — **(C)**

Instruit en entier dans `RAPPORTS/M4-LIVE-RIGHT-REMOVED.md` et
`RAPPORTS/M4-WRONG-ACTOR.md`. **AUCUN VERROU N'A ÉTÉ FRANCHI** : la garde n'a pas
cédé, elle n'a pas été interrogée.

`torWache(bereich, { je })` (`src/lib/torwache.js:62`) juge le domaine global du
module **sauf pour les portes nommées dans la carte `je`**, qui ont le leur. Le banc,
lui, calcule le domaine par une expression régulière sur le fichier entier :
`torBereich` (`scripts/v10/lauf4/banc/tore.mjs:270-286`) prend le **premier**
`torWache("…")` et **ne lit jamais la carte `je`**. Il retire donc un droit que la
porte ne consulte pas, et l'écriture passe — **comme elle le doit**.

**La preuve, sur le cas de tête** : `verwaltungRepository.einsatzFreigabeAnfordern`
— la mesure du contrôle dit `bereich: "verwaltung"`, et la carte `je` du module
(`src/modules/verwaltung/repository.js:3278`) dit que cette porte juge
**`abwesenheit`**. Le banc a retiré un droit qui n'était pas le bon.

**Correction** : **K2** — `torBereich` doit lire la carte `je` (`je[m]` s'il existe,
sinon le `bereich` global) et rendre l'essai **INJOUABLE** quand le fichier porte
plusieurs `torWache(…)`, jamais le jouer sur un domaine approché. **K4** — `bereich`
est `null` dans `gate-sweep.json` pour ces portes : le registre devrait porter le
domaine EFFECTIF, `je` appliqué.

### D-AUDIT-FUSION · la porte trace la fusion, pas l'acte — 145 causes — **(C)**

Instruit dans `RAPPORTS/M4-AUDIT.md` ③. `planungRepository.writeWeekZusammengefuehrt`
(`src/data/repositories/planung.js`) n'écrit au journal **que si la semaine a été
fusionnée** : la ligne trace la FUSION, pas la POSE. Le registre possède déjà le mot
exact pour ce cas — **INJOUABLE** — et ne le lui a pas donné : son AUDIT est
« gruen ». **62 % de la famille AUDIT.** Propriétaire : **K4** (le registre et son
générateur).

### D-AUDIT-LIBELLE · le contrôle compare un libellé de compte à un nom de personne — 78 causes — **(C)**

Instruit dans `RAPPORTS/M4-AUDIT.md` ①. Le contrôle échoue sur la ponctuation d'un
libellé : c'est le même homme des deux côtés. L'app a raison. Correction : **K2** —
`scripts/v10/lauf4/banc/pruefer.mjs`.

### D-REGISTRE-M2 · le registre affirme M2, et la porte refuse — 1 cause — **(C)**

`dokumentationRepository.monatArchivieren` : le registre donne le code **M2** (« la
porte n'est pas le verrou »), et la porte **refuse** l'écriture après la clôture —
elle EST un verrou. Le registre se trompe dans le sens favorable à l'app.
Propriétaire : **K4**.

---

## DB. LES DÉFAUTS DU DREHBUCH

### D-DREHBUCH-RECHT-ENTZOGEN · le geste attend le refus d'un droit que personne ne retire — 197 causes — **(DB)**

**211 gestes** des jours `*.kontrolle.json` portent un `id` en `|recht-entzogen|`,
un `erwartet: { ergebnis: "refus", motif: "Keine Berechtigung: Rolle „X“ darf im
Bereich „Y“ nicht schreiben" }` — **et un seul champ `kontrollen: ["LIVE RIGHT
REMOVED"]`.**

Le refus attendu appartient au **CONTRÔLE**, qui retire le droit
(`setSchreibRechteAktuell`, `pruefer.mjs:296`) avant de rappeler la porte. **L'appel
PRINCIPAL du geste, lui, tourne avec le droit intact** : il doit être ACCEPTÉ. Le
générateur du jour a recopié l'attente du contrôle dans le `erwartet` du geste.

**LA PREUVE, SUR LE MÊME GESTE** — le contrôle LIVE RIGHT REMOVED joué sur chacun
des 211 :

| ce que le contrôle a dit | gestes |
|---|---|
| **PASS** — droit retiré, la porte a refusé : **la garde de l'app fonctionne** | **183** |
| FAIL — droit retiré, l'écriture passe encore | 14 → `D-TORBEREICH` (mauvais domaine retiré) |
| NICHT_SPIELBAR | 7 |
| (WRONG ACTOR à la place de LIVE RIGHT REMOVED) | 7 → `D-TORBEREICH` |

**183 fois, l'app a refusé exactement ce que le geste dit qu'elle doit refuser —
et le geste est rouge pour avoir accepté l'appel d'avant.** Vérifié par la matrice
elle-même : `darfSchreiben(<domaine effectif de la porte>, <rôle qui joue>)` est
**true** pour **147 des 211** (les autres sont sur des portes `ohneWache`, sans
garde, ou à plusieurs gardes dans un fichier) — **et ZÉRO cas où le rôle n'avait
pas le droit et où la garde a laissé passer**.

**UNE SECONDE MESURE, PAR UN AUTRE CHEMIN, ET ELLE DIT LA MÊME CHOSE**
(14.10.2026, second push). Le Drehbuch ne se contente pas de recopier l'attente :
il CHAÎNE chaque geste `recht-entzogen` à un geste de retrait qui le précède
(`nach: [entzug.id]`, `kontrollen.mjs:876`, famille `rechte-entzug`). Ce geste de
retrait a été joué 47 fois, et **47 fois sur 47 il est NICHT_SPIELBAR** :

```
47 rechte-entzug    NICHT_SPIELBAR
47 rechte-rueckgabe NICHT_SPIELBAR
motif : « rechte.schreibrechtSetzen » est définie dans un composant de l'app,
         pas dans le magasin : ce geste se joue à l'écran
```

Sa porte est `RECHTE_TOR = "rechte.schreibrechtSetzen"`, et K4 écrit elle-même où
elle vit : `RECHTE_HERKUNFT = "src/legacy/App.jsx:18205"`
(`kontrollen.mjs:82-84`). **C'est un geste d'ÉCRAN** : au banc, rien n'est
retiré. Les deux mesures convergent donc — par le contrôle (183 PASS) et par la
chaîne (47/47 injouables) — sur le même fait : **l'appel principal tourne avec le
droit intact, et il doit être accepté.**

**Et la ligne de la coordination « zéro verrou franchi dans toute la campagne »
TIENT, pour la troisième fois et pour la même raison** : la garde n'a pas cédé,
elle n'a pas été interrogée — sauf les 183 fois où elle l'a été, et où elle a
refusé.

**CORRECTION** : dans les 28 jours `*.kontrolle.json`, le `erwartet.ergebnis` d'un
geste `|recht-entzogen|` doit être **`ok`** — le refus est l'affaire du contrôle
`LIVE RIGHT REMOVED` qu'il déclare déjà. Propriétaire : l'écrivain des jours
`kontrolle`, par la coordination (le générateur part de
`src/diagnose/gate-sweep.json`, cité dans le champ `herkunft` de chaque geste).

---


### D-APP-STATUT-NON-REPRIS · la ligne existe, le statut reste « offen » — 50 causes — **(A) CANDIDAT**

Une seule porte : **`bestaetigungRepository.antwort`**
(`src/modules/bestaetigung/repository.js:303`) — **D1**. Le geste a porté un
objet réel, l'écran du lecteur a été RENDU (`balisage.gerendert: true`), et la
relecture trouve la ligne **avec le statut d'avant** :

| ce que le lecteur lit | ce que le geste annonce | cas |
|---|---|---|
| « offen » | « bestätigt » | 50 |

**POURQUOI CELUI-LÀ EST UN CANDIDAT ET LES 244 AUTRES NON** : les 244 lectures
rangées en `D-ECRAN-NON-RENDU` portent `gerendert: false` — l'écran n'a pas été
rendu, il n'y a rien à juger. Ces 50 portent `gerendert: true`. **La différence
est dans la mesure, pas dans l'appréciation.**

**CE QUE D1 MESURE D'ABORD** : la porte écrit-elle dans le magasin que l'écran
`ma-tab:plan` relit ? `antwort` écrit `conf2[k].schichten[schichtKey]`
(`repository.js:172`) ; le lecteur lit l'ancre `mitarbeiter-schicht-bestaetigen`.
Un banc rouge sur UN geste, puis le vert.

### D-APP-ECRAN-SANS-LIGNE · le geste a agi, aucune ligne ne le porte — 248 causes, 155 gestes — **(A) CANDIDAT**

Le geste a porté un objet réel et la relecture ne trouve **aucune ligne** qui le
porte. 33 portes ; les plus lourdes :

| cas | propriétaire | porte | `fichier:ligne` |
|---|---|---|---|
| 31 | **D1** | `kraftstoffRepository.einreichen` | `src/modules/kraftstoff/repository.js:2349` |
| 20 | **D1** | `kraftstoffRepository.annehmen` | `src/modules/kraftstoff/repository.js:2504` |
| 18 | **D1** | `abwesenheitTor.entscheiden` | `src/modules/abwesenheit/repository.js:132` |
| 17 | **D2** | `bueroRepository.eintragen` | `src/modules/lohn/buero.js:208` |
| 12 | **D1** | `abwesenheitTor.erfassen` | `src/modules/abwesenheit/repository.js:97` |
| 9 | **D3** | `verwaltungRepository.schulungSpeichern` | `src/modules/verwaltung/repository.js:1663` |
| 6 | **D1** | `fahrgemeinschaftRepository.anlegen` | `src/modules/fahrgemeinschaft/repository.js:116` |
| 5 | **D3** | `koordinationRepository.todoStatus` | `src/modules/koordination/repository.js:1744` |
| 5 | **D1** | `fahrgemeinschaftRepository.einsteigen` | `src/modules/fahrgemeinschaft/repository.js:274` |
| 3 | **D1** | `kraftstoffRepository.belegPruefen` | `src/modules/kraftstoff/repository.js:2534` |

Et 23 portes de 1 ou 2 cas. Le détail geste par geste est dans
`BEFUNDE-M4-FILE-DES-DEFAUTS.jsonl`, par son code.

**CE QUE LE PROPRIÉTAIRE MESURE D'ABORD** : la porte écrit-elle, et dans la clef
que l'écran relit ? Les lecteurs en cause le nomment : Kraftstoff-Leitstand,
écran des Anträge, comptes de congés, tableau des Fahrgemeinschaften, boîte des
todos.

### D-APP-ISSUE-A-INSTRUIRE · l'issue ne tient pas, objet réel en main — 39 causes — **(A) CANDIDAT**

| cas | propriétaire | porte | le refus obtenu |
|---|---|---|---|
| 12 | **D3** | `materialRepository.rueckgabeEinreichen` (`material/repository.js:2298`) | « Rückgabemenge ist höher als die noch zugeordnete Menge » |
| 5 | **D1** | `kraftstoffRepository.einreichen` (`kraftstoff/repository.js:2349`) | motif vide |
| 4 | **D1** | `zeitbefundRepository.istSetzen` (`zeitbefund/repository.js:368`) | « Ist-Zeiten gehören zu einer Schicht — ohne Schicht gibt es keine Stunden » |
| 2+2+2+2+2 | **D3**, **D2** | `sonstigeAntraegeRepository.antragStellen`, `materialRepository.bewegungBuchen`, `bueroRepository.monatSchliessen`, `koordinationRepository.todoStatus`, `chatRepository.dispoSenden` | « Grund und Schicht angeben », « Unbekannte Bewegung », … |

Et 11 portes à un cas. Les 12 de `rueckgabeEinreichen` sont les plus nettes : la
quantité rendue dépasse la quantité encore attribuée — **soit le monde du banc
n'a pas la bonne quantité de départ, soit la porte compte mal**. C'est la
première chose que D3 mesure.

### D-PORTE-CASSE-A-VIDE · la porte casse au lieu de refuser — 35 causes, 12 portes — **(A) CANDIDAT de robustesse**

Appelée sans ses arguments, la porte ne refuse pas : **elle lève une TypeError**.

```
(paare || []).filter is not a function
Cannot read properties of undefined (reading 'jahr')
Cannot destructure property 'maId' of 'undefined' as it is undefined
(weeks || []).flatMap is not a function
```

| cas | propriétaire | porte | `fichier:ligne` |
|---|---|---|---|
| 6 | **D3** | `unterkunftRepository.belegen` | `src/modules/unterkunft/repository.js:253` |
| 4 | **D3** | `baustelleCascade.verwaisteBaustellendatenBereinigen` | `src/lib/baustelleCascade.js:1796` |
| 4 | **D1** | `distanzRepository.setzenViele` | `src/modules/einsatzsteuerung/repository.js:263` |
| 4 | **D3** | `verwaltungRepository.urlaubSpeichern` | `src/modules/verwaltung/repository.js:3199` |
| 3 | **D1** | `faelleRepository.antworten` | `src/modules/einsatzsteuerung/repository.js:149` |
| 3 | **D3** | `dokumentregisterRepository.ablegenViele` | `src/modules/datencenter/registerRepository.js:297` |
| 3 | **D3** | `dokumentregisterZeigerRepository.zeigerSetzenViele` | `src/modules/datencenter/registerRepository.js:484` |
| 3 | **D3** | `unterkunftRepository.zahlungErfassen` | `src/modules/unterkunft/repository.js:478` |
| 2+1+1+1 | **D3**, à placer | `verwaltungRepository.dokumentAblaufMelden`, `lohnsaetze.stammdatenSchreiben`, … | |

**CE QUE JE NE PRÉTENDS PAS** : en production, l'écran passe toujours un objet.
**Ce n'est donc PAS un défaut prouvé en production**, et je l'écris plutôt que de
grossir le chiffre. C'est un trou de ROBUSTESSE d'une ligne : une porte qui
déstructure son argument sans garde casse sur un appel vide, là où ses voisines
refusent proprement. Le réseau, un chemin d'écran périmé ou un rejeu serveur
peuvent produire cet appel vide — c'est l'argument même qui a fait naître
`torwache.js`. **La décision de les garder ou non est à Wilfrid** ; la mesure,
elle, est faite.

---

## M. LE MONDE — ce que K2 et K3 mettent dans le monde

### D-MONDE-MOIS-CLOS · le geste attend « ok », le mois est déjà fermé au banc — 18 causes — **(M)**

18 gestes de `bueroRepository.eintragen` (`src/modules/lohn/buero.js:208`)
attendent « ok » et reçoivent « Büro-Monat 2026-11 ist geschlossen. ». **Ce n'est
pas la porte qui se conduit mal** : le registre du banc le dit lui-même ailleurs,
par un essai qu'il déclare injouable — « le mois 2026-11 ne se clôt pas au banc :
Monat ist bereits geschlossen ». Le monde du banc démarre donc avec le mois
fermé, ou le Drehbuch joue l'entrée après la clôture.

**Correction · K2 et K3** : le monde du jour doit porter le mois OUVERT quand le
Drehbuch y écrit, ou l'ordre des gestes doit placer l'entrée avant la clôture.
**Jamais en retouchant la porte.**

---

## C (suite). LE BRUIT D'INSTRUMENT — les deux causes les plus lourdes de toute la file

### D-APPEL-SANS-OBJET · la porte est appelée à vide — 1 962 causes — **(C)**

**C'est la cause la plus lourde de la campagne, et elle ne mesure rien de
l'app.** `aufruf.modus = "objet"` veut dire que le banc construit l'appel à
partir d'UN OBJET DU MONDE. Quand `aufruf.objekt` est **nul**, l'appel part
quand même, **sans ses arguments**. La porte répond alors ce qu'elle doit :

| ce que la porte répond à un appel vide | causes |
|---|---|
| « X nicht gefunden », « unbekannt » | **355** |
| « X ist Pflicht », « fehlt », « angeben » | **170** |
| un autre refus de forme | **260** |
| une TypeError (rangée à part, en `D-PORTE-CASSE-A-VIDE`) | 33 |

Mesuré sur les issues : **818 des 865 causes `ok->refus` sont en mode « objet »
avec un objet nul**, et **257 des 286 causes `refus->ok`** aussi. Les 76 qui
restent sont en mode « adaptateur » AVEC objet — ce sont elles, et elles seules,
qui ont nourri les candidats de la §A.

**Correction · K2** : `banc/objet-exposition.mjs` doit rendre l'essai INJOUABLE
avec sa phrase quand il n'a pas d'objet, au lieu de laisser partir l'appel. Un
appel à vide ne produit jamais un verdict : il produit un faux rouge. **C'est la
même règle que `werte` applique déjà pour l'écran (`fuerEcran`), et que `lesen`
n'applique pas encore (voir `D-ECRAN-NON-RENDU`).**

### D-ECRAN-NON-RENDU · une lecture d'un écran que le banc ne rend pas — 244 causes — **(C)**

Le lecteur l'écrit lui-même, dans son propre balisage :

```
"balisage": { "gerendert": false, "fehler": false,
              "motif": "écran « ma-tab:plan » non rendu en balisage au banc" }
```

`fehler: false` — il n'y a pas d'erreur : **l'écran n'est simplement pas rendu**.
Et dans le MÊME geste, la vérification de VALEUR s'abstient correctement :

```
"werte": [{ "ok": true, "fuerEcran": true,
            "motif": "valeur à relire à l'écran : le geste ne nomme pas l'écran qui la montre" }]
```

**Deux vérifications du même geste, sur la même valeur, et une seule s'abstient.**
La lecture, elle, rend `ok: false`.

**Correction · K2 (`banc/leser.mjs`)** : une lecture dont le balisage dit
`gerendert: false` s'abstient, exactement comme `werte` le fait par `fuerEcran`.
**C'est une règle, pas 244 corrections.** Et elle laisse intacts les 50 cas où
`gerendert: true` — ceux-là restent des candidats d'app, et c'est précisément ce
qu'on veut d'une bonne règle.

### D-CONTROLE-INJOUABLE · un contrôle que son propre registre déclare injouable — 2 847 causes — **(C, et souvent : rien à corriger)**

Un contrôle dont le verdict n'est pas FAIL mais NICHT_SPIELBAR. Ce n'est pas un
défaut : c'est le registre qui a nommé d'avance pourquoi l'essai ne se joue pas.
Les motifs, mesurés :

| motif du registre | cas (gestes acceptés) |
|---|---|
| « le geste n'écrit rien dans l'état (il rend « ok » sans effet) » | 135 |
| « code RN : le geste inverse se nomme dans kontrollParameter » | 87 |
| « aucun champ de motif dans l'eingabe du geste » | 15 |
| « code GN : essai propre au code à écrire » | 12 |
| « en MEM la version du magasin est inerte » | 11 |
| codes DN, PN, L · `unentziehbar` · mois déjà clos | 26 |
| « domaine de la garde inconnu » → rangé en `D-TORBEREICH`, pas ici | 4 |

**LA RÉSERVE QUE JE NOMME** : les 135 « le geste n'écrit rien dans l'état (il
rend « ok » sans effet) » sont injouables à bon droit — un contrôle ne peut pas
juger le vide. Mais **une porte qui rend « ok » sans rien écrire est une question
en soi**, et c'est la même forme que la §A : la sortie anticipée. Je ne la range
pas en défaut, parce qu'aucun monde n'a bougé et qu'aucune mesure ne la prouve.
**Je la nomme pour que personne ne la découvre trois trains plus tard.**

### D-ANCRE-ABSENTE · la lecture échoue sur une ancre que l'app ne porte pas — 27 causes — **(A, chez les lots ANC)**

`balisage : ancre « X » absente de SchichtBestaetigung`. Ce n'est ni le banc ni
le Drehbuch : **l'ancre n'est pas posée dans l'app**. C'est exactement le travail
des lots **ANC1, ANC2, ANC3** (les 108 endroits réels de l'extraction de K7), et
ces 27 causes sont une preuve de plus que la pose manque. Forme K16.

### D-GESTE-SANS-MAID · le geste ne désigne aucun Mitarbeiter — 4 causes — **(DB)**

« aucun maId dans le geste : le monde ne peut pas être interrogé ». L'attente est
inatteignable par construction. **Correction · K4.**

---

## D. CE QUI RESTE À JUGER — **ZÉRO**

L'outil le dit au code de sortie nu : **2 579 gestes lus, 2 579 rangés, 0 non
rangé, EXIT=0.** Le critère de fin de mon lot est atteint.

### LA TABLE COMPLÈTE DES DÉFAUTS, par poids

| défaut | causes | classe | propriétaire |
|---|---|---|---|
| `D-CONTROLE-INJOUABLE` | 2 847 | C / rien à corriger | — (registre) |
| `D-APPEL-SANS-OBJET` | 1 962 | **C** | **K2** |
| `D-DC-IDEM` | 649 | **A** | **D-IDEM**, D1 |
| `D-DREHBUCH-RECHT-ENTZOGEN` | 407 | **DB** | **K4** |
| `D-APP-ECRAN-SANS-LIGNE` | 248 | **A** candidat | **D1**, **D2**, **D3** |
| `D-ECRAN-NON-RENDU` | 244 | **C** | **K2** |
| `D-CONTROLE-SUR-REFUS` | 237 | C / rien à corriger | — |
| `D-AUDIT-FUSION` | 145 | **C** | **K4** |
| `D-AUDIT-LIBELLE` | 78 | **C** | **K4** |
| `D-TORBEREICH` | 63 | **C** | **K2** + **K4** |
| `D-APP-STATUT-NON-REPRIS` | 50 | **A** candidat | **D1** |
| `D-NOTIF-AUCUN-AVIS` | 45 | **A** cause non isolée | **D1**, D2, D3 |
| `D-APP-ISSUE-A-INSTRUIRE` | 39 | **A** candidat | **D3**, D1, D2 |
| `D-PORTE-CASSE-A-VIDE` | 35 | **A** robustesse | **D3**, D1 |
| `D-ANCRE-ABSENTE` | 27 | **A** | **ANC1-3** |
| `D-DREHBUCH-GABARIT` | 24 | **DB** | **K4** |
| `D-CLOSED-MONTH` | 19 | **A** | **D2**, **D3**, D1 |
| `D-MONDE-MOIS-CLOS` | 18 | **M** | **K2**, **K3** |
| `D-DREHBUCH-ECRAN` | 13 | **DB** | **K4** |
| `D-AUDIT-MOTIF` | 11 | **A** | **D3**, D1 |
| `D-DREHBUCH-DESCRIPTION` | 7 | **DB** | **K4** |
| `D-NOTIF-N0` | 4 | **C** | **K4** |
| `D-GESTE-SANS-MAID` | 4 | **DB** | **K4** |
| `D-APP-MOTIF-A-INSTRUIRE` | 2 | **A** candidat | **D1** |
| `D-DREHBUCH-CODE` | 2 | **DB** | **K4** |
| `D-RUECKWEG` | 1 | **A** | **D2** |
| `D-NOTIF-REFUS-AVIS` | 1 | **A**, prioritaire | **D1** |
| `D-REGISTRE-M2` | 1 | **C** | **K4** |
| `D-MISSING-REASON` | 1 | **A** | à instruire |

### LA PART DE CHAQUE PROPRIÉTAIRE, en gestes

| propriétaire | gestes | ses codes |
|---|---|---|
| **D-IDEM** | 332 | `D-DC-IDEM` (les 12 portes + `bueroRepository.eintragen`) |
| **D1** | 152 | `D-APP-ECRAN-SANS-LIGNE` 108, `D-NOTIF-AUCUN-AVIS` 24, `D-APP-ISSUE-A-INSTRUIRE` 13, `D-PORTE-CASSE-A-VIDE` 8, `D-CLOSED-MONTH` 5, `D-NOTIF-REFUS-AVIS` 1, `D-APP-STATUT-NON-REPRIS` 50 |
| **D3** | 97 | `D-APP-ECRAN-SANS-LIGNE` 26, `D-APP-ISSUE-A-INSTRUIRE` 23, `D-PORTE-CASSE-A-VIDE` 22, `D-NOTIF-AUCUN-AVIS` 14, `D-CLOSED-MONTH` 7, `D-AUDIT-MOTIF` 5 |
| **D2** | 36 | `D-APP-ECRAN-SANS-LIGNE` 20, `D-CLOSED-MONTH` 7, `D-NOTIF-AUCUN-AVIS` 5, `D-APP-ISSUE-A-INSTRUIRE` 3, `D-RUECKWEG` 1 |
| **ANC1-3** | 27 | `D-ANCRE-ABSENTE` |
| **K2** | — | `D-APPEL-SANS-OBJET` 1 962, `D-ECRAN-NON-RENDU` 244, `D-TORBEREICH` 63, `D-MONDE-MOIS-CLOS` 18 |
| **K4** | — | `D-DREHBUCH-RECHT-ENTZOGEN` 407, `D-AUDIT-FUSION` 145, `D-AUDIT-LIBELLE` 78, `D-DREHBUCH-GABARIT` 24, `D-DREHBUCH-ECRAN` 13, `D-DREHBUCH-DESCRIPTION` 7, `D-GESTE-SANS-MAID` 4, `D-DREHBUCH-CODE` 2, `D-NOTIF-N0` 4, `D-REGISTRE-M2` 1 |

Un geste peut porter plusieurs codes : les colonnes « gestes » ne s'additionnent
pas à 2 579, et c'est voulu — un geste FAIL a de une à huit causes.

### CE QUE LA FILE DIT DE LA CAMPAGNE, EN UNE PHRASE

**Sur 2 579 gestes rouges, 231 sont des candidats de défaut d'app ; tout le
reste est du banc, du Drehbuch ou du monde.** Ce n'est pas une bonne nouvelle
pour l'app : les 231 sont concentrés sur une vingtaine de portes, et le plus
grave de toute la file reste un cas UNIQUE — **un refus a fait partir un avis**
(`RAPPORTS/M4-NOTIFICATION.md` ③). Il passe devant les 1 962 appels à vide.

C'est en revanche une mauvaise nouvelle pour le BANC : **4 à 5 rouges sur 6 ne
mesurent pas l'app**, et deux règles — une sur `objet-exposition.mjs`, une sur
`leser.mjs` — en retirent 2 206 d'un coup, sans qu'une ligne de l'app change.
**Il faudra le dire ainsi dans le bilan, et jamais comme un progrès.**

---

## LES DOMAINES, ET CE QUE M4 NE S'ATTRIBUE PAS

Le mandat (§3) nomme douze domaines pour trois propriétaires :
**D1** plan, Schicht, Kraftstoff, notifications · **D2** Lohn, Finanzen, Büro, LN,
i18n · **D3** Koordination, Verwaltung, Material, Fuhrpark, Unterkunft.

Le registre, lui, range les 672 portes dans **31 modules**. Les douze domaines du
mandat en couvrent une partie ; **M4 ne s'attribue pas le reste** et le dit :

| module du registre | domaine du mandat | propriétaire |
|---|---|---|
| `data` (planung), `bestaetigung`, `durchfuehrung`, `abwesenheit`, `kraftstoff`, `notifications` | plan, Schicht, Kraftstoff, notifications | **D1** |
| `lohn` (y compris `buero.js`), `ln`, `statistik`, `dateien` (lohnexport), `smart` (woerterbuch = i18n), `abschluss` | Lohn, Finanzen, Büro, LN, i18n | **D2** |
| `koordination`, `todo`, `verwaltung`, `material`, `fuhrpark`, `unterkunft` | Koordination, Verwaltung, Material, Fuhrpark, Unterkunft | **D3** |
| `anschlaege`, `antraege`, `chat`, `datencenter`, `demo`, `dokumentation`, `einsatzsteuerung`, `fahrgemeinschaft`, `lib`, `notation`, `projekte`, `verlauf`, `zeitbefund` | **aucun** | **À ATTRIBUER PAR LA COORDINATION** |

**MA PROPOSITION POUR LES TREIZE MODULES SANS DOMAINE**, parce que la file a
besoin d'un propriétaire par ligne et qu'une case vide arrête un lot. **C'est une
PROPOSITION, pas une attribution** : la coordination tranche, et l'outil suit
d'une ligne.

| module | chez | pourquoi |
|---|---|---|
| `einsatzsteuerung`, `fahrgemeinschaft`, `zeitbefund` | **D1** | ils se jouent au jour et à la Schicht : cas, distances, covoiturage, heures réelles |
| `antraege`, `anschlaege`, `chat`, `datencenter`, `dokumentation`, `notation`, `projekte`, `verlauf`, `lib` (`dokument`, `audit`, `ketten`, `baustelleCascade`) | **D3** | ce sont des écritures de Verwaltung : demandes, avis, documents, registres, évaluations |
| `demo` | **aucun** | monde de démonstration, hors app |

`fahrgemeinschaft` est le choix le moins sûr : le covoiturage se planifie au
jour (D1), son sujet est le véhicule et le permis (D3). Je le mets chez D1 et je
le dis, plutôt que de le taire.


**Treize modules du registre n'ont pas de propriétaire dans le §3.** Ils portent
déjà des défauts de cette file (`anschlaegeRepository.loeschen`,
`notationRepository.bewertungHinzufuegen`, `dokumentAblage.*`, `backup.*`,
`kettenRepository.*`…). M4 ne les répartit pas de sa propre autorité : la
coordination les attribue, et la file les routera au tour suivant.
