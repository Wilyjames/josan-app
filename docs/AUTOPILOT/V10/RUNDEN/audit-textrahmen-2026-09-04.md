# AUDIT — LES TEXTES QUI NE TIENNENT PAS DANS LEUR CADRE

**Date** 04.09.2026 · **Branche** v2-socle · **Ordre de le propriétaire (14 h 15)** : « il y a egalement les textes qui ne suffisent pas dans les cadres — ca doit etre corrige »
**Phase** audit, lecture seule. Six auditeurs, 33 releves bruts, 4 refutes, 29 retenus, regroupes en **6 familles CSS + 7 corrections de fichier**.
**Verification** : chaque regle CSS citee ci-dessous a ete relue dans `src/styles.js`, chaque `fichier:ligne` relu dans le JSX. Les numeros de ligne de ce document sont ceux du code au 04.09.2026, pas ceux des rendus d'auditeurs (plusieurs etaient decales de 10 a 25 lignes).

---

## A. LES REGLES CSS DE FAMILLE — pour la session qui possede `src/styles.js`

Six regles. Elles ferment 29 releves et environ 390 sites d'usage. **Aucun composant a toucher pour ces six-la.**

### FAMILLE 1 — Le jeton nowrap sans filet · 248 usages, 33 fichiers · LA PLUS RENTABLE

`.wchip` (styles.js:209) porte deja `max-width:100%;overflow-wrap:anywhere` et **pas** de `white-space:nowrap` — c'est la doctrine ecrite en toutes lettres dans le commentaire styles.js:199-208 (« un statut tronque est PIRE qu'un statut sur deux lignes »). Cinq classes soeurs, qui font exactement le meme travail de pastille, n'ont jamais recu ce filet et ont gardé le `white-space:nowrap` qui cause le bug :

| classe | ligne | usages | ce qu'elle porte reellement |
|---|---|---|---|
| `.kf-chip` | 2220 | 248 (33 fichiers) | noms de personnes, noms de chantiers, montants, phrases entieres |
| `.bst-pill` | 2004 | 2 | statuts de confirmation |
| `.ub-chip` | 2063 | 2 | statuts non confirmes |
| `.tagfn` | 313 | 5 | intitules de fonction libres |
| `.nc-akt` | 1960 | 8 | libelles de boutons d'action traduits (+15 a 20 % en fr/pl) |

**LA REGLE — a coller juste apres la ligne 2226 de `src/styles.js`** (apres le dernier `.kf-chip.grau`, pour que l'ordre source la fasse gagner sur les cinq definitions, toutes anterieures) :

```css
/* FAMILLE JETON — 04.09.2026. .wchip (l.209) a recu ce filet apres l'incident
   « Ausfallschicht unbezahlt » ; ses cinq soeurs ne l'ont jamais eu et ont
   garde le white-space:nowrap qui les fait deborder. Meme doctrine : un jeton
   de deux lignes reste un jeton, un jeton coupe n'est plus rien. */
.kf-chip,.bst-pill,.ub-chip,.tagfn,.nc-akt{
  max-width:100%;overflow-wrap:anywhere;white-space:normal}
```

Verifie : aucune regle posterieure (`.stk .kf-chip` l.3969, `.kf-chip.blau` l.2031, media 720/760) ne redefinit `white-space` sur ces classes — la regle tient partout.

### FAMILLE 2 — Le titre de ligne ecrase · 99 usages

`.kf-item-t` (styles.js:2203) ne porte **que** `font-size`. C'est le titre de toutes les lignes `.kf-item-h` : nom de fichier, `typName`, `artikelName`, `betreff`, `kennzeichen`. `.kf-item-h` a bien `flex-wrap:wrap` (l.2202) mais cela ne protege pas le titre lui-meme : element flex, `min-width:auto` par defaut, aucun point de rupture pour un mot compose allemand ou un nom de fichier sans espace → il pousse hors de la carte.

**LA REGLE — remplacer la ligne 2203 :**

```css
.kf-item-t{font-size:var(--fs-md);min-width:0;overflow-wrap:anywhere}
```

### FAMILLE 3 — Les deux utilitaires de ligne `.drow` · 44 + 36 usages

Ligne 320 de `src/styles.js`, les deux dans la meme declaration :
- `.grow{flex:1}` → `flex-basis:0` mais `min-width:auto` : un token insecable (`Lohnabrechnung_Mueller_Maerz2026.pdf`, une adresse composee) ne peut pas descendre sous son `min-content` et deborde la ligne.
- `.w150{width:150px;flex-shrink:0}` → cadre fixe de 150 px portant `x.name`, `r.b.name`, `monthLabel(...)`, sans aucune propriete de cassure de mot. (Sous 620 px `.drow .w150{width:100%}` (l.1300) neutralise deja le probleme **dans une `.drow`** ; au-dessus de 620 px et hors `.drow`, rien.)

**LA REGLE — remplacer la ligne 320 :**

```css
.w150{width:150px;flex-shrink:0;overflow-wrap:anywhere}.grow{flex:1;min-width:0}
```

**Ne pas toucher** `.k2-in.grow{flex:1;min-width:150px}` (l.500) ni `.ed-line2 .grow{flex:1;min-width:120px}` (l.738) : plus specifiques, leur `min-width` propre gagne sur le nouveau `min-width:0` et c'est voulu — ce sont des champs de saisie qui doivent garder un plancher.

### FAMILLE 4 — Le badge `.kf-chip` pose dans un `.sec-h` · 2 sites vus, probablement plus

Les deux regles qui protegent les badges d'en-tete de section ne listent que `.wchip` et `.conf-pill` ; `.kf-chip` est absent des deux, donc il n'a ni la garantie de ne pas retrecir, ni la marge de repli sous le titre a 760 px.

**LES DEUX REGLES — ajouter `.sec-h .kf-chip` aux selecteurs existants :**

```css
/* styles.js:2967 */
.sec-h .wchip,.sec-h .conf-pill,.sec-h .kf-chip{flex:0 0 auto}
/* styles.js:2981, dans @media(max-width:760px) */
.sec-h .wchip,.sec-h .conf-pill,.sec-h .kf-chip{margin:0 0 6px 14px}
```

### FAMILLE 5 — Le titre de modal coupe en silence

`.modal-h` (styles.js:973) est une ligne flex `icone + <b> + bouton x`, sans `flex-wrap`, et `.modal-h b` (l.976) n'a ni `min-width:0` ni `overflow-wrap`. Sous 720 px, `.modal-bg>.modal{overflow-x:hidden}` (styles.js:3292) coupe le depassement **net, sans ellipse et sans `title`** : le lecteur ne sait meme pas qu'il manque quelque chose. Vu sur un nom de document (`DatencenterView.jsx:349`), vrai pour tout modal a titre dynamique.

**LA REGLE — remplacer la ligne 976 :**

```css
.modal-h b{letter-spacing:.2px;position:relative;flex:1 1 auto;min-width:0;overflow-wrap:anywhere}
```

### FAMILLE 6 — La jauge de projet a hauteur fixe

`.pj-balken` (styles.js:3554) a `height:22px` + `overflow:hidden` ; `.pj-balken-t` (l.3559) a `line-height:22px` et **aucune** protection. Le texte affiche est `{pct} % · Rest: {euro}` : un Rest a six chiffres, ou une carte plus etroite, le passe sur deux lignes que la hauteur fixe rogne sans indice. Le `title` du parent ne porte que verbraucht/gesamt, pas le montant reellement affiche.

**LA REGLE — exception assumee a la doctrine « plutot deux lignes que tronque » : ici le cadre est une jauge de hauteur fixe, donc ellipse + `title` (le `title` est pose cote JSX, section B).**

```css
/* styles.js:3559 */
.pj-balken-t{position:relative;z-index:1;font-size:var(--fs-xs);font-weight:800;
  line-height:22px;padding:0 10px;color:${C.ink};display:block;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
```

---

## B. LES CORRECTIONS PAR FICHIER — pour les constructeurs

Sept lignes seulement : tout le reste est ferme par la section A. Chaque ligne se suffit a elle-meme.

### Territoire app-jsx (`src/components/`)

**1. `src/components/GlobalSearch.jsx:77-78`** — resultat de recherche globale.
Texte : `r.titel` (nom de chantier / de materiel / de personne) et `r.art + " · " + r.sub`.
Faute **(c)** : les deux ont `whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis"` en style inline, **sans `title`** — le texte est tronque et le lecteur n'a aucun moyen de voir la suite. Le modele correct existe deja dans la maison : `src/components/DateiVorschau.jsx:51` fait `<b title={titel}>{titel}</b>`.
Correction exacte : ligne 77, ajouter `title={r.titel}` sur le `<b>` ; ligne 78, ajouter `title={r.art + (r.sub ? " · " + r.sub : "")}` sur le `<em>`. Ne rien changer au CSS.

**2. `src/components/MaSearch.jsx:125-126`** — meme composant cote Mitarbeiter, copie-colle a l'identique.
Meme texte, meme faute **(c)**, meme correction : `title={r.titel}` ligne 125, `title={r.art + (r.sub ? " · " + r.sub : "")}` ligne 126.

### Territoire material + fuhrpark

**3. `src/modules/material/components/MaterialVerfolgung.jsx:185`** — select d'etat du materiel dans le formulaire de transfert.
Texte : `tt("einsatzbereit")` / `tt("defekt")`.
Faute **(b)** : `style={{ width: 130 }}` sur un `<select>`. Un select natif ne fait pas d'ellipse — le libelle traduit est rogne sans indication. `einsatzbereit` (13) → ro `gata de utilizare` (17), pl `gotowy do użycia` (16), fr `prêt à l'emploi` (15).
Correction exacte : remplacer `style={{ width: 130 }}` par `style={{ minWidth: 130 }}` — exactement ce que font deja les deux selects voisins de la meme ligne (`minWidth: 180`).

**4. `src/modules/material/components/MaterialAktionSheet.jsx:189-190`** — liste « Aktuell auf Baustellen » du tiroir d'action.
Texte : `{b}`, le nom de la baustelle, dans `<span>🚧 {b}</span>` d'une ligne `display:flex; justifyContent:space-between`.
Faute **(a), mineure** : le span n'a pas `minWidth:0` ni `overflow-wrap`. Le texte se replie normalement (pas de nowrap) ; le seul cas de debordement reel est un nom de chantier **en un seul mot insecable** — mais sous 720 px le modal a `overflow-x:hidden` (styles.js:3292) et la coupe est alors muette.
Correction exacte : sur le `<span>` ligne 190, ajouter `style={{ minWidth: 0, overflowWrap: "anywhere" }}`. Ne pas ajouter `flexWrap` sur le conteneur — inutile ici, le `<b>{m}</b>` est court.

### Territoire einsatzsteuerung

**5. `src/modules/einsatzsteuerung/components/AdressenErfassen.jsx:99`** — saisie des adresses de chantiers manquantes.
Texte : `{b.titel}`, nom de chantier libre, dans `<span style={{ width: 190, color: "#555" }}>`.
Faute **(a)** : largeur FIXE de 190 px sur un texte variable, dans un `<label>` `display:flex` (l.97-98) **sans** `flexWrap` — un nom compose allemand plus long que 190 px deborde le span et bouscule l'`<input>` voisin.
Correction exacte : remplacer par `style={{ flex: "0 1 190px", minWidth: 0, overflowWrap: "anywhere", color: "#555" }}` et ajouter `flexWrap: "wrap"` a l'objet style du `<label>` ligne 98.

**6. `src/modules/einsatzsteuerung/components/AdressenErfassen.jsx:116`** — meme ecran, bloc « Mitarbeiter ohne Startadresse » (44 personnes).
Texte : `{m.name}`, nom de personne, meme `<span style={{ width: 190 }}>`, meme `<label>` flex sans wrap (l.115).
Faute **(a)**, identique. Correction exacte : identique au point 5, sur les lignes 116 (span) et 115 (label).

### Territoire projekte

**7. `src/modules/projekte/components/ProjekteBereich.jsx:64`** — jauge de budget de projet.
Texte : `{pct} % · {tt("Rest")}: {euro(stand.rest)}`.
Faute **(a)** : pose dans `.pj-balken` (hauteur fixe 22 px + `overflow:hidden`). La FAMILLE 6 lui donne l'ellipse, mais l'ellipse sans `title` retomberait dans la faute (c).
Correction exacte : ligne 64, ajouter sur le `<span className="pj-balken-t">` un `title={`${pct} % · ${tt("Rest")}: ${euro(stand.rest)}`}`. **A poser en meme temps que la FAMILLE 6, pas apres.**

### Confort, hors des criteres (a)-(g) — a faire si la main y est

- `src/modules/verwaltung/components/VerwaltungBereich.jsx:1203` — le nom de Baustelle a deja `flex:1, minWidth:0, ellipsis` : ajouter `title={b}`.
- `src/modules/dateien/components/BaustellenPostfach.jsx:93` — la note de photo a deja `maxWidth:120 + ellipsis` : ajouter `title={note}`.
- `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx:253-257` — le `.kf-chip` porte une phrase de relance de ~140 caracteres en majuscules ; la FAMILLE 1 l'empeche de deborder, mais une phrase de ce calibre n'a rien a faire dans un jeton : la sortir vers un `<span className="fns">`, comme le meme fichier le fait deja ailleurs pour ses textes longs.

---

## C. CE QUI EST TENU — verifie, ne pas y toucher

- **Les en-tetes de section `.sec-t`.** Verifie ligne a ligne : l'ancienne regle nowrap+ellipse (styles.js:2758) est **a l'interieur** de `@media(max-width:760px)`, exactement comme la regle `!important` qui l'annule (styles.js:2976). Resultat reel : sous 760 px le titre s'affiche en entier sur plusieurs lignes ; au-dessus, c'est la regle de base (styles.js:2963, `white-space:normal;overflow-wrap:anywhere;min-width:0`) qui s'applique. **Le titre de section ne tronque a aucune largeur.** Le critere (e) ne joue nulle part dans l'app.
- **`.wchip`** (styles.js:209) — `max-width:100%;overflow-wrap:anywhere`, pas de nowrap. Le bon modele, deja pose partout ou il compte (unterkunft, fahrgemeinschaft, statistik/KostenInventar, SchwarzesBrett, chat).
- **`.wfakt`** (styles.js:221-228) — la classe des faits chiffres, avec son `.r` qui tronque le complement et jamais le nombre. Modele.
- **Tous les tableaux** : `.tbl` est systematiquement dans `.tbl-wrap` / `.table-scroll` (`overflow:auto`), aucun `table-layout:fixed`, aucune colonne en px. Le critere (d) ne joue nulle part.
- **Toutes les grilles de formulaire** (`.fgrid`, `.fp-form`, `.kpis`, `.vw-grid2`, `.ma-mat-grid`, `.ki-kopf`) sont en `repeat(auto-fit, minmax(..., 1fr))`. Aucune colonne cassante.
- **`.drow .w150{width:100%}` sous 620 px** (styles.js:1300) — protege retroactivement tout `.w150` en ligne `.drow` sur telephone.
- **Les lignes `.kf-item-h`, `.rg-h`, `.ln-card-h`, `.anw-btns`, `.nc-aktionen`, `.sec-h`, `.kanal-mem`, `.off-leiste`** — `flex-wrap:wrap` deja pose partout.
- **`.csk-bst` et `.cfh-titel`** (chat, styles.js:769/778) — `min-width:0 + flex:1 + overflow:hidden + ellipsis + nowrap` : l'autre bon modele, celui de l'ellipse maitrisee.
- **`DateiVorschau.jsx:51`** — `<b title={titel}>{titel}</b>` : la reference a copier chaque fois qu'on tronque quelque chose.
- **`.mat-vorschlag-card` / `-actions` / `-reject`** (styles.js:3282-3293) — `min-width:0`, `max-width:100%`, colonne pleine largeur sous 720 px. Deja blindes.
- **`NotificationBell`** — compteur plafonne a « 99+ » avec `min-width`, pas de largeur fixe. Aucun cas (g) dans toute l'app : pas un seul texte en `position:absolute` sur un cadre de taille fixe.
- **`RichtigstellungMarke.jsx`** — pastille `inline-flex` sans largeur fixe, avec `title` complet. Modele.
- **`src/modules/demo/`** ne contient aucun composant JSX (que `global.js` et des tests) — rien a auditer.

---

## RECAP — ordre de pose

1. FAMILLE 1 (une regle, 265 usages) — **c'est 80 % du gain.**
2. FAMILLE 2 (une regle, 99 usages).
3. FAMILLE 3 (une ligne modifiee, 80 usages).
4. FAMILLES 4, 5, 6 (quatre lignes).
5. Les 7 corrections de fichier de la section B — dont le point 7 **obligatoirement** avec la FAMILLE 6.

Une seule session doit posseder `src/styles.js` pendant la pose des familles 1 a 6.
