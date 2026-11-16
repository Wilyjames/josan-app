# W11 — `chat⧉neue-nachricht`

**Branche** `m3/css-chat-cls-1112`, neuve depuis `@ed6b4c7ad0`.

Le wagon a commencé sur le CLS 0,22 et s'est poursuivi, sur décision du chef, sur le
`sticky-transparent` et l'image non dimensionnée. Deux parties, dans cet ordre.

---

# PARTIE A — CLS 0,22 en sombre : **CLASSÉ « NON REPRODUIT »**

**Décision du chef (12.11), AUCUN CORRECTIF POSÉ.** Trois raisons, toutes mesurées :

1. **0 secousse sur les deux arbres atteignables** — `@ed6b4c7ad0` et `@14d830855b`, les deux
   thèmes, jusqu'à 7 largeurs, `PerformanceObserver` avec `sources[]`.
2. **Le motif saute une largeur sur deux** — 320 et 412 sortent, 360 et 390 non, dans le même
   thème et le même contexte tactile. Un décalage de mise en page ne se comporte pas ainsi.
3. **La sonde remet son compteur à zéro juste avant le redimensionnement**, donc elle peut
   compter la secousse du redimensionnement lui-même comme si elle venait de la page.

« Non reproduit » n'est pas « inexistant » : la base d'audit de `ma` (`4962005cec`) est une fusion
locale morte avec sa fenêtre, je n'ai pas pu rejouer leur mesure à l'identique (§3). C'est le chef
qui porte ce classement au POINT D'ARRÊT ; **`ma.json` n'est pas touché** — un fichier de mesure se
lit tel qu'il a été mesuré.

## 1. Ce que dit l'audit

`ma.json` (profil Mitarbeiter, base `4962005cec + PATCH-App.jsx`) donne sur cette modale :

| largeur | thème | CLS |
|---|---|---|
| 320 | dunkel | 0,216 |
| 412 | dunkel | 0,221 |
| les 18 autres cases | — | aucun CLS |

Le motif est déjà suspect : **2 cases sur 20**, et pas deux largeurs voisines. 360 et 390 sont dans
le même contexte tactile, le même thème, et ne montrent rien. Un décalage de mise en page qui
dépend du thème ne saute pas une largeur sur deux.

## 2. Ce que j'ai mesuré moi-même

Le chef a prévenu : « pour le CLS, mesure toi-même et ne te fie pas au chiffre d'audit seul ».
Instrument : `PerformanceObserver` sur `layout-shift`, avec `sources[]` — nœud, rectangle avant,
rectangle après. Sous `lanceur-sur.sh`, vitest, liste d'un fichier, `rm -rf dist && test ! -e dist`,
**tentatives sortantes : 0** aux deux lancements.

| arbre | thèmes | largeurs | résultat |
|---|---|---|---|
| `@ed6b4c7ad0` (base du wagon) | hell + dunkel | 320, 360, 412, 1280 | **CLS 0 · 0 secousse** |
| `@14d830855b` (base d'audit admin), boucle du pilote à l'identique | hell + dunkel | 320…1180, les 7 | **CLS 0 · 0 secousse** |

L'ouvreur a été trouvé à chaque fois (`ouvreur trouvé=true`) : la feuille s'ouvrait bien.
J'ai mesuré séparément **l'ouverture à fenêtre fixe** — le CLS que voit la personne — et **ce qui
suit un redimensionnement**, parce que la sonde remet son compteur à zéro juste avant de changer de
largeur et peut compter la secousse du redimensionnement comme si elle venait de la page. Les deux
donnent zéro.

## 3. Ce que je ne peux PAS faire, et pourquoi

**La base d'audit de `ma` n'existe plus.** `4962005cec` n'est pas dans le dépôt : comme la mienne,
c'était une fusion montée localement dans la fenêtre d'audit, et cette fenêtre est fermée. Je ne
peux donc pas rejouer leur mesure à l'identique. Je dis ce que j'ai mesuré sur deux arbres
atteignables, pas ce qui s'est passé sur le leur.

## 4. La piste de l'image non dimensionnée, examinée et ÉCARTÉE

`src/modules/maTeamB1/TeamChats.jsx:72` rend `<img className="mx-cav-bild" …>` **sans attribut de
taille** — la cause classique d'un CLS. Mais elle ne tient pas ici :

```
.mx-cav       width:44px; height:44px; flex:none; display:grid; place-items:center
.mx-cav-bild  (aucune règle)
```

Le conteneur est à **taille fixe**. Une image qui arrive tard y déborde, elle ne pousse pas ses
voisins : la piste donne un défaut **visuel**, pas un décalage de mise en page. Je ne l'annonce
donc pas comme la cause. (Elle reste à signaler pour elle-même, hors de ce wagon.)

> **RECTIFICATION (§ B.3 et § B.6).** Ce paragraphe se trompe deux fois, et la conclusion du wagon
> — le CLS n'est pas là — tient quand même. (1) `.mx-cav-bild` **a** des règles : je les avais
> cherchées dans `src/styles/` seulement, elles sont dans `src/lib/komm12-ma-premium.css:110-111`.
> (2) « y déborde » n'a pas été mesuré quand je l'ai écrit, et c'est **faux** : mesure faite, l'image
> ne déborde pas — ni avec les règles, ni sans elles. Le conteneur mesure par ailleurs **49 px**, pas
> 44. Je laisse le texte d'origine au-dessus : un rapport qui se corrige en effaçant ne se corrige pas.

## 5. Ce que j'ai proposé, et ce que le chef a tranché

Je ne pose pas de correctif. Le banc exigé demande un **ROUGE prouvé par retrait du correctif** :
sans décalage reproductible, il n'y a pas de rouge à prouver, et un correctif invérifiable est pire
que pas de correctif — il donne l'impression que la chose est réglée.

J'ai proposé deux suites : classer le wagon, ou recevoir une piste de reproduction que je n'ai
pas. **Le chef a classé** (voir le bandeau de la PARTIE A) et a repris la seconde remarque :

À noter : le `sticky-transparent` ×2 de cette modale, lui, sort aux **20 cases sur 20**. S'il y a un
défaut constant sur cet écran, c'est celui-là — pas le CLS. **Le wagon est donc devenu
W11-chat-sticky : PARTIE B.**

---

# PARTIE B — W11-chat-sticky

Deux points, dans l'ordre voulu par le chef : **d'abord vérifier que le défaut est réel**, corriger
ensuite — et seulement ce qui reste debout après la vérification.

## B.1 Ce que l'audit désigne exactement

`ma.json`, `chat⧉neue-nachricht`, `sticky-transparent` **aux 20 cases sur 20** (10 largeurs × 2
thèmes), mais ce sont **deux éléments**, pas une bande :

| ×20 | `div[data-anker="ma-team-b1.neu-blatt"].ma-c2-hote.ma-c2-fix` | `fixed`, fond `rgba(0,0,0,0)` |
| ×10 | `… > div.mx-scrim.on` (sombre) | `fixed`, fond alpha **0,72** |
| ×10 | `… > div.mx-scrim.on` (clair) | `fixed`, fond alpha **0,38** |

Le critère de la sonde (`messen.js`) est : *tout* élément `fixed`/`sticky`, ≥ 24 × 120 px, **qui
contient du texte**, dont le fond a un alpha < 0,9. Il ne regarde ni les enfants, ni ce qui défile
dessous. Or :

* `.ma-c2-fix` est `position:fixed;inset:0;z-index:1000` (`ma-c2-host.css:39`) — un **hôte de
  positionnement** plein écran, sans texte à lui ; le texte compté est celui de toute la feuille ;
* les deux alphas ne sont pas un hasard de mesure : `ma-c2-host.css:58-62` pose un **jeton**
  `--c2-scrim` à `38%` en clair et `72%` en sombre, avec le motif écrit dans la source — « la
  feuille ne flotte plus sur la page ». Un voile translucide **est** ce qu'on attend d'un voile.

Rien de tout cela n'est une preuve : ce sont des raisons de mesurer, pas de conclure. (Le chef a
par ailleurs rectifié que le « fond pris au DOM » de la sonde n'est pas prouvé — raison de plus
pour ne pas juger sur la couleur lue.)

## B.2 L'instrument — `scripts/m3-css/sticky-peinture.mjs`

Deux angles, parce qu'aucun ne suffit seul :

1. **la pile** — `document.elementsFromPoint` aux points où la feuille peint son propre texte, avec
   l'alpha de chaque fond lu *par le navigateur* (canevas 1 × 1, donc `color(srgb …)` compris). Une
   couleur illisible est tenue pour **transparente** : le doute va au défaut, jamais à l'app ;
2. **les pixels** — on photographie les zones de texte, on fait défiler le contenu **derrière**, on
   rephotographie. Pixels identiques = rien ne passe à travers.

L'angle 1 a un trou que l'angle 2 bouche : `elementsFromPoint` lit le **pointage**, pas la peinture,
et saute tout élément en `pointer-events:none`.

**Témoin de vérité** : une zone de voile **nu** (hors feuille) doit **CHANGER** au même défilement.
Si elle ne change pas, le fond n'a pas bougé et la case est **nulle**, pas « propre ». Un banc qui
ne peut pas échouer ne mesure rien.

**Aucun texte mesuré n'est écrit** : la sortie ne porte que de la géométrie et des comptes. Cette
feuille peint des noms de destinataires ; une mesure n'a pas besoin de les recopier.

## B.3 L'image d'avatar — ce que mon §4 disait de faux

Mon §4 (PARTIE A) écrivait « `.mx-cav-bild` : aucune règle ». **C'est faux, et je le corrige ici :**
j'avais cherché dans `src/styles/` seulement. Les règles existent, dans `src/lib/komm12-ma-premium.css:110-111` :

```css
.maapp.maapp .mx-cav:has(>.mx-cav-bild){overflow:hidden;padding:0;background:var(--flaeche)}
.maapp.maapp .mx-cav>.mx-cav-bild{width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block}
```

C'est **exactement le correctif demandé** (`object-fit` + taille 100 %), déjà posé, et la feuille est
injectée sans condition (`komm12MaPremium.js`, `main.jsx:59`). Reste à mesurer s'il **tient** :
`cav-bild-geo.mjs` pose une image **non carrée** (600 × 200) dans un `.mx-cav` et lit la géométrie,
puis **retire les règles** et relit. Si la géométrie ne bouge pas au retrait, le banc ne discrimine
rien et ne vaut rien. Aucune ligne de démonstration ne porte d'image (`bild` vient du profil
serveur) : la mesure **fabrique son sujet**, et le dit.

## B.4 POINT D'ARRÊT de 09:40Z — **dépassé, gardé pour la trace (voir B.7)**

* **Tête** `m3/css-chat-cls-1112`. **Aucun correctif posé, ni en PARTIE A ni en PARTIE B.**
* **Fait** : PARTIE A classée « non reproduit » ; les deux instruments écrits ; `--c2-scrim` et les
  règles `.mx-cav-bild` retrouvés dans la source.
* **En cours** : `sticky-peinture.mjs` tourne (20 cas, 2 thèmes), sous `lanceur-sur.sh`, liste d'un
  seul fichier, `rm -rf dist && test ! -e dist`, **tentatives sortantes : 0**.
* **Pas encore lancé** : `cav-bild-geo.mjs` (pas en parallèle : la règle exige `dist` absent avant
  **chaque** lancement, et deux lancements simultanés dans le même arbre détruiraient cette garantie).
* **Non touché** : `ma.json`, `App.jsx`, `roles.js`, `src/lib/**`, `styles.js`.
* **Pièges reçus du chef, et ce que j'en ai fait** : (1) *chercher la cible dans le contenu, pas dans
  tout le document* — mon ouvreur balaie bien tout le document, mais la mesure ne part que si
  `[data-anker="ma-team-b1.neu-blatt"]` existe, donc un mauvais bouton donne une case en erreur, pas
  une fausse mesure ; je le vérifie case par case au dépouillement. (2) *des lecteurs lancent
  Chromium sans porter `-browser` dans leur nom* — sans effet ici : je ne lance jamais de liste « sans
  navigateur », seulement `instrument.test.js`, nommé en clair.
* **Ensuite** : dépouiller, lancer le banc de l'image, puis — et seulement pour ce qui reste debout —
  corriger avec un ROUGE prouvé par retrait.

## B.5 Point 1 — `sticky-transparent` : **FAUX POSITIF, prouvé sur 20 cases sur 20**

**Aucun correctif. Il n'y a rien à corriger.**

### Ce que la mesure a trouvé d'abord : la sonde ne désigne pas une bande

Les deux éléments signalés ne sont pas des bandes collantes :

* `.ma-c2-hote.ma-c2-fix` — `position:fixed;inset:0;z-index:1000`, fond d'alpha **0,000** : un hôte
  de positionnement plein écran. Il n'a pas de texte à lui ; la sonde lui compte celui de toute la
  feuille, parce que son critère lit `textContent`, qui descend dans les enfants.
* `.mx-scrim.on` — le **voile** lui-même, alpha **0,380** en clair et **0,722** en sombre. Ces deux
  valeurs sortent d'un jeton écrit exprès (`ma-c2-host.css:58-62`, `--c2-scrim`), avec son motif dans
  la source. Un voile translucide n'est pas un défaut de voile : c'est un voile.

**La vraie bande collante est ailleurs** : `.mx-sh-h`, `position:sticky` (`ma-c2-host.css:77`), fond
`inherit` — mesuré à l'alpha **1,000**. La sonde ne l'a pas signalée, et elle a eu raison. À noter
que le défileur est la feuille **elle-même** : `<div className="mx-sheet on mx-sh-b">` porte les deux
classes. Le contenu défile donc bien **sous** la bande.

### Les deux angles, sur les 20 cases

| | résultat |
|---|---|
| **pile** (`elementsFromPoint`) aux 10 points où la feuille peint son texte | **0** élément d'arrière-plan visible au-dessus du premier fond opaque, **0** avec du texte — sur **200 points** (20 cases × 10) |
| premier fond opaque rencontré | `mx-sh-h` (1ᵉ place), `mx-sheet.on` (2ᵉ), `mx-card.mx-rows` (3ᵉ) : trois couches opaques, pas une |
| **pixels** — 6 zones de texte + l'intérieur de la feuille, pendant que le fond défile de 240 px | **identiques dans les 20 cases**, soit 120 zones de texte sur 120 |
| **bande `.mx-sh-h` épinglée**, corps défilé de 300 px sous elle | rectangle inchangé (épinglée), pixels **identiques**, aux 20 cases |

### Les témoins — sans eux rien de tout cela ne vaudrait

* **témoin d'arrière-plan** : une zone de voile nu (312 × 66 au mobile, 684 × 300 au bureau) **change**
  aux 20 cases → le fond a réellement repeint, « identique » veut donc bien dire « rien ne passe ».
* **témoin sous la bande** : la bande de 40 px juste sous `.mx-sh-h` **change** aux 20 cases → le
  contenu défile réellement dessous, et la bande le cache entièrement.

**Et ils ont servi.** Ma première version ne posait qu'un témoin, en haut de la fenêtre : au bureau il
tombait sur l'en-tête fixe de l'app, qui ne défile jamais. Il ne changeait pas, et **8 cases sur 20
étaient nulles — pas propres**. Sans ce témoin j'aurais lu « rien ne bouge » et conclu « rien ne passe
à travers » : la bonne réponse pour la mauvaise raison. Une mesure qui ne peut pas échouer ne mesure
rien. Même histoire pour la bande : la v1 la photographiait **avant** qu'elle s'épingle, donc elle
mesurait son **déplacement** et rendait « change » partout. Les deux erreurs étaient les miennes ;
ce sont les témoins et le rectangle relu qui les ont montrées, pas ma relecture.

### Le piège (1) du chef, mesuré et non supposé

« Cherche tes cibles dans le contenu, jamais dans tout le document. » L'instrument **compte** les
candidats au lieu de parier : **1 seul** dans tout le document aux 20 cases, **1** hors navigation,
et son ascendance est écrite — `div.maapp > div.macontent > div.mx-tph.mx-team > button.mx-team-fab`.
Pas d'ambiguïté ici ; si le menu latéral en avait porté un, le compte l'aurait dit.

### Ce que ce faux positif coûte, et ce que je ne propose pas

20 cases du profil `ma` portent ce défaut à tort. Le critère `sticky-transparent` ne regarde ni les
enfants, ni ce qui défile dessous, et `textContent` lui fait prendre un conteneur pour une bande.
Je **ne touche pas** à la sonde ni à `ma.json` : ce n'est pas mon wagon, et un fichier de mesure se
lit tel qu'il a été mesuré. C'est au chef de décider si le critère doit regarder la pile.

## B.6 Point 2 — l'image d'avatar : **FAUX POSITIF aussi**

**Aucun correctif.** Et de toute façon il n'y aurait rien à écrire : le correctif demandé existe déjà,
dans `src/lib/komm12-ma-premium.css`, c'est-à-dire **hors de ma main** (`src/lib/**` non touché).

`cav-bild-geo.mjs`, 8 cas (4 largeurs × 2 thèmes), image **non carrée 600 × 200** posée dans un
`.mx-cav` — une image carrée aurait tenu par chance :

| | conteneur | image | `object-fit` | `overflow` du conteneur | débordement |
|---|---|---|---|---|---|
| **avec** les règles | 49 × 49 | **49 × 49** | `cover` | `hidden` | **0 px** |
| **sans** les règles (retirées à chaud) | 49 × 49 | 48,98 × 16,33 | `fill` | `visible` | **0 px** |

Identique aux 8 cas. Deux choses en sortent :

1. **L'image ne déborde jamais.** Avec les règles elle remplit la case et le surplus est coupé
   (`cover` + `overflow:hidden`) ; sans elles, elle est simplement **aplatie en bandeau** (largeur
   calculée 48,98 px pour une image de 600 px de large). Je n'ai trouvé aucun `img{max-width:100%}`
   global : c'est la case de grille qui la contraint (`.mx-cav` est `display:grid`). Le défaut annoncé
   — « débordement visuel quand l'image arrive » — **ne se produit pas**.
2. **Le banc discrimine quand même** : le retrait des deux règles change la géométrie de façon lisible
   (49 × 49 → 49 × 16,3 ; `cover` → `fill` ; `hidden` → `visible`). Un banc qui aurait rendu la même
   chose dans les deux états n'aurait rien prouvé. Les règles sont donc **porteuses** — elles ne
   servent pas à empêcher un débordement, elles servent à ce que la photo **remplisse** la pastille au
   lieu d'y flotter en bandeau.

**Ce que cette mesure ne couvre pas, et je ne le cache pas :** aucune ligne de démonstration ne porte
d'image (`bild` vient du profil serveur, nul dans la palette) — **la mesure fabrique son sujet**, en
posant l'image dans le DOM à côté d'un `.mx-cav` réel. Ce sont les règles CSS qui sont en cause et
elles s'appliquent à tout DOM conforme ; mais je n'ai pas vu l'app rendre une vraie photo. Et je n'ai
mesuré que le `.mx-cav` de la liste des fils : les autres `.mx-cav` de l'app ont d'autres tailles.

## B.7 RENDU W11 — ce qui est fait, ce qui ne l'est pas

**Branche `m3/css-chat-cls-1112`. AUCUN CORRECTIF POSÉ SUR TOUT LE WAGON, et c'est le résultat,
pas un abandon :** les trois défauts qu'on m'a demandé de corriger ne se reproduisent pas.

| | verdict | preuve |
|---|---|---|
| CLS 0,22 (PARTIE A) | **non reproduit** (classé par le chef) | 0 secousse, 2 arbres, 2 thèmes, 7 largeurs |
| `sticky-transparent` ×2 (B.5) | **faux positif**, 20 cases / 20 | 200 points de pile + 120 zones de pixels + bande épinglée |
| `.mx-cav-bild` sans taille (B.6) | **faux positif**, 8 cas / 8 | géométrie avec ET sans les règles |

**Conditions de banc, aux trois lancements** : `vitest` seul, liste d'**un seul fichier**
(`instrument.test.js`), sous `lanceur-sur.sh`, `rm -rf dist && test ! -e dist` avant **chaque**
lancement, garde `@6dfaaf9adb` vérifiée ancêtre, monde vérifié, **tentatives sortantes : 0** —
donc aucun hôte à nommer. Les outils communs (`abri`, `messen`, `instrument.test`, `lanceur-sur`,
`proxy-piege`) viennent tels quels de la branche commune et ne sont **pas** dupliqués ici.

**Non touché** : `ma.json`, la sonde, `App.jsx`, `roles.js`, `src/lib/**`, `styles.js`. Pas de PR.

**Ce qui reste au chef, et qui n'est pas à moi** : 20 cases du profil `ma` portent
`sticky-transparent` à tort parce que le critère ne regarde ni les enfants ni ce qui défile dessous,
et compte le `textContent` d'un conteneur comme s'il était à lui. Si le critère doit apprendre à lire
la pile, c'est une décision de chef, pas une correction de wagon.

## B.8 CLÔTURE W11 — 12.11, reprise par M2 (compte M3 arrêté) : **non reproduit, outil corrigé**

Décision du coordinateur en chef (M2, 10:24Z) : on ne fabrique pas de défaut pour avoir un rouge.
Les trois points restent **non reproduits / faux positifs** (§B.7). Ce qui a été posé :

**(a) L'outil est corrigé** — `m3/css-balayage-1111` @307c3bc25b, `scripts/m3-css/messen.js` :
le critère `sticky-transparent` ne compte plus que le texte **peint sur la bande**. Un texte posé sur
une surface opaque descendante (la feuille, une carte, l'en-tête), dans un descendant fixed/sticky
(jugé pour lui-même), ou caché, ne compte pas. Avant : `textContent`, qui descendait dans la feuille.
Banc `scripts/m3-css/messen-sticky.test.js`, **sans navigateur** (un petit DOM de calcul ; la vraie
fonction `messen`) : **ROUGE avant 5/10** (hôte + voile des 4 arbres, texte caché), **VERT après 10/10**.
Une vraie bande transparente avec son propre texte (en-tête, barre, enfant à 50 %, texte posé
directement sur un voile) est signalée **avant et après** : le banc discrimine.

**(b) Gardiens VERTS** — ici, `src/modules/ma-einreichen/__tests__/w11-chat-gardiens.test.js`, 8/8 :
`--c2-scrim` défini (38 % / 72 %) et lu par le voile ; `.mx-sh-h` collant au fond hérité de la feuille,
`--flaeche` hex plein en clair (#FFFFFF) et en sombre ; règles `.mx-cav-bild` (cover, 100 %,
pastille `overflow:hidden`) et feuille injectée par `main.jsx`. Chaque gardien est essayé sur une
source **mutée** et la refuse.

**Recompte de `ma.json`** (`docs/audit-css-1111/ma.json`, m3/audit-ma-1111 = m3/audit-admin-1111, 320 cases) :
`sticky-transparent` = **100** occurrences, 5 familles, toutes dans 3 écrans :
`chat⧉neue-nachricht` 40 (20 hôtes `.ma-c2-fix` + 20 voiles), `chat⧉antraege-belege` 40 (20 hôtes +
20 voiles `#wsheet`), `stunden⧉urlaub-beantragen` 20 (voile `.modal-bg.mx-q-ub-bg`). Les 5 sont un hôte
ou un voile dont **tout** le texte est dans la feuille opaque (sources : NeuNachrichtBlatt.jsx,
MaC2Einreichen.jsx, AntragModal d'App.jsx ; pile mesurée par M3 au §B.5 pour les 40 de neue-nachricht).
Avec le critère corrigé : **100 → 0**. Ce recompte est **DÉDUIT** (structure + banc), pas re-mesuré :
la re-mesure exacte demande la sonde dans un navigateur, donc chef-preuves. `ma.json` n'est pas réécrit.

**W11 est CLOS.** Non touché : `App.jsx`, `styles.js`, `roles.js`, `src/lib/**`, `ma.json`.

## B.9 POINT D'ARRÊT — M3.css-finir, 12.11 (pour le train 36)

- **Fait** : refusion (merge, pas de rebase) de la tête du 35 figée `a/train35-1112` @3980e182c8 (contient c502a3e5b3) — propre, 0 conflit.
- **Aucun correctif posé, et c'est voulu** : les trois défauts sont tranchés NON REPRODUITS / FAUX POSITIFS (§B.7, §B.8, décision M2 10:24Z
  « on ne fabrique pas de défaut pour avoir un rouge »). Il n'y a pas de rouge honnête à écrire, donc pas de correctif.
- **Bancs** (node, `./node_modules/.bin/vitest`, env -u des VITE_SUPABASE_* et des 11 proxys, liste filtrée par filtre-transitif) :
  `w11-chat-gardiens.test.js` + `design.klassen-existieren.test.js` : **12/12 verts** après la refusion.
- **Bancs navigateur à jouer par la fenêtre de preuves du 36** : `scripts/m3-css/sticky-peinture.mjs` (m3/css-balayage-1111) sur chat⧉neue-nachricht
  et chat⧉antraege-belege, 2 thèmes ; la re-mesure de `ma.json` avec `messen.js` @307c3bc25b (attendu sticky-transparent 100 → 0).
- **Non touché** : App.jsx, styles.js, roles.js, src/lib/**, zone LN, ma.json.
- **Prochaine étape** : aucune côté wagon ; RENDU envoyé.

## B.10 POINT D'ARRÊT — W11 POUR LE 37 (13.11, ~03:30Z) — branche m3/css-chat-cls-37-1112, depuis le 36 figé ee18deeb2c

- W11 reverté du 36 (b508122827) : ses 2 bancs NAV rouges faute de M3_MID (maMid() lève, la page MA n'est jamais ouverte).
- Branche : revert du revert b508122827, puis midSetzen() (scripts/m3-css/_garde-nav.mjs) : M3_MID de l'environnement s'il est
  valide, sinon le MA de démo des bancs MA déjà verts (demoData().stammdaten.mitarbeiter[1].id), posé dans le processus, jamais
  écrit ni affiché. Appelé par les 2 enveloppes avant l'instrument. Banc node m3-mid.test.js : ROUGE 5/5 → VERT 5/5.
- Ensemble exigé par M2 (…9et8), lanceur-piège @fe84f2af50, N 0 : 642 fichiers, 7046/7048 ; les 2 rouges (audit-knopf-ohne-grund,
  wortlaut-532 ⑪) sont ROUGES aussi sur ee18deeb2c et a5949920d9 (rejoués).
- Bancs NAV à jouer (M2.preuves) : scripts/m3-css/sticky-peinture.test.js, scripts/m3-css/ma-remesure.test.js (voir RENDU).
