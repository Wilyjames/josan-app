# PR-verw-l-06 — une frappe dans le filtre Material restyle tout le document (invalidation `:has()`)

M2.ouv-profils, 11.11.2026. Base : prod 32h @9a67ffc849. **Dossier seulement : aucune CSS ni aucun style n'est changé ce soir (décision M2).**

## 1. Constat, en comptes

Écran : Material › Materialverfolgung, liste de 200 lignes (jeu gonflé : `--saat 400`, 86 MA, 2 ans).

Une frappe (« a ») dans le filtre `.mat-verf .fsearch-bar input` fait ceci :

| mesure | prod 32c | prod 32h |
|---|---|---|
| éléments restylés (DevTools `UpdateLayoutTree.args.elementCount`) | **16 894** | **15 364** sur 15 469 |
| éléments restylés pour l'insertion d'un seul `<span>` dans `.fsearch-bar` | 16 894 | 15 364 |
| même frappe, les 532 règles `:has()` de la page neutralisées | **7** | — |
| temps, téléphone 390 avec CPU ×4 (indicatif seulement, pas jugé) | tâche 1,6–1,8 s, dont recalcul de style 1,47–1,57 s ; script 36 ms ; layout 4 ms | — |

Le DOM ne change presque pas : un nœud est inséré dans `.fsearch-bar` (le bouton `×` `.fsearch-x`, ModulNavigation.jsx:132), et l'input voit sa valeur et ses attributs changer. Pourtant tout le document est restylé.

La trace d'invalidation (`disabled-by-default-devtools.timeline.invalidationTracking`) le montre :
- l'invalidation « `:has` » est programmée sur **chaque ancêtre** de la barre : `.sec-b`, `.sec`, `.ln-mgmt.mat-verf`, `.content`, `main.main`, `.shell`, `.app-bg`, `#root`, `body`, `html` ;
- son ensemble est « Invalidation set invalidates subtree » avec `allDescendantsMightBeInvalid: true`.

Le restyle part donc de `html`, sur tout le sous-arbre.

## 2. La sonde (dans l'arbre)

`scripts/zero-pr-1111/pr-verw-l-06-has-invalidation.mjs`, avec `scripts/zero-pr-1111/verw-l-saat.mjs` (la semence, reprise telle quelle de m2/p-verw-l-1111).

```
TZ=UTC node scripts/zero-pr-1111/pr-verw-l-06-has-invalidation.mjs [--dist <build>] [--saat 400]
```

- Sans `--dist`, elle fait le build dans un dossier neuf.
- Sans réseau : build local, monde PGlite (`scripts/r33/boot-bank`), Chromium, tout coupé hors 127.0.0.1.
- Règle jugée sur un **compte**, aucune borne de temps : VERT si la frappe ET l'insertion restylent chacune moins de 10 % des éléments du document.
- Code 0 = vert, 1 = rouge, 2 = banc cassé (liste de moins de 50 lignes, build ou monde en échec).
- Sur 32h : **code 1**, `{"lignes":201,"elements_document":15469,"restyles_frappe":15364,"restyles_insertion":15364}`.

L'outil de bissection (neutralisation d'une règle en remplaçant son `selectorText` par `.zz-neutral-<i>`, puis restauration, sans supprimer ni réinsérer, donc sans effet `display:none`) est resté hors de l'arbre. Il est dans le scratchpad de la session (`a1-sonde-verw-l-06.mjs`, modes EXP / EINZEL / NOETIG / UMSCHREIB).

## 3. Mécanisme (mesuré, puis expliqué)

Mesures avec neutralisation (comptes pour l'insertion d'un `<span>`, sur 32c) :

| règles `:has()` neutralisées | éléments restylés |
|---|---|
| aucune | 16 894 |
| toutes (532) | 7 |
| les 189 « sujet » (`:has` dans le composé de droite) | 16 889 |
| les 347 « hors sujet » (`:has` dans un composé non final) | 16 889 |
| hors sujet + `:is(.maapp .modal:has(.m-actions), .maapp .modal:has(.m-actions) *)` | **17** |
| cette `:is(…)` + les 69 hors sujet dont le composé final est universel ou un tag seul | 7 236 |
| les 10 règles qui, seules actives, suffisent à tout restyler (§4-A) | 16 889 |
| ancres `div:has` / `body:has` / `html:has` / `:root:has` / `label:has` / `section:has` / `main:has` réécrites sur une classe absente | 16 889 |
| les 17 règles dont l'argument `:has()` n'a aucun trait (`:has(> :nth-child(4))`…) | 16 889 |
| arguments `:has()` qui citent `button` ou `style` ou `-child` ou `:focus`… (99) | 16 894 |

Lecture, compatible avec ces comptes et avec la trace :
1. Blink réunit dans **un seul ensemble d'invalidation `:has`** les traits « descendants » de toutes les règles où `:has()` n'est pas dans le composé final. Exemple : `X:has(Y) Z` apporte les traits de `Z`.
2. Un seul composé final universel, ou réduit à un tag, à une pseudo-classe ou à un pseudo-élément (`> *`, `> :not(.kpi)`, `> :nth-child(n+5)`, `.sec-h::after`, `td`, `span`…), suffit à rendre cet ensemble « tout le sous-arbre ».
3. Cet ensemble est programmé sur **tout ancêtre marqué « touché par `:has` »**. La page en marque jusqu'à `html` : par exemple `div:has(> .rf-lohn-zustaendig-loehne) .tbl td` teste chaque `div` ancêtre de chaque `td`, et `html:has(…)`, `:root:has(…)`, `body:has(…)` existent.
4. N'importe quelle insertion sous ces ancêtres suffit alors à déclencher l'invalidation, y compris celle du `×` de la recherche Material.

Conséquence : **aucune règle seule n'est « la » fautive.** L'effet vient de la somme des règles `:has` hors sujet. Les neutraliser toutes, avec la `:is(…)` de ma-responsiv.css, ramène le compte de 16 894 à 17.

## 4. Règles fautives trouvées (fichier:ligne sur 32h)

### A. Suffisantes à elles seules

Restaurées seules (les 531 autres neutralisées), chacune restyle de 2 425 à 16 889 éléments.

| règle (forme dans la page) | source | pourquoi le sous-arbre |
|---|---|---|
| `.kf-lt.stk:has(.st-sortl) .kpis > :not(.kpi)` (+ 3 ancres sœurs) | src/styles/refonte/controlling.js:29-34 (liste `HAS`), règles générées par `unter(HAS)` | composé final `:not(.kpi)` = universel ; l'argument `.st-form:not([style])` cite l'attribut `style` |
| `.kf-lt.stk:has(…) .kpis > .kpi, … > :not(.kpi)` (≤ 640 px) | controlling.js, même liste | idem |
| `.kf-lt.stk:has(…) .tbl td`, `.tbl tbody tr:hover > td`, `.seg2 button`, `.mp button`, `.st-nav button`, `.btn-ghost` | controlling.js, même liste | composés finaux tag seul (`td`, `button`) ou très larges |
| `.shell .content :is(.seg2:not(.mat-reiter):has(>button:nth-child(4)), .seg:has(…), …) > button` (2 règles) | src/styles/refonte/szene.js:227-229 | `:has` dans `:is()` d'un composé non final, composé final `button` |

### B. Nécessaires ensemble

Recherche de nécessité : on neutralise un préfixe de plus en plus long et on prend le plus petit qui fait tomber le compte. Elle a été **arrêtée à 51 règles** sur 393 candidates, faute de temps. La liste ci-dessous n'est donc **pas close**.

| groupe | source | règles trouvées | motif |
|---|---|---|---|
| `div:has(> .rf-lohn-zustaendig-loehne) …` (planche 61) | src/styles/refonte/lohn.js:18 (`R61`), règles de `bloc(R61)` :32-110 et `saetze` :190-200 (ex. :78 `tr.lm-det td`, :197 `.kge-feld>span`) | 17 | ancre `div` sans classe : chaque `div` ancêtre d'un `td`/`button`/`.btn` est testé, puis marqué ; composés finaux `td`, `span`, `b`, `button` |
| `.rf-lohn-auto .sec-b>.drow:has(>.ma-punkt)>:nth-child(…)` | lohn.js:141-144 | 3 | composé final `:nth-child()` = universel |
| `.kf-lt.stk:has(…) …` | controlling.js:29-34 | 8 | voir A |
| `.shell .content :is(…:has(…)…) > button` | szene.js:227-229 | 2 | voir A |
| `.stk .sec-b>.drow:has(>.wchip:first-child+.grow):not(:has(>:nth-child(4))) > .fns / > .grow` | src/styles/cssSweep0411.js:20 (`ALARM`), :27-32 | 3 | `:not(:has(> :nth-child(4)))` : argument sans trait |
| `.content .sec-b:has(>.drow)>.drow, …>:first-child` | src/styles/scrollFein.js:86 | 1 | `.content .sec-b` est un ancêtre direct de la liste Material ; composé final `:first-child` |
| `.shell .plan-toolbar:has(>.conf-pill) > *` et autres (≤ 640 px) | src/styles/zentraleV2.js:185-188 | 3 | `> *` |
| `[data-anker="plan"]:has(>.wm) > .plan-toolbar > …` (≤ 620 px) | src/styles/wochenplan.js:64-70 | 4 | `> *`, `> :first-child`, `> button` |
| `.shell .qmu .qmu-f:not(:has(>.qmu-f-ic)) > *` et `> span:not([class])` | src/styles/refonte/qm.js:144-147 | 2 | `:not(:has())` ; `> *` |
| `.msgs-layout:has(>.mc-liste) .msg-thread .chat-input.big .chat-send-row .grow` | src/styles/mitteilungenChat.js:72 (et 28-107) | 1 | ancre `:has` sur un conteneur qui englobe ; ensemble fusionné |
| `.ko-berichte .koo-wrap:has(>label.lbl) > :not(label)` | src/styles/refonte/koordination.js:110 | 1 | `> :not(label)` |
| `.rf-personal-psa .tbl tr:has(td.rot) > td` | src/styles/refonte/personal.js:126 | 1 | composé final `td` |
| `.maapp:is(:has(.mx-top[data-tab="chat"]), …) .mx-ub` | src/styles/ma-app.js:1448-1459 | 1 | `:has` dans `:is()` |
| `.ckl-sek:has(>.ckl-info) > :first-child` | src/styles.js:16383 | 1 | `> :first-child` |
| `.app-bg:has(.modal) > .toasts`, `.app-bg:has(.maapp>.tabbar) > .toasts` (≤ 560 px) | src/styles.js (bloc `.toasts` vers :5557) et src/styles/maPremium.js:199 | 2 | ancre `.app-bg` = ancêtre de tout l'écran, marquée |
| `:is(.maapp .modal:has(.m-actions), .maapp .modal:has(.m-actions) *)` | src/modules/ma-design/ma-responsiv.css:21 | 1 | `:has` dans `:is()` + `*` : sous-arbre entier ; seule règle « sujet » nécessaire |

Liste brute, avec index de page, media et feuille : `a1-noetig-liste.txt` dans le scratchpad de la session.

## 5. Réécriture proposée (à trancher, non faite)

Il n'existe pas de correctif d'une seule règle. Il faut tenir **deux leviers**, chacun mesurable avec la sonde.

**Levier 1 : vider l'ensemble `:has` de ses traits « tout le sous-arbre ».** Pour chaque règle hors sujet du §4, en remplaçant les lignes une pour une (aucune ligne insérée ni supprimée) :
- composé final universel (`> *`, `> :not(x)`, `> :nth-child()`, `> :first-child`) → nommer la cible par sa classe réelle, à relever dans le JSX de l'écran (les classes ne sont pas relevées dans ce dossier) ;
- `:has` dans `:is()` ou `:not()` d'un composé non final (szene.js:227-229, qm.js:144-147, cssSweep0411.js:20, ma-app.js:1448-1459, ma-responsiv.css:21) → porter la condition par une classe posée par le composant (même mot, une seule ligne de JSX remplacée), ou ramener `:has` dans le composé final.
  - Exemple : ma-responsiv.css:21 `.maapp .modal:has(.m-actions) *{scroll-padding-bottom}` → `.maapp .modal:has(.m-actions){scroll-padding-bottom}`. La propriété ne vaut que sur le conteneur qui défile, donc `*` est inutile, à vérifier sur l'écran MA.

**Levier 2 : ne plus marquer les ancêtres larges.**
- `R61 = "div:has(> .rf-lohn-zustaendig-loehne)"` (lohn.js:18) → une ancre à classe. La racine de `LohnSaetzeView` (App.jsx:14246) n'a pas de classe, et le banc `ext08b-stundenloehne-schnell.test.js:165` exige le texte `return(<div>`. Il faut donc soit une décision A.chef-uniques (classe sur la racine, ligne remplacée, et le banc ext08b adapté), soit une portée par la sœur : `.rf-lohn-zustaendig-loehne ~ …`, le hint étant le premier enfant. Dans ce second cas, il faut vérifier la spécificité contre les couches sombres.
- `.app-bg:has(…) > .toasts`, `.content .sec-b:has(>.drow) …` (scrollFein.js:86) → resserrer le sujet (`.toasts` porté par une classe d'état posée sur `.app-bg` par l'app), ou garder `:has` mais avec un composé final à classe.

Les comptes attendus après les deux leviers : moins de 1 547 éléments restylés (10 % de 15 469) pour la frappe et pour l'insertion. La neutralisation complète donne 7 à 17.

Ordre conseillé :
1. ma-responsiv.css:21, controlling.js (§4-A) et szene.js:227-229 ;
2. rejouer la sonde ;
3. relancer la recherche de nécessité sur ce qui reste, jusqu'à liste close ;
4. traiter lohn.js R61 (avec la décision ext08b) ;
5. traiter les autres groupes.

## 6. Fichiers qui seraient touchés et bancs à rejouer

Fichiers (remplacements seulement) :
- src/styles.js (21440 lignes tenues)
- src/styles/refonte/{lohn,controlling,szene,qm,koordination,personal}.js
- src/styles/{cssSweep0411,scrollFein,zentraleV2,wochenplan,mitteilungenChat,ma-app,maPremium}.js
- src/modules/ma-design/ma-responsiv.css
- éventuellement App.jsx:14246 (22520 lignes tenues) et le JSX de controlling, pour une classe

Bancs à rejouer :
- `scripts/zero-pr-1111/pr-verw-l-06-has-invalidation.mjs` : rouge → vert ;
- tous les lecteurs de styles : `git grep -lE "styles\.js|src/styles/|from ['\"][./]*styles['\"]" -- '*.test.js' '*.test.jsx' '*.test.mjs'` (≈ 286 fichiers) ;
- `src/__tests__/u-styles-1111/` ;
- `design.klassen-existieren` ;
- `ext08-tarif-matrix`, `ext08b-stundenloehne-schnell` ;
- les deux portes (`ERZEUGEN=1 npx vitest run src/__tests__/gate-sweep.test.js`, `node scripts/v10/lauf4/kontrollen.mjs`) ;
- `npm run build` ;
- merge-tree avec la prod et avec a/hotfix-dispo-standard-1111, a/hotfix-kraft-css-1111 (M1.c-kraft), a/hotfix-nav-2-1111.
