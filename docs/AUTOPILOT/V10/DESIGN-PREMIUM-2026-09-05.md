# LA LANGUE DE DESIGN PREMIUM DE LA MAISON — 05.09.2026

> Ordre de le propriétaire, 05.09.2026, 08 h : « les couleurs sont déjà bonnes, mais le
> rendu doit être plus premium partout ; tout doit être plus raffiné, plus
> luxueux — et mobile responsive ».

**LA PALETTE NE BOUGE PAS.** `C.*` (src/styles.js, l. 5–18) est figée. Ce
document ne parle jamais de couleur nouvelle : il parle de **matière** —
surfaces, ombres, bordures, rayons, espacements, typographie, densité,
mouvement, états, focus, chargement.

Ce n'est pas une charte d'adjectifs. Chaque règle ci-dessous est **mesurable**
et se lit dans le DOM ou dans `styles.js`. Une règle qu'on ne peut pas mesurer
n'est pas une règle : c'est un goût.

---

## 0. LES CINQ INTERDITS QUI TIENNENT TOUT

Ils ne sont pas négociables — cinq bancs les mesurent, et douze sondes SCHIRM
lisent le DOM par les classes et par les textes.

1. **Aucune classe inventée.** Toute classe écrite dans un `className` doit
   exister dans `styles.js` — *déclarée avant d'être employée*
   (`design.klassen-existieren`).
2. **Aucune pile de police à la main, aucune taille hors échelle.**
   `var(--jf)` / `inherit` seulement ; `var(--fs-3xs … --fs-5xl)` seulement ;
   en px, uniquement 38 / 42 / 44 / 56 / 72 (`design.schrift-einheitlich`).
3. **Aucun renommage, aucune suppression de classe existante**, aucun
   changement de la structure DOM porteuse. On **ajoute**. Avant tout wrapper :
   `grep` dans `scripts/v10/schirm/proben/` et `src/__tests__/`.
4. **Tout texte visible passe par `tt("…")`**, et chaque clef neuve existe dans
   les 5 langues de `src/i18n.auto.js` (fr/en/tr/pl/ro). On préfère les mots que
   la maison a déjà.
5. **Trois valeurs sont épinglées par des bancs et ne changent pas** :
   `.sec-b{padding:17px 20px}`, `.sec-h{background:linear-gradient(180deg,#FFFFFF…}`,
   et la dernière couleur de `.sec-t` = `#1A2738`.
   → Ces trois-là sont **hors** de l'échelle d'espacement. Elles sont la
   référence, pas l'exception.

---

## 1. L'ÉCHELLE D'ESPACEMENT — 4 / 8 / 12 / 16 / 24 / 32 / 48

| jeton | px | ce qu'il sépare |
| --- | --- | --- |
| `--sp-1` | 4 | ce qui appartient au même mot (icône ↔ libellé, puce ↔ texte) |
| `--sp-2` | 8 | deux éléments d'une même ligne (chips entre eux, boutons d'une barre) |
| `--sp-3` | 12 | deux lignes d'une même carte ; gouttière d'une grille dense |
| `--sp-4` | 16 | le padding intérieur d'une carte ; deux cartes voisines |
| `--sp-5` | 24 | deux blocs d'une même section |
| `--sp-6` | 32 | deux sections d'un même écran (poste) |
| `--sp-7` | 48 | respiration d'un en-tête d'écran / pied de page |

**Règle :** aucune valeur d'espacement neuve entre 4 et 48 hors de ces sept
paliers. Un `gap:11px`, un `margin:9px` sont des accidents historiques : on ne
les corrige pas en masse (le diff serait illisible), on n'en écrit plus.

**Densité poste vs téléphone.** Sous 640 px, la carte descend d'un cran :
`--sp-4 → --sp-3` pour son padding, `--sp-5 → --sp-4` entre blocs. Cela est
déjà posé (`.sec-b{padding:11px 12px}` à ≤640) ; on l'étend, on ne le casse pas.

---

## 2. LES RAYONS — DEUX NIVEAUX, PAS SEPT

| jeton | px | rôle |
| --- | --- | --- |
| `--r-s` | 10 | ce qui est petit et posé sur une surface : chip carrée, pastille, cellule, mini-bouton |
| `--r-m` | 14 | l'objet courant : bouton, champ, carte de liste (`.kf-item`), `.empty` |
| `--r-l` | 20 | le contenant : section, modale, panneau, tuile |
| `999px` | — | la pilule : chip de statut, segment, badge |

`--r` (16) et `--r2` (20) restent — ce sont les jetons historiques, employés
partout ; `--r-m` / `--r-l` sont leurs noms de rôle. **Une surface porte un seul
rayon.** Une carte à 13 px dans une section à 20 px se voit.

Au téléphone (≤640) la section descend à 14 px : c'est voulu — un grand rayon
sur 360 px de large mange le contenu.

---

## 3. LES OMBRES — TROIS NIVEAUX, DOUX, JAMAIS NOIRS

Le noir pur (`rgba(0,0,0,…)`) sur un fond ivoire donne une ombre grise et sale.
Toutes les ombres de la maison sont teintées **encre bleutée** `rgba(26,39,56,…)`
— la teinte de `C.ink`.

| jeton | valeur | rôle |
| --- | --- | --- |
| `--sh-1` | `0 1px 2px rgba(26,39,56,.05)` | le filet : une ligne, une cellule, un chip cliquable |
| `--sh-2` | `0 1px 2px rgba(26,39,56,.04), 0 8px 24px rgba(26,39,56,.07)` | **la carte au repos** — section, KPI, `.kf-item`, `.mcard` |
| `--sh-3` | `0 2px 6px rgba(26,39,56,.05), 0 24px 56px rgba(26,39,56,.14)` | ce qui flotte : modale, tiroir, panneau de cloche, toast |

`--sh` et `--sh2` restent en place (des centaines d'usages) ; `--sh-2` et
`--sh-3` sont leurs successeurs raffinés pour tout ce qu'on touche.

**Deux ombres, une intention.** Chaque niveau porte **deux couches** : un
contact serré (1–2 px) qui pose l'objet, une diffusion large (8–56 px) qui le
soulève. Une seule couche donne un carton découpé ; deux donnent un objet.

En thème sombre, on **ne diffuse pas** : on éclaire le bord
(`inset 0 1px 0 rgba(255,255,255,.05)`) et on garde une diffusion très basse.
Une grosse ombre noire sur un fond noir est invisible et coûte du GPU.

---

## 4. LES BORDURES — 1 PX DE LA PALETTE, JAMAIS DE GRIS ÉTRANGER

| jeton | valeur | rôle |
| --- | --- | --- |
| `--bd` | `1px solid ${C.line}` (#EAE5DB) | le contour normal d'une surface |
| `--bd-soft` | `1px solid ${C.lineSoft}` (#F1ECE2) | le séparateur intérieur (ligne de tableau, filet entre deux rangées) |
| `--bd-strong` | `1px solid #E2D9C8` | le bord au survol / à l'état actif |

**Interdits :** `#ddd`, `#e5e7eb`, `rgba(0,0,0,.1)`, `#ccc` — tous des gris
froids qui trahissent l'ivoire de la maison. Une bordure grise sur `#FBF9F5` se
voit comme une tache.

**1 px, jamais 1,5 ni 2**, sauf : le liseré de statut d'une carte
(`border-left:4px`), le filet doré d'un en-tête (`2px`), et `.empty`
(`1.5px dashed`) qui doit dire « il n'y a rien ici » sans crier.

Sombre : `#28323F` pour `--bd`, `#242E3B` pour `--bd-soft`.

---

## 5. TYPOGRAPHIE — UN POIDS PAR RÔLE

Une seule pile : `var(--jf)`. Une seule échelle : `FS_SKALA`.

| rôle | taille | poids | letter-spacing | line-height |
| --- | --- | --- | --- | --- |
| titre d'écran (`.mainbar-t`) | `--fs-2xl` | 600 | `.01em` | 1.2 |
| titre de section (`.sec-t`) | `--fs-lg` | 600 | `.15px` | 1.28 |
| titre de carte (`.kf-item-t`, `.wm-name`) | `--fs-md` | 700 | `-.005em` | 1.25 |
| corps / valeur (`.kf-v`, `.tbl td`) | `--fs-md` | 500–600 | 0 | 1.5 |
| étiquette (`.lbl`, `.tbl th`, `.kl`) | `--fs-xxs`/`--fs-3xs` | 800 | `.5–.8px`, MAJUSCULES | 1.3 |
| chip de statut (`.wchip`, `.kf-chip`, `.stpill`) | `--fs-xxs`/`--fs-3xs` | 800 | `.04em`, MAJUSCULES | 1.4 |
| aide (`.hint`, `.fns`, `.sec-sub`) | `--fs-sm` | 500 | 0 | **1.55** |
| chiffre héros (`.kv`, `.gh-v`, `.kf-vv`) | `--fs-3xl`+ | 700–900 | `-.4px` | 1.05 |

**Les quatre lois typographiques :**

1. **900 est réservé au chiffre et au chip.** Un titre en 900 sur une carte
   blanche hurle. Les titres vont à **600**, les sous-titres à **700**, les
   étiquettes à **800**.
2. **Un titre serré, une étiquette large.** Titre : `letter-spacing` négatif ou
   nul (`-.005em` à `.01em`). Étiquette et chip en capitales : `+.04em` à
   `.08em` — sans quoi les capitales se collent.
3. **Tout chiffre comparable est à chasse fixe** : `font-variant-numeric:
   tabular-nums`. Deux montants l'un sous l'autre doivent s'aligner, sinon on
   les compare à l'œil et on se trompe.
4. **Le texte d'aide respire à 1.55.** Trois lignes de `.hint` à 1.3 sont un
   pavé ; à 1.55 ce sont trois phrases.

**La hiérarchie qui doit être lisible sans lire :**
`sec-t` (600 / `--fs-lg` / encre) → `kf-item-t` (700 / `--fs-md` / encre) →
`hint` (500 / `--fs-sm` / `C.slate` sur `C.lineSoft`). Trois tailles, trois
poids, trois valeurs de gris : l'œil trouve le niveau avant de lire le mot.

**Contraste ≥ 4,5:1** sur toute la chaîne (sonde `a9-r01`). `C.slate` (#5F656F)
sur `C.lineSoft` (#F1ECE2) mesure 5,2:1 — c'est le plancher de la maison.
`C.slate2` (#9AA0A8) ne porte **jamais** de texte lu : uniquement des filets,
des puces, des séparateurs.

---

## 6. LES QUATRE SURFACES

Toute la maison se construit avec quatre surfaces, pas davantage.

| surface | fond | bord | ombre | rayon | qui |
| --- | --- | --- | --- | --- | --- |
| **CARTE** | `#FFFFFF` (dégradé vers `#FCFAF5` toléré) | `--bd` | `--sh-2` | `--r-m` | `.kf-item`, `.kpi`, `.mcard`, `.wm-card`, ligne-carte de tableau |
| **CARTE SURÉLEVÉE** | `#FFFFFF` | `--bd` | `--sh-3` | `--r-l` | ce qui flotte au-dessus : `.modal`, `.nbell-panel`, `.drp-panel` |
| **BANDEAU** | `C.lineSoft` / `C.amberSoft` / `C.greenSoft` / `C.redSoft` | `--bd-soft` + liseré gauche 3–4 px de la couleur d'état | aucune | `--r-s` | `.hint`, `.warnrow`, `.befund-sek`, `.errbox`, `.geld-banner` |
| **PANNEAU** | `#FFFFFF` | `--bd` | `--sh-2` | `--r-l` | `.sec` — le contenant d'écran, avec `.sec-h` clair et `.sec-b` |

**Un bandeau n'a jamais d'ombre.** Il est *dans* la carte, pas *sur* elle. Une
ombre à l'intérieur d'une carte crée une deuxième profondeur et l'écran devient
un empilement de boîtes.

**Une carte ne contient jamais une carte.** Si un contenu a besoin de sa propre
carte, c'est une **section** qu'il lui faut.

---

## 7. LES ÉTATS — SIX, TOUJOURS LES MÊMES

| état | ce qui bouge | valeur |
| --- | --- | --- |
| **repos** | — | surface, `--sh-2` |
| **hover** | élévation + bord | `translateY(-1px)` (bouton) ou `-2px` (carte), ombre d'un cran, `border-color:--bd-strong` |
| **active** | écrasement | `translateY(0)` / `scale(.97)`, ombre au niveau du repos — **jamais** de couleur nouvelle |
| **focus-visible** | anneau | `outline:2px solid ${C.prim}; outline-offset:2px` — **visible sur toute cible**, y compris les cartes cliquables et les chips |
| **disabled** | opacité | `opacity:.45; transform:none; box-shadow:none; cursor:not-allowed` — et **jamais** de `pointer-events:none` seul (le lecteur d'écran perd l'information) |
| **vide** | `.empty` | bord `1.5px dashed --bd`, fond carte, `--sp-5` de padding, texte `C.slate` centré, une icône `--fs-4xl` à `.5` d'opacité au-dessus |
| **chargement** | `.skel` | rectangle `C.lineSoft` + balayage 1,4 s ; **jamais** un spinner pour du contenu qui a une forme connue |

**Le squelette dit la forme du contenu.** Trois barres de largeurs différentes
(100 % / 72 % / 44 %) valent mieux qu'une roue qui tourne : l'œil sait déjà où
regarder quand les données arrivent. Le balayage s'arrête sous
`prefers-reduced-motion`.

**Hover n'existe pas au doigt.** Toute information portée par un `:hover` doit
être visible autrement au téléphone. Un bouton qui n'apparaît qu'au survol
(`.wm-del`) est déjà rendu permanent sous 620 px : c'est la règle, pas
l'exception.

---

## 8. LE MOUVEMENT — 150 à 220 ms, EASE-OUT, ET IL S'ARRÊTE QUAND ON LE DEMANDE

| jeton | valeur | pour |
| --- | --- | --- |
| `--tr` | `170ms cubic-bezier(.2,.7,.3,1)` | tout ce qu'on touche : bouton, champ, chip, carte |
| `--tr-slow` | `220ms cubic-bezier(.2,.7,.3,1)` | ce qui apparaît : panneau, modale, tiroir |

Trois lois :

1. **Rien sous 120 ms** (l'œil ne le lit pas, il perçoit un saut) **et rien
   au-dessus de 260 ms** (l'app paraît lente).
2. **Ease-out, jamais linear.** Un mouvement qui démarre vite et finit doux est
   un objet ; un mouvement linéaire est une machine.
3. **`prefers-reduced-motion: reduce` coupe tout** — déjà global dans
   `styles.js` (`animation-duration:.001ms!important`). Tout mouvement neuf est
   donc automatiquement couvert : on n'écrit **jamais** de `!important` sur une
   `animation` qui échapperait à cette garde.

**Ce qui ne bouge jamais :** le contenu d'une vue de premier niveau
(`.content>*` n'anime que l'`opacity` — cf. le banc n°301 : un `transform`
résiduel y transforme chaque vue en bloc conteneur et décroche toutes les
modales du viewport).

---

## 9. RESPONSIVE — QUATRE POINTS DE MESURE

**360 / 390 / 768 / 1440.** Ce sont les seules largeurs auxquelles on juge.

| seuil | ce qui change |
| --- | --- |
| **≤ 1020 px** | la grille passe à une colonne ; le rail latéral devient une barre |
| **≤ 820 px** | **loi du pouce** : toute cible interactive ≥ 44 px de haut |
| **≤ 760 px** | l'en-tête de section replie : le titre prend toute la ligne, l'action passe dessous |
| **≤ 640 px** | **tiroir latéral** (burger) ; contenu à 10 px de marge ; modale ancrée en bas, pleine largeur ; toasts pleine largeur |
| **≤ 620 px** | **les tableaux deviennent des cartes** (`.tbl-karten`) |
| **≤ 390 px** | le chiffre héros descend d'un cran (`--fs-3xl → --fs-xl`) |

**Les cinq lois du téléphone :**

1. **Aucun défilement horizontal de la page.** Jamais. Ce qui est large défile
   **dans son propre conteneur** (`overflow-x:auto`), pas dans le document.
2. **Tableau → cartes sous 620 px.** `<table className="tbl tbl-karten">` dans
   un `.table-scroll.ts-karten` ; chaque `<td>` porte `data-lbl="…"` (le
   libellé de sa colonne) ; le `thead` est masqué à la façon lecteur d'écran
   (`clip-path:inset(50%)`), **jamais** `display:none`. Règle déjà posée — on
   l'étend module par module, on ne la réécrit pas.
3. **44 px au pouce**, hauteur *et* largeur, mesurés par les sondes `a9-*` et
   la loi L2. Un `✎` de 15 × 51 px n'est pas une cible.
4. **Le tiroir, pas le rail.** Sous 640 px la navigation est un tiroir
   (`.burger` → `.side`), avec un voile qui ferme au tap, `Échap` qui ferme, et
   le focus rendu au burger à la fermeture.
5. **L'étiquette au-dessus du champ**, champ pleine largeur — sauf les largeurs
   nommées courtes (`.inp.w-menge`, `.w-zeit`, `.w-datum`, `.w-monat`).

---

## 10. THÈME SOMBRE — CHAQUE SURFACE NEUVE A SA VERSION

`[data-theme=dark]` existe. **Une surface sans pendant sombre est un bug**, pas
une omission : elle rend crème sur du charbon.

Les correspondances de la maison :

| clair | sombre |
| --- | --- |
| `#FFFFFF` (carte) | `#1B222D` |
| `C.paper` (fond) | `linear-gradient(180deg,#0E141B,#121821)` |
| `C.line` (bord) | `#28323F` |
| `C.lineSoft` (filet, bandeau neutre) | `#242E3B` (filet) / `#161C26` (bandeau) |
| `C.ink` (texte) | `#EAF0F6` |
| `C.slate` (texte discret) | `#9AA6B4` |
| `C.amberSoft` / `C.greenSoft` / `C.redSoft` | `#2E2213` / `#16261A` / `#2A1614` |

En sombre, **l'ombre laisse la place au bord** : on descend `--sh-2` d'un cran
et on ajoute `inset 0 1px 0 rgba(255,255,255,.05)` — la lumière vient du haut.

---

## 11. IMPRESSION ET ACCESSIBILITÉ — CE QUI NE SE TOUCHE PAS

- `.no-print` et les blocs `@media print` restent **intacts**. Aucune règle
  neuve ne s'y applique sans être vérifiée à l'aperçu.
- `role`, `aria-*`, l'ordre du DOM : conservés. Un wrapper neuf n'entre jamais
  entre un `role="dialog"` et son contenu.
- `:focus-visible` visible sur **tout** ce qui prend le focus — y compris les
  cartes et les lignes cliquables.
- Un `<div onClick>` cliquable porte `role="button"` + `tabIndex={0}` +
  gestion `Enter`/`Espace`. Sinon c'est un bouton (`<button>`), qui est la
  bonne réponse dans 9 cas sur 10.

---

## 12. LES TERRITOIRES — QUI APPLIQUE QUOI

`src/legacy/App.jsx` est **partagé** : Edit courts et ciblés, relire le passage
avant chaque Edit, **jamais** de `Write` du fichier entier.

| territoire | fichiers | ce qu'il doit appliquer en priorité |
| --- | --- | --- |
| **Socle** | `src/styles.js` | §1–§8 : les jetons, et la mise à niveau des composants de base. **Ce document, posé.** |
| **Coquille & navigation** | `src/legacy/App.jsx` (shell, `.side`, `.mainbar`, `.burger`, `.tabbar`) | §9.4 tiroir ; §5 titre d'écran à 600 ; focus rendu au burger ; 44 px sur tous les outils de la barre |
| **Cockpit** | `App.jsx` (Cockpit, `.cock-head`, `.kpis`, `.warnrow`, `.okrow`, `.befund`) | §6 les quatre surfaces ; §7 état vide ; chiffres `tabular-nums` ; bandeaux sans ombre |
| **Lohn** | `src/modules/lohn/components/LohnBereich.jsx` + frères | §9.2 tableaux → cartes (`.tbl-karten` + `data-lbl`) ; `tabular-nums` partout ; `.kf-saldo` en carte `--sh-2` |
| **Verwaltung** | `src/modules/verwaltung/components/VerwaltungBereich.jsx` | §6 panneau/carte ; §5 hiérarchie `sec-t` → `kf-item-t` → `hint` ; §9.5 formulaires empilés |
| **Mitarbeiter (app)** | `MaProfil.jsx`, onglet plan, `.mcard`, `.geld-hero`, `.tabbar` | §3 ombres douces ; §7 hover inexistant au doigt ; 44 px ; §10 sombre |
| **Plan / Wochenplan** | `App.jsx` (PlanEdit, `.wm-*`, `.k2-*`) | §2 un rayon par surface ; §7 focus-visible sur `.wm-card` ; §9.1 défilement interne |
| **Kraftstoff · Fuhrpark · Unterkunft · Fahrgemeinschaft** | `src/modules/{kraftstoff,fuhrpark,unterkunft,fahrgemeinschaft}` | §9.2 cartes sous 620 px (déjà amorcé : `data-label`) ; §4 bordures de la palette |
| **Material · LN · Projekte** | `src/modules/{material,ln,projekte}` | §6 carte vs bandeau ; §7 `.empty` et `.skel` ; §5 chips à `.04em` |
| **Kommunikation** (chat, Mitteilungen, Anschläge, cloche) | `src/modules/{chat,notifications,anschlaege}` | §3 `--sh-3` sur les panneaux flottants ; §8 `--tr-slow` à l'ouverture ; §9.1 |
| **Anträge · Abwesenheit · Bestätigung · Koordination** | `src/modules/{antraege,abwesenheit,bestaetigung,koordination}` | §7 les six états ; §5 poids 800 sur les étiquettes ; 44 px sur ok/no |
| **Statistik · Notation · Verlauf · Datencenter · Diagnose** | `src/modules/{statistik,notation,verlauf,datencenter,diagnose}` | §5 `tabular-nums` ; §9.2 ; §7 chargement squelette |
| **Composants partagés** | `src/components/*.jsx` | §7 focus-visible et disabled ; §2 rayons ; §10 sombre — ils sont vus partout, donc ils sont jugés partout |

---

## 13. LA CHECKLIST AVANT DE RENDRE

```
npx eslint <tes fichiers>
npx vitest run src/__tests__/design src/__tests__/i18n <tes modules> --no-file-parallelism
```

**Jamais la suite complète** — quinze agents écrivent en même temps.

Et les six questions qu'on se pose devant l'écran :

1. Est-ce que chaque classe que j'ai écrite existe dans `styles.js` ?
2. Est-ce que chaque texte passe par `tt("…")`, et la clef existe-t-elle en 5 langues ?
3. À 360 px, la page défile-t-elle horizontalement ? (si oui : c'est un défaut, pas un compromis)
4. Chaque cible fait-elle 44 px au pouce ?
5. Chaque surface neuve a-t-elle sa version `[data-theme=dark]` ?
6. Est-ce que je vois l'anneau de focus en tabulant sur tout l'écran ?
