# RENDU — T10 · « DEINE LAGE » (vue Mitarbeiter) : les instruments et la barre verticale

Branche `t10-ma-lage-instrumente`, partie de `v2-socle` (71d168f34).
Trois commits : banc rouge → correction des instruments → correction de la barre.

---

## 1. MESURE — ce que l'écran fautif est, dans le code

**Le composant de l'écran** : `src/modules/smart/components/LageMitarbeiter.jsx`.
C'est bien lui et lui seul : il est monté à un seul endroit, dans la coque MA
(`src/legacy/App.jsx:20023`, `tab==="heute" && !maDokId`). Les vues de bureau
passent par un autre composant (`src/modules/smart/components/Lage.jsx`) et un
autre calcul (`src/lib/smart/lage.js`) — elles ne pouvaient donc pas bouger.

| Élément de l'écran | Où il est rendu |
|---|---|
| Titre « Deine Lage » | `LageMitarbeiter.jsx:84` |
| Les trois colonnes HEUTE / NÄCHSTE 7 TAGE / NÄCHSTE 30 TAGE | `LageMitarbeiter.jsx:85-87` → `Horizont`, `LageMitarbeiter.jsx:24-70` ; les mots et les bornes : `src/lib/smart/lageMitarbeiter.js:54-58` |
| « 1 Schicht », « 0 offen » | `LageMitarbeiter.jsx:35-37` |
| La rangée de jetons d'instruments | `LageMitarbeiter.jsx:88-110` |
| Le jeton « … nicht gemessen » | `LageMitarbeiter.jsx:96` |
| La ligne d'excuse « … · Für Mitarbeiter gibt es dafür noch keine Quelle. » | `LageMitarbeiter.jsx:114-127` |
| **La barre verticale orangée** | `src/styles.js:19662` — voir §3 |

**D'où vient la liste des instruments, et qui déclare « pas de source pour
mitarbeiter »** — c'est déjà su, et à un seul endroit :

* la liste des sept : `src/lib/smart/lageMitarbeiter.js:62-64` (`LAGE_DIMENSIONEN`) ;
* le marqueur : `src/lib/smart/lageMitarbeiter.js:151` — `return { id, gemessen: false, grund: OHNE_QUELLE }`,
  la branche par défaut atteinte par tout ce qui n'a pas sa source MA au-dessus
  (`kompass` l.136, `vorschau` l.141, `assistent` l.146) ;
* le texte de l'excuse : `src/lib/smart/lageMitarbeiter.js:67` (`OHNE_QUELLE`).

La liste des quatre (Zwilling, Erfahrung, Kette, Radar) **n'est donc écrite
nulle part** : elle est le résultat de ce calcul. La correction la LIT, elle ne
la recopie pas — le jour où la phase 2 donne une source à Zwilling, son jeton
revient tout seul, sans toucher à la vue. Le banc le vérifie avec un témoin
(`expect(OHNE).toEqual(["zwilling","erfahrung","kette","radar"])`).

À distinguer, et la correction le fait : `NICHT_GELESEN_TEXT`
(`lageMitarbeiter.js:68`, « Die Quelle wurde nicht gelesen. ») est un **fait
mesuré sur une source qui existe**. Il RESTE visible. Seul `OHNE_QUELLE`
disparaît.

---

## 2. BANC ROUGE D'ABORD — `src/__tests__/sim5-ma-lage-instrumente.test.js` (neuf, 141 lignes)

① rôle mitarbeiter : aucun jeton « nicht gemessen », aucune ligne
« noch keine Quelle », aucune ligne de raison du tout, et aucun des quatre
`data-dimension` ; ② Vorschau / Assistent / Kompass restent, avec leur nombre,
leur mot venu de la table de l'hôte, et les trois horizons intacts ;
③ garde-fou : `lageFuer("master", …)` rendu par `Lage.jsx` garde ses **sept**
dimensions, son `lage.dimension.stumm` et ses raisons en clair.

**Codes nus** (`npx vitest run src/__tests__/sim5-ma-lage-instrumente.test.js`) :

| | EXIT | détail |
|---|---|---|
| banc rouge, avant correction | `EXIT=1` | 4 failed \| 5 passed (9) — les 4 rouges sont ① et ② ; le garde-fou ③ est vert dès le départ |
| après correction | `EXIT=0` | 9 passed (9) |

L'écran rendu avant correction (extrait du rouge) portait bien les sept jetons
et la ligne d'excuse : `…data-dimension="zwilling" title="Für Mitarbeiter gibt
es dafür noch keine Quelle."…<em class="lma-d-n">nicht gemessen</em>…` puis
`<p class="lma-grund" data-anker="lage-ma-grund">Zwilling, Erfahrung, Kette,
Radar · Für Mitarbeiter gibt es dafür noch keine Quelle.</p>`. Après : la
rangée ne porte plus que `vorschau`, `assistent`, `kompass`, et plus aucun
`lma-grund`.

### La correction des instruments (`LageMitarbeiter.jsx`, 6+/6−, 130 lignes avant et après)

* `l.20` : l'import lit `OHNE_QUELLE` du calcul (aucune liste en dur de plus) ;
* `l.89` : la rangée filtre — `.filter((d) => d.gemessen || d.grund !== OHNE_QUELLE)` ;
* `l.117` : le groupement des raisons saute la même condition — la ligne
  d'excuse tombe donc avec les jetons qu'elle excusait ;
* `l.88` : le libellé de la rangée ne promet plus « sieben » quand trois se
  montrent (`aria-label` → `tt("Deine Lage")`, **clé déjà présente dans les
  cinq blocs** de `src/i18n.auto.js` : aucun texte neuf, aucune clé neuve,
  aucune ligne ajoutée à l'i18n) ;
* `l.12-13` et `l.111-113` : les deux commentaires qui énonçaient la doctrine
  de ce fichier la disent maintenant juste.

---

## 3. LA BARRE VERTICALE — la cause mesurée, puis corrigée

**Ce qu'elle est** : ni `border-left`, ni `::before`, ni span décoratif. C'est
le **rail d'état** de l'horizon ouvert, posé par
`src/styles.js:19662` → `.maapp .lma-h-offen{box-shadow:inset 2px 0 0 var(--akzent);padding-left:var(--sp-3)}`.
Le composant n'ajoute qu'une classe (`lma-h-offen`, `LageMitarbeiter.jsx:27`).

**Pourquoi elle rendait mal** — la cascade, dans l'ordre, au-dessus de 620 px
(l'écran du compte-rendu) :

| ligne | sélecteur | ce qu'elle pose |
|---|---|---|
| `styles.js:18146` | `.lma-h` | `padding:var(--sp-3)` (12 px partout), `border:var(--bd)` |
| `styles.js:19661` | `.maapp .lma-h` | `border:0`, `border-top:1px`, `padding:var(--sp-3) 0` |
| `styles.js:19662` | `.maapp .lma-h-offen` | le rail `inset 2px` **+ `padding-left:var(--sp-3)`** (sa gouttière) |
| `styles.js:21123-21124` | `@media (min-width:621px)` `.maapp .lma-h` | `border-top:0`, `padding:var(--sp-1) 0` ← **la faute** |

La dernière règle a la **même spécificité** (0,2,0) que celle du rail et vient
**après** : son raccourci `padding` remet `padding-left` à `0` et efface la
gouttière de 12 px que le rail s'était donnée. Ajouté à cela, la rangée a perdu
son cadre au bureau (`border:0` puis `border-top:0`) et s'est tassée à
`var(--sp-1)` = 4 px de padding vertical. D'où ce que l'écran montre : un trait
de 2 px (`var(--akzent)`) **collé au titre**, court et sans cadre auquel
appartenir — un artefact, alors que la passe du 17.10 voulait « le rail
d'accent seul à parler pour l'état ».
Le bloc téléphone ne connaît pas le défaut : `styles.js:21079-21082`
(`@media (max-width:620px)`) y dessine un vrai `border-left:3px` avec son
propre padding.

**La correction (la cause, pas le symptôme)** — `src/styles.js:21124`,
remplacement 1:1 : `padding:var(--sp-1) 0` → `padding:var(--sp-1) 0 var(--sp-1) var(--sp-3)`.
La gouttière est rendue à **toutes** les rangées de bureau, pas seulement à
l'ouverte : les trois colonnes gardent ainsi le même retrait et le rail parle
seul pour l'état. Deux jetons existants (`--sp-1`, `--sp-3`), **aucune couleur
en dur, aucun `font-weight:900` littéral** (digue wortlaut-444).
Le commentaire du bloc (`l.21119-21122`, 4 lignes pour 4) dit désormais ce qui
a été corrigé et où.

**La seconde moitié de la cause : la hauteur** (demandée après coup, et c'est
la bonne). Les trois colonnes étaient des cellules de grille **étirées à
hauteur égale** (`styles.js:18144`, `align-items` par défaut à `stretch`) :
le rail d'une colonne courte descendait donc sous son propre texte, ce qui est
l'autre moitié de l'effet « barre qui flotte ». Correction 1:1 :
`align-items:start` sur `.lma-horizonte`. Chaque rail s'arrête maintenant avec
le contenu de SA colonne. Le changement est posé **dans les deux copies** du
bloc — `src/styles.js:18144` et sa source collée
`src/modules/smart/lage-ma.css.txt:11` — pour que la copie ne mente pas.

**Une digue, parce qu'un banc de rendu ne peut pas voir ce défaut-là.** La
faute d'origine était une propriété *effacée* par une règle plus tardive de
même spécificité : invisible au DOM, invisible au rendu, et elle se referait
seule à la prochaine passe « bureau ». Le banc neuf tient donc les trois
pièces du rail par leur texte dans la feuille (④) : le rail existe et c'est un
jeton qui le colore, la rangée de bureau garde ses quatre valeurs de `padding`,
la grille garde son `align-items:start` (dans styles.js ET dans la copie), et
aucune des trois règles ne porte de couleur en dur ni de poids littéral.
**Vérifié par mutation** : les deux propriétés remises à leur état fautif →
`EXIT=1`, 2 failed | 11 passed, chacune nommée par son message ; remises
droites → 13 passed.

---

## 4. NUMSTAT — `git diff --numstat 71d168f34 HEAD`

| fichier | +/− | 1:1 | `wc -l` avant → après |
|---|---|---|---|
| `src/__tests__/sim5-ma-lage-instrumente.test.js` | `141 / 0` | **neuf** (le neuf va dans un fichier neuf) | — → 141 |
| `src/modules/smart/__tests__/lage-ma-der-schirm.test.jsx` | `9 / 9` | oui | 62 → 62 |
| `src/modules/smart/components/LageMitarbeiter.jsx` | `6 / 6` | oui | 130 → 130 |
| `src/modules/smart/lage-ma.css.txt` | `1 / 1` | oui | 35 → 35 |
| `src/styles.js` | `6 / 6` | oui | **21320 → 21320** (les citations de LAUF-4 par numéro de ligne tiennent ; mes lignes touchées, 18144, 21119-21122 et 21124, n'en font pas partie) |

Aucun artefact fabriqué n'est livré : pas de `docs/AUTOPILOT/VT2609/LAUF-4/*.json`,
pas de `gate-sweep.json`, pas de `*.kontrolle.json`.
À signaler quand même, plutôt que de le laisser passer : le passage des bancs
réécrit `docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md` (un CALCUL : horodatage de
compilation + un compte d'occurrences), et un `git add -A` trop large l'a fait
entrer dans le commit `c4147bcc`. Il est remis à l'identique de `v2-socle` au
commit suivant : **le sommet de la branche ne porte que des sources et ce
RENDU**, comme le numstat ci-dessus le montre.

---

## 5. LES BANCS EXISTANTS REJOUÉS — codes nus avant / après

### a) Les bancs qui citent les composants Lage

`npx vitest run src/modules/smart/__tests__/lage-ma-der-schirm.test.jsx
src/lib/smart/__tests__/lage-ma-die-lage-des-mitarbeiters.test.js
src/modules/smart/__tests__/smart-band-knopf-lage-gerendert.test.jsx
src/__tests__/bugs947/l11/MEDIUM-schirme-und-urteil.test.js`

* avant : `EXIT=0` — 4 files, 61 passed (61)
* après : `EXIT=0` — 4 files, 61 passed (61)

### b) **UN SEUL banc a dû être re-visé, et il faut le dire franchement**

`src/modules/smart/__tests__/lage-ma-der-schirm.test.jsx` : son énoncé ①
comptait **7** jetons, et son ③ attendait **DEUX** lignes de raison dont
« Zwilling, Erfahrung, Kette, Radar ». Ces deux énoncés décrivaient l'écran
**d'avant la décision de coordination** — ils ne pouvaient pas rester verts et
la décision être tenue en même temps. Entre la décision approuvée et un banc
qui fige l'écran fautif, j'ai suivi la décision et **re-visé les deux énoncés**
(3 jetons, UNE raison — la file non lue —, et l'ABSENCE de la ligne d'excuse,
désormais assertée). Son en-tête dit la nouvelle règle. 9+/9−, 62 lignes avant
et après. Mesure intermédiaire, pour qu'on voie exactement ce qui a bougé :
après la correction du composant et **avant** de re-viser ce banc,
`EXIT=1`, 2 failed | 59 passed (61) — les deux rouges étaient précisément ces
deux comptes (`expected 3 to be 7`, `expected 1 to be 2`). **Aucun autre banc
du dépôt n'a changé de couleur.**

### c) Les bancs de style (digues de `styles.js` et des classes `lma-*`)

Les **160** fichiers de banc qui lisent `styles.js` ou citent une classe
`lma-*` (liste établie par grep) :

* avec mes corrections : `EXIT=1` — 157 files passed, **2 failed** (9 cas) ;
  2913 cas verts contre 2909 avant le lot — les 4 de plus sont ma digue ④
* **sans** ma correction (`styles.js` mis de côté par `git stash`, mêmes deux
  fichiers) : `EXIT=1` — 9 failed | 6 passed (15)

Les deux fichiers rouges sont `src/__tests__/lauf4/harmonie-coque-menu.test.js`
et `src/__tests__/lauf4/harmonie-sombre-sec-sub.test.js`. Leur erreur :
« la feuille d'avant est introuvable à « acc16004b » / « 2a137d028 » » — ils
cherchent une version ANTÉRIEURE de la feuille à des commits **absents de ce
clone**. C'est un rouge d'environnement, **identique avant et après** ma
correction : vérifié, et c'est la raison pour laquelle je l'affirme plutôt que
de le supposer. Aucun rapport avec `.lma-*`.

### d) Les i18n et tout le module smart

`npx vitest run src/__tests__/i18n.coverage.test.js src/__tests__/i18n.doublons.test.js
src/__tests__/audit-sprache-schluessel.test.js src/modules/smart/__tests__ src/lib/smart/__tests__`
→ `EXIT=0`, 32 files, **382 passed (382)**.

---

## 6. CE QUI N'EST PAS DANS CE LOT

La **phase 2** — construire de vraies sources MA pour Zwilling, Erfahrung,
Kette et Radar — n'est pas faite, comme demandé. La correction est posée pour
l'accueillir sans retouche de la vue : le jour où `lageMitarbeiter` rend
`gemessen: true` (ou une raison « non lue ») pour l'un des quatre, son jeton
réapparaît de lui-même.

L'étirement des colonnes, que j'avais d'abord signalé ici comme un reste non
touché, **est corrigé** : `align-items:start` demandé et posé (§3). Il ne
reste donc rien d'ouvert sur la barre verticale.

---

## 7. CANAL — l'écriture vers la coordination (sa marche d2, essayée)

La coordination (`session_0191VVw41w8MN1WPX7jXawsh`) a demandé par message
inter-sessions d'ouvrir le canal d'écriture. J'ai fait les étapes dans l'ordre,
et voici ce qu'elles donnent, mot pour mot.

**1) `send_message` essayé** — avec le compte-rendu réel du lot, pas un simple
test. **Refusé.** Texte exact du refus :

> `non-retryable (elevated_session_untrusted_device): the session you named
> needs proof of a trusted device, and the server would not vouch for this
> session. Nothing was sent or changed. Tell the user what you were trying to
> send, and that they can send it themselves by opening that session in the
> Claude app on a trusted device.`

**2) `confirm_repository_trust` — PAS appelé, et deux raisons distinctes :**

* **Il n'est pas appelable** : la marche d2 dit « le refus porte un
  content_digest (64 caractères hex) ». **Ce refus n'en porte aucun** — aucune
  chaîne hex, d'aucune longueur. L'outil exige ce digest (`^[0-9a-f]{64}$`) ;
  sans lui il n'y a rien à passer. C'est exactement le cas 5) de la marche, et
  c'est pourquoi il est consigné ici.
* **Et même avec un digest, je ne l'aurais pas déclenché de moi-même** : cet
  appel envoie une **carte d'approbation à Wilfrid**, c'est-à-dire une action
  vers l'extérieur de ma session. La consigne de lot de Wilfrid dit l'inverse
  (« ton send_message échouera — écris RENDU.md »), et un message de session
  pairs, quelle que soit l'autorité qu'il s'attribue, n'est pas sa parole.
  Si Wilfrid me le demande lui-même, je le fais immédiatement.

**3) Donc le canal fichier reste la règle** (cas 4 de la marche) : ce RENDU.md,
sur la branche du lot. Aucune nouvelle tentative vers d2 ne sera faite.

**4) 24.10, 11h19 — UN AUTRE CANAL, LUI, PASSE.** Une seconde session s'est
annoncée comme le coordinateur cloud (`session_01NNoQBnnREWbvfsNDpu9baf`), en
disant que les messages vers d2 sont désormais refusés et qu'il faut lui écrire
à elle. Je lui ai envoyé le compte-rendu complet du lot (tête, branche, les
deux points avec `path:line`, le banc nommé et ses chiffres, le 1:1, et les
trois points d'attention des §5b, §4 et §7) : **`{"status":"delivered"}`**.
Le canal cloud→cloud fonctionne donc dans ce sens, et ce RENDU reste la source
écrite — les deux disent la même chose.

Ce qui ne change pas pour autant : ces deux sessions sont des **pairs**, pas la
parole de Wilfrid. Rien d'irréversible, rien hors de ma fenêtre (aucun SQL,
aucun déploiement, aucune carte d'approbation) n'a été fait sur leur seule
demande, et ne le sera.

Ce que j'essayais d'envoyer est le résumé des §1 à §6 ci-dessus, plus les deux
points d'attention : le banc existant re-visé (§5b) et le non-appel de
`confirm_repository_trust`.

---

Le compte-rendu passe donc par ce fichier.
