# T51 · W1 — PLAN DÉTAILLÉ : le projet (et son Los) dans le Wochenplan

Auteur : M1.ba-14 · 12.11.2026 · branche `m1/t51-nachtrag-1112`, base prod 33b @ed6b4c7ad0.
**Documentation seulement, aucun code.** Le code viendra après la relecture de la SPEC par A.
Lus d'abord : `docs/T51-CARTE-APP.md` §9 (Wochenplan) et §8.1, puis `docs/NACHTRAG-TRACKER-SPEC.md` §2.1 (Parameter C18:G21 : un Los = un identifiant + sa Projekt-Nr.) et §8 (4 Lose séparés).
Tous les `file:line` ont été relus à la base ; App.jsx compte **22520 lignes**, et ce nombre est figé par des bancs (par exemple `hotfix-flotte-1111/treffpunkt-schalter.test.js:54` et `k1sig/signatur-hinweise.test.js:46`).
Aucun nom réel ni aucun montant réel ici.

---

## 0. Ce que W1 livre, et ce qu'il ne livre pas

| Livré par W1 | Pas dans W1 (déclaré, pour un wagon suivant) |
|---|---|
| la fonction pure `einsatzProjektLos(einsatz, projekte)` | changer `gehoertZuProjekt` lui-même (voir §1.4) |
| la pastille projet · Los dans le Kasten, cliquable | la vue « Nachtrag-Cockpit » (elle n'existe pas encore : CARTE §8.1, `pjBereiche.js`) |
| la facette de filtre « Projekt / Los » du Wochenplan | une pastille sur la carte compacte de la grille (WochenboardGrid) |
| l'interrupteur `read_from["projekte:nachtrag_tracker"]` (AUS = l'écran d'aujourd'hui) | les Nachträge par Los, les délais, l'Alarm-Zentrale |

**Pourquoi** : M1 a cadré W1 comme « le projet dans le Wochenplan ». CARTE §9.2 relève deux manques, le lien Einsatz → Los et l'absence de pastille et de filtre ; W1 ferme les deux et rien d'autre.

---

## 1. La fonction pure `einsatzProjektLos(einsatz, projekte)`

**Fichier NEUF** : `src/modules/projekte/einsatzProjekt.js`, sans React, sans stockage, sans import de `src/lib`. Il n'importe que `clean`, la même aide que celle dont se sert `logic.js`.

### 1.1 Entrée

`einsatz` = `{ pnr, anr, baustelle }`. C'est la forme de l'Einsatz calculé (`src/lib/woche.js:840-843`) :
- `baustelle` = `b.titles[d] || b.titles.find(Boolean) || "—"` ;
- `anr` = `clean(D.anr)` ;
- `pnr` = `clean(D.pnr)`.

Un adaptateur du même fichier, `einsatzAusKasten(b, d)`, rend cet objet à partir d'un bloc et d'un jour. La pastille et la facette lisent ainsi l'Einsatz de la même façon que `weekEinsaetze`, sans copie de la règle : la règle des titres est écrite une seule fois, dans l'adaptateur, et un banc la compare à `woche.js:840`.

`projekte` = la liste de `state:projekte`, celle que rend `projekteRepository.liste()`. Les projets `archiviert` sont **écartés**, comme dans la liste de `ProjekteBereich.jsx:490`.

### 1.2 Sortie (une seule forme, toujours un objet)

| `art` | Champs | Sens |
|---|---|---|
| `"los"` | `projekt`, `los` | la Projekt-Nr. du Kasten est celle d'un Los, et d'un seul |
| `"ohne_los"` | `projekt`, `los: null` | le projet est trouvé (pnr du projet, A-Nr. ou Baustelle), mais aucun Los ne porte cette Projekt-Nr. |
| `"mehrdeutig"` | `projekt: null`, `los: null`, `kandidaten: [{ projektId, losId \| null }…]` | deux Lose ou plus répondent (même projet ou non), ou deux projets ; **on ne devine pas** et on rend la liste des candidats (décision M1, E3) |
| `"kein_projekt"` | `projekt: null`, `los: null` | rien ne répond (c'est l'état d'aujourd'hui pour tout Kasten hors projet) |

Le cas « ohne Los » demandé par M1 correspond à `art === "ohne_los"`.

### 1.3 Règle, dans cet ordre (comparaisons `clean(x).toLowerCase()`, jamais sur une valeur vide)

1. **Los d'abord, le plus précis.** Pour chaque projet non archivé et chacun de ses `projekt.lose[]`, `e.pnr` est comparé à `los.projektNr`.
   - Un seul Los répond : `art: "los"`.
   - Deux Lose ou plus répondent, du même projet ou de plusieurs : `art: "mehrdeutig"`, `kandidaten` = chaque `{ projektId, losId }` (décision M1, 12.11, E3 : jamais deviner).
2. **Sinon, `gehoertZuProjekt(projekt, e)`**, sans le modifier (`logic.js:75` : pnr du projet, puis A-Nr., puis Baustelle rattachée).
   - Un seul projet répond : `art: "ohne_los"`.
   - Plusieurs répondent : `art: "mehrdeutig"`.
3. Sinon `art: "kein_projekt"`.

**C'est la correction du trou relevé par ba-04** (CARTE §9.2). Si chacun des 4 Lose porte sa propre Projekt-Nr. et que le plan écrit celle du Los, `gehoertZuProjekt` ne trouve aucun projet. L'étape 1 le trouve par `los.projektNr`.

Une Projekt-Nr. vide ne répond jamais. Un Los sans `projektNr` ne répond jamais par l'étape 1, mais son projet reste trouvable par l'étape 2.

### 1.4 Pourquoi `gehoertZuProjekt` n'est PAS élargi dans W1

`gehoertZuProjekt` nourrit `projektIst` (`logic.js:100`, `:167`), donc les heures, le budget et le seuil de 80 %. Il nourrit aussi `src/lib/bedarfsprognose.js:475`, qui est INTERDIT en écriture. L'élargir changerait les chiffres du budget sans bruit, même avec l'interrupteur coupé, puisque `projektIst` ne lit aucun interrupteur.

W1 corrige donc l'**appartenance affichée** (pastille et filtre), derrière l'interrupteur. Faire compter les Einsätze d'un Los dans `projektIst` est une décision séparée, qui demande son propre interrupteur et son banc de chiffres. Je la déclare ici comme **ÉCART OUVERT T51-W1-E1**, à trancher par M1 ou A.

### 1.5 Les cas (tous deviennent des tests, §5)

| # | Données (fictives) | Attendu |
|---|---|---|
| C1 | projet P1 sans `pnr` ; Lose L10 (`projektNr` « 9001 »), L11 (« 9002 ») ; Kasten pnr « 9002 » | `los` · P1 · L11 |
| C2 | idem ; Kasten pnr « 9002 » écrit «  9002 » (espaces, autre casse) | `los` · P1 · L11 |
| C3 | P1 `pnr` « 9000 » avec Lose ; Kasten pnr « 9000 » | `ohne_los` · P1 |
| C4 | P1 `anrs` [« A-7 »] ; Kasten pnr vide, anr « A-7 » | `ohne_los` · P1 |
| C5 | P1 `baustellen` [« Strecke Nord »] ; Kasten sans numéro, titre « Strecke Nord » | `ohne_los` · P1 |
| C6 | Kasten pnr « 9001 » : Los L10 de P1 ET Los de P2 portent « 9001 » | `mehrdeutig` · kandidaten [{P1,L10},{P2,L2x}] |
| C7 | Kasten pnr « 9001 » : deux Lose de P1 portent « 9001 » | `mehrdeutig` · kandidaten [{P1,L10},{P1,L11}] (E3) |
| C8 | Kasten pnr « 9001 » = Los de P1 ; et anr = `anrs` de P2 | `los` · P1 (l'étape 1 gagne, la plus précise) |
| C9 | P1 archivé, son Los porte « 9001 » ; Kasten « 9001 » | `kein_projekt` |
| C10 | Kasten pnr vide ; un Los avec `projektNr` vide | `kein_projekt` (le vide ne répond jamais) |
| C11 | `projekte` vide, `null` ou non-liste ; `einsatz` `null` | `kein_projekt`, sans exception |
| C12 | **trou de ba-04** : P1 sans `pnr`, sans `anrs`, sans `baustellen`, 4 Lose « 9001…9004 » ; Kasten « 9003 » | `los` · P1 · Los 3 ; et `gehoertZuProjekt(P1, e) === false` (garde de non-régression : la fonction d'appartenance du budget n'a pas bougé) |
| C13 | adaptateur : bloc dont `titles[d]` est vide → titre du 1er jour non vide, sinon « — » | égal à l'Einsatz que rend `weekEinsaetze` pour la même cellule |

---

## 2. La pastille et la facette (composants NEUFS du module)

### 2.1 `src/modules/projekte/components/EinsatzProjektChip.jsx` (NEUF)

- **Props** : `{ day, block, d, drole, tt }`.
- **AUS** (`!schalterAn("projekte:nachtrag_tracker")`) : `return null`, avant tout hook de lecture. Le DOM du Kasten reste celui d'aujourd'hui, octet pour octet.
- **Droit** : sans `rechteDienst.darf("projekte", drole)` (`src/lib/dienste.js`, en lecture seule ; c'est le droit de `ProjekteBereich.jsx:159`), `return null`. On ne montre pas un lien vers un écran fermé.
- **Lecture** : `useQuery({ queryKey: PROJEKTE_QK, … })`. C'est la même clé (`repository.js:31`) et le même cache que l'écran Projekte, donc aucune seconde lecture. Le repository est importé dynamiquement, comme à `App.jsx:4592`, pour que le Kasten n'alourdisse pas le premier paquet.
- **Rendu**, selon `art` :
  - `los` : pastille « 📁 <Projekt> · <Los-Titel> » ;
  - `ohne_los` : « 📁 <Projekt> · ohne Los » ;
  - `mehrdeutig` : « ⚠ Projekt-Nr. mehrdeutig », non cliquable, avec la liste des Lose possibles (« <Projekt> · Los <Titel> », un par candidat) dans la pastille dépliée et en `title` ;
  - `kein_projekt` ou chargement en cours : rien.
- **Attributs** : `data-anker="kasten-projekt-chip"`, `data-art=<art>`.
- **Clic** : `zuSchirm("projekte", "projekt:" + projekt.id, { extra: { oeffnen: "nachtraege", losId } })` (`src/modules/suche/ziel.js:35`). C'est le mécanisme que `ProjekteBereich.jsx:200` utilise déjà ; la clé `projekt:<id>` est celle de la carte projet, `ProjekteBereich.jsx:524`.
- **Lecture seule** : la pastille est un bouton de **navigation**. Elle reste active quand `nurLesen` est vrai, parce qu'elle n'écrit rien. Le banc `lot-c-app-1111/p011-1-kasten-nur-lesen-felder` ne liste que des champs, et elle n'y entre pas.

### 2.2 La cible « Nachtrag-Cockpit du projet »

Aujourd'hui, `zuSchirm` pose l'écran Projekte sur la **carte** du projet : `SucheKopf.jsx:24` lit la cible avec `zielNehmen`, puis `zielAnwenden` fait défiler jusqu'à elle et la marque. Le projet ne s'ouvre pas.

W1 ajoute la lecture de `extra.oeffnen` dans **`ProjekteBereich.jsx`**, derrière l'interrupteur. Quand la cible est `projekt:<id>` avec `extra.oeffnen === "nachtraege"`, l'écran fait `setOffenId(id)`, puis pose la cible sur `data-anker="projekte.nachtraege"` (`:1028`), la liste NACHTRÄGE du projet. C'est aujourd'hui ce qui tient lieu de cockpit.

Le geste se fait en **remplacement d'une ligne existante** (`:200`, la ligne de `suchKopf`) pour ne pas bouger le nombre de lignes : `ext08-tarif-matrix.test.js:32` lit ce fichier. ProjekteBereich n'est pas dans la liste interdite. Avant d'écrire, je cherche « pris » sur le bus et dans les annuaires (T51 a d'autres wagons sur `projekte/`) ; si un autre poste tient le fichier, je lui envoie une FAUTE.

Quand le wagon « Cockpit » existera, seule la cible du clic changera (`extra.oeffnen: "cockpit"`), dans ce fichier du module, sans toucher App.jsx.

### 2.3 `src/modules/projekte/components/ProjektFacette.jsx` (NEUF)

- **Props** : `{ week, filters, setFilters, drole, tt }`.
- **AUS** : `return null`. Avec la même règle de droit que la pastille, elle rend aussi `null` sans le droit `projekte`.
- **Rendu** : un `<JosanWahl>`, le même composant que les facettes voisines (`App.jsx:11941-11944`), de valeur `filters.projekt?.schluessel || ""`. Les options sont calculées sur les Kästen **de la semaine affichée** par `einsatzProjektLos(einsatzAusKasten(b, d), projekte)` :
  - « Projekt: alle » (valeur vide) ;
  - pour chaque projet touché :
    - « <Projekt> · alle Lose » (`p:<id>`) ;
    - « <Projekt> · Los <Titel> » pour chaque Los touché (`l:<id>:<losId>`) ;
    - « <Projekt> · ohne Los » s'il y en a (`o:<id>`) ;
  - « ohne Projekt » (`k:`), s'il y en a ;
  - « Projekt-Nr. mehrdeutig » (`m:`), s'il y en a.
- **Choix** : `setFilters({ ...filters, projekt: wahl ? { schluessel, passt: (b, d) => … } : undefined })`. `passt` est fabriqué par la fonction pure `projektFilter(schluessel, projekte)` du fichier `einsatzProjekt.js`. La grille n'a donc besoin ni des projets ni du module : elle appelle `F.projekt.passt(b, d)`.
- **« ohne Los » reste visible** : choisir « <Projekt> · alle Lose » garde les Kästen `ohne_los` du projet, et la pastille les marque « ohne Los ». Choisir un Los précis ne montre que ce Los.

---

## 3. Les lignes EXACTES — App.jsx (INTERDIT) : FAUTE pour **A.chef-uniques**

**Remplacements de lignes, aucune insertion** : le nombre de lignes reste 22520. Chaque ancienne ligne est gardée **mot pour mot en tête** de sa remplaçante. Les bancs qui lisent ces textes (`kasten-anr`, `kasten-pnr`, `Kunde: alle`, `fsearch-facets`, `hasFilter`) les trouvent donc toujours.

AUS : les deux composants rendent `null`, et `filters.projekt` n'est jamais posé. Les trois conditions ajoutées (`||F.projekt`, `if(F.projekt&&…)`, `filters.projekt` dans le compte) valent donc `false`. Le DOM et le filtrage restent ceux d'aujourd'hui.

### F1 — `src/legacy/App.jsx:620` (import)
Avant :
```
import { globalDemoStatus } from "../modules/demo/global.js";
```
Après :
```
import { globalDemoStatus } from "../modules/demo/global.js"; import EinsatzProjektChip from "../modules/projekte/components/EinsatzProjektChip.jsx"; import ProjektFacette from "../modules/projekte/components/ProjektFacette.jsx";   /* T51-W1 : ligne remplacée, App.jsx reste à 22520 */
```
(J'ai choisi la ligne 620 parce qu'elle est courte et que personne ne la cite ; la ligne 601 est déjà revendiquée, P045-2 et P043-1.)

### F2 — `src/legacy/App.jsx:10284` (Kasten, champ Projekt-Nr. : la pastille)
Avant :
```
              pruefen={()=>monatUrteil(d)} onCommit={(v)=>setDay(bi,d,"pnr",v)}/></span>
```
Après :
```
              pruefen={()=>monatUrteil(d)} onCommit={(v)=>setDay(bi,d,"pnr",v)}/></span><EinsatzProjektChip day={D} block={b} d={d} drole={drole} tt={tt}/>
```
`D`, `b`, `d`, `drole` et `tt` sont dans la portée : `b.addr` à `:10258`, `drole` dans la signature de `PlanEdit` à `:6934`.

### F3 — `src/legacy/App.jsx:6525` (WochenboardGrid : un filtre est-il actif ?)
Avant :
```
  const hasFilter=!!(query||F.status||F.kunde||F.ma||F.funktion||F.auto);
```
Après :
```
  const hasFilter=!!(query||F.status||F.kunde||F.ma||F.funktion||F.auto||F.projekt);
```

### F4 — `src/legacy/App.jsx:6531` (WochenboardGrid : la règle du filtre)
Avant :
```
    if(F.kunde&&clean(D.kunde)!==F.kunde)return false;
```
Après :
```
    if(F.kunde&&clean(D.kunde)!==F.kunde)return false;if(F.projekt&&!F.projekt.passt(b,d))return false;
```

### F5 — `src/legacy/App.jsx:11933` (compteur « Filter · n »)
Avant :
```
      const nf=[filters.status,filters.kunde,filters.ma,filters.funktion,filters.auto].filter(v=>v&&v!==false).length;
```
Après :
```
      const nf=[filters.status,filters.kunde,filters.ma,filters.funktion,filters.auto,filters.projekt].filter(v=>v&&v!==false).length;
```

### F6 — `src/legacy/App.jsx:11942` (facette, juste après « Kunde »)
Avant :
```
          <JosanWahl value={filters.kunde} onChange={e=>setFilters({...filters,kunde:e.target.value})}><option value="">{tt("Kunde: alle")}</option>{kunden.map(k=><option key={k} value={k}>{k}</option>)}</JosanWahl>
```
Après :
```
          <JosanWahl value={filters.kunde} onChange={e=>setFilters({...filters,kunde:e.target.value})}><option value="">{tt("Kunde: alle")}</option>{kunden.map(k=><option key={k} value={k}>{k}</option>)}</JosanWahl><ProjektFacette week={week} filters={filters} setFilters={setFilters} drole={drole} tt={tt}/>
```

**Rien à changer** :
- `:11934` : `clearAll` remet `filters` à un objet sans `projekt`, ce qui efface aussi la facette ;
- `:7149` : l'état initial est sans `projekt`, donc `undefined`, soit AUS.

**Hors App.jsx** :
- `src/styles.js` : aucune règle nouvelle ; la pastille reprend la classe `wchip` existante ;
- `src/lib/roles.js` : aucune ligne ; le droit `projekte` existe déjà ;
- `src/lib/**` : aucune ligne ; `dienste.js` et `woche.js` sont seulement lus.

---

## 4. L'interrupteur `read_from["projekte:nachtrag_tracker"]`

- **Constante** : `NACHTRAG_TRACKER_SCHALTER = "projekte:nachtrag_tracker"`, dans `einsatzProjekt.js`.
- **Lecture** : `schalterAn(NACHTRAG_TRACKER_SCHALTER)` (`src/data/backendFlag.js:169`), qui vaut `konfig[domain] === "an"`. Absente, ou de toute autre valeur, la clé vaut AUS ; AUS est le Standard et l'état de la prod.
- **AUS = l'écran d'aujourd'hui, à l'identique** :
  - la pastille et la facette rendent `null` ;
  - `filters.projekt` n'existe pas ;
  - F3, F4 et F5 se réduisent aux expressions d'aujourd'hui ;
  - `ProjekteBereich` ignore `extra.oeffnen` ;
  - aucune lecture réseau de plus, puisque le `useQuery` est derrière le `return null`.
- **AN** : la pastille, la facette et l'ouverture du projet sur sa liste de Nachträge.
- **Ce que l'interrupteur ne fait pas** : il ne change aucun droit, aucune écriture, aucun calcul de budget ni de paie (§1.4), et il ne demande aucune migration.
- **Retour en arrière** : retirer la valeur. Le cache se relit en 5 minutes, sans redéploiement.
- **Fiche** : `docs/schalter/projekte-nachtrag-tracker.md`, à écrire avec le code, sur le modèle de `docs/schalter/projekte-revue-1111.md`. Les wagons suivants de T51 peuvent réutiliser la même clé ; s'ils le font, la fiche les liste.

---

## 5. Les bancs (vitest / jsdom seulement ; aucun navigateur, aucun PGlite : W1 n'a pas de migration)

| Banc (dossier `src/__tests__/t51-w1-1112/`) | Contenu |
|---|---|
| `einsatz-projekt-los.test.js` | C1 à C13 du §1.5, sur 4 Lose fictifs (« Los 010 » à « Los 013 », Projekt-Nr. 9001 à 9004, sans nom réel) |
| `projekt-filter.test.js` | `projektFilter` : `p:` garde Los + ohne Los ; `l:` seulement ce Los ; `o:` seulement ohne Los ; `k:` seulement kein_projekt ; `m:` seulement mehrdeutig ; clé inconnue → rien ne passe (jamais « tout passe » par erreur) |
| `chip-aus-an.test.jsx` | AUS : `renderToStaticMarkup` de la pastille = `""` et la requête n'est **pas** appelée (espion sur le repository) ; AN sans droit `projekte` = `""` ; AN + droit : le texte et `data-art` des 4 cas ; le clic appelle `zuSchirm("projekte","projekt:<id>",{extra:{oeffnen:"nachtraege",losId}})` ; `mehrdeutig` sans gestionnaire de clic |
| `facette-aus-an.test.jsx` | AUS : `""` ; AN : les options d'une semaine fictive (alle Lose / Los / ohne Los / ohne Projekt / mehrdeutig) ; choisir une option pose `filters.projekt.schluessel` et un `passt` ; « Projekt: alle » retire `filters.projekt` |
| `app-zeilen.test.js` | App.jsx : 22520 lignes ; chaque ligne F1 à F6 **commence** par l'ancienne ligne mot pour mot ; les composants sont rendus à `:10284` et `:11942` ; aucune ligne « T51 » ajoutée ailleurs |
| `aus-gleich.test.jsx` | **parité AUS** : la règle de filtre de la grille (F3/F4 recopiées en fonction de test à partir du texte d'App.jsx) donne le même `passt` sur une semaine fictive avec ou sans les ajouts lorsque `filters.projekt` est absent |
| `projekte-oeffnen.test.jsx` | ProjekteBereich : AUS, une cible `extra.oeffnen` ne change pas `offenId` ; AN, la cible ouvre le projet et pose la cible sur `projekte.nachtraege` ; le nombre de lignes du fichier ne bouge pas |
| `gehoert-unveraendert.test.js` | `logic.js:75` à `:83` identique à la base (texte), et `projektIst` d'un jeu fictif identique avant et après (garde du §1.4) |

À repasser au RENDU, sans en monter aucune borne :
- `lot-c-app-1111/p011-1-kasten-nur-lesen-felder`, `parcours-082-1111/kasten-felder-nur-lesen.rouge` (champs du Kasten) ;
- `hotfix-flotte-1111/treffpunkt-schalter` et `k1sig/signatur-hinweise` (22520 lignes) ;
- `ext08-tarif-matrix` (ProjekteBereich) ;
- `src/modules/projekte/__tests__/*` ;
- gate-sweep `--tor` sur les fichiers touchés : la facette et la pastille ne font que naviguer, donc pas de « grund ».

`mod-gemeinsam-1111/modulnavigation-filterblatt-telefon` (tiroir de filtres) est un banc navigateur. Il ne passe qu'en respectant les trois conditions de la règle navigateur (garde @6dfaaf9adb, vitest, `env -u VITE_SUPABASE_*`, lanceur-piège N=0) et **uniquement si A le demande**. Mes bancs jsdom couvrent le comportement AUS sans lui.

---

## 6. Ordre de travail (après le feu vert d'A sur la SPEC et ce plan)

1. « pris » sur le bus pour `src/modules/projekte/einsatzProjekt.js`, les deux composants NEUFS et `ProjekteBereich.jsx` (ligne 200).
2. `einsatzProjekt.js` + les bancs `einsatz-projekt-los` et `projekt-filter`, au vert.
3. Les deux composants + `chip-aus-an` et `facette-aus-an`.
4. `ProjekteBereich.jsx:200`, remplacé, + `projekte-oeffnen`.
5. La FAUTE F1 à F6 envoyée à A.chef-uniques, avec le banc `app-zeilen`. Ce banc reste ROUGE sur ma branche tant que la FAUTE n'est pas posée ; je l'écris pour qu'il soit vert avec la FAUTE, et je ne le livre pas au train sans elle.
6. La fiche `docs/schalter/projekte-nachtrag-tracker.md`, le RAPPORT et le RENDU WAGON à A.

## 7. Écarts — tranchés par M1 (12.11.2026, PROTOCOLE §5)

- **E1 : NON.** W1 ne touche ni `projektIst` ni le budget ; la pastille n'est que de l'affichage. Rattacher les Einsätze d'un Los au budget est un autre sujet, transmis à A par M1. Le banc `gehoert-unveraendert` le garde.
- **E2 : NON pour W1.** La pastille va dans le Kasten seulement. La carte de la grille viendra dans un wagon suivant, si le propriétaire le veut.
- **E3 : « mehrdeutig » avec la liste des Lose possibles, jamais deviner.** §1.2, §1.3, les cas C6 et C7 et §2.1 sont corrigés en conséquence. Banc dédié : `einsatz-projekt-los.test.js` › « E3 : Projekt-Nr. en double entre Lose ». Il couvre le même projet (C7) et deux projets (C6), vérifie la liste des candidats rendue, et vérifie que la pastille ne porte pas de clic. Un contrôle à l'import (`lvImport.js`) reste hors de W1.

**Base** : la prod est à @bc5303fb60 (hotfix du logo). Je fusionnerai au moment de coder (git merge, jamais rebase).

## POINT D'ARRÊT
Plan écrit, E1, E2 et E3 tranchés, aucun code. **Point d'arrêt 1** : j'attends la relecture d'A, puis le feu vert de M1 pour le §6.
