# Rapport Q9 — les textes visibles de l'app (13.12.2026, voie HOTFIX)

Branche `z1/hotfix-kette-1213`, après fusion de `z1/zwilling-fusion-1213` (@d2c5f14db9). Périmètre : tout `src`, hors paie
(`src/modules/lohn/**`, `src/lib/lohn*.js`, intouchables). App.jsx : non touché.

## Méthode

1. Inventaire au grep, sur tout `src` :
   - les `e.message` posés dans un état ou rendus en JSX ;
   - les phrases anglaises dans les chaînes et les mots d'interface anglais (texte JSX, `placeholder`/`title`/`aria-label`,
     `tt("…")`) ;
   - toutes les formes de taille de police (px, rem, em, pt, raccourci `font:`).
2. Chaque site trouvé relu dans son contexte : est-ce rendu ? à qui ?
3. Rendu réel de la « Kette der Stunde » dans toutes ses variantes, à la recherche de undefined / NaN / null /
   [object Object] / Invalid Date. Les écrans `src/modules/*/components` sont déjà rendus ainsi par
   `audit-schirm-rendu` (vert).
4. Un banc-garde neuf (`src/__tests__/q9-textes-garde-1213.test.jsx`) fige le résultat, avec un témoin par détecteur.

## Ce qui était faux, et la correction

### ① Messages techniques bruts à l'écran — 8 sites corrigés

Les toasts sont déjà traduits à la source (`App.jsx#toastText` → `fehlerKlartext`). Les fautes étaient les `e.message`
posés dans un ÉTAT puis rendus tels quels (« Failed to fetch », texte PostgREST, code SQL) :

| Fichier | Avant | Après |
|---|---|---|
| `stammdaten/PlanungNachVertrag.jsx` | `setMeldung({ text: e.message })` | `fehlerKlartext(…)` |
| `stammdaten/ArbzgRegelungSchalter.jsx` | `setFehler(e.message)` | `fehlerKlartext(…)` |
| `einsatzsteuerung/components/KontingentPanel.jsx` | `setFehler(e.message)` | `fehlerKlartext(…)` |
| `dispoteam/audio/AudioAufnahme.jsx` | `setSendeFehler(e.message)` | `fehlerKlartext(…)` |
| `diagnose/components/WarteschlangeTafel.jsx` | `String(e.message)` | `fehlerKlartext(…)` |
| `diagnose/components/DiagnoseView.jsx` (Server-Speicher) | `error.message` | `fehlerKlartext(…)` |
| `fuhrpark/components/TeamFahrzeugeAnsicht.jsx` | `{String(q.error.message)}` | `LeseFehlerHinweis` (phrase allemande + « Erneut laden ») |

`fehlerKlartext` laisse intacte une phrase allemande du serveur. Il ne traduit que le technique, l'anglais et le
français, et garde l'original en console (`letzteRohfehler`).

Exceptions nommées à la ligne dans le banc, avec leur raison :
- `MaChatSchichten.jsx` (2 lignes) : le motif ne va que dans le `title` ; l'écran dit une phrase allemande (n°479).
- `DiagnoseView.jsx` : le journal « FEHLER & BUGS » de la Diagnose (Master seul), dont la fonction est de montrer
  l'erreur JavaScript telle quelle.

### ② Tailles de police hors de l'échelle `--fs-*` — 56 corrections

Le banc `design.schrift-einheitlich` ne voit que `font-size:Npx` : 104 tailles déjà corrigées au lot précédent.

Ici, les formes qu'il ne voyait pas :
- **53 tailles en `rem`** (absolues, comme le px), converties au palier le plus proche (rem × 16 px, égalité → palier
  inférieur) dans :
  - `zwillingMa/ZwillingMaAnsicht.jsx` (17) ;
  - `dispoteam/komm/kommRahmen.css` (12) ;
  - `zwillingRegler/etape6/components/Vorausblick.jsx` (11) ;
  - `…/etape6/components/AblaufKontrolle.jsx` (9) ;
  - `gemeinsam/BildZuschnitt.jsx` (4).

  L'icône du Netz-Cockpit (1.5rem) reste telle quelle (voir les bancs).

  Écart au plus 1,4 px.
- **3 px cachés dans le raccourci `font:`** des bandeaux posés hors de la feuille de l'app : `main.jsx` (bandeau
  Testumgebung), `lib/startWache.js` (aide de démarrage), `supabase.js`. Ils passent en `var(--fs-xxs,10px)` /
  `var(--fs-lg,15px)` : jeton de l'échelle, et repli identique quand la feuille n'est pas encore là. Aucun changement
  visuel.

Restent permis, et dits dans le banc :
- `em` : relatif à la ligne, c'est un rapport typographique et non une taille ;
- `pt` dans les feuilles d'impression (`netzBerichtDruck.js`) ;
- `src/index.css` : feuille morte du gabarit Vite, chargée nulle part (le banc vérifie qu'elle le reste) ;
- `fontSize:"0.85em"` dans `legacy/App.jsx` : relatif, et App.jsx est intouchable.

### ③ Anglais à l'écran — rien trouvé

Aucun mot d'interface anglais en texte JSX, en attribut visible ni dans `tt()`. Les seules phrases anglaises de `src`
sont des expressions régulières qui reconnaissent les messages de Supabase pour les traduire (`ma/profilHilfen.js`,
`lib/kompat.js`) et des synonymes de recherche de l'assistant (`lib/assistent/wissen/*`). Elles ne s'affichent jamais.
« Details », « Optional », « Upload », « Status », « Team », « Export » et « Filter » sont de l'allemand courant, et le banc
ne les juge pas. Le banc empêche désormais un mot anglais d'entrer.

### ④ undefined / NaN / null / [object Object] — rien trouvé

Kette der Stunde : 4 jeux de clés × 5 mondes (prod, relevé, LN non lu, plan non lu, chargement) × file lue/non lue,
aucun poison. Les 96 écrans de module : `audit-schirm-rendu` (vert).

## Le banc-garde neuf — `src/__tests__/q9-textes-garde-1213.test.jsx` (11 cas)

- ① message brut :
  - trois formes : `setX(e.message)`, le détour `const m = e.message …; setX(m)`, et `{e.message}` dans le JSX ;
  - TÉMOIN : chaque forme est attrapée, la forme traduite passe ;
  - chaque exception doit encore exister à la ligne près, sinon le banc demande de la retirer.
- ② police : rem, pt hors impression, px dans `font:`. TÉMOIN : em, jetons et pt d'impression passent.
- ③ anglais : texte JSX, attributs, `tt()`. TÉMOIN : le code (`a > Date.now()`) et l'allemand passent.
- ④ rendu de la Kette : TÉMOIN des cinq poisons.

## Bancs (UTC puis Europe/Berlin)

- Banc-garde `q9-textes-garde-1213` : **11/11 verts** dans les deux fuseaux.
- 208 fichiers de bancs : ceux qui citent un fichier touché, plus tous les bancs design, `audit-schirm-rendu`,
  `i1-fehlerklartext-deckt-die-module`, `r07-nackt-englisch` et HF1. Première course : **2795/2812** dans les deux fuseaux.
  Les 16 rouges étaient tous dus à un seul changement : l'icône du **Netz-Cockpit** passée de 1.5rem à `var(--fs-3xl)`.
  Le DOM de cet écran est figé à l'octet par quatre bancs AUS d'autres lots (`zwilling-kette-fusion-1204`,
  `zwilling-verantwortung-1204`, `zwilling-verteilung-1204`, `netz-vorschlag-eindeutig-1208`). Ce n'est pas un texte :
  l'icône garde 1.5rem, avec une exception nommée à la ligne (`f84b45906b`). Les quatre bancs repassent au vert
  (71/71 avec la garde, UTC et Berlin). Recaler leurs empreintes, si on veut aussi cette icône sur l'échelle, appartient
  à la PORTE.
- Contrôle large : **les 536 fichiers de bancs à empreinte** du dépôt (md5, « à l'octet », gold), actuel contre la base
  `d2c5f14db9`, en UTC.
  - Actuel : 6853 verts, 6 rouges dans 4 fichiers ; base : 6842 verts, 6 rouges.
  - **Les mêmes 4 fichiers rouges des deux côtés** : `t18-worker-tabellen-pglite`, `a16c-ordre-de-pose-1204-pglite`,
    `g6-inverse-gardes-1204-pglite`, `concept-reste-1213-aus`. Ils sont déjà rouges sur la fusion, et Q9 n'y est pour
    rien. Ils sont signalés, pas corrigés ici (hors périmètre « textes »).
  - **Aucun rouge nouveau.**
