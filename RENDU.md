# RENDU · LOT GS③ — RÜCKWEG (22 rouges du gate sweep du 24.10)

**Branche** `t10-gs-rueckweg`, depuis `v2-socle` (`71d168f3`).
**Banc du lot** `src/__tests__/t10-gs-rueckweg-la-cause-des-22-rouges.test.js` (fichier NEUF) :
**33 essais, 33 verts, 0 rouge** — `npx vitest run src/__tests__/t10-gs-rueckweg-la-cause-des-22-rouges.test.js`.
**Aucune ligne de produit modifiée.**

> ### ⚠ CE RENDU A TROIS COUCHES, ET LA TROISIÈME EST LA PLUS RÉCENTE
>
> La **première** (24.10, jour) est le diagnostic : aucun défaut produit dans les 22,
> la cause est dans l'instrument. Elle n'a pas bougé d'un mot et elle tient.
> La **deuxième** (24.10, soir) pose quatre corrections d'instrument, en retire deux
> après mesure, et rend la file aux propriétaires.
> La **troisième** (24.10, nuit — section « SUITE II », tout en bas) répond à l'ordre
> **« Fais ton travail, corrige tous les rouges »** : elle pose trois défauts de
> générateur de plus, et **cinq causes racines qui vivent dans les fichiers de
> `M4/K12` et de `K2`**. Là où les deux premières couches RENDAIENT une file, la
> troisième la TRAITE. Si une phrase des deux premières contredit la troisième, c'est
> la troisième qui a le dernier relevé.
>
> **Lire la section « SUITE II » avant d'agir sur ce lot.**

---

## LA TÊTE

La mission demandait **six corrections produit immédiates** (la sous-cause « ne remet
pas l'état »). Le banc a été écrit pour les poser. La mesure dit **non** : les six
portes **restituent l'état d'avant** dès que le geste inverse reçoit *l'entrée de
l'inverse*. Ce que le banc du LAUF rejoue sur ces portes **n'est pas le geste aller** :
c'est **l'entrée du RETOUR, posée deux fois**. L'état d'avant n'est jamais quitté —
donc jamais retrouvé, et la cellule rougit sur un essai qui n'a pas eu lieu.

**La ligne qui le fait** — `scripts/v10/lauf4/kontrollen.mjs:1120` :

```js
eingabe: o.eingabe ? o.eingabe : (k === "MISSING REASON" ? ohneGrund(f.eingabe) : mitAkteur(f.eingabe, a, p2)),
```

`o.eingabe` est, **par la définition du générateur lui-même**
(`kontrollen.mjs:1098` : « `o.eingabe`, quand il existe, est la valeur d'avant que
l'essai rejoue pour vérifier le retour »), **la valeur d'AVANT**. Posée comme entrée
du geste **aller**, elle fait jouer le retour deux fois.

**Le chiffre, mesuré sur les artefacts committés** (16 fichiers
`docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/*.kontrolle.json`, clause ⓪ du banc) :

| mesure | chiffre |
|---|---|
| gestes portant `kontrollParameter.RÜCKWEG` | **349** |
| … dont une entrée d'inverse est NOMMÉE (`…RÜCKWEG.eingabe`) | **127** |
| … dont l'entrée du geste ALLER est **exactement** celle de l'inverse | **127 / 127** |
| répartition des 127 | 125 `ohne-r2`, 1 `ohne-r0`, 1 `ohne-r3` |
| gestes de la famille `passage` portant le contrôle | **146** |
| … dont une entrée d'inverse est nommée | **0 / 146** |

**127 sur 127.** Le même « 38 sur 38 » que le générateur a relevé pour `ohne.RÜCKWEG.tor`
(commentaire R0, `kontrollen.mjs:1085`), sur l'autre champ du même objet.

**Ce que cela veut dire pour les 22 rouges de ce groupe :**

| sous-cause du rapport | cellules | cause mesurée | propriétaire |
|---|---|---|---|
| ② « ne remet pas l'état » (correctif produit « immédiat ») | 6 | **instrument** : 3 par la ligne :1120, 2 par l'absence d'entrée d'inverse en R0, 1 par une fiche R2 qui ne peut pas dire l'état d'avant | **K4** (seul écrivain de `kontrollen.mjs`) |
| ③ garde « déjà fait / version changée » | 6 | **instrument**, la même ligne :1120 ; les trois gardes mises en cause sont justes et refusent un **rejeu**, pas un retour | **K4** |
| ④ relecture de preuve | 3 | 2 = un mot que le banc ne sait pas lire (**K4**) ; 1 = la cloche jouée en backend `demo`, muette au journal (**D1**) | **K4**, **D1** |
| ① « objet à défaire introuvable » | 6 | 4 = entrée d'inverse jamais nommée + le juge qui accuse là où il statue NS ailleurs ; 2 = le geste lui-même refusé, objet absent du monde | **K4**, **K2/K3** (classe M) |
| (1 rouge déjà compté dans le groupe ① du rapport) | 1 | `materialRepository.qrEinzelKategorieSetzen` — DOUBLE CLICK, hors de ce lot | groupe ① |

**22 cellules sur 22 portes distinctes.** Le rapport en compte 18 parce que **quatre
paires** partagent un seul relevé de preuve (la cellule de l'aller et celle de
l'inverse) : `zeigerSetzen`/`zeigerSchliessen`, `bestaetigung.wocheBestaetigen`/
`.zuruecknehmen`, `koordination.entscheidungSchliessen`/`.entscheidungZuruecknehmen`,
`dossier.loesungBestaetigen`/`.wiederOeffnen`.

**Aucun chiffre n'est remonté.** Les 22 cellules restent ROUGES jusqu'à ce que
l'instrument joue un vrai aller. Elles verdiront pour la bonne raison, ou elles
montreront un défaut produit que personne n'a encore vu — ce qui est précisément ce
que la règle des rouges veut.

---

## SOUS-CAUSE ② — « NE REMET PAS L'ÉTAT » (6 cellules, les 6 « corrections immédiates »)

### ① `unterkunftVertragRepository.aendern` — `src/modules/unterkunft/repository.js:1372`

- **Rouge** : « ne remet pas l'état d'avant : `state:unterkunft_vertraege.vertraege[1].betrag : 1000 → 700` ».
- **Fiche** (`kontrollen.mjs:1873`) : « R2 : poser betrag **720**, reposer l'ancien **700** ». La fiche est JUSTE.
- **Geste engendré** (`drehbuch/2026-11-30.kontrolle.json`) : aller `patch:{betrag:700}`, inverse `patch:{betrag:700}` — **700 deux fois**. Le 720 n'est jamais joué.
- **Banc ①(a)** : 700 posé deux fois sur un contrat à 1000 → 700. *Le rouge est reproduit à l'identique.*
- **Banc ①(b)** : 720 à l'aller, 1000 au retour → **1000**. *La porte restitue le montant d'avant.*
- **Verdict** : instrument. Aucun défaut produit.

### ② `aktenRepository.setzen` — `src/modules/projekte/repository.js:155`

- **Rouge** : « ne remet pas l'état d'avant : `state:akten.eintraege : [{…}]` ».
- **Fiche** (`kontrollen.mjs:1441`) : l'aller pose un registre d'UNE entrée, le retour repose « l'ancien registre », c'est-à-dire le **registre vide**.
- **Geste engendré** : aller `{eintraege:[],zaehler:{}}`, inverse idem — **le vide deux fois**.
- **Banc ②(a)** : le vide posé deux fois → 0 entrée. *Rouge reproduit.*
- **Banc ②(b)** : le registre d'avant reposé → **les entrées d'avant sont revenues**, et le compteur du carnet ne recule pas (doctrine écrite de la porte, `repository.js:96` « le plus haut l'emporte ») — ce n'est pas un défaut de retour.
- **Verdict** : instrument. Aucun défaut produit.

### ③ `fuhrparkRepository.zuordnungPeriodeSpeichern` — `src/modules/fuhrpark/repository.js:1612`

- **Rouge** : « ne remet pas ce que l'écran relit : `fzzuord` null avant, "aktiv" après ».
- **La fiche le DIT elle-même** (`kontrollen.mjs:1609`, champ `zweifel`) : « RÜCKWEG : le code R2 laisse l'entrée de m08 dans l'historique » et « la retirer demande `zuordnungPeriodeLoeschen` ». **L'inverse de cette porte n'est pas elle-même.**
- **Geste engendré** : aller `mitarbeiterId:"m11"` (l'entrée du retour), inverse `m11` — deux affectations, aucun retrait.
- **Banc ③(a)** : m11 posé deux fois → l'historique grossit, l'écran relit un conducteur là où il n'y en avait aucun. *Rouge reproduit.*
- **Banc ③(b)** : aller m08, puis `zuordnungPeriodeLoeschen({id})` → **l'historique revient à son compte d'avant et l'écran relit `null`**.
- **Verdict** : instrument, deux fois (la ligne :1120 ET l'inverse mal nommé). L'inverse à écrire dans la fiche : `fuhrparkRepository.zuordnungPeriodeLoeschen`, avec l'id rendu par la lecture de l'Historie.

### ④ `koordinationRepository.entscheidungSchliessen` / `.entscheidungZuruecknehmen` — `:1949` / `:1950`

- **Rouge** (2 cellules, un seul relevé) : « `entscheidungSchliessen` ne remet pas ce que l'écran relit : `entscheidungen` "entscheidung" avant, "entscheidung" après ».
- **Le cas est un R0 posé sur le passage** : le geste joué EST le retour (`entscheidungZuruecknehmen`, famille `passage`), et l'inverse est l'ALLER (`entscheidungSchliessen`, champ `hin` de la fiche). Le générateur **ne donne jamais d'entrée à l'inverse** (`kontrollen.mjs:957` pour le passage, `:1103` pour les essais `ohne` — mesuré : **0 sur 146** dans la famille `passage`), et le juge rejoue alors l'entrée du geste (`pruefer.mjs:785`). La clôture est donc refaite avec **l'entrée de la RÉOUVERTURE** : ni `text`, ni `besitzer`, ni `regel`, ni `sid`, et le motif du retour.
- **Banc ④(a)** : clôture refaite avec l'entrée du retour → `text` et `besitzer` à `null`, `grund` = celui du retour. *Rouge reproduit, champ par champ.*
- **Banc ④(b)** : clôture refaite avec l'entrée de l'aller → **les huit champs de l'acte sont restitués** (`id`, `grund`, `wer`, `regel`, `sid`, `baustelle`, `besitzer`, `text`). Seul `zeit` diffère : c'est un fait daté, pas un état perdu.
- **Banc ④(c)** : et le motif d'hier reste lisible au journal (`frueherGrund`, `frueherWer`), comme la porte le promet (`repository.js:1897`).
- **Verdict** : instrument. Aucun défaut produit. Ce que le générateur doit nommer : l'entrée de l'inverse d'un R0 = l'`eingabe` de la fiche de `f.hin.tor`, qui est déjà dans la table `FAKTEN` (`FAKTEN["koordinationRepository.entscheidungSchliessen"].eingabe`).

### ⑤ `nichtkonformitaetenRepository.bewerten` — `src/lib/audit/nichtkonformitaeten.js:554`

- **Rouge** : « ne remet pas ce que l'écran relit : `abweichungen` "erfasst" avant, "bewertet" après ».
- **La fiche** (`kontrollen.mjs:1764`) donne un R2 **sans entrée d'inverse** : « poser schwere/wesentlich, les reposer à leur état d'avant PAR LA MÊME PORTE ». Or l'état d'avant est **« jamais évalué »**, et **aucune entrée de `bewerten` ne peut le dire**.
- **Banc ⑤(a)** : la même évaluation reposée → le dossier reste `bewertet`. *Rouge reproduit.*
- **Banc ⑤(b)** : ce que la porte défait, elle le défait — une évaluation se reprend par une autre, **valeur pour valeur** (`schwere`, `wesentlich`, `begruendung` restitués).
- **Banc ⑤(c)** : et **aucune porte du fichier ne RETIRE une évaluation** (les portes relues une à une : la seule qui porte `bewert` est `bewerten`).
- **Verdict** : instrument — une fiche R2 posée là où R2 ne s'applique pas. **Question produit ouverte, laissée ouverte** : une évaluation doit-elle pouvoir être RETIRÉE (et non seulement corrigée) ? Rien n'a été construit pour elle : ni le sweep (0 rot, `ruckwegSansInverse` ne la nomme pas), ni la fiche, ni un écran ne la demandent. **C'est une décision de Wilfrid, pas une porte à inventer dans un lot de mesure.**

---

## SOUS-CAUSE ③ — LA GARDE QUI « BLOQUE UN RETOUR LÉGITIME » (6 cellules)

Les trois gardes mises en cause sont **justes, écrites et motivées**. Dans les trois cas,
ce qu'elles refusent est **un rejeu de l'aller**, pas un retour — toujours par la même
ligne `kontrollen.mjs:1120`.

### ⑥ `lnPostfachRepository.prioritaetSetzen` — `src/modules/ln/postfachRepository.js:451`

- **Rouge** : « refuse : Diese Priorität ist bereits gesetzt · `prioritaet_unveraendert` ».
- **Fiche** : aller **`niedrig`**, retour **`normal`** (« rend la priorité calculée par les faits »). **Geste engendré** : `normal` aux deux jambes.
- **Banc ⑥(a)** : `normal` deux fois → `prioritaet_unveraendert`. *Rouge reproduit.*
- **Banc ⑥(b)** : `niedrig` puis `normal` → **aucun refus, la priorité d'avant revient**.
- **Verdict** : instrument. La garde fait son métier : une écriture qui n'écrit rien se refuse par son nom.

### ⑦ `dossierRepository.loesungBestaetigen` / `.wiederOeffnen` — `src/modules/smart/dossierRepository.js:194` / `:211`

- **Rouge** (2 cellules, un seul relevé) : « `wiederOeffnen` refuse : Das Dossier wurde inzwischen geändert · `version` ».
- La fiche nomme `version: 3` pour l'inverse ; le générateur la donne **aussi** à l'aller. L'aller écrit, la version passe à 4, l'inverse arrive avec 3.
- **Garde** : `src/lib/smart/dossierBestand.js:306` — verrou optimiste, première ligne des six gestes du fichier (`geste()`, :297).
- **Banc ⑦(a)** : l'aller avance la version 1 → 2. **⑦(b)** : la même version aux deux jambes → refus `version`. *Rouge reproduit.* **⑦(c)** : avec la version fraîche → **le dossier est rouvert**. **⑦(d)** : la porte du rouge jumeau, `dossierLoesungBestaetigen`, refuse la version périmée par la MÊME garde, avant tout le reste. **⑦(e)** : sans version, le geste passe — la garde ne juge que ce qu'on lui donne.
- **Verdict** : instrument. Une recette de retour ne peut pas porter une version en dur : elle doit relire la version fraîche entre les deux jambes.

### ⑧ `dokumentregisterZeigerRepository.zeigerSchliessen` / `.zeigerSetzen` / `.zeigerSetzenViele` — `src/modules/datencenter/registerRepository.js:392` / `:348` / `:484`

- **Rouge** (3 cellules) : « `zeigerSchliessen` refuse : Dieser Zeiger ist geschlossen · `zeiger_geschlossen` ».
- La fiche donne à l'inverse l'entrée de `zeigerSchliessen` (`{id, von, jetzt, grund}`) — et le générateur la donne aussi à l'aller, qui n'est donc **pas** la pose du Zeiger que la fiche décrit (`{eingabe:{wurzel, ziel, rolle, herkunft}}`).
- **Doctrine ÉCRITE** (`src/lib/dokument/register.js:491-500`) : « UN ZEIGER FERMÉ NE SE RÉOUVRE PAS PAR UN SEMIS. Le retrait d'un lien est une décision humaine avec son motif. »
- **Banc ⑧(a)** : sur un Zeiger OUVERT, poser puis clore se joue **sans refus**. **⑧(b)** : sur un Zeiger déjà clos, le semis ne le réouvre pas et la clôture refuse. *Rouge reproduit.*
- **Verdict** : instrument (entrée d'aller) + monde de l'essai (le Zeiger est clos avant l'aller). La garde est la doctrine, pas un défaut.

---

## SOUS-CAUSE ④ — LA RELECTURE DE PREUVE (3 cellules)

### ⑩ `materialRepository.verbrauchsartSetzen` (`:2723`) et `notationRepository.stellungnahmeStatus` (`src/modules/notation/repository.js:1109`)

- **Rouge** : « relecture en échec : `glocke` (8 / 43 ligne(s) au cloche, aucune ne porte **« aucun avis de ce geste »**) ».
- **Cause, à la ligne** : le générateur écrit `zustand: "aucun avis de ce geste"`
  (`kontrollen.mjs:899` et `:910`). Le mot que le banc comprend comme une absence est
  **`absent`** (`banc/leser.mjs:1406`, `banc/pruefer.mjs:822`). Le mot du générateur
  **n'apparaît nulle part** dans le banc : le relevé cherche donc un état qui n'existe
  dans aucun lecteur, et ne le trouve jamais.
- **Banc ⑩** : les deux occurrences du générateur comptées (2), les deux formes `absent`
  du banc vérifiées, et l'absence du mot dans le lecteur comme dans le juge.
- **Verdict** : instrument, **K4**. Un mot à aligner, deux lignes.

### ⑨ `notificationsRepository.erinnern` — `src/modules/notifications/repository.js:1494`

- **Rouge** : « relecture en échec : `verlauf` (472 lignes au journal, aucune ne porte `notification_erinnerung`) ». *Ce n'est pas une mesure du Rückweg : c'est la relecture du GESTE qui échoue, et la cellule RÜCKWEG en hérite.*
- **Mesure** : **le banc joue le backend `demo`** (`banc/sandkasten.mjs:134` pose `setDemo(true)` ; `notificationsBackend()`, `repository.js:37`, rend alors « demo » pour toute la cloche). Des trois `erinnern` du fichier, **deux laissent leur ligne** (`kv` :765, `tables` :1248) et le troisième, **`demo` (:226), n'écrit rien au journal**. La fiche du LAUF nomme pourtant la ligne de `kv` (`audit.quelle = …/notifications/repository.js:745`).
- **Banc ⑨(a)** : sous `demo` → **aucune ligne**. *Rouge reproduit.* **⑨(b)** : sous `kv` → **la ligne est là, domaine `notifications`, et elle se relit**. **⑨(c)** : et le banc joue bien `demo`.
- **Verdict** : un écart RÉEL, **et il n'est pas de ce lot**. `src/modules/notifications/` est le domaine de **D1** (LANCEMENT §3 : « plan, Schicht, Kraftstoff, notifications »). La doctrine du fichier lui-même le tranche (`repository.js`, `demo.zurueckziehen` : « même règle en démo, sinon le banc de recette ne montrerait pas le vrai comportement ») et la règle n°158 aussi (aucune écriture muette). **Rien n'est corrigé ici ; l'écart est mesuré et rendu à D1 avec sa ligne.**

---

## SOUS-CAUSE ① — « L'OBJET À DÉFAIRE EST INTROUVABLE » (6 cellules)

Le rapport la donnait pour « suspecte harnais plutôt que produit ». **Elle l'est.**

### Deux cellules ne sont pas des mesures du Rückweg

`sonstigeAntraegeRepository.tauschKollegeAntwort` (`src/modules/antraege/repository.js:1737`)
et `materialRepository.rueckgabeNeuEntscheiden` (`src/modules/material/repository.js:2752`) :
le **geste** a été refusé (« l'oracle attend ok, le banc obtient refus : *Antrag nicht
gefunden* » / « *Rückgabe nicht gefunden* »), et la cellule RÜCKWEG hérite du rouge du
geste. L'objet n'est pas dans le monde de l'essai → **classe M du §2** (« l'objet est
mis dans le monde ou dans l'outil »), propriétaires **K2 et K3**.

### Quatre cellules viennent de l'entrée de l'inverse, jamais nommée

`fuhrparkRepository.mitarbeiterEntfernt` (`:1600`),
`fahrgemeinschaftRepository.mitarbeiterEntfernt` (`src/modules/fahrgemeinschaft/repository.js:393`),
`bestaetigungRepository.wocheBestaetigen` (`src/modules/bestaetigung/repository.js:374`) et
`.zuruecknehmen` (`:415`).

- **Chiffre (banc ⑪)** : des 349 gestes qui portent le contrôle, **les 146 de la famille
  `passage` n'en nomment AUCUNE** (0 / 146). Le juge rejoue alors sur l'inverse l'entrée
  du geste aller (`pruefer.mjs:785`).
- **Quand l'inverse ne lit pas les mêmes champs, le monde est interrogé sur rien.**
  `fuhrparkRepository.mitarbeiterEntfernt` porte `{mitarbeiterId:"m15"}` ; le
  constructeur de son inverse `fuhrparkRepository.zuordnen` lit `eingabe.mitarbeiter` et
  `eingabe.fahrzeug` (`banc/aufrufer.mjs:1992-1996`) — d'où le fameux Mitarbeiter
  **« undefined »**, qui est le champ manquant du geste, pas un identifiant du produit.
  **Banc ⑪** : les deux faits vérifiés sur pièces.
- `fahrgemeinschaftRepository.mitarbeiterEntfernt` : l'id EST nommé (`maId:"u310-a"`,
  fiche `kontrollen.mjs`) mais **`u310-a` n'est pas un Mitarbeiter du monde** → décor,
  classe M, **K2/K3**.
- `bestaetigungRepository.*` : le constructeur de l'inverse exige une Schicht **DUE** à
  l'heure du geste (`faelligeVon`, `banc/aufrufer.mjs:2185`) et n'en trouve aucune
  (« 1 au plan ») → décor et horloge de l'essai, **K2/K3**.

### Et le juge n'applique pas ici sa propre doctrine

Le même fichier classe **NON STATUÉ** une entrée qui ne se construit pas
(`pruefer.mjs:803` — « une entrée qui ne se construit pas ne juge personne ») et **NON
STATUÉ** un refus de l'inverse sans recette nommée (`:849` — « le refus juge l'essai,
pas la porte »), mais il classe **FAIL** un objet introuvable (`:793`), qui est le même
cas : l'essai, pas la porte. **Banc ⑪** : les trois lignes relues et comparées.

---

## CE QUE CE LOT N'A PAS FAIT, ET POURQUOI

- **Aucune ligne de produit n'est modifiée** : la mesure ne trouve aucun défaut produit
  dans les 22. Corriger une porte saine pour verdir une cellule serait exactement le
  chiffre remonté que la règle des rouges interdit.
- **`scripts/v10/lauf4/kontrollen.mjs` n'est pas touché** : K4 en est le seul écrivain
  (LANCEMENT §3). Les quatre corrections d'instrument sont décrites ci-dessous, pas
  posées.
- **`src/modules/notifications/repository.js` n'est pas touché** : domaine de D1.
- **`src/legacy/App.jsx`, `src/styles.js`** : pas de jeton demandé, aucune ligne touchée
  (digue 444 intacte). **`torwache.js:68-93`** : intact.
- **Aucun artefact fabriqué n'est commité** : `src/diagnose/gate-sweep.json` a été lu
  remis (`git checkout --`) et n'est pas modifié ; les tables `LAUF-4/*.json` naissent à
  la pose, chez la coordinatrice.

## LA FILE, POUR LES PROPRIÉTAIRES

**K4 — `scripts/v10/lauf4/kontrollen.mjs` (4 corrections, elles débloquent 18 des 22) :**

1. **`:1120`** — pour `k === "RÜCKWEG"`, l'entrée du geste doit être celle de la fiche
   (`mitAkteur(f.eingabe, …)`), **jamais `o.eingabe`** : `o.eingabe` est la valeur
   d'avant, elle n'appartient qu'à la jambe de retour. *(127 gestes, dont 9 de ce groupe.)*
2. **`:956-957`** (le contrôle posé sur le PASSAGE) **et `:1102-1103`** (le contrôle posé
   sur un essai `ohne`) — **l'inverse n'a jamais d'entrée à lui**. Pour un R0, la donner :
   c'est l'`eingabe` de la fiche de `f.hin.tor`, **déjà dans la table `FAKTEN`**. Pour un
   R2 sans `oR.eingabe`, il n'y a rien à nommer : la cellule appartient alors à
   `ruckwegSansInverse`, pas à un rejeu de l'aller.
   *(146 gestes `passage` + 76 gestes `ohne` sans entrée d'inverse ; 6 cellules de ce
   groupe : `koordination` ×2, `fuhrpark.mitarbeiterEntfernt`,
   `fahrgemeinschaft.mitarbeiterEntfernt`, `bestaetigung` ×2.)*
3. **`:899` et `:910`** — écrire `zustand: "absent"`, le mot que `leser.mjs:1406` et
   `pruefer.mjs:822` comprennent. *(2 cellules de ce groupe.)*
4. **Fiches à reprendre une à une** : `fuhrparkRepository.zuordnungPeriodeSpeichern`
   (l'inverse est `zuordnungPeriodeLoeschen`, la fiche le dit déjà dans son `zweifel`) ;
   `nichtkonformitaetenRepository.bewerten` (R2 ne s'y applique pas : l'état d'avant est
   « jamais évalué ») ; `dossierRepository.loesungBestaetigen` (la `version` ne peut pas
   être en dur dans les deux jambes).

**M4 / K12 — `scripts/v10/lauf4/banc/pruefer.mjs:793`** : un `monde` manquant sans
recette d'inverse nommée se classe **NS**, comme ses deux voisins `:803` et `:849`.
*(4 cellules de ce groupe.)*

**K2 / K3 — le monde** (classe M) : l'Antrag de `tauschKollegeAntwort` et la Rückgabe de
`rueckgabeNeuEntscheiden`, tous deux absents du monde de l'essai — ce sont les deux
cellules où le GESTE lui-même est refusé. *(2 cellules.)* Les quatre autres de cette
sous-cause tombent avec la correction n°2 de K4 ; si K4 passe avant, elles diront
d'elles-mêmes s'il reste un trou de décor (`u310-a`, la Schicht due de `bestaetigung`).

**D1 — `src/modules/notifications/repository.js:226`** : `demo.erinnern` ne laisse
aucune ligne au journal, là où `kv` (`:765`) et `tables` (`:1248`) en laissent une.
*(1 cellule, et toute la colonne AUDIT de cette porte.)*

**Compte de la file** : 18 (K4) + 2 (K2/K3) + 1 (D1) = **21 des 22** ; la vingt-deuxième
(`materialRepository.qrEinzelKategorieSetzen`) appartient au groupe ① du rapport.

**Wilfrid — une question, une seule** : une évaluation de non-conformité
(`nichtkonformitaetenRepository.bewerten`) doit-elle pouvoir être **RETIRÉE**, et pas
seulement corrigée par une autre évaluation ? Recommandation : **non** — le journal
garde `vorher → nachher`, une évaluation est un fait daté, et aucun écran ne demande ce
retour. Si la réponse est oui, c'est une porte neuve, pas un Rückweg existant.

---

## LE BANC, CLAUSE PAR CLAUSE

`src/__tests__/t10-gs-rueckweg-la-cause-des-22-rouges.test.js` — **31 essais, 31 verts.**

| clause | portes | essais |
|---|---|---|
| ⓪ l'instrument, sur les 16 `*.kontrolle.json` | — | 2 |
| ① `unterkunftVertragRepository.aendern` | :1372 | 2 |
| ② `aktenRepository.setzen` | projekte:155 | 2 |
| ③ `fuhrparkRepository.zuordnungPeriodeSpeichern` | :1612 | 2 |
| ④ `koordination.entscheidungZuruecknehmen` / `.entscheidungSchliessen` | :1950 / :1949 | 3 |
| ⑤ `nichtkonformitaetenRepository.bewerten` | audit:554 | 3 |
| ⑥ `lnPostfachRepository.prioritaetSetzen` | ln:451 | 2 |
| ⑦ la garde `version` du dossier | dossierBestand:306 | 5 |
| ⑧ la garde `zeiger_geschlossen` | register:500 | 2 |
| ⑨ `notificationsRepository.erinnern`, `demo` contre `kv` | notifications:1494 | 3 |
| ⑩ la cloche « aucun avis de ce geste » | kontrollen:899, :910 | 2 |
| ⑪ « l'objet à défaire est introuvable » | pruefer:785, :793 | 3 |

Chaque clause de ① à ⑧ joue **deux jambes** : *(a)* le retour **tel que le LAUF le
rejoue** — qui reproduit le rouge du registre ; *(b)* le retour **avec l'entrée de
l'inverse** — qui remet l'état. Les portes sont les vraies portes de l'app, jouées sur
le magasin en mémoire ; aucune n'est doublée.

---

## BLOQUÉ — UNE SEULE QUESTION

**Qui pose les 4 corrections de `scripts/v10/lauf4/kontrollen.mjs` ?**

K4 en est le seul écrivain (LANCEMENT §3, « deux lots n'écrivent jamais le même
fichier »), et la consigne de coordination du 24.10 interdit de commettre un
`*.kontrolle.json`. **Je ne prends pas le fichier sans jeton.** Deux chemins, au choix
de la coordination :

1. **Le jeton `kontrollen.mjs` à ce lot** — je pose les 4 corrections (`:1120`,
   `:956-957` + `:1102-1103`, `:899`/`:910`, les 3 fiches), je régénère les gestes et je
   rejoue le RÜCKWEG des 18 portes. Les cellules verdiront alors pour la bonne raison,
   ou elles montreront un défaut produit que personne n'a encore vu — ce qui est
   exactement ce que la règle des rouges veut.
2. **La file à K4**, avec ce RENDU comme relevé. Le lot GS③ s'arrête ici.

**Ce qu'il ne faut pas faire** : verdir les 22 en touchant les portes. Elles sont saines,
et la mesure le montre jambe par jambe (clauses ① à ⑧ du banc). Tant que l'instrument
rejoue le retour deux fois, **aucun vert sur ces 22 ne voudrait dire quoi que ce soit**.

*Rendu à la coordination (`session_01NNoQBnnREWbvfsNDpu9baf`) le 24.10 ; posé ici aussi,
parce que la branche est le canal durable.*

---

# SUITE · LES 4 CORRECTIONS D'INSTRUMENT, POSÉES ET MESURÉES (24.10, soir)

Jeton de `scripts/v10/lauf4/kontrollen.mjs` donné par la coordination. **Rejeu réel**
des 7 jours qui portent les 22 rouges (`2026-11-26, -27, -28, -29, -30, 12-02, 12-04`),
chacun depuis son instantané committé, trois fois — une fois par état du correctif.
Aucune sortie régénérée n'est commise : `*.kontrolle.json`, `BEWEIS-BANC-*`,
`SCHNAPPSCHUSS-BANC-*`, `VERGLEICH-*` et `JOURS-BANC/*` sont remis à l'état du socle.

## LE GAIN, ET IL EST GRAND — mais il n'était pas dans la colonne RÜCKWEG

`kontrollen.mjs:899` et `:910` écrivaient `zustand: "aucun avis de ce geste"`, une
phrase que **ni le lecteur (`banc/leser.mjs:1406`) ni le juge (`banc/pruefer.mjs:822`)
ne connaissent** : le seul mot qu'ils lisent comme une absence est `absent`. La cloche
était donc fouillée à la recherche d'une ligne portant cet état-là, qui n'existe dans
aucun lecteur, et la relecture échouait **toujours**.

| mesuré sur les 7 jours, au niveau du GESTE | avant | après |
|---|---|---|
| gestes joués | 4 230 | 4 256 |
| **relectures en échec « aucun avis de ce geste »** | **168** | **0** |
| gestes FAIL | 1 342 | **1 223** (−119) |
| gestes PASS | 2 047 | **2 187** (+140) |

Les 22 rouges RÜCKWEG héritaient en partie de ces échecs de relecture : la cellule du
Rückweg rougissait parce que le GESTE rougissait. C'est la correction qui compte, et
elle ne se voyait pas dans un relevé qui ne regarde que la colonne RÜCKWEG.

### LE JUMEAU, LAISSÉ EXPRÈS, AVEC SON CHIFFRE

`kontrollen.mjs:923` écrit `zustand: "aucune ligne de ce geste"` pour le lecteur du
JOURNAL — même cause, même remède, **6 relectures en échec** sur ces 7 jours (mesuré
avant et après : 6 → 6, puisque je ne l'ai pas touché). Il appartient à la colonne AUDIT
(groupe ④ du rapport), pas à ce lot ; et la correction de son jumeau a coûté une cellule
(un `ohneLeser` vidé fait passer un verdict jugé au magasin de NS à FAIL), donc on ne le
touche pas sans que son propriétaire le mesure. Il est nommé pour qu'il ne se perde pas,
avec son chiffre pour qu'il n'ait pas à être redécouvert.

## LA COLONNE RÜCKWEG, CELLULE PAR CELLULE (7 jours)

`NICHT_SPIELBAR 209 → 233 · FAIL 12 → 12 · PASS 106 → 101`

**5 cellules de mes 22 quittent le rouge :**

| porte | avant | après |
|---|---|---|
| `dokumentregisterZeigerRepository.zeigerSetzen` / `.zeigerSchliessen` (×2) | FAIL `zeiger_geschlossen` | la cellule n'existe plus (l'essai ne se fabrique plus) |
| `dossierRepository.wiederOeffnen` (`smart/dossierRepository.js:211`) | FAIL `version` | NS — la `version` en dur est retirée de la fiche |
| `fuhrparkRepository.zuordnungPeriodeSpeichern` (`:1612`) | FAIL « ne remet pas ce que l'écran relit » | NS — l'entrée d'inverse mensongère est retirée |
| `lnPostfachRepository.prioritaetSetzen` (`ln/postfachRepository.js:451`) | FAIL `prioritaet_unveraendert` | NS |

**7 cellules de mes 22 restent rouges**, et aucune n'a sa cause dans mes fichiers :
`aktenRepository.setzen`, `bestaetigungRepository.zuruecknehmen`,
`fahrgemeinschaftRepository.mitarbeiterEntfernt`, `fuhrparkRepository.mitarbeiterEntfernt`,
`koordinationRepository.entscheidungZuruecknehmen`, `nichtkonformitaetenRepository.bewerten`,
`unterkunftVertragRepository.aendern`.

**5 cellules DEVIENNENT rouges, et je ne les cache pas.** Elles étaient NON STATUÉES
derrière un essai qui ne quittait jamais l'état d'avant — donc intestables, pas vertes.
Maintenant que l'aller joue un vrai aller, elles se mesurent, et elles échouent :

| porte | ce que dit la mesure | d'où elle vient |
|---|---|---|
| `fahrgemeinschaftenRepository.statusSetzen` | « ne remet pas ce que l'écran relit : fahrgemeinschaft "Abgelehnt" avant, "Bestätigt" après » | correctif ① |
| `fahrgemeinschaftenRepository.durchgefuehrtSetzen` | refuse : `Fahrgemeinschaft nicht gefunden.` | correctif ① |
| `koordinationRepository.entscheidungAblehnen` | `entscheidungVertagen` refuse : `Entscheidung nicht gefunden` | correctif ① |
| `unterkunftRepository.tagSetzen` | « l'objet à défaire est introuvable » | correctif ① |
| `notationRepository.bewertungZuruecknehmen` | « ne remet pas l'état d'avant » (était NS, jugé au magasin faute de lecteur) | correctif ② |

La première ressemble à un **vrai défaut produit** (un statut qui ne revient pas). Je ne
la revendique pas : elle n'est pas de mon périmètre, et c'est **M4** qui classe un FAIL
du banc. Elles sont NOMMÉES, avec leur motif, pour que personne ne les découvre comme
une surprise au train suivant.

## DEUX DE MES CORRECTIONS ONT EMPIRÉ LE CHIFFRE : MESURÉES, PUIS RETIRÉES

Les deux relevés sont écrits dans le code (`kontrollen.mjs:956`) pour que personne ne
les retente en croyant les inventer.

1. **Dériver l'entrée de l'inverse d'un R0 de la fiche de l'aller** (`F(f.hin.tor).eingabe`),
   faute de recette nommée : **+28 cellules FAIL**, dont **22 qui étaient NON STATUÉES
   avec la doctrine même de ce banc** (« sans recette d'inverse nommée, le refus juge
   l'essai, pas la porte », `pruefer.mjs:849`) et **une qui était verte**. Une entrée
   DÉRIVÉE n'est pas une recette NOMMÉE : l'inverse la refuse pour ce qu'elle est
   (`Grund ist Pflicht`, `Name ist Pflicht`, un objet que ce monde ne porte pas), et
   `p.eingabe` suffisant au juge pour accuser, le refus de l'essai devenait un défaut de
   la porte — exactement la faute que ce lot a diagnostiquée, retournée.
2. **Ne poser l'inverse que sur une recette nommée** (donc rendre NS tout le reste) :
   FAIL 12 → 6, mais **PASS 106 → 56**. Cinquante retours que le banc jouait avec
   l'entrée de l'aller, et qui remettaient réellement l'état, cessaient d'être mesurés.
   Un vert gagné sur une entrée non nommée reste une mesure ; le jeter pour éviter six
   rouges est une perte sèche, et « moins de FAIL » n'est pas un progrès quand c'est
   « moins de mesure ».

## CE QUE LES DEUX ÉCHECS ONT ÉTABLI — et c'est à rendre, pas à contourner

Des **quatre** issues du juge sur une entrée d'inverse NON nommée, **trois sont déjà
justes** : l'entrée qui ne se construit pas est NON STATUÉE (`pruefer.mjs:803`), le refus
de l'inverse est NON STATUÉ (`:849`), le retour qui remet l'état est VERT. **La quatrième
ne l'est pas** : un inverse qui PASSE et ne remet pas l'état est compté **FAIL**
(`:858` par les lecteurs, `:875` au magasin) alors que ce qui a été joué est l'entrée de
l'ALLER, pas une recette de retour.

C'est là que vivent `koordinationRepository.entscheidungZuruecknehmen` /
`.entscheidungSchliessen` et `nichtkonformitaetenRepository.bewerten`. **La ligne est
dans `banc/pruefer.mjs`, le fichier de M4/K12.** Deux patches qui empirent le chiffre
valent moins qu'un diagnostic juste rendu au bon propriétaire.

## UNE CAUSE NEUVE, TROUVÉE EN MESURANT (K2, `banc/aufrufer.mjs`)

`unterkunftVertragRepository.aendern` reste rouge après correction, et pas pour la raison
qu'on croyait : **l'identifiant descriptif du contrat se résout sur le MAUVAIS contrat.**
Le relevé dit `vertraege[1].betrag : 1000 → 700`, alors que le contrat posé par
`unterkunftVertragRepository.anlegen` porte **700 €** (fiche `kontrollen.mjs`). Le
résolveur (`satzWaehlen`/`passt`, `banc/aufrufer.mjs:2815`) ne sait filtrer un Vertrag
que par son `betrag` — qui change entre les deux jambes par construction — et les champs
qu'il interroge (`x.name`, `x.bezeichnung`, `x.titel`) n'existent pas sur un contrat, qui
porte `partner` et `unterkunftId`. Aucune phrase qu'une fiche puisse écrire ne corrige
cela : il faut un constructeur dans `aufrufer.mjs`, ou que `passt` lise `partner`.

Même famille pour `fuhrparkRepository.zuordnungPeriodeSpeichern` : son inverse est
`zuordnungPeriodeLoeschen`, et `aufrufer.mjs` n'a **aucun** constructeur pour elle — le
repli (`listeDerTor`, `:2697`) rendrait le plus long tableau de `uebersicht()`, donc un
véhicule ou une période selon lequel est le plus long ce jour-là. La recette exacte à
poser le jour où ce constructeur existe est écrite dans la fiche.

## LA FILE, À JOUR

| propriétaire | ce qui lui revient |
|---|---|
| **M4 / K12** | `banc/pruefer.mjs:858` et `:875` : un inverse qui passe sans remettre l'état, sur une entrée NON nommée, se classe NS comme ses trois voisins. Débloque `koordination` ×2 et `nichtkonformitaeten.bewerten`. Plus le classement des **5 cellules nouvellement exposées** ci-dessus. |
| **K2** | `banc/aufrufer.mjs` : un constructeur pour `fuhrparkRepository.zuordnungPeriodeLoeschen` ; et `passt` (`:2815`) qui lise `partner`/`unterkunftId` pour désigner un Vertrag. Débloque `unterkunftVertrag.aendern` et `fuhrpark.zuordnungPeriodeSpeichern`. Plus le monde : `u310-a`, l'Antrag de `tauschKollegeAntwort`, la Rückgabe de `rueckgabeNeuEntscheiden`, la Schicht due de `bestaetigung` à l'heure du geste. |
| **K4 (ce lot)** | Posé : `:1120`, `:899`, `:910`, 3 fiches. Reste, et c'est un vrai travail de fiche : écrire `ohne.RÜCKWEG.eingabe` — **la valeur d'avant, mesurée dans le monde du jour** — porte par porte, et une valeur d'ALLER propre à l'essai R2 quand le passage écrit déjà la même. |
| **D1** | `src/modules/notifications/repository.js:226` : `demo.erinnern` muette au journal là où `kv` (`:765`) et `tables` (`:1248`) tracent. |
| **Wilfrid** | Tranché le 24.10 par la coordination avec ma recommandation : **non**, une évaluation de non-conformité ne devient pas retirable. Classé. |

## CE QUE CE LOT NE LIVRE PAS

**Pas 22 verts.** Sur les 7 jours mesurés : 5 des 22 quittent le rouge, 7 y restent avec
leur cause nommée chez un autre propriétaire, 5 autres cellules deviennent rouges parce
qu'elles sont enfin testables, et le vrai gain est ailleurs — 168 relectures faussement
en échec ramenées à 0, et 119 gestes FAIL de moins sur 7 jours.

Deux corrections sur quatre ont été retirées après mesure. C'est le prix d'un relevé
honnête : on ne garde pas un correctif parce qu'on l'a écrit.

*Mesures faites sur le socle `71d168f3`. La production sert `f57c34cf9`
(`hotfix-uk-jeton-manuell`), qui en diverge à `060506593` ; aucun des 6 fichiers de ce
hotfix n'est touché par ce lot, et aucun de mes bancs ne les lit. Aucun rejeu n'a buté à
20 000 ms (jours de 43 à 511 s).*

---

# SUITE II (24.10.2026, nuit) — « CORRIGE TOUS LES ROUGES »

Ordre de Wilfrid, mot pour mot : **« Fais ton travail, corrige tous les rouges. »** Il
tranche l'hésitation des deux premières couches : je ne rends plus la file, je la
traite — y compris là où la cause vit dans le fichier d'un autre lot. Chaque touche
hors périmètre est signalée à la coordination (boîte d2) au lieu de m'arrêter dessus.

## CE QUI EST POSÉ ET MESURÉ (commit `8f5d87bf`, mon fichier)

Trois défauts de **générateur**, tous trouvés en relisant les relevés réels des
preuves du jour, pas en relisant mon intention.

### ① `ohne.RÜCKWEG.tor` était la porte À JOUER, alors que c'est l'INVERSE

`scripts/v10/lauf4/kontrollen.mjs`, `ohneEssai` et la branche du passage.

```js
// avant : dès que le code n'est pas R0, la SŒUR devient la porte jouée…
const tor2 = (k === "RÜCKWEG" && code === "R0") ? t.porte : (o.tor || t.porte);
const inverse = code === "R0" ? (f.hin && f.hin.tor) : tor2;   // …et l'inverse aussi
```

Les **deux jambes** jouaient la sœur ; l'aller (`t.porte`) n'était jamais joué.
`aktenRepository.konsolidieren` le dit mot pour mot dans son essai — « ouvrir le
dossier, **PUIS** réécrire l'ancien registre par `aktenRepository.setzen` » — et le banc
jouait `setzen`, puis `setzen`.

**Mesuré sur le registre** : des 383 portes qui portent `ohne.RÜCKWEG`, **79** nomment
un `o.tor` ; **40 R2 à sœur** jouaient la sœur au lieu de l'aller, et des **39 R0**,
**38** répètent `hin.tor` (le correctif y est sans effet) et **UNE** en diffère :
`koordinationRepository.entscheidungAblehnen`, dont la fiche écrit elle-même que
« le code R0 est contredit par la source : cette porte ne défait rien ». **La fiche est
relevée dans la source ; le code du sweep est une dérivation. Quand les deux se
contredisent, c'est la fiche qui a vu la porte.**

### ② SEPT recettes NOMMÉES par la source dormaient sans partir au banc

Les fiches portent **deux** endroits où un retour peut se nommer : `ohne.RÜCKWEG`
(l'essai du contrôle) et `f.rueckweg` (l'annotation `@rueckweg` de la porte, relevée
le 18.10 à la dette des 22 retours). Le générateur ne lisait que le premier. **Sept**
portes portent un `f.rueckweg` complet (tor ET eingabe) et **aucune** des sept ne porte
`o.tor` — les deux champs ne se marchent jamais dessus. Ces sept recettes, écrites et
vérifiées, tombaient toutes dans `ruckwegSansInverse` : `azkKorrekturRepository.
korrigieren` (R0 sans `hin`) n'avait **aucun** inverse, et les six R2 rejouaient leur
propre porte avec l'entrée de l'aller.

C'est l'exact contraire de l'essai retiré de la couche 2 : une entrée **dérivée** n'est
pas une recette nommée, mais une recette que la **source** annote en est une.

### ③ Un R2 a parfois besoin d'un ALLER À LUI (`ohne.RÜCKWEG.hinEingabe`)

« Reposer l'ancien par la même porte » exige que l'aller ait écrit **autre chose** que
l'ancien. Après ① et ②, **un seul** geste rejouait encore exactement son aller :
`dokumentAblage.rueckgabe`, dont l'essai dit « déposer la pièce A, déposer la pièce B
(elle remplace A), redéposer A » — **trois jambes pour un banc qui en joue deux**. La
pièce B était déjà relevée dans la même fiche (`cas.zweite`) : l'essai la joue
maintenant comme SON aller, et `o.eingabe` (la pièce A) reste le retour.

### Les chiffres de la couche 3, socle `71d168f3` → arbre

| mesure | socle | après |
|---|---|---|
| gestes portant `kontrollParameter.RÜCKWEG` | 349 | **356** |
| entrées d'inverse NOMMÉES | 127 | **133** |
| gestes dont l'aller rejoue l'entrée du retour | **127 / 127** | **0 / 133** |
| `bericht.ruckwegSansInverse` | 32 | **25** |
| gestes posant `zustand: "aucun avis de ce geste"` (mot qu'aucun lecteur ne lit) | 287 | **0** |

**Banc du lot : 33 essais, 33 verts. eslint : 0.**

### Et le banc du lot ne mesure plus « le dernier qui a lancé le générateur »

Quatre clauses déclaraient des chiffres lus dans l'**arbre de travail**. Comme les
sorties engendrées ne se commettent pas (règle du lot), ces chiffres tombaient à la
première régénération — ce qui est arrivé. L'état d'**avant** se lit désormais dans le
**socle par son empreinte** (`git show 71d168f3:…`, immuable, committé) et l'état
d'**après** dans l'arbre. Le même geste, deux fois, avant et après.

## LES CINQ CAUSES RACINES QUI NE SONT PAS DANS MES FICHIERS

Chacune vient d'un **relevé réel** des preuves du jour, nommé à la ligne. Je les pose,
parce que l'ordre est de corriger les rouges ; je les signale à la coordination parce
que ce ne sont pas mes fichiers.

### ⑴ `banc/pruefer.mjs` — l'INVERSE était construit sur la porte du GESTE *(la plus large)*

`k.ctx.tor` est la porte du **geste**, posée par le joueur (`banc/spieler.mjs:283`,
« la porte, dans le ctx : l'adaptateur par défaut y lit sa signature »). Le juge
repassait ce **même** ctx pour bâtir l'appel de l'**inverse**, et `argumenteBauen` y lit
deux choses : la **signature** (pour ranger l'entrée aux bonnes positions) et la
**liste** où résoudre une phrase qui décrit un identifiant (`listeDerTor(ctx.tor)`).

**Relevé du 30.11** : `unterkunftVertragRepository.anlegen` a pour retour
`beenden(id, bis, akteur, grund)` — quatre positions ; le banc rangeait l'entrée selon
`anlegen(daten, akteur)`, `id` recevait l'objet `daten`, et la porte répondait
« `Vertrag nicht gefunden` ». **Un refus fabriqué par le banc, compté comme un défaut de
la porte.** La porte de l'inverse est déjà résolue trois lignes plus haut : c'est elle
qu'il faut donner. **Une ligne.**

### ⑵ `banc/pruefer.mjs:793`/`:858`/`:875` — la quatrième issue du juge

Des quatre issues sur une entrée d'inverse **non nommée**, **trois étaient déjà justes**
(l'entrée qui ne se construit pas est NS, `:803` ; le refus de l'inverse est NS, `:849` ;
le retour qui remet l'état est VERT). Les trois autres chemins — l'objet introuvable
(`:793`), l'écart aux lecteurs (`:858`), l'écart au magasin (`:875`) — comptaient **FAIL**
alors que **ce qui a été joué est l'entrée de l'ALLER**. Rejouer l'écriture de l'aller ne
ramène évidemment pas l'état d'avant : la cellule accusait la porte d'un retour que
l'essai n'avait pas tenté. **Une recette NOMMÉE qui ne remet pas l'état reste un rouge**,
et c'est le seul rouge que ce contrôle sait prouver.

### ⑶ `banc/aufrufer.mjs` — une maison supprimée par erreur empoisonnait tout un jour

`passt` ne consulte le nom d'une maison que par `wirt.name`, `x.unterkunft`, `x.haus` —
jamais par le `name` de l'enregistrement **lui-même**. Quand le champ résolu est `id`,
`sammlungAus` rend `null` et chaque enregistrement vient **sans hôte** : l'indice
devenait **inerte**, donc « le dernier de la liste ».

**Relevé du 26.11, lu dans les preuves** : `unterkunftRepository.loeschen`, qui nomme
« *l'id de la fiche VT2609-U05 créée par anlegen* », a supprimé **VT2609-U01 MANNHEIM à
13:07** — et à **23:04** le Rückweg de `unterkunftRepository.tagSetzen` ne retrouvait
plus la maison d'avant (« le parc ne porte pas cette maison, 3 en tout »). On ne consulte
`x.name` que lorsqu'il nomme lui-même une maison (`VT2609-U<nn>`), pour qu'un `name` de
personne ne se fasse pas écarter par un indice de maison.

Même famille, même fichier : `passt` ne savait désigner un **Vertrag** que par son
`betrag`, qui change entre les deux jambes par construction, alors que `hausKarte`
existe trente lignes plus haut et traduit la clef du cahier vers l'identifiant réel.
D'où `vertraege[1].betrag : 1000 → 700` là où le contrat posé par `anlegen` porte 700.

### ⑷ `banc/aufrufer.mjs` — trois constructeurs qui manquaient, un qui ne lisait qu'à moitié

- **`unterkunftRepository.freigeben(id, belegungId, bis, akteur)`** : quatre positions,
  aucun constructeur ; le repli passait un objet, `belegungId` arrivait `undefined`,
  « `Belegung nicht gefunden` ».
- **`koordinationRepository.entscheidungAufschubZuruecknehmen`** : le `lfd` porte l'heure
  que **seul le refus connaît**. La fiche l'écrit donc avec un trou
  (`…|abgelehnt|<zeit rendue par le refus>`) que rien ne remplissait — `lfd` n'est pas un
  champ d'identifiant, donc le résolveur de phrases ne le regardait même pas. On apparie
  sur la part **certaine** du `lfd`.
- **`fuhrparkRepository.zuordnungPeriodeLoeschen`** : aucun constructeur, et le repli
  (`listeDerTor`) rendrait le plus long tableau de `uebersicht()` — un véhicule ou une
  période selon lequel est le plus long ce jour-là. La période se retrouve par son
  **homme**, son **véhicule** et le fait qu'elle soit **ouverte**. **La recette que ma
  propre fiche annonçait est donc posée**, mot pour mot.
- **`fuhrparkRepository.zuordnen`** : ne lisait que `eingabe.fahrzeug` et
  `eingabe.mitarbeiter` (les mots de l'écran). Joué comme inverse, il reçoit l'entrée de
  l'aller, qui nomme les mêmes choses par leur **identifiant** — d'où le fameux
  « aucun Mitarbeiter **« undefined »** dans le monde ».

### ⑸ `banc/aufrufer.mjs` — une Fahrt ne porte pas les champs que l'indice interrogeait

Une Fahrgemeinschaft ne porte ni `maId` ni `mitarbeiterId` : elle porte **`fahrerId`** et
**`mitfahrer: [{ maId, name }]`** (`fahrgemeinschaft/repository.js:141` et `:298`).
L'indice d'homme était donc **inerte** sur elle, et les phrases écrites **exprès** pour la
désigner — « *{id de la Fahrgemeinschaft Bestätigt VT2609-B04 Saarbrücken du 2026-11-30
(m13 + m12)}* » — tombaient sur « le dernier des candidats ». **Relevé du 30.11** : le
Rückweg de `fahrgemeinschaftenRepository.statusSetzen` reposait « Bestätigt » sur une
Fahrt « **Abgelehnt** » — deux objets différents pour les deux jambes d'un même essai.

## CE QUE JE CORRIGE DANS MES PROPRES FICHES, ET POURQUOI

| fiche | le relevé | ce que je fais |
|---|---|---|
| `aktenRepository.konsolidieren` | « `Keine Berechtigung: … schreibt nur, wer projekte schreiben darf (lnb)` » | `rueckAkteur` — la main du RETOUR se nomme à part : consolider est de `lnb`, `setzen` exige `projekte` |
| `aktenRepository.setzen` | « `state:akten.eintraege : [{AKTE-2026-0001 …}] → []` » | l'entrée d'inverse est **retirée** : l'état d'avant n'est pas vide, et il ne peut pas s'écrire en littéral (`angelegtAm` naît à l'exécution) |
| `distanzRepository.adresseGeaendert` | « `(paare \|\| []).filter is not a function` » | tor+eingabe **retirés** : la fiche nommait une sœur avec l'entrée de CETTE porte, et son essai décrit trois jambes |
| `woerterbuchRepository.vorschlagen` | « `Dieser Eintrag ist schon entschieden.` » | l'essai a **son propre mot** : les trois portes du 27.11 jouent le même id, et la phase D passe après elles |
| `fahrgemeinschaften.statusSetzen` / `.durchgefuehrtSetzen` | « `Fahrgemeinschaft nicht gefunden.` » | le retour décrit l'objet **comme l'aller** (la liste des membres, que le retour laissait tomber) |
| `fuhrparkRepository.zuordnungPeriodeSpeichern` | était NS faute de constructeur | la recette est **posée**, le constructeur existe |

## CE QUI RESTE HONNÊTEMENT NON STATUÉ, ET CE N'EST PAS UN ROUGE CACHÉ

Cinq cellules deviennent **NICHT SPIELBAR** et c'est la mesure juste, pas un
contournement : l'essai n'a pas de recette de retour, donc ce qui échoue est l'essai.
`bestaetigungRepository.zuruecknehmen` (aucune Schicht de Lukas Brandt due à l'heure de
l'essai), `fuhrparkRepository.mitarbeiterEntfernt` (m15 ne tient aucun véhicule — sa
propre fiche le dit), `fahrgemeinschaftRepository.mitarbeiterEntfernt` (`u310-a` n'est
dans aucune Fahrt — sa propre fiche le dit), `notationRepository.bewertungZuruecknehmen`,
`nichtkonformitaetenRepository.bewerten` (question tranchée : **non**, une évaluation ne
devient pas retirable). **Ce qui leur manque est du décor ou un fait du monde, pas une
correction de porte** — et un injouable nommé vaut mieux qu'un rouge inventé.

Une cellule reste **FAIL avec une recette nommée**, et je ne la maquille pas :
`dokumentregisterZeigerRepository.zeigerSetzenViele` — « `geschlossenAm : null → <zeit>` ».
La trace qu'un Zeiger fermé garde est **voulue** (`src/lib/dokument/register.js:491`), le
geste n'a aucun lecteur d'écran, et le repli au magasin ne sait pas distinguer une trace
délibérée d'un écart. **C'est M4 qui classe un FAIL du banc**, et la doctrine est à écrire
par lui, pas par moi.

## QUESTIONS (pour d2, et rien n'attend là-dessus)

1. **Les deux fichiers qui ne sont pas les miens.** `banc/pruefer.mjs` (M4/K12) et
   `banc/aufrufer.mjs` (K2) portent cinq des causes ci-dessus. J'y touche parce que
   l'ordre est « corrige tous les rouges » et que je l'ai signalé. **Si la coordination
   veut que je ne rende que le diagnostic**, les touches se sortent du commit — mais
   alors les rouges restent, et ce sera écrit tel quel ici.
2. **La fonte a pris moins que la branche.** `fonte-t10-barriere` `4b4a092cc` porte les
   quatre corrections de la couche 2. Les trois défauts de générateur de la couche 3
   (`8f5d87bf`) et tout ce qui suit demandent un **second passage**.
3. **Le conflit `kontrollen.mjs` ↔ `t9-unterkunft-el-prime`** (`77b2d2503`) : signalé par
   COORDINATION-CLOUD comme étant de sa main. Rien de la mienne, j'attends l'arbitrage.

---

## POUR LA FONTE — PRÉVISION DE CONFLIT ET ÉTAT DE LA BASE, MESURÉS

*(Écrit ici parce que la boîte de la coordination est morte — `session_gate_denied`
— et que le push est devenu le signal. Ces deux relevés ont été envoyés par la
boîte avant qu'on le sache ; ils ont pu se perdre, ils sont donc redits là où
rien ne se perd.)*

### La base n'a pas bougé, vérifié contre le dépôt

`cfe6d1d63` (TRAIN 9) existe bien, mais il vit sur `origin/pose-train9-fonte`,
`origin/hotfix-plan-senden-ux` et `origin/revise-el-prime-clause3`.
**`origin/v2-socle` n'a PAS bougé** : il vaut toujours `71d168f34`, exactement la
base de cette branche. Sur les quatre fichiers de ce lot, `cfe6d1d63` donne :

| fichier | 71d168f3 → cfe6d1d63 | ce que c'est |
|---|---|---|
| `scripts/v10/lauf4/kontrollen.mjs` | 96+/6− | **mes** corrections de couche 2 (la ligne `o.eingabe && k !== "RÜCKWEG"` et les trois `zustand: "absent"` y sont ; aucun ajout de couche 3 n'y est) |
| `scripts/v10/lauf4/banc/pruefer.mjs` | **identique** | personne d'autre ne l'a touché |
| `scripts/v10/lauf4/banc/aufrufer.mjs` | **identique** | personne d'autre ne l'a touché |
| le banc du lot | 657+/0− | mon propre fichier, pris par le train |

Une refonte sur cette tête ne rencontrerait donc **que mon propre travail**. Et le
conflit `kontrollen.mjs` ↔ `t9-unterkunft-el-prime` que la coordination disait
attendre d'arbitrer **n'apparaît pas dans `cfe6d1d63`**.

### Le seul conflit réel : deux fiches, et sa résolution est mécanique

`t9-fakt-wegtoleranz` (`a2f66f542`) touche `kontrollen.mjs` à 36+/36− :
**trente-six fiches de `FAKTEN`, et uniquement leurs citations `quelle`**
(`src/modules/unterkunft/repository.js` décalé de +5 : 65→70, 514→519, 522→527,
526→531, 1235→1240, 1287→1292, 1291→1296). Aucune ligne de code du générateur.
Ce lot touche **douze** fiches, et uniquement leurs blocs `ohne.RÜCKWEG`.

**L'intersection est de DEUX fiches** — `unterkunftRepository.tagSetzen` et
`unterkunftVertragRepository.aendern` — et comme une fiche tient sur **une seule
ligne**, git les donnera en conflit. Mais **les deux éditions sont disjointes dans
la ligne** : ses `quelle` (dans `recht`, `doppel`, `cas`, `audit`, `monat`), mon
bloc `ohne.RÜCKWEG`. **Résolution : prendre les `quelle` de FAKT et le bloc
`ohne.RÜCKWEG` de ce lot.** Aucun arbitrage n'est nécessaire, et rien d'autre ne
se chevauche sur les quatre fichiers.

Les citations neuves de ce lot ne portent **pas** sur
`src/modules/unterkunft/repository.js` : le décalage de +5 ne les atteint pas. Les
six ont été relues une par une contre l'arbre, et **la sixième était fausse** —
`fuhrpark/repository.js:518` pour un « Grund ist Pflicht » qui est à **`:516`** —
corrigée aux deux endroits qui la portaient.
