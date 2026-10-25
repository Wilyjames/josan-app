# RENDU — D2 · les longues listes défilent dans leur cadre (25.10.2026)

**Tête de départ** : `f896dd406703e3b120dcfcdba872539d4e121cd0` (`origin/fonte-train12`, train 12).
**Branche** : `d2-listes-defilement`.
**Mesure** : navigateur interne (Chromium/Playwright), staging
`https://josan-app-staging.josan-cockpit.workers.dev` (il sert le train 12),
1440 × 900, thème sombre, **compte `p-rolle-master@josan-test.invalid`**.

> **⚠ Le compte nommé dans mon brief n'existe pas.** Le brief dit
> `p-vt2609-master@josan-test.invalid` : ce compte est refusé par la porte
> (HTTP 400, le formulaire tient). La convention de la maison
> (`scripts/v10/oeil/rollen-konten.mjs:96`) nomme le master
> **`p-rolle-master@josan-test.invalid`** ; `p-vt2609-mNN` est le motif des
> **Mitarbeiter**, pas des profils de bureau. J'ai donc joué `p-rolle-master`
> — le seul compte « master » qui existe — et rien d'autre. Une session, un
> compte, comme convenu. Mot de passe lu par `geheimnisLesen` (variable
> `JOSAN_V10_KAMPAGNE_PASSWORT`), jamais affiché, jamais écrit, jamais passé
> en argument ni dans un `page.evaluate`.
>
> Détail d'instrument, pour la prochaine fois : l'onglet par défaut du
> formulaire est **Mitarbeiter**. Un compte de profil Dispo soumis sous cet
> onglet est refusé (400) **sans message** dans `.jg-err`. Il faut cliquer
> « Disposition » avant d'appeler `anmeldenVt2609ImFenster`.

---

## ① CE QUE WILFRID A DEMANDÉ, ET CE QUE L'ÉCRAN DISAIT

> « la ou il ya des longues liste qui fait a ce qu on doit bcp scroller..tu
> repare cela..je t ai dit que la taille des info doit avoir un taille
> standart..et puis pourque la taille ne soit pas indefinie il faut mettre un
> systeme de scrollage..repere dans tout l application les zone a long
> defilement et met ce systeme de scrollage »
> — puis, capture de l'écran Mitteilungen : « ici par exemple c est
> enorme..ca doit etre corriger...et pour les miteilung les messages
> archivees doivent etre en bas ».

**La loi était déjà écrite et n'était pas tenue.** `src/styles.js:3515` porte
depuis le 18.07 : « les tableaux ne doivent pas être *unendlich* grand —
40 Mitarbeiter → taille fixe et on scrolle », et la maison a l'idiome
(`.tbl-wrap` `min(64vh,600px)`, `.kf-liste` `min(60vh,560px)`,
`.table-scroll` 62vh, `.feed-scroll` 58vh, `.nc-body` `min(58vh,480px)`).
**Douze listes ne l'avaient jamais reçu** : chacune écrivait sa hauteur dans
la PAGE.

Balayage des **68 vues** accessibles au master (une par entrée de menu,
`scrollHeight` du document contre la hauteur de la fenêtre) : **36 vues**
défilaient de plus de 600 px. Après élimination des conteneurs déjà bornés
par un ancêtre (les tableaux de la maison sont, eux, bien bornés), **douze**
étaient des listes de même famille sans aucune borne.

---

## ② CE QUI EST LIVRÉ

### a) Une règle commune, un jeton — pas dix règles ad hoc

`src/styles.js:21111-21203` — bloc neuf `== ANKER-D2-LANGE-LISTEN ==` :

```css
:root{--h-lange-liste:min(60vh,560px)}
.lange-liste,
.uke-liste,.fnl-liste,.msgs-list,.aufg-liste,.pkx,.kat-wrap,.qmu-raeume,
.chat-schichtliste,
.sec-b:has(>.drow),.sec-b:has(>.ln-card),.sec-b:has(>.antrag-row),.sec-b:has(>.kf-item),
.sec-b:has(>.psa-row){
 max-height:var(--h-lange-liste);overflow-y:auto;overscroll-behavior:contain}
@media print{:root{--h-lange-liste:none}}
.msgs-list>.inp.msearch{position:sticky;top:0;z-index:2;margin-top:0}
```

- **La taille standard est celle que la maison écrit déjà pour `.kf-liste`**,
  « LA liste de l'application » (139 emplois dans 45 fichiers, note de
  `styles.js:17819`). Un banc le vérifie : si `.kf-liste` change, le jeton
  doit changer avec elle. Le jour où Wilfrid veut une autre hauteur, **une
  seule valeur change**.
- **`.lange-liste` est la classe réutilisable** pour les écrans à venir ; les
  quatorze autres sélecteurs sont les listes déjà mesurées, rattachées à la
  même règle.
- **Inerte quand la liste est courte** : `max-height` ne s'active que si le
  contenu dépasse (c'est la phrase du bloc de `styles.js:3515`). Une liste de
  trois cartes ne bouge pas d'un pixel.
- **À l'impression, rien n'est coupé** : le jeton passe à `none`, un seul
  endroit pour les quinze sélecteurs.
- **La recherche reste sous les yeux** : `.msgs-list` porte SON champ de
  recherche DANS la liste (`App.jsx:13824`) ; bornée sans rien d'autre, le
  champ partait au premier coup de molette. Il est `sticky`, au même poids
  que la règle qui pose sa marge (`styles.js:1445`), sinon `margin-top:0`
  perdrait.

### b) L'écran Mitteilungen : la liste des fils n'est plus « ganz »

`src/modules/chat/components/DispoChatFaeden.jsx:153` — la liste portait
`kf-liste **ganz** chat-schichtliste`, et `.ganz` **annule nommément** la
borne de la maison (`styles.js:3533`, posée le 04.09 pour les Stellungnahmen
et la Noten-Übersicht : « jamais dans une lucarne de 60 vh »). Cette liste-ci
n'est ni une Stellungnahme ni une note : elle porte **une carte par Baustelle
de la semaine** — quarante cartes la semaine où il y a quarante chantiers.
`ganz` tombe, la borne de `.kf-liste` reprend. Mesure à l'écran :
`max-height:none / overflow:visible` → `540px / auto`.

---

## ③ L'INVENTAIRE, ZONE PAR ZONE, AVEC LES CHIFFRES

Mesure **avant** sur le staging ; mesure **après** dans **la même session,
sur les mêmes données**, en posant le bloc livré à la fin de la feuille de
l'app (voir ④ « comment l'après a été mesuré »). `page` = `scrollHeight` du
document ; `zone` = `scrollHeight` du conteneur ; `vue` = sa hauteur visible.

| vue | `path:line` du conteneur | page avant | page après | écrans | zone | vue après |
|---|---|---|---|---|---|---|
| `unterkunft` | `src/styles.js:14135` `.uke-liste` (`UnterkunftEntscheidung.jsx:712`) | 92 013 | **1 521** | 102,2 → **1,7** | 91 033 (90 cas) | 540 |
| `stamm` | `src/styles.js:14587` `.fnl-liste` (`FunktionsListe.jsx:301`) | 68 837 | **9 482** | 76,5 → **10,5** | 58 960 (125) | 540 |
| `msgs` | `src/styles.js:973` `.msgs-list` (`App.jsx:13823`) | 10 770 | **2 410** | 12,0 → **2,7** | 7 523 (125) | 538 |
| `durchfuehrung` | `src/styles.js:1574` `.pkx` | 9 611 | **1 999** | 10,7 → **2,2** | 6 309 (26) | 540 |
| `assistent` | `src/styles.js:18078` `.kat-wrap` | 9 234 | **2 100** | 10,3 → **2,3** | 7 674 (17) | 540 |
| `lohnmonat` | `.sec-b` > 192 × `.drow` | 8 687 | **1 817** | 9,7 → **2,0** | 7 410 | 540 |
| `ln` | `.sec-b` > 26 × `.ln-card` | 7 887 | **2 264** | 8,8 → **2,5** | 6 163 | 540 |
| `antr` | `.sec-b` > `.antrag-row` | 7 092 | **3 633** | 7,9 → **4,0** | 1 263 + 3 277 | 540 |
| `todos` | `src/styles.js:12167` `.aufg-liste` | 5 537 | **3 425** | 6,2 → **3,8** | 2 652 (35) | 540 |
| `abwesenheiten` | `.sec-b` > 19 × `.kf-item` | 5 060 | **1 670** | 5,6 → **1,9** | 3 930 | 540 |
| `qmcockpit` | `src/styles.js:16039` `.qmu-raeume` | 3 450 | **2 674** | 3,8 → **3,0** | 1 316 (6) | 540 |
| `stamm` (PSA) | `.sec-b` > 13 × `.psa-row` | — | — | — | 1 438 | 540 |
| `msgs` (fils) | `DispoChatFaeden.jsx:153` `.kf-liste.chat-schichtliste` | 10 770 | **3 568** | 12,0 → **4,0** | 758 (7 fils) | 540 |

**Après la pose, nouveau balayage : il ne reste AUCUNE liste non bornée** sur
`msgs`, `qmcockpit`, `stamm`, `todos`, `antr`. Ce qui reste de hauteur sur
`stamm` (9 482 px) et `antr` (3 633 px) n'est pas une liste : c'est une **pile
de sections** (`stamm` en empile vingt). Voir ⑤, question ③.

**Captures avant / après** :
`docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/d2-listes-defilement/` — une paire
`<vue>-avant.jpg` / `<vue>-apres.jpg` par zone, plus `msgs-fils-apres.jpg`
(l'écran de la capture de Wilfrid) et `datencenter-avant-question.jpg`.

---

## ④ « ET POUR LES MITTEILUNGEN LES MESSAGES ARCHIVÉES DOIVENT ÊTRE EN BAS »

**Mesuré, et il n'y a rien à corriger — je ne corrige que l'écart prouvé.**

- `archivierteNachUnten` (`src/modules/chat/logic.js:345`) existe depuis le
  11.09, et `wochenFaeden` la traverse **en dernier** (`logic.js:397`) : le
  tri par block passe d'abord, elle repousse les archivés ensuite.
- **À l'écran, le 25.10** (KW 43, compte master) : sept fils, ordre rendu
  `A A A A A A A` — tous archivés, **aucun archivé au-dessus d'un vivant**.
  La semaine réelle ne mélangeait pas les deux états, donc l'écran seul ne
  pouvait pas trancher.
- **Donc un banc le prouve à l'écran sur une semaine mélangée** que la
  journée ne pouvait pas produire : cinq Baustellen, deux vivantes, trois
  archivées, **rangées à l'envers de l'ordre voulu** dans la source. Le
  composant est rendu et la suite des pastilles est lue dans le HTML :
  `v v A A A`. Cette clause était **VERTE dès le premier jeu** — c'est la
  preuve qu'il n'y avait pas de défaut là, pas un banc écrit après coup.

**Comment l'« après » a été mesuré, exactement.** Le conteneur n'a pas les
clefs du staging (`VITE_SUPABASE_URL_STAGING` / `_KEY_STAGING` absentes : un
build local rend « Adresse oder Schlüssel fehlen im Build »). L'après est donc
mesuré **sur le staging, dans la même session, sur les mêmes données**, en
ajoutant le texte du bloc livré **à la fin de la feuille de style de l'app**
— le texte est **lu dans `src/styles.js`**, jamais recopié à la main. Un
`<style>` séparé ne suffisait pas : il se classe AVANT la feuille de l'app
dans `document.styleSheets`, et une règle de même poids écrite plus tôt
l'emportait — ce qui n'arrive pas dans le fichier livré. Pour la liste des
fils, le changement livré (la classe `ganz` qui tombe) est appliqué au DOM.

---

## ⑤ CE QUE JE NE TRANCHE PAS — TROIS QUESTIONS POUR WILFRID

### ① Le Datencenter : deux ordres de Wilfrid se croisent

Le tableau des documents (`.dz-tabelle`, **340 lignes, 53 962 px**, la page à
**55 659 px soit 61,8 écrans**) est la **deuxième plus longue zone de
l'application**. Il n'est **pas** dans le groupe livré, et ce n'est pas un
oubli : sa borne a été retirée **par clause** — la **clause 311 du Wortlaut**,
« le cadre du tableau ne défile plus en hauteur dans la page »
(`src/styles.js:16760-16762`), tenue par le banc
`src/__tests__/wortlaut-311-redesign-fenetre-3.test.js` **et son MUTANT**
(c'est ce mutant qui a arrêté ma première pose).

**La mesure est faite** : en remettant la borne, la page tombe de
**55 659 px à 2 236 px (61,8 → 2,5 écrans)**. La clause 311 n'est **pas**
touchée. **Question : remet-on la borne sur ce tableau, ou le Datencenter
reste-t-il hors du standard ?** Si la réponse est « on la remet », c'est une
ligne : ajouter `.dz-tabelle>.table-scroll` au groupe, et re-viser la clause
311 et son mutant.

*(La même tension est écrite ailleurs sous le nom « faute 6 de l'étalon »
— `styles.js:16246` : un cadre qui défile DANS une page qui défile. Elle ne
vaut plus ici : la page revient à un écran et demi, donc l'ascenseur de la
liste devient le SEUL long défilement de l'écran.)*

### ② « La taille des info doit avoir une taille standard » : un seul bloc ne tient pas

Hauteur **médiane d'un item**, même mesure : `msgs` 59 px, `todos` 68,
`durchfuehrung` 222, `assistent` 428, `stamm` 449 — **tous tiennent** dans la
fenêtre standard (540 px à 900 px de haut).

**Un seul n'y tient pas** : `.uke-fall`, le cas d'un Mitarbeiter dans
l'Unterkunft — **972 px de médiane** (939 au plus court, 1 112 au plus long),
soit presque **deux fenêtres**. La liste reste bornée (sans elle la page
faisait **cent deux écrans**), mais **on y lit un cas à la fois**.

Cela ne se répare pas dans la feuille : il faut **raccourcir ou replier LE
CAS** (`src/modules/unterkunft/components/UnterkunftEntscheidung.jsx`) — six
pavés de faits, deux rangées de quatre cartes. **Question : replie-t-on le
cas (un dépliant par cas, fermé par défaut), ou le raccourcit-on ?** Ce n'est
pas mon fichier et ce n'est pas une décision de lot.

### ③ `stamm` et `antr` : une pile de sections, pas une liste

Après la pose, `stamm` fait encore **9 482 px (10,5 écrans)** : non pas une
liste, mais **vingt `section.sec` empilées**. `antr` : 3 633 px, sept
sections. Borner une section n'aurait pas de sens (on ne lit pas une section
dans une lucarne). **Question : ces écrans doivent-ils passer en onglets ou
en dépliants ?** C'est un redécoupage d'écran, pas un système de défilement.

---

## ⑥ BANC NOMMÉ, CHIFFRES, CODES DE SORTIE NUS

**Banc neuf** : `src/__tests__/lauf4/d2-lange-listen-rollen.test.jsx`
— **20 clauses**.

| moment | résultat | code |
|---|---|---|
| **ROUGE, avant toute correction** | **18 échecs**, 1 réussite (la clause « archivés en bas », verte dès le départ : il n'y avait pas de défaut là) | `1` |
| **VERT, après correction** | **20 réussites** | `0` |

Il tient : le bloc existe ; le jeton existe et vaut **exactement** la borne de
`.kf-liste` ; chacune des **douze** zones mesurées est dans le groupe ; la
neutralisation à l'impression ; la recherche `sticky` au bon poids ; aucune
couleur en dur dans le bloc neuf (charte 4B point 1) ; la liste des fils ne
porte plus `ganz` ; `.chat-schichtliste` est bornée pour les deux autres
écrans de fils ; et l'ordre rendu des fils sur une semaine mélangée.

**Épingle re-visée, déclarée** :
`src/modules/chat/__tests__/agenten-format-baustellen-chat.test.jsx:131`
tenait **l'inverse** depuis le 04.09 (`expect(html).toContain("kf-liste ganz")`).
Elle dit maintenant `.not.toContain("kf-liste ganz")`, avec la date, la
citation de Wilfrid et la mesure (10 770 px pour une fenêtre de 900) écrites
au-dessus.

**Bancs rejoués** (modules touchés + tous ceux qui lisent `src/styles.js`) :

| lot de bancs | fichiers | essais | code |
|---|---|---|---|
| `src/modules/chat` (module touché) | 21 | 259 | `0` |
| tous les bancs lisant `src/styles.js` (`src/__tests__` + `src/modules/*/__tests__` + `src/lib/__tests__`) + `src/modules/chat` + le banc neuf | **171** | **3 077** | `0` |
| `npm run build` | — | — | `0` |
| `npx eslint` sur les quatre fichiers touchés | — | — | `0` |

Deux bancs ont rougi en chemin et ont été **écoutés, pas contournés** :
`wortlaut-311-redesign-fenetre-3` (→ le Datencenter sort du groupe, question
①) et `wortlaut-507` / `wortlaut-474` (→ le bloc est **déplacé**, voir ⑦).

---

## ⑦ LES RÈGLES DE CODE, TENUES ET DÉCLARÉES

- **`src/legacy/App.jsx` n'est pas touché.** `wc -l` = **22 593**, invariant.
  Aucun remplacement n'a été nécessaire : `.msgs-list` se borne depuis la
  feuille.
- **`src/styles.js` : INSERTION PURE de 94 lignes, zéro ligne retirée**
  (`git diff` : `94 insertions(+)`, `0` suppression). 21 320 → 21 414 lignes.
  **Déclaration de l'insertion**, comme demandé :
  - Les citations par numéro de ligne de `src/styles.js` vont de **l.11396 à
    l.21011** (neuf citations : `HERITAGE-LAUF-4.json`, PORTE-3, K16V,
    ANC2/ANC3 — c'est la note du banc
    `src/modules/projekte/__tests__/u3-checkliste-charte-und-sprachen.test.js:57`
    qui les recense et qui pose la règle « REMPLACER JAMAIS INSÉRER »).
  - Le bloc est inséré **après `fin WORTLAUT 495` (l.21109)**, donc **après
    la dernière ligne citée (21011)** : **aucune citation ne glisse**.
  - **Pourquoi pas à la toute fin du fichier**, où je l'avais mis d'abord :
    le banc `wortlaut-507-ln-unterschrift-scroll.test.js:179` tient que
    **rien d'autre qu'un bloc WORTLAUT de numéro supérieur ne suit le 507**,
    et `wortlaut-474-portrait.test.js:164` la même chose après le 474. Le
    bloc est donc posé **là où la maison pose déjà un bloc ANCRÉ de fin de
    feuille** (`== ANKER-A14 ==`, juste après). Les deux bancs sont verts
    sans qu'une seule de leurs épingles ait été re-visée.
  - Un détail du même ordre : le commentaire du bloc ne peut pas commencer
    une ligne par `WORTLAUT 311` (les deux bancs ci-dessus lisent ce motif
    en début de ligne) — il dit « la clause 311 du Wortlaut ».
- **Aucun fichier d'un autre lot n'est écrit.** Les quatre fichiers touchés
  sont la feuille, le composant du chat nommé dans mon brief, son banc de
  format, et mon banc neuf.
- **Aucun artefact fabriqué** : pas de `LIENS-*`, pas de `*.kontrolle.json`,
  pas de `gate-sweep.json`, aucun SQL, aucune pose.

---

## ⑧ LES QUATRE FICHIERS TOUCHÉS

| fichier | ce qui change |
|---|---|
| `src/styles.js` | +94 lignes, bloc `== ANKER-D2-LANGE-LISTEN ==` (l.21111-21203), inséré après l.21109 |
| `src/modules/chat/components/DispoChatFaeden.jsx` | la liste des fils perd `ganz` (l.153) + le commentaire qui dit pourquoi |
| `src/modules/chat/__tests__/agenten-format-baustellen-chat.test.jsx` | épingle re-visée, datée et motivée (l.131) |
| `src/__tests__/lauf4/d2-lange-listen-rollen.test.jsx` | **neuf** — 20 clauses |
| `docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/d2-listes-defilement/` | **neuf** — 24 captures avant/après |
