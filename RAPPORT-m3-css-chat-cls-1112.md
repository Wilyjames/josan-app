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

# PARTIE B — W11-chat-sticky (EN COURS)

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

## B.4 POINT D'ARRÊT (12.11, ~09:40Z)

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
