# RENDU — D2 · les longues listes défilent dans leur cadre (25.10.2026)

> **Seconde passe, après « corrige et continu ».** Les trois questions du § ⑤
> ont été posées avec leur mesure ; la réponse reçue dans la fenêtre du lot
> étant « corrige et continu », **① et ② sont corrigées** et leur section
> ci-dessous dit ce qui a été fait. **③ ne l'est pas, et la mesure dit
> pourquoi** : il n'y reste ni liste non bornée ni bloc hors standard — voir
> § ⑤③.

**Tête de départ** : `f896dd406703e3b120dcfcdba872539d4e121cd0` (`origin/fonte-train12`, train 12),
puis **`5dacd70bd` fondu dedans** (le HOTFIX Einsatztabelle posé après le train 12,
celui que le staging sert désormais — d2, 25.10). Il ne touche que
`src/legacy/App.jsx` (14 remplacements 1:1, aucune ligne ajoutée ni retirée) et
**aucun des fichiers de ce lot** : fusion sans conflit, et les mesures ci-dessous
**re-jouées sur cette tête** rendent les mêmes chiffres, au pixel.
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

`src/styles.js:21111-21229` — bloc neuf `== ANKER-D2-LANGE-LISTEN ==` :

```css
:root{--h-lange-liste:min(60vh,560px)}
.lange-liste,
.uke-liste,.fnl-liste,.msgs-list,.aufg-liste,.pkx,.kat-wrap,.qmu-raeume,
.chat-schichtliste,
.sec-b:has(>.drow),.sec-b:has(>.ln-card),.sec-b:has(>.antrag-row),.sec-b:has(>.kf-item),
.sec-b:has(>.psa-row),
.dz-tabelle>.table-scroll{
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

### c) Le cas de l'Unterkunft se replie

`src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:789` — le seul
bloc d'info de l'application qui ne tenait pas dans la taille standard
(**1 043 px de médiane**) passe derrière un dépliant fermé et retombe à
**118 px**. Détail et chiffres au § ⑤②.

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
| `datencenter` | `.dz-tabelle>.table-scroll` (`DatencenterView.jsx:621`) | 55 659 | **2 236** | 61,8 → **2,5** | 53 962 (340 lignes) | 540 |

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

## ⑤ LES TROIS QUESTIONS, ET CE QU'ELLES SONT DEVENUES

Les trois ont été posées **avec leur mesure** avant d'être tranchées. Réponse
reçue dans la fenêtre du lot : **« corrige et continu »**.

### ① Le Datencenter — CORRIGÉ, et la clause 311 re-visée, pas effacée

Le tableau des documents (`.dz-tabelle`, **340 lignes, 53 962 px**, la page à
**55 659 px soit 61,8 écrans**) est la deuxième plus longue zone de
l'application. Sa borne avait été retirée **par clause** — la **clause 311 du
Wortlaut**, « le cadre du tableau ne défile plus en hauteur dans la page »
(`src/styles.js:16760-16762`), tenue par
`src/__tests__/wortlaut-311-redesign-fenetre-3.test.js` **et son mutant**.

`.dz-tabelle>.table-scroll` entre dans le groupe standard. Mesure à l'écran :
**55 659 → 2 236 px (61,8 → 2,5 écrans)**, cadre borné à 540 px, `overflow:auto`.

**La clause 311 n'est pas effacée, elle est re-visée** — avec sa raison écrite
au-dessus de l'épingle :
- sa raison était la « faute 6 de l'étalon » (un cadre qui défile DANS une page
  qui défile), **mesurée quand le tableau faisait 1 599 px pour un cadre de
  558** ;
- à **53 962 px** la faute a changé de camp : c'est la PAGE qui défile de
  soixante-deux écrans, et borner le cadre la **supprime** au lieu de la créer ;
- **au téléphone rien ne bouge** : sous 620 px les lignes sont des CARTES et une
  lucarne de 60 vh y serait exactement le défaut que la clause nommait. Le banc
  continue d'exiger `none` à 375 px, et `var(--h-lange-liste)` à 1024 et 1440.
- la ligne d'origine (`:16762`) est **laissée en place, intacte** ; c'est celle
  du bloc neuf qui la couvre, et elle se retire en une ligne.

**Et un défaut du banc trouvé en chemin, réparé.** Son mutant retirait
`.dz-tabelle>.table-scroll{max-height:none}` et attendait le retour de la
lucarne **à 1440**. Mais à **375 px** ce n'est pas cette ligne qui déplie le
cadre : c'est la force posée pour les cartes,
`.table-scroll.tbl-karten{max-height:none!important}` (`styles.js:8273`). Le
mutant visait une ligne **inerte à cette largeur** : il **restait vert** quand
on retirait le vrai gardien. Il vise maintenant ce gardien-là, et un second
mutant tient la ligne du 25.10.

### ② Le cas de l'Unterkunft — CORRIGÉ : il se replie

C'était l'autre moitié de l'ordre : « la taille des info doit avoir un taille
standart ». Hauteur **médiane d'un item**, mesurée : `msgs` 59 px, `todos` 68,
`durchfuehrung` 222, `assistent` 428, `stamm` 449 — **tous** tiennent dans la
fenêtre standard. **Un seul** n'y tenait pas : `.uke-fall`, **1 043 px de
médiane** sur 90 cas (jusqu'à 1 183) — presque **deux fenêtres**. Borner la
liste ne suffisait donc pas : on y lisait **la moitié d'un cas**.

`src/modules/unterkunft/components/UnterkunftEntscheidung.jsx:789` — le corps
du cas passe derrière un `<details class="uke-fall-mehr">`, **fermé à
l'ouverture**.

| | avant | après |
|---|---|---|
| hauteur médiane d'un cas | **1 043 px** | **118 px** |
| hauteur du plus long cas | 1 183 px | 163 px |
| hauteur de la liste (90 cas) | 97 352 px | **12 502 px** |
| cas entiers visibles dans la fenêtre | 0 (la moitié d'un) | **4** |

- **Reste dehors ce qui sert à CHOISIR quel cas ouvrir** : le nom, le chantier,
  la pastille d'état, les motifs, la prochaine action — **et l'erreur**
  (`role="alert"` : une alerte cachée dans un dépliant fermé n'est pas une
  alerte ; elle est restée hors du dépliant, en bas du cas).
- **Passent dedans** : les huit faits, la recherche externe, l'offre, la
  décision.
- **Aucune porte, aucun droit, aucun texte ne bouge** : le corps du cas est le
  même à la ligne près. L'indentation est laissée telle quelle pour que le diff
  reste lisible — 38 insertions, **zéro suppression**, la première à la l.789,
  donc **après** toutes les lignes de ce fichier citées ailleurs (≤ 675).
- **L'idiome est celui de cet écran**, pas un idiome neuf : `.uke-fiche-auf`
  (la Suchfiche) et le dépliant « Kandidat eintragen » du même fichier (l.639)
  sont déjà des `summary` fermés par défaut. C'est aussi la lettre de la
  **clause 502** : « les dépliants restent repliés pour que la grille reste
  dans le premier écran et demi ».
- L'ancre neuve `unterkunft-entscheidung.fall.mehr` est **déclarée aux deux
  registres** que la maison tient (`src/modules/unterkunft/anker.js` et
  `src/diagnose/schirme-nach-abbildung.json`) — leur banc l'exige, et il a eu
  raison de m'arrêter deux fois.

### ③ `stamm` et `antr` — PAS corrigés, et la mesure dit pourquoi

Après les deux passes, `stamm` fait **9 519 px**. Ce n'est **ni une liste non
bornée, ni un bloc hors standard** : c'est **vingt `section.sec` empilées**, et
**aucune ne dépasse 978 px** — la plus haute « Mitarbeiter nach Funktion »
978, puis 855, 849, 744, 737, 686, 634, 578. Nouveau balayage : **aucune liste
non bornée ne subsiste** sur `stamm`, `antr`, `msgs`, `todos`, `qmcockpit`.

Ce qui reste n'est donc pas un défaut de défilement ni de taille : c'est
**vingt sujets sur un écran**. Le replier demanderait de **re-couper l'écran**
(onglets ou dépliants), ce qui change la navigation de tout le monde et sort de
« met ce système de scrollage ». Les deux ordres du 25.10 sont tenus sur cet
écran ; **si tu veux aussi le re-couper, c'est un mot et je le fais** — les
chiffres ci-dessus donnent déjà le découpage naturel.

## ⑥ BANC NOMMÉ, CHIFFRES, CODES DE SORTIE NUS

**Banc neuf** : `src/__tests__/lauf4/d2-lange-listen-rollen.test.jsx`
— **26 clauses** (20 à la première passe, 6 à la seconde).

| passe | moment | résultat | code |
|---|---|---|---|
| 1 · le défilement | **ROUGE, avant correction** | **18 échecs**, 1 réussite (la clause « archivés en bas », verte dès le départ : il n'y avait pas de défaut là) | `1` |
| 1 · le défilement | **VERT** | **20 réussites** | `0` |
| 2 · la taille du cas | **ROUGE, avant correction** | **5 échecs** sur les 5 clauses neuves, 21 réussites | `1` |
| 2 · la taille du cas | **VERT** | **26 réussites** | `0` |

*(Les deux clauses du premier jet qui passaient **à vide** — elles comparaient à
un index `-1` — ont été resserrées avant la correction : 3 rouges sont devenues
5. Une clause qui ne peut pas rougir ne prouve rien.)*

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

**Épingles re-visées à la seconde passe**, datées et motivées :
`wortlaut-311-redesign-fenetre-3.test.js` — la clause du cadre (375 px garde
`none`, 1024 et 1440 prennent la borne standard) et **ses deux mutants**, dont
l'un visait une ligne inerte et restait vert (§ ⑤①).

**Bancs rejoués** (modules touchés + tous ceux qui lisent `src/styles.js`) :

| lot de bancs | fichiers | essais | code |
|---|---|---|---|
| `src/modules/chat` | 21 | 259 | `0` |
| `src/modules/unterkunft` | 104 | 1 277 | `0` |
| tous les bancs lisant `src/styles.js` + `src/modules/chat` + `src/modules/unterkunft` + le banc neuf | **271** | **4 325** | `0` |
| `npm run build` | — | — | `0` |
| `npx eslint` sur les sept fichiers touchés | — | — | `0` |

Quatre bancs ont rougi en chemin et ont été **écoutés, pas contournés** :
`wortlaut-311-redesign-fenetre-3` (→ épingle re-visée avec sa raison, § ⑤①),
`wortlaut-507` / `wortlaut-474` (→ le bloc est **déplacé**, voir ⑦),
`design.kein-backtick-in-styles` (→ un accent grave dans un commentaire CSS
fermait le gabarit : retiré) et `k311-les-ancres-du-module` (→ l'ancre neuve
déclarée aux **deux** registres).

---

## ⑦ LES RÈGLES DE CODE, TENUES ET DÉCLARÉES

- **`src/legacy/App.jsx` n'est pas touché.** `wc -l` = **22 593**, invariant.
  Aucun remplacement n'a été nécessaire : `.msgs-list` se borne depuis la
  feuille.
- **`src/styles.js` : INSERTION PURE de 120 lignes, zéro ligne retirée**
  (`git diff f896dd406 --numstat` : `120  0`). 21 320 → 21 440 lignes.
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

## ⑧ LES SEPT FICHIERS TOUCHÉS

| fichier | ce qui change | insertions / suppressions |
|---|---|---|
| `src/styles.js` | bloc `== ANKER-D2-LANGE-LISTEN ==` (l.21111-21229), inséré après l.21109 | `120 / 0` |
| `src/modules/chat/components/DispoChatFaeden.jsx` | la liste des fils perd `ganz` (l.153) + le commentaire qui dit pourquoi | `14 / 1` |
| `src/modules/unterkunft/components/UnterkunftEntscheidung.jsx` | le corps du cas passe derrière un dépliant fermé (l.789) | `38 / 0` |
| `src/modules/unterkunft/anker.js` | l'ancre `…fall.mehr` déclarée | `1 / 0` |
| `src/diagnose/schirme-nach-abbildung.json` | la même ancre au registre des écrans | `1 / 0` |
| `src/modules/chat/__tests__/agenten-format-baustellen-chat.test.jsx` | épingle re-visée, datée et motivée (l.131) | `21 / 2` |
| `src/__tests__/wortlaut-311-redesign-fenetre-3.test.js` | clause du cadre re-visée + les deux mutants | — |
| `src/__tests__/lauf4/d2-lange-listen-rollen.test.jsx` | **neuf** — 26 clauses | — |
| `docs/AUTOPILOT/VT2609/LAUF-4/RAPPORTS/d2-listes-defilement/` | **neuf** — 26 captures avant/après | — |

`src/legacy/App.jsx` **n'est pas touché** : `wc -l` = **22 593**, invariant, et
le fichier n'apparaît pas dans le diff.
