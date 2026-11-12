# AUDIT DES CHAMPS — 04.09.2026 (ordre de 14 h 10)

« Les agents doivent localiser dans l'app tous les champs de texte qui sont
disproportionnés et les corriger. » Six auditeurs en lecture seule, un
consolidateur. Rien n'a été écrit dans `src/` pendant l'audit.

Échelle de la maison rappelée : `.inp` = bordure 1.5px, rayon 11px,
padding 11px 12px, `font-size:var(--fs-lg)` (styles.js:80) ; `.inp.cell`
= 7px 9px / fs-md / rayon 8 (82) ; `.inp.ta` = min-height 64 / fs-sm /
line-height 1.55 (821) ; `.r` = `text-align:right` + `tabular-nums`,
classe GLOBALE (1147) ; loi du pouce 44 px sous 820 px.

**Relevé brut : 116 champs. Après vérification au code : 8 relevés
réfutés, 12 lignes corrigées, ~100 champs retenus — dont 74 fermés par
les 9 règles CSS de la partie A, 26 qui demandent une main dans le JSX
(partie B).**

---

## A. LES RÈGLES DE FAMILLE — pour la session qui possède `src/styles.js`

Neuf règles. Elles ferment 74 des 100 champs SANS toucher un seul fichier
de `src/modules/`. À poser dans cet ordre ; chaque numéro est cité par la
partie B.

### R1 — Les chiffres à droite, en tabulaires (ferme ~40 champs)

**Fait :** `.inp` (styles.js:80) ne déclare ni `text-align` ni
`font-variant-numeric`. Seuls des îlots les ont : `.bv` (304), `.km`
(314), `.mat-mg` (858), `.tbl.loehne input.lohn` (795),
`.dist-korr-km` (3924), et la classe globale `.r` (1147). Tout
`<input type="number" className="inp">` posé HORS d'un `.r` reste calé à
gauche, sans chiffres tabulaires.

À ajouter juste après la ligne 82 (`.inp.cell` / `.inp.pin`) :

```css
.inp[type=number],.inp.num{text-align:right;font-variant-numeric:tabular-nums}
```

`.num` est le pendant à poser à la main sur les champs qui portent un
nombre SANS être `type="number"` (`inputMode="decimal"`, heures HH:MM,
codes) — la partie B les nomme un par un. La règle est sans effet de
bord dans un `<td class="r">` (même résultat) et ne bouscule ni `.km`,
ni `.mat-mg`, ni `.dist-korr-km`, qui alignent déjà pareil.

### R2 — Toute textarea de la maison est une `.ta` (ferme 15 + 28 champs)

**Fait :** `textarea.inp` (styles.js:88) ne donne QUE `resize:vertical`.
Les traits utiles (min-height 64, fs-sm, line-height 1.55) sont dans
`.inp.ta` (821) — et 15 textareas de l'app écrivent `className="inp"`
sans `ta` : elles rendent en fs-lg, sans hauteur minimale. Par ailleurs
28 textareas portent `rows={2}` pour un motif, une question, une
décision ou un message — sous le seuil des 3 lignes de la doctrine.

Une seule règle règle les deux : elle donne à toute textarea `.inp` la
hauteur de trois lignes, quel que soit son `rows`. Remplacer la ligne 88 :

```css
textarea.inp{resize:vertical;font-size:var(--fs-sm);line-height:1.55;font-family:inherit}
textarea.inp:not(.chat-ta):not(.chat-ta-ed){min-height:96px}
```

96 px = 3 lignes de fs-sm à 1.55 (≈ 60) + padding 22 + bordure 3 + marge.
Le `:not()` protège le compose du chat (`.chat-ta`) et la correction d'un
message (`.chat-ta-ed`, 1479), qui posent leur propre hauteur — sans lui,
`textarea.inp` (spécificité 0-1-1) les écraserait. `.inp.ta` (821) reste
en place, désormais redondant : ne rien y casser, aligner seulement son
`min-height` sur 96 px. **Après R2, aucun `rows={2}` n'est à corriger
dans le JSX** — les lignes marquées « clos par R2 » en partie B sont à
laisser telles quelles.

### R3 — `.inp.sm` n'existe pas : 18 champs mentent (ferme 18 champs)

**Fait :** `.sm` est à la ligne 72, `.inp` à la ligne 80. Spécificité
égale, `.inp` est écrit APRÈS → il gagne `padding` et `font-size`. Donc
`className="inp sm"` rend un champ de taille PLEINE ; le modificateur est
mort depuis toujours. 18 appels y croient (MaChatSchichten:386,
TeamleiterBereich:449 et 756, LeitstandBelege:280, LohnabzuegeTab:364,
367, 391, MaterialVerfolgung:712, 737, 745, 756, 762, 772, 777,
StellungnahmeBereich:258 et 320, UnterkunftHaeuser:449,
VerlaufView:381).

```css
.inp.sm{padding:9px 13px;font-size:var(--fs-md)}
```

et, dans le bloc `@media(max-width:820px)` existant (à côté de la ligne
3765) : `.inp.sm{min-height:44px}` — loi du pouce. Deux lignes, 18 champs
qui deviennent enfin ce qu'ils annoncent, sans une seule retouche de JSX.

### R4 — `.inp.mini` n'existe pas non plus (ferme 2 champs + le piège)

**Fait :** il n'y a que `.pkx-ist .inp.mini` (1205). Un
`<input className="inp mini">` hors de `.pkx-ist` ramasse le `.mini` du
bouton-icône (ligne 76) : `height:30px` + `display:flex`. `.inp` gagne le
reste (bordure, fond, rayon), mais la hauteur reste à 30 px — moitié de
l'échelle.

```css
.inp.mini{height:auto;padding:7px 9px;font-size:var(--fs-md);border-radius:9px;width:9ch}
```

et sous 820 px : `.inp.mini{min-height:44px}`.
`.pkx-ist .inp.mini{width:74px;text-align:center}` (1205) reste plus
spécifique et garde la main. Les deux `DatumFeld className="inp mini"`
(SakraLnBereich:147 et 151) n'étaient PAS touchés : `.datum-feld`
(3972) impose déjà `min-height:44px`.

### R5 — La classe `lohn` doit tenir sa promesse partout (ferme 3 champs)

**Fait :** styles.js:795 est `.tbl.loehne input.lohn{width:56px;padding:6px;text-align:right}`,
scopé à un ancêtre. La classe est pourtant posée dans un tableau
`className="tbl"` NU (App.jsx:8497) aux lignes 8507 et 8518, où elle
n'a aucun effet — le champ à 2-3 chiffres s'étale sur toute la cellule.
Remplacer la ligne 795 par une règle sans ancêtre :

```css
.inp.lohn{width:56px;padding:6px;text-align:right;font-variant-numeric:tabular-nums}
```

### R6 — Les filtres du plan sous 820 px (ferme 5 champs)

**Fait :** le bloc `@media(max-width:820px)` remonte à 44 px
`.fsearch-bar input` (3766), `.fsearch-fbtn` (3767) et `.fsearch-x`
(3773) — mais OUBLIE `.fsearch-facets select` (399, padding 7px 9px +
fs-sm ≈ 31 px) et `.fsearch-chk` (401). Sur téléphone, quatre listes et
une case à ~31 px sont collées sous une barre et un bouton à 44 px du
MÊME composant. Dans ce même bloc :

```css
.fsearch-facets select,.fsearch-chk{min-height:44px}
```

### R7 — Le champ de recherche a déjà sa classe (ferme 3 champs)

`.inp.search{max-width:280px}` existe (styles.js:83) et n'est utilisée
nulle part ; trois écrans réinventent chacun leur largeur en style en
ligne : 320, 260, 240 px. **Aucune CSS à écrire** — poser `search` dans
la className et retirer le style (voir B, trois lignes).

### R8 — Les largeurs nommées, en `ch`, au lieu de 35 nombres en px

**Fait :** `style={{width:64}}`, `{{width:72}}`, `{{width:78}}`,
`{{width:90}}`, `{{width:110}}`, `{{maxWidth:150/160/180/200/220}}`
apparaissent ~35 fois, jamais deux fois pareil pour le même besoin. La
maison n'a que `.inp.pin{width:76px}` (82) et `.inp.kf-betrag{width:120px}`
(2233). Poser une fois, après la ligne 83 :

```css
.inp.w-menge{width:6ch}    /* quantité, %, minutes, jours : 1-3 chiffres */
.inp.w-zeit{width:8ch}     /* HH:MM */
.inp.w-betrag{width:10ch}  /* montant € */
.inp.w-kurz{width:20ch}    /* nom court, code, lieu */
.inp.w-text{width:100%;min-width:24ch}  /* motif, remarque, adresse */
@media(max-width:390px){.inp[class*="w-"]{max-width:100%}}
```

La dernière ligne est la réponse à la règle (g) : aucun champ nommé ne
peut déborder de son conteneur sur un téléphone de 390 px.

### R9 — Les montants € s'alignent aussi (ferme 6 champs)

`.inp.kf-betrag` (2233) ne pose que `width:120px;flex:0 0 auto` : les
montants € du carburant et des retenues sont calés à gauche. Compléter la
ligne 2233 :

```css
.inp.kf-betrag{width:120px;flex:0 0 auto;text-align:right;font-variant-numeric:tabular-nums}
```

---

## B. LES CORRECTIONS PAR FICHIER — pour les constructeurs

Chaque ligne se suffit à elle-même. « clos par Rn » = **ne rien faire
dans le JSX**, la règle CSS de la partie A s'en charge.

### Territoire 1 — `src/legacy/App.jsx`, `src/AuthGate.jsx`, `src/components/`

| Fichier:ligne | Champ | Faute | Correction exacte |
|---|---|---|---|
| src/legacy/App.jsx:6083 | input texte, Startadresse manuelle (ligne Auto/Kraftstoff) | c+b | Retirer `style={{minWidth:130,fontSize:"var(--fs-xs)",padding:"5px 7px"}}` en entier (il casse `.inp` : fs-xs au lieu de fs-lg, 5/7 au lieu de 11/12) et poser `className="inp cell w-text"` — la cellule voisine (6082) affiche la même adresse en clair sans contrainte. |
| src/legacy/App.jsx:8507 | input number, % de majoration (ZUSCHLAG-REGELN) | b | `className="inp cell lohn"` est déjà posé : **clos par R5** (le tableau parent 8497 est `tbl` nu, la règle scopée ne mordait pas). Rien à toucher. |
| src/legacy/App.jsx:8518 | input number, Lohnart DATEV | b | **clos par R5.** |
| src/legacy/App.jsx:8512 et 8513 | input texte von/bis (heures) | c | Retirer `style={{width:74}}`, poser `className="inp cell w-zeit num"` (R1 + R8). |
| src/legacy/App.jsx:9129 | input number, Betrag € netto (Finanzen) | f | **clos par R1.** Retirer en plus `style={{width:110}}` → `className="inp cell w-betrag"`. |
| src/legacy/App.jsx:11544 et 11545 | deux inputs texte von/bis (Ist-Zeiten Mitarbeiter) | e+c | Ajouter `aria-label={tt("von")}` / `aria-label={tt("bis")}` : ici, contrairement à 8512-8513, il n'y a NI `<label>` NI en-tête de colonne — le placeholder est la seule étiquette et disparaît à la frappe. Remplacer `style={{width:70}}` par `className="inp cell w-zeit num"`. |
| src/legacy/App.jsx (numériques isolés) : 6066, 6068, 6070, 7983, 8335, 8337, 8339, 8346, 9714, 9734, 9752, 9754, 10520, 10522, 10524, 10528, 10544, 10546, 12299 | ~19 inputs number (Verbrauch, budget, inventaire, montants €, marge, Stammdaten, pauses) | f | **clos par R1.** Aucun geste. |
| src/AuthGate.jsx:497 | input email, E-Mail (écran de connexion) | e | Ajouter `aria-label={tt("E-Mail")}`. Le champ porte `className="jg-inp"` + un objet JS `inp` conforme (bordure 1.5, rayon 12, fs-lg) : **aucune reprise visuelle**, accessibilité seule. |
| src/AuthGate.jsx:499 | input password, Passwort | e | `aria-label={tt("Passwort")}`. Idem 497. |
| src/AuthGate.jsx:404 | input, Neues Passwort | e | `aria-label={tt("Neues Passwort")}`. |
| src/components/GlobalSearch.jsx:60-62 | input `role="combobox"`, recherche globale | e | `aria-label={tt("Suche in der ganzen App")}`. Largeur et classe déjà justes. |
| src/components/MaSearch.jsx:109-111 | input `role="combobox"`, recherche Mitarbeiter | e | `aria-label={tt("Suchen")}`. |
| src/styles.js:399 + 401 (filtres du plan, App.jsx:5215-5219) | 4 `select` + 1 case « mit Auto » | a | **clos par R6** (les voisins de la même barre sont déjà à 44 px sous 820 px). |

**Non traité, décision en attente :** le grand tableau MITARBEITER
(App.jsx:10598-10608 — 1071 champs de salaire, 225 champs texte, 75 dates,
75 e-mails, 150 listes) est déjà recensé par le commentaire styles.js:3784-3806
(n°386) et renvoyé en FRAGEN (Q21 : « que montre-t-on d'un tableau de 75
lignes sur un téléphone »). **Ne pas y toucher avant la réponse de
le propriétaire.** `Urlaub/J.` (10607, `width:62`) en fait partie.

### Territoire 2 — kraftstoff, antraege, lohn, ln, abschluss

| Fichier:ligne | Champ | Faute | Correction exacte |
|---|---|---|---|
| kraftstoff/components/MeineAnfragen.jsx:128 | input texte, Fahrtstrecke/Bemerkung | e | Envelopper dans `<label className="lbl">{tt("Fahrtstrecke / Bemerkung")} … </label>`, garder le placeholder comme exemple. |
| kraftstoff/components/MeineAnfragen.jsx:133 | input number, km-Stand | c+e+f | Retirer `style={{maxWidth:160}}` → `className="inp w-menge"` ; ajouter `<label className="lbl">{tt("km-Stand")}`. Alignement : clos par R1. |
| kraftstoff/components/MeineAnfragen.jsx:136 | input number, Betrag € | f | **clos par R9.** |
| kraftstoff/components/LeitstandBelege.jsx:280 | input `inp sm`, motif de perte du justificatif (Pflicht) | c+d+e | Remplacer l'input par `<label className="lbl">{tt("Grund des Verlusts")}<textarea className="inp ta" rows={3} …/></label>` ; retirer `style={{minWidth:220}}`. |
| kraftstoff/components/LeitstandAnfragen.jsx:258, 306, 318 | 3 textareas rows=2 (note de traitement, note d'acceptation, motif de refus vu par l'employé) | d | **clos par R2.** |
| kraftstoff/components/LeitstandZuordnung.jsx:104 | textarea rows=2 avec `className="inp"` sans `ta` | c+d | **clos par R2.** |
| kraftstoff/components/RevisionKnopf.jsx:51 | textarea rows=2, Grund (Pflicht) — bouton réutilisé partout | d | **clos par R2** (et donc chez tous ses appelants d'un coup). |
| antraege/components/MaSonstigeAntraege.jsx:161 | textarea rows=2, Grund/Wunsch | d | **clos par R2.** |
| antraege/components/SonstigeAntraegeBereich.jsx:129 | input texte, Notiz (documentation) | c+d+e | `<label className="lbl">{tt("Notiz")}<textarea className="inp ta" rows={3}/></label>` ; retirer `style={{flex:1,minWidth:160}}`. |
| antraege/components/SonstigeAntraegeBereich.jsx:159, 183, 241 | 3 inputs texte, Grund (Pflicht) : refus, réponse d'un collègue, rétablissement | c+d+e | Même geste qu'à la 129, trois fois : label + `textarea rows={3}`, style en ligne retiré. |
| antraege/components/SonstigeAntraegeBereich.jsx:299 | textarea rows=2, motif de correction du check-in | d | **clos par R2.** |
| lohn/components/BueroTab.jsx:407 et 449 | input number, Fix €/Monat et « oder Std. » | f | **clos par R1.** |
| lohn/components/BueroTab.jsx:499 | input texte, aufhebenGrund (Pflicht), sans label | d+e | Label + `textarea className="inp ta" rows={3}`. |
| lohn/components/BueroTab.jsx:570 | input number, korrForm.stunden | f | **clos par R1.** |
| lohn/components/BueroTab.jsx:576 | input texte, Grund der Korrektur (Pflicht) — label déjà correct | d | Passer en `<textarea className="inp ta" rows={3}>`, garder le label. |
| lohn/components/BueroTab.jsx:655 | input texte, « warum le mois est rouvert », sans label | d+e | Label + `textarea rows={3}` — acte grave, il mérite un vrai champ. |
| lohn/components/KlaerungTab.jsx:139 | input texte dans un `<label>`, Grund du flou | d | Passer en `textarea className="inp ta" rows={3}`. |
| lohn/components/KlaerungTab.jsx:175 et 199 | textareas rows=2 (`className="inp"` sans `ta`), question à l'Einsatzleitung / décision au dossier | c+d | **clos par R2.** |
| lohn/components/KlaerungTab.jsx:231 et 274 | 2 inputs texte, verwerfTxt et zurueckTxt (Pflicht), sans label | c+d+e | Label + `textarea rows={3}` ; retirer `style={{minWidth:220}}`. |
| lohn/components/LohnBereich.jsx:1268 | input texte, nom de la règle de majoration | c | Retirer `style={{width:160}}` → `className="inp cell w-kurz"`. |
| lohn/components/LohnBereich.jsx:1271, 1275, 1278, 1284, 1306, 1309 | 6 inputs de la table (%, von, bis, Lohnart, pause ab Std., pause Min.) | c | **L'alignement était déjà bon** (voir C, réfuté n°1 : le `<td className="r">` transmet `text-align` et `tabular-nums`). Seul geste : retirer `style={{width:64}}` / `{{width:72}}` / `{{width:78}}` → `className="inp cell w-menge"` (1271, 1284, 1306, 1309) et `"inp cell w-zeit"` (1275, 1278). |
| lohn/components/LohnBereich.jsx:1239 | input number, Grundlohn €/h | — | Déjà juste : `inp cell lohn` dans un `<td class="r">`, et R5 lui rend sa largeur de 56 px. Rien à faire. |
| lohn/components/LohnabzuegeTab.jsx:131 et 146 | 2 inputs texte, stoGrund et « warum on ne retient pas », sans label | d+e | Label + `textarea className="inp ta" rows={3}`. |
| lohn/components/LohnabzuegeTab.jsx:364 | input number `inp sm`, Teilbetrag | c+e+f | `className="inp kf-betrag"` (classe maison des montants) à la place de `style={{maxWidth:90}}` ; ajouter un `<label>`. Alignement : clos par R9. |
| lohn/components/LohnabzuegeTab.jsx:367 et 391 | 2 inputs texte, Grund der Abweichung / Storno (Pflicht) | c+d+e | Label + `textarea rows={3}` ; retirer `style={{minWidth:150}}`. |
| lohn/components/NachweisTab.jsx:277 | input number, AZK Vormonat (h) | c+f | Retirer `style={{width:90}}` → `className="inp w-menge"`. Alignement : clos par R1. |
| ln/components/LnManagementView.jsx:449, 468, 806 | 3 inputs texte, zurueckGrund / entkGrund / zrZurueckGrund (Pflicht), sans label | d+e | Label + `textarea className="inp ta" rows={3}` — trois fois le même geste. |
| ln/components/LnManagementView.jsx:489, 550, 572, 1206 | 4 textareas rows=2 sans `ta` (note au Sakra, question, message, note de zuordnung) | c+d | **clos par R2.** |
| ln/components/LnManagementView.jsx:534 | input texte, « Finale Entscheidung » | c+d+e | Label + `textarea rows={3}` ; retirer `style={{minWidth:200}}`. |
| ln/components/SakraKanal.jsx:176 | textarea rows=2 sans `ta`, message à tous les Sakra/BÜP | c+d | **clos par R2.** |
| abschluss/components/MonatsAbschluss.jsx:251 | input texte, « warum le mois est rouvert », sans label | d+e | Label + `textarea className="inp ta" rows={3}`. Acte grave : le champ doit être à sa mesure. |

### Territoire 3 — material, fuhrpark, unterkunft, fahrgemeinschaft

| Fichier:ligne | Champ | Faute | Correction exacte |
|---|---|---|---|
| fuhrpark/components/FahrzeugProtokollSheet.jsx:99 | input texte, « Zustand des Fahrzeugs (wird zugestimmt) » * | d | C'est un constat signé, pas un mot-clé : `<textarea className="inp ta" rows={3}>` à la place de l'input. Le `<label className="lbl">` existe déjà, le garder. |
| fuhrpark/components/FahrzeugProtokollSheet.jsx:101 | input texte, « Mängel / vorhandene Schäden » | d | Idem : `textarea className="inp ta" rows={3}`. |
| fuhrpark/components/FahrzeugProtokollSheet.jsx:104 | textarea rows=2 sans `ta`, conditions écrites que le mitarbeiter approuve par case | c+d | Poser `className="inp ta"` et `rows={4}` : c'est un texte à LIRE avant de cocher, la hauteur de départ doit montrer plus d'une phrase et demie (R2 donne 3 lignes ; ici on en veut 4). |
| fuhrpark/components/FuhrparkBereich.jsx:1246 | textarea rows=2, Beschreibung d'un événement véhicule (panne, accident) | d | **clos par R2.** |
| fuhrpark/components/FuhrparkBereich.jsx:1286 | input number, « Kosten € » (estimation d'une panne) | c+e+f | `<label className="lbl">{tt("Kosten €")}` ; retirer `style={{width:110}}` → `className="inp w-betrag"`. Alignement : clos par R1. |
| fuhrpark/components/FuhrparkBereich.jsx (numériques) : 224, 359, 362, 1244, 1430, 1431, 1498 | ~7 inputs number (verbrauch, personen/km, kosten, beitrag, betrag) | f | **clos par R1.** |
| unterkunft/components/UnterkunftHaeuser.jsx:104 | input texte « Bemerkungen », dans un `<label className="f2">` (double largeur) | d | Largeur double annoncée sans la hauteur : passer en `<textarea className="inp ta" rows={3}>`, garder le `f2`. |
| unterkunft/UnterkunftHaeuser.jsx:90-94 · UnterkunftVertraege.jsx:294-304 et 338-341 · UnterkunftZuordnungen.jsx:256-259 · fahrgemeinschaft/FahrgemeinschaftBereich.jsx:459 · FgStatistik.jsx:104-119 · material/MaterialAktionSheet.jsx:220 et 283 | ~20 inputs number (entfernung, plaetze, kosten, kaution, délais, parts, quantités) | f | **clos par R1.** |
| unterkunft/components/UnterkunftZuordnungen.jsx:187 et 190 | input number geplant/tatsächlich, déjà `className="inp cell r"` | c (mineur) | Le comportement est bon (`.r`) : retirer seulement `style={{width:64}}` et ajouter `w-menge`. |
| material/components/MaterialMaBereich.jsx:187 | input « Zustand / Besonderheiten » à la réception d'un transfert | e | `<label className="lbl">{tt("Zustand / Besonderheiten")}` autour du champ ; garder le placeholder comme exemple. |
| material/components/MaterialMaBereich.jsx:190 | input « Mängel beschreiben (Pflicht) » | d+e | Label + `textarea className="inp ta" rows={3}` : on y décrit un défaut, pas un mot. |
| material/components/MaterialMaBereich.jsx:200 | input number « Angenommen » (Teilannahme) | c+f | `className="inp cell r w-menge"` (la classe globale `.r`, styles.js:1147, donne droite + tabulaires) ; retirer `style={{width:70,display:"inline-block"}}`. |
| material/components/MaterialLage.jsx:83 | input recherche « Artikel suchen … » | c | **R7** : `className="inp search"`, ne garder que `style={{marginTop:8}}` (la maison plafonne déjà à 280 px ; 320 était réinventé). |
| material/components/MaterialVerfolgung.jsx:170, 174, 176, 185, 190, 193 | barre de transfert : Ziel-Baustelle, Menge, Empfänger, Zustand, Grund, « warum PAS » | c+e | Un `<label className="lbl">` par champ ; remplacer les `minWidth:160/180/200` et `width:80/130` par `w-kurz` (Ziel, Empfänger), `w-menge` (Menge), `w-text` (Zustand, Grund, warum-PAS). |
| material/components/MaterialVerfolgung.jsx:745, 756, 762, 772, 777 | Sammel-Rückgabe : mêmes 5 champs, deuxième copie du même bloc | c+e | Même geste qu'aux 170-193. Ces deux blocs sont le même formulaire écrit deux fois : les corriger ensemble, pas l'un après l'autre. |
| material/components/MaterialVerfolgung.jsx:921 | input « warum le retour est refusé ? » | e | `<label className="lbl">` autour ; **ne pas toucher à la largeur** (`flex:1 1 220px` est juste). |
| material/components/MaterialVorschlaege.jsx:110 | input « Warum ? Was korrigierst du ? (Pflicht) » | e | `<label className="lbl">` ; la mise en page `.mat-vorschlag-reject` gère déjà la largeur. |
| fahrgemeinschaft/components/FgVorschlaege.jsx:245 | input « Treffpunkt (statt Privatadressen) » | c+e | Label + `className="inp w-kurz"` à la place de `style={{width:220}}`. |
| fahrgemeinschaft/components/FgVorschlaege.jsx:247 | input « Abfahrt » (heure) | c+e | Label + `className="inp w-zeit num"` à la place de `style={{width:90}}`. |

### Territoire 4 — verwaltung, abwesenheit, datencenter, dateien

| Fichier:ligne | Champ | Faute | Correction exacte |
|---|---|---|---|
| verwaltung/components/VerwaltungBereich.jsx:1063, 1064, 1065 | 3 inputs number (Anspruch, Genommen, Übertrag) dans des `<td className="r">` | c | **L'alignement était déjà bon** (réfuté n°1). Retirer `style={{width:60}}` → `className="inp cell w-menge"`. |
| verwaltung/components/VerwaltungBereich.jsx:1067 | input number « Jahr », dans un `<td>` NU (pas `.r`) | c+f | Ici la faute (f) est réelle : le `<td>` n'aligne rien. **clos par R1** pour l'alignement ; retirer `style={{width:76}}` → `className="inp cell w-menge"`. |
| verwaltung/components/VerwaltungBereich.jsx:1205 | input number, Verpflegung € par Baustelle | c+f | **clos par R1** ; retirer `style={{width:100}}` → `className="inp w-betrag"`. |
| verwaltung/components/VerwaltungBereich.jsx:509-510 et 680-681 | 2 inputs « Notiz » (document, formation) | d | `<textarea className="inp ta" rows={3}>` — partout ailleurs dans la maison une Notiz est une textarea. |
| abwesenheit/components/AbwesenheitenView.jsx:173 | input « Grund (bei Ablehnung Pflicht) … » dans un `.fgrid` | d+e | Le seul enfant du `.fgrid` sans `<label>` (styles.js:3517 en attend un) : `<label className="lbl">{tt("Grund (bei Ablehnung Pflicht)")}<textarea className="inp ta" rows={3} …/></label>`. |
| datencenter/components/DatencenterView.jsx:197 | input de recherche | c | **R7** : `className="inp search"`, retirer `style={{maxWidth:260}}`. |
| datencenter/components/DokumentWaehler.jsx:49 | input de recherche, le MÊME champ que ci-dessus | c | **R7** : `className="inp search"`, retirer `style={{maxWidth:240}}`. Deux fichiers voisins, deux largeurs différentes pour un champ identique. |
| dateien/components/BaustellenPostfach.jsx:383 | input « Betrag (€) » du Tankbeleg | c+f | `inputMode="decimal"`, donc R1 ne le prend pas seul : poser `className="inp num w-betrag"` et retirer `style={{width:110}}`. |

### Territoire 5 — koordination, chat, anschlaege, notifications, notation, todo, projekte

| Fichier:ligne | Champ | Faute | Correction exacte |
|---|---|---|---|
| projekte/components/ProjekteBereich.jsx:777 | input texte, « Grund der Entscheidung (Pflicht bei Ablehnung) » | c | **Le plus grave du territoire :** `<input type="text">` SANS AUCUNE className — ni bordure, ni rayon, ni padding, ni police de la maison, à côté de boutons `.btn-ghost`. Poser `className="inp"`. Le `<label className="fns">` existe déjà. |
| chat/components/MaChatSchichten.jsx:386 | input `inp sm`, correction d'un message de chat déjà envoyé | d | Le message d'origine s'écrit sur 3 lignes (rows=3, l.420) et accepte des retours à la ligne (Shift+Entrée, l.425) ; sa correction tient sur une ligne. Remplacer par `<textarea className="inp cell chat-ta-ed" rows={2}>` — la classe existe (styles.js:1479) et sert déjà à ce cas exact dans src/legacy/App.jsx:6914 et 11862. |
| notifications/components/NotificationCenter.jsx:78 | input « Grund (Pflicht) » pour reprendre une quittance | c+g | La classe `.nc-rueck-g` (**styles.js:3912**, pas 3890) force `padding:3px 6px` + `font-size:var(--fs-xs)` → ~21 px de haut, la moitié de l'échelle, pour un motif obligatoire tapé au téléphone. Retirer padding et font-size de la ligne 3912 (garder `flex:1;min-width:140px`) ; sinon, a minima `min-height:44px` sous 820 px. |
| notifications/components/NotificationCenter.jsx:158 | input « Grund der Ablehnung (optional) » | c+g | Même famille, classe `.nc-grund` (**styles.js:3913**) : mêmes `padding:3px 6px` et `font-size:var(--fs-xs)` à retirer. |
| koordination/components/GfCockpit.jsx:246 | textarea `inp ta` rows=2, Beschreibung d'une tâche assignée | d | **clos par R2.** |
| koordination/components/TeamleiterBereich.jsx:**328** et **718** | 2 textareas `inp ta` rows=2, Beschreibung d'une tâche / d'un Ziel | d | **clos par R2.** (L'auditeur avait annoncé 186 et 576 : lignes fausses, voir C.) |
| todo/components/TodoEcke.jsx:324 | textarea `inp ta` rows=2, Beschreibung d'une tâche personnelle | d | **clos par R2.** |
| notation/components/StellungnahmeBereich.jsx:66 | textarea `inp ta` rows=2, texte d'une Stellungnahme (déclaration formelle) | d | **clos par R2** — c'est le champ le plus « rapport » de la famille. |
| anschlaege/components/SchwarzesBrett.jsx:142 et 224 | 2 textareas « Text der Ankündigung », `className="inp"` sans `ta` | c | **clos par R2** (elles héritent enfin de fs-sm, line-height 1.55 et de la hauteur de 3 lignes). |
| koordination/components/TeamleiterBereich.jsx:**449** et **756** | 2 inputs `inp sm`, « Begründung » | b+e | `maxWidth:180` / `maxWidth:200` plafonnent un motif à ~15-18 caractères visibles : remplacer par `className="inp sm w-text"` (plus de maxWidth) pour que le texte respire, comme le fait StellungnahmeBereich:320. Ajouter un `<label className="lbl">` ou `aria-label`. |
| notation/components/StellungnahmeBereich.jsx:172, 175, 178, 187, 202, 205, 208, 211, 214 | 9 inputs number du barème (Startwert, seuils, deltas, bonus, tolérances) | b+f | Les `<label className="lbl">` sont présents (pas de faute e). Alignement : **clos par R1**. Largeur : ajouter `w-menge` — un nombre à 1-3 chiffres ne doit pas occuper une colonne `.fp-form` de 220 px. |
| notation/components/StellungnahmeBereich.jsx:258 et 320 | 2 inputs `inp sm`, « Begründung » | e | `aria-label={tt("Begründung")}`. Largeur (`minWidth:140`) déjà juste — c'est le modèle que TeamleiterBereich doit copier. |

### Territoire 6 — statistik, einsatzsteuerung, durchfuehrung, bestaetigung, diagnose

| Fichier:ligne | Champ | Faute | Correction exacte |
|---|---|---|---|
| statistik/components/WirtschaftCockpit.jsx:364, 367, 370, 381 | 4 inputs number, seuils de marge % et valeur de gestion | f | **clos par R1.** Largeur : elle suit la cellule `.fgrid`, ne rien forcer. |
| statistik/components/WirtschaftCockpit.jsx:701, 704, 707 | 3 inputs number, potenzialKosten / potenzialErloes / kostenAktuell (€) | f | **clos par R1.** |
| statistik/components/WirtschaftCockpit.jsx:733 | input texte, libellé d'une mesure de simulation | c+e | `<label className="lbl">{tt("Maßnahme")}` ; retirer `style={{width:220}}` → `className="inp w-kurz"`. |
| statistik/components/WirtschaftCockpit.jsx:735 | input number, montant € de la mesure | c+e+f | Label « Betrag € » ; retirer `style={{width:110}}` → `className="inp w-betrag"`. Alignement : clos par R1. |
| statistik/components/StatistikBereich.jsx:1123 et 1132 | 2 inputs `inputMode="decimal"`, satz €/unité et betrag € | f | **PAS** `type="number"` : poser `className="inp num"` à la main (R1 couvre `.num`). |
| statistik/components/StatistikBereich.jsx:1177 | input number, % de répartition par Baustelle | c+f | Retirer `style={{width:80}}` → `className="inp w-menge"` ; alignement clos par R1. |
| einsatzsteuerung/components/BaremEditor.jsx:86-88 | inputs `inputMode="decimal"`, poids du barème (valeurs négatives possibles) | c+f | `className="inp num w-menge"` à la place de `style={{width:70}}` — l'alignement à droite évite qu'un signe « − » saute d'une ligne à l'autre. |
| einsatzsteuerung/components/DistanzKorrektur.jsx:96 | input `.dist-korr-g`, motif de correction de distance (Pflicht) | e | `aria-label={tt("Grund (Pflicht)")}` ou `<label className="lbl">`. **Ne pas toucher au dimensionnement** (`flex:1;min-width:150` est juste). |
| durchfuehrung/components/PraesenzKontrolle.jsx:250 et 252 | 2 inputs `inp mini`, heure réelle d'arrivée / de départ | e | `aria-label={tt("Ist von")}` / `aria-label={tt("Ist bis")}` : deux champs voisins que seul un texte fantôme distingue. Hauteur : **clos par R4** (ils tombaient à 30 px hors de la loi du pouce sur poste fixe). |
| durchfuehrung/components/DurchfuehrungBoard.jsx:345 et 375 | 2 textareas rows=2 sans `ta`, réponse du management / du bureau des salaires à une clarification | c+d | **clos par R2.** |
| durchfuehrung/components/DurchfuehrungBoard.jsx:487 et 507 | 2 `StabilesFeld mehrzeilig` rows=2 (motif de correction d'un mois clos, note sur une absence) | d | `rows={3}` à la main : le composant passe `rows` à sa textarea ; R2 lui donne la hauteur, mais le `rows` reste son contrat. |
| bestaetigung/components/UnbestaetigtBoard.jsx:290-294 | input mono-ligne `maxLength=140`, motif de refus/retard | d+e | `<label className="lbl">{tt("Grund")}` + `<textarea className="inp ta" rows={2} maxLength={140}>` : 140 caractères ne tiennent pas dans une ligne visible. |
| bestaetigung/components/SchichtBestaetigung.jsx:93-95 | input mono-ligne `maxLength=140`, motif de refus | d+e | Même geste qu'au-dessus — c'est le même champ, écrit deux fois. |

---

## C. CE QUI EST TENU — et les huit relevés réfutés

### Réfutés (à ne PAS corriger)

1. **« Le `text-align:right` d'un `<td class="r">` n'atteint pas le texte
   de l'`<input>` »** (territoire lohn/ln). **Faux.** `text-align` et
   `font-variant-numeric` sont des propriétés HÉRITÉES ; `.inp`
   (styles.js:80) n'en déclare aucune ; `.r` (styles.js:1147) est une
   classe GLOBALE de premier niveau (accolades équilibrées jusqu'à 1146,
   aucun `@media` ouvert) qui pose les deux. Un input dans un
   `<td className="r">` est donc DÉJÀ aligné à droite en chiffres
   tabulaires. **Retiré du relevé pour la faute (f) :**
   LohnBereich.jsx 1239, 1271, 1275, 1278, 1284, 1306, 1309 ;
   App.jsx 8507 et 8518 ; VerwaltungBereich.jsx 1063, 1064, 1065 ;
   UnterkunftZuordnungen.jsx 187 et 190. (Leur `style={{width:…}}` en
   dur reste à nettoyer — c'est la faute (c), conservée en B.)
2. **App.jsx:8507/8518 : « aucun alignement à droite garanti ».** Moitié
   fausse, pour la raison ci-dessus. Ce qui reste vrai et vérifié :
   `<table className="tbl">` (8497) n'est PAS `tbl loehne`, donc la
   règle scopée styles.js:795 ne s'applique pas et le champ à 2-3
   chiffres s'étale sur toute la cellule — faute (b), fermée par R5.
3. **TeamleiterBereich.jsx : lignes 186, 307, 426, 576, 614.** Aucune ne
   porte le champ annoncé. Les vraies lignes : Beschreibung **328** et
   **718** ; Begründung **449** et **756** ; barre de filtres
   **555-568**. Décalage de +142 à +188 lignes ; les fautes décrites
   sont exactes, la localisation ne l'était pas.
4. **NotificationCenter : « classe .nc-rueck-g, styles.js:3890 ».** Les
   règles sont aux lignes **3912** et **3913**. Fautes confirmées.
5. **Filtres du plan : « styles.js:3743-3751 ».** Le bloc de la loi du
   pouce est aux lignes **3765-3773**. Faute confirmée (R6).
6. **AuthGate:497/499 : « className inp ».** Les deux champs portent
   `className="jg-inp"` + un objet de style JS. La conformité visuelle
   tient (bordure 1.5, rayon 12, fs-lg) ; seule la faute (e) subsiste.
7. **SakraLnBereich:147/151 (`DatumFeld className="inp mini"`) —
   soupçon d'un champ écrasé à 30 px : non.** `.datum-feld`
   (styles.js:3972) pose `min-height:44px`, qui l'emporte sur le
   `height:30px` de `.mini`. Rien à corriger.
8. **PraesenzKontrolle : « dimensionnement déjà correct ».** Partiellement
   faux : `.inp.mini` n'existe pas ; l'input ramasse le `.mini` du
   bouton-icône (styles.js:76) et sa `height:30px`. Corrigé par R4 —
   c'est un ajout à l'audit, pas un retrait.

### Tenu, vérifié, à ne pas rouvrir

- `src/components/DatumFeld.jsx` — le champ de date de la maison :
  aucune taille en dur, `min-height:44px`, chiffres tabulaires, la
  className de l'appelant reste sur l'enveloppe (test
  `src/__tests__/agenten-datumfeld.test.jsx:87`). Utilisé partout où une
  date se saisit ; aucun `input type="date"` nu n'a été trouvé.
  (Réserve : il ne gère que `type="date"` — SonstigeAntraegeBereich:296
  `datetime-local` et BueroTab:386 `month` restent en `.inp` nu. Ce
  n'est pas une disproportion : la règle globale styles.js:3982 leur
  donne déjà `min-height:44px` et les chiffres tabulaires. À traiter
  comme une extension du composant, hors de cet audit.)
- `src/components/Bestaetigen.jsx` — mot, motif, secret : `.inp`,
  `aria-label` systématique, `rows=3`, montants en `var(--jf-mono)`.
- `src/components/StabilesFeld.jsx` — enveloppe transparente, aucune
  taille propre ; les tailles vues viennent de ses appelants.
- `src/legacy/App.jsx` — famille `.k2-in` du planning (largeurs voulues
  par contenu, loi du pouce à styles.js:3758-3759) ; tableaux
  `.tbl.loehne` (STUNDENLÖHNE, FUNKTIONSZUSATZ, VERTRAGSVOLUMEN) ;
  `.lohn-form` ; Mein Profil / Meine Nachweise / Notfallkontakt ;
  `.tel-form` ; WeekPicker (select scopé `.wp select`, 44 px sous 820).
- kraftstoff/KraftstoffAnfrage.jsx ; antraege/MaSonstigeAntraege.jsx
  (`.fp-form`) ; lohn/BueroTab.jsx (`.fgrid`, DatumFeld, hauteurs
  égales sur la ligne) ; lohn/NachweisTab.jsx et KlaerungTab.jsx
  (sélecteurs de tête) ; ln/RechnungAbgleich.jsx (`<label className="fns">`).
- material/MaterialAktionSheet.jsx, MaterialScan.jsx,
  MaterialMaBereich.jsx:444-480 ; fuhrpark/FuhrparkBereich.jsx (tous les
  formulaires `.fgrid`/`.fp-form`) ; unterkunft/UnterkunftVertraege.jsx,
  UnterkunftZuordnungen.jsx (formulaire « Neue Zuordnung ») ;
  fahrgemeinschaft/FahrgemeinschaftBereich.jsx, FgStatistik.jsx.
- verwaltung/VerwaltungBereich.jsx (tous les `.fp-form`),
  BestaetigungenTab.jsx ; datencenter/DokumentPruefung.jsx,
  DatencenterView.jsx (modale d'édition) ; dateien/BaustellenPostfach.jsx
  (sélecteurs Baustelle/A-Nummer/Rechnungs-Nr, `.fp-row`).
- chat/DispoChatFaeden.jsx (compose, rows=3, resize vertical) ;
  todo/TodoEcke.jsx (BerichtFormular) ; projekte/ProjekteBereich.jsx
  (tableau Soll/Ist, formulaires `.fgrid`) ; statistik/KostenInventar.jsx ;
  einsatzsteuerung/AdressenErfassen.jsx, DistanzKorrektur.jsx (largeurs).
- Sans aucun champ de saisie (vérifié par grep `<input`/`<textarea`/`<select`) :
  MaterialWaechter, FuhrparkWaechter, UnterkunftBereich,
  UnterkunftUebersicht, FgNichtOptimiert, FgProbleme, AbwesenheitWaechter,
  NotificationBell, PushOptIn, MaAnschlaege, StellungnahmeBanner,
  Kalender, GeoLauf, SaatPanel, SystemLupe, GanzeWocheLeiste,
  DiagnoseView (un seul `input file` caché).
- `src/modules/demo/components` n'existe pas dans le dépôt.

### Deux questions pour le propriétaire (aucune main avant réponse)

- **Q21 (déjà ouverte, n°386, styles.js:3784-3806) :** le grand tableau
  MITARBEITER (App.jsx:10598-10608) — que montre-t-on de 75 lignes ×
  ~20 champs sur un téléphone ? Rien n'y est touché.
- **Le placeholder comme étiquette :** ~25 champs « Grund / Begründung »
  n'ont d'étiquette que leur placeholder et le nom du bouton voisin.
  Soit on l'assume comme convention de la maison, soit on pose un
  composant `<GrundFeld label required rows={3}/>` (un
  `<label className="lbl">` + une `textarea className="inp ta"`) et les
  ~20 appels de la partie B l'adoptent. **Une décision, pas 25
  correctifs.**
