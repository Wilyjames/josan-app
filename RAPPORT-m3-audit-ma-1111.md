# RAPPORT — M3.audit-ma · audit CSS complet du profil Mitarbeiter (code sonde « ma »)

Branche `m3/audit-ma-1111`, neuve depuis `origin/coord/train-ecrans-5` @8ccb1e3112. **Mesure seule : aucune correction.**

## Base d'audit
`bash scripts/m3-css/audit-base.sh $S/audit` → worktree détaché **e5cf6541b9** (local, jamais poussé) =
prod @8ccb1e3112 + fusion des têtes livrées (W1 8af49d0499, W2 9e75e80e2f, W3 db0d002a68, W4b bb9e1ef710,
W5c 5605cc3ba9, W7 8ea60c1142, W6 deb3c00c12, has-invalidation 18f7bcfb60, ma-gold 7bbb5a99e1)
+ `PATCH-App.jsx-has-invalidation.diff` appliqué dans l'arbre. `src/legacy/App.jsx` : 22 520 lignes.
Les outils partagés (`sonde.mjs`, `messen.js`, `audit-json.mjs`, `foto.mjs`) sont copiés **non commités**
dans `scripts/m3-css/` du worktree ; `node_modules` est un lien vers celui du clone.

## Sécurité des lancements (consigne M3.chef-css du 12.11, alerte A 06:04Z)
Les trois points imposés, appliqués ici :
1. **Sonde durcie** `origin/m3/css-balayage-1111` @444a8ce680 : elle force les 7 variables Supabase à
   `http://127.0.0.1:9` / `bidon` **avant** vite, retire `SUPABASE_ACCESS_TOKEN`, et s'arrête (code 3) si
   vite a lu une vraie adresse. Sa première ligne dit « clés bidon vérifiées (7 variables…) », sa dernière
   « requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) ».
2. **Tout autre processus** (pilote de modales, photos) est lancé sous le préfixe
   `env -u SUPABASE_ACCESS_TOKEN VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_URL_STAGING=http://127.0.0.1:9 VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=bidon VITE_SUPABASE_KEY_STAGING=bidon VITE_SUPABASE_KEY=bidon VITE_SUPABASE_ANON_KEY=bidon`,
   et son contexte Playwright pose **`ctx.route`** (abort de tout ce qui n'est pas 127.0.0.1/localhost/data:/blob:)
   **et `ctx.routeWebSocket`** (même règle) *avant* `newPage` — `page.route` ne voit pas les WebSocket.
3. **Jamais de `dist/` servi** (`vite preview` interdit), jamais un domaine de prod ou de staging. Vite DEV seul, port éphémère sur 127.0.0.1.

Déclaration au chef (son point 5) : un premier lancement avait eu lieu **avant** sa consigne, avec la sonde
@65da4a581d (routeWebSocket déjà présent, mais sans forçage des clés), de ~06:22:50Z à 06:23:39Z (49 s),
une seule commande, un seul vite, un seul Chromium. Il a rapporté **0 requête hors 127.0.0.1 et 0 WebSocket**,
et s'était terminé de lui-même avant le message ; `pgrep -cf 'chrom|vite'` = 0 ensuite (vérifié, pas supposé).
Mesure refaite intégralement avec la sonde durcie sur le même `.jsonl` (la dernière mesure gagne).

## Matrice
10 largeurs (320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920) × 2 thèmes (hell, dunkel) × écrans du profil.
Tactile simulé (`hasTouch`, `pointer:coarse`) ≤ 1180 px, souris au-delà — la sonde le fait seule.

**Écrans du profil Mitarbeiter : 6 + 1 modale de tête**, lus dans la barre d'onglets `[data-anker^="ma-tab-"]` à l'exécution :
`heute, plan, stunden, chat, tank, material, profil`.
Les ancres `ma-tab-antr`, `ma-tab-fl`, `ma-tab-fremd` existent dans les sources mais **ne sont pas rendues**
par la barre vivante : `src/modules/maTabbar/MaNav.jsx` rend `MA_NAV_TABS` (6 onglets) + le bouton profil,
et le repli historique de `App.jsx` l. 19918 rend les mêmes 6. Elles viennent d'autres modules (tutoriel,
tests). Tranché seul (PROTOCOLE §5) : l'audit porte sur les 7 écrans réellement atteignables par le
Mitarbeiter du harnais (`?dev=ma&mid=<ma-du-harnais>&welt=ma`), et le fait est écrit ici plutôt que de compter
des cases vides.

## Lancements faits, et leur arrêt

| # | quoi | début (UTC) | fin (UTC) | sortie réseau |
|---|---|---|---|---|
| 1 | sonde @65da4a581d (avant la consigne « clés bidon ») | ~06:22:50 | 06:23:39 | 0 requête hors 127.0.0.1, 0 WebSocket |
| 2 | **sonde durcie @444a8ce680** (mesure retenue) | ~06:24:48 | 06:25:38 | 0 requête hors 127.0.0.1, 0 WebSocket |
| 3 | pilote de découverte (sous-onglets + modales) | ~06:26:3x | 06:29:05 | 0 requête hors 127.0.0.1, 0 WebSocket |
| 4 | pilote de vérification à l'œil (comptages + photos) | ~06:27:5x | 06:29:12 | 0 requête hors 127.0.0.1, 0 WebSocket |

Le lancement 2 affiche en première ligne « clés bidon vérifiées (7 variables Supabase à 127.0.0.1:9 / bidon) ».
Les lancements 3 et 4 tournaient sous le préfixe `env` complet des 7 variables + `-u SUPABASE_ACCESS_TOKEN`,
avec `ctx.route` **et** `ctx.routeWebSocket` posés avant `newPage`.

**ARRÊT NAVIGATEUR** (ordre d'A …bg3j relayé par M3.chef-css) : constaté à **2026-11-12T06:29:55Z**.
`ps -eo pid,args | grep -E "vitest|chrom|vite|playwright" | grep -v grep` → **vide** (0 processus).
Les quatre tâches s'étaient terminées d'elles-mêmes (code 0) avant l'ordre ; rien n'a eu à être tué.
(Un `pkill` groupé tenté plus tôt avait été refusé par le garde-fou de la session, « Interfere With
Workloads » ; l'état vide est donc constaté par `ps`, pas supposé.)

## Résultats acquis

**6 écrans × 10 largeurs × 2 thèmes = 120/120 cases**, **0 erreur**, **0 manquante**.
(Le premier balayage en comptait 140 : les 20 cases `view="profil"` mesuraient l'écran précédent et ont été
**retirées** du `.jsonl` avant agrégation — `grep -v '"view":"profil"'` → `ma-ecrans.jsonl` — car leur clef
diffère de la future `profil⧉menu-tete` et la dernière mesure ne les aurait pas remplacées.)
Défauts : **uniquement `var-non-definie`** — 4 variables distinctes (`--st-err`, `--slate`, `--t-basis`,
`--line-soft`), 96 occurrences sur 24 cases ; les quatre sont déjà corrigées sur `m3/css-styles-1111`
@e2e8eaedbb, branche non fondue et absente de la base d'audit (vérifié usage par usage). **0** sur tous les autres critères (hscroll, texte qui déborde,
chevauchement, cible < 44, contraste, sticky transparent, CLS > 0,1, mode sombre cassé) ; CLS maximum 0,000.
Le détail, les porteurs et la portée réelle de chaque défaut sont dans `docs/audit-css-1111/ma-RESUME.md`.
Contrôle à l'œil : les écrans sont réellement peints (32 à 65 feuilles de texte, 643 à 1857 px de contenu),
photos prises à 390 px dans les deux thèmes — le zéro n'est pas un écran vide.

## Deux constats sur la sonde PARTAGÉE (remontés à M3.chef-css, rien corrigé ici)

1. **L'onglet `profil` n'est pas un écran.** `src/modules/maTabbar/MaNav.jsx` l. 38-39 : le bouton
   `.mx-me[data-anker="ma-tab-profil"]` fait `kopfMenuOeffnen() || setTab("profil")` — il ouvre la feuille de
   tête. La sonde le balaie comme un écran, et ses 20 cases mesurent l'écran précédent (photo : `profil` à
   390 px = `material`). Correctif proposé : relire `.macontent`/`dataset.maTab` après le clic ; si rien n'a
   changé, nommer la case `<écran>⧉menu-tete`. Cela concerne les 5 profils.
2. **`--onglets` ne manque rien pour `ma`** : aucun onglet interne sur les 7 écrans, vérifié aussi avec un
   sélecteur bien plus large (`[role="tablist"]`, `.seg`, `.pills`, `.chips`, `.segmented`, `[data-anker*="tab"]`).

Aucune correction de `sonde.mjs`, `messen.js` ou `audit-json.mjs` n'a été faite : **aucun diff à répercuter**.

## Le pilote de modales (non commité — son code est ici, comme demandé)

### L'abri commun (consigne M3.chef-css @71a27ead9a)

Les trois pilotes n'ont plus de garde recopiée : ils importent `scripts/m3-css/abri.mjs`, qui pose les clés
Supabase bidon **à l'import** (donc avant `createServer`), arrête le processus si vite a lu une vraie
adresse, et coupe HTTP **et** WebSocket hors 127.0.0.1/localhost sur tout le contexte :

```js
import { pruefe, abriter } from "./abri.mjs";          // AVANT createServer
const server = await createServer({ configFile: "vite.config.js", logLevel: "error",
  server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
pruefe(server);                                         // code 3 si une vraie adresse a été lue
const ctx = await browser.newContext({ /* … */ });
await abriter(ctx, fremd);                              // AVANT newPage : HTTP + WebSocket
const page = await ctx.newPage();
```

Outils repris ensuite à **@35a774b863**, puis `sonde.mjs` à **@d9c838bf1a** (compteurs d'onglets, libellés
en double numérotés) et `audit-json.mjs` à **@647bc3367a** (il exclut `__tests__` et
`*.test.js(x)` du `git grep` — biais que j'avais signalé — et prend `--racine <worktree d'audit>`, si bien
que la tête, le porteur et les variables définies sont lus dans l'**arbre mesuré**, pas dans la branche de
rapport ; `ma.json` porte désormais `base: "e5cf6541b9 + PATCH-App.jsx (arbre)"`. Régénéré avec : le compte
ne bouge pas, 4 variables, 96 occurrences sur 24 cases) (`abri.mjs`, `sonde.mjs`, `foto.mjs`, `explore.mjs`, `messen.js`,
`audit-json.mjs`) : la sonde partagée y nomme désormais la case `<écran>⧉menu-tete` quand un clic sur un
onglet MA ne change pas `.macontent[data-ma-tab]` (`sonde.mjs` l. 82-97) — c'est le constat ci-dessous,
corrigé par M3.chef-css. `abri.mjs` est identique à celui déjà en place. Les trois pilotes passent `node --check`.

### Sortir du monde « produktion » par construction (`abri.mjs` @ee0b24ae22)

`abri.mjs` pose aussi `VITE_UMGEBUNG=staging` et exporte `weltPruefen(page)`, appelé **après chaque `goto`**
dans mes trois pilotes : arrêt code 3 si `window.__JOSAN_WELT__` n'est pas
`{ umgebung: "staging", projekt: "http://127.0.0.1:9" }`.

La chaîne a été vérifiée **dans l'arbre mesuré**, pas supposée :
`src/supabase.js:52-53` lit `import.meta.env.VITE_UMGEBUNG` en dev → `UMGEBUNG = "staging"` →
`welt = WELTEN.staging`, dont l'URL est `VITE_SUPABASE_URL_STAGING`, forcée à `http://127.0.0.1:9` par
`abri.mjs` ; `supabase.js:56-58` **lève** si cette adresse manque, *sans repli vers la prod* (le repli cuit
n'existe que dans le monde `produktion`) ; et `supabase.js:68` pose bien le marqueur
`window.__JOSAN_WELT__ = Object.freeze({ umgebung: UMGEBUNG, projekt: welt.url })`.
Le marqueur **existe donc déjà** dans la base d'audit e5cf6541b9 : `weltPruefen` passera au feu vert au lieu
de bloquer la reprise.

### Le détecteur de calque (diff, à passer aux 4 autres pilotes)

```diff
-const OVERLAY = '.modal-bg, [role="dialog"], [aria-modal="true"], .blatt, .tiroir, .sheet, .drawer, .mx-blatt';
+// Un calque ne compte OUVERT que s'il porte .on (maDesign2/Blatt.jsx:43 rend .mx-sheet.mx-q-blatt en
+// permanence, par un portail dans .maapp, et n'ajoute `on` et ses enfants qu'à l'ouverture : fermée, la
+// feuille mesure 13 px de haut et passait pour un calque ouvert) ET qu'il fait plus de 80 px de haut.
+const OVERLAY = '.mx-sheet.on, .modal-bg, [role="dialog"]:not([aria-hidden="true"]), [aria-modal="true"]:not([aria-hidden="true"]), '
+  + '.datei-vorschau-bg, .phc-voile, .kmo-voile, .k2-modal, .pa2-schleier, .tut-schleier';   // voiles maison (M3.audit-admin)
@@ ouverture d'une modale
-  const da = await page.evaluate((o) => [...document.querySelectorAll(o)]
-    .some((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 40; }), OVERLAY);
+  const da = await page.evaluate((o) => [...document.querySelectorAll(o)]
+    .some((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 80; }), OVERLAY);
```

Preuve dans le code, pas une supposition — `src/modules/maDesign2/Blatt.jsx:43` :
`<div className={"mx-sheet mx-q-blatt" + (offen ? " on" : "")} role="dialog" aria-modal="true"
aria-label={label} aria-hidden={!offen}>{offen ? children : null}</div>`.

### Les trois pilotes

Trois fichiers écrits dans `scripts/m3-css/` du worktree d'audit, jamais commités :
`pilote-entdeckung.mjs` (repérage des sous-onglets et des calques), `pilote-sichtpruefung.mjs`
(contrôle à l'œil : comptages + photos), `pilote-modale.mjs` (la mesure). Tous trois passent par l'abri ci-dessus.

`pilote-modale.mjs` appelle **la même fonction `messen`** que la sonde, aux mêmes 10 largeurs × 2 thèmes,
tactile ≤ 1180, et écrit ses lignes dans le **même `.jsonl`** avec `view = "<écran>⧉<modale>"` :

```js
import { messen } from "./messen.js";
async function oeffneModale(page, m) {                       // m = {tab, nom, anker, texte}
  await page.evaluate((v) => document.querySelector(`[data-anker="ma-tab-${v}"]`)?.click(), m.tab);
  await page.waitForTimeout(900);
  const ok = await page.evaluate(([sel, anker, texte]) => {
    const l = [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length && !e.disabled
      && !e.closest('[data-anker="ma-tabbar"], .mx-side, .mx-tabbar'));
    const el = (anker ? l.find((e) => e.getAttribute("data-anker") === anker) : null)
      || l.find((e) => ((e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40)
        || e.getAttribute("aria-label") || e.getAttribute("title") || "") === texte);
    if (!el) return false; el.click(); return true;
  }, [SEL, m.anker || "", m.texte || ""]);
  if (!ok) throw new Error("ouvreur introuvable");
  await page.waitForTimeout(900);
  const da = await page.evaluate((o) => [...document.querySelectorAll(o)]
    .some((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 40; }), OVERLAY);
  if (!da) throw new Error("calque non peint");
  return true;
}
// puis, par thème et par passe (tactile ≤ 1180 / souris au-delà), pour chaque modale et chaque largeur :
//   setViewportSize → rouvrir la modale → window.__cls = 0 → messen → une ligne
//   {profil:"ma", theme, view:`${tab}⧉${nom}`, pfad, breite, touch, cls, ...mes}
// une largeur en erreur s'écrit quand même, avec sa raison : la couverture reste prouvée.
```

`SEL = '.macontent button, .macontent [role="button"], .macontent a[href], .mx-main button, header button'`,
`OVERLAY = '.modal-bg, [role="dialog"], [aria-modal="true"], .blatt, .tiroir, .sheet, .drawer, .mx-blatt'`.
Le détecteur est **déjà corrigé** dans le pilote (diff ci-dessus).

## Ce qui a été mesuré au feu vert (12.11, 06:47Z → 07:1xZ)

| lancement | début→fin (UTC) | sortie réseau |
|---|---|---|
| sonde `--views profil` → `profil⧉menu-tete` (20 cases) | 06:47:30 → 06:47:53 | 0 / dont WebSocket 0 |
| pilote de modales, 13 calques | 06:48:14 → 06:52:04 (229 s) | 0 / 0 |
| pilote de modales, reprise de 5 calques | 06:56:29 → 06:58:12 (102 s) | 0 / 0 |
| pilote de modales, reprise de 2 calques | 06:59:09 → 07:00:43 (93 s) | 0 / 0 |
| pilote de modales, reprise de `material⧉stueck-detail` | 86 s | 0 / 0 |
| sonde, **les 6 écrans rejoués avec la chaîne actuelle** | 46 s | 0 / 0 |
| pilotes de diagnostic, de photo et de contrôle `.cak-ic` | — | 0 / 0 |

Chacun affiche « clés bidon vérifiées (7 variables…) », « monde vérifié : staging @ 127.0.0.1:9 » et
« requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) ».

**Pourquoi les 6 écrans ont été rejoués** : leurs 120 premières cases dataient de la sonde @444a8ce680,
qui ne posait pas encore `VITE_UMGEBUNG=staging` ; les modales, elles, ont été mesurées après `abri.mjs`.
Les deux moitiés n'étaient donc pas dans le même état (cf. le bandeau, plus bas). Tout a été remesuré avec
la même chaîne pour que le chiffre soit homogène.

## Résultat

**16 vues** (6 écrans + 10 modales) × 10 largeurs × 2 thèmes = **320/320 cases, 0 erreur, 0 manquante.**
132 cases portent au moins un défaut. Par critère : contraste 310, var-non-definie 112, cible<44 102
(toutes à la souris, **0 en tactile**), sticky-transparent 100 (**toutes marquées faux positif**),
sombre-casse 4, texte-deborde 2 ; chevauchement 0, défilement horizontal 0, CLS > 0,1 : 0 (max 0,000).

Le plus grave : `glocke.aktion-bestaetigen` en thème sombre, **1,08:1** — « ✓ Neu bestätigen » est illisible
(confirmé à l'œil). Le plus répandu : les libellés de `kraftstoff.schicht` dans `tank⧉neue-anfrage`, 2,54:1.
Les 10 défauts les plus répandus ont tous été vérifiés à l'œil (photos, non commitées). Détail, porteurs,
faux positifs et masquage : `docs/audit-css-1111/ma-RESUME.md`.

## UN FAUX POSITIF QUI VENAIT DE NOTRE PROPRE OUTIL (signalé à M3.chef-css pour les 5 profils)

`abri.mjs` pose `VITE_UMGEBUNG=staging` ; `src/main.jsx:37-45` injecte alors une pastille fixe
« ⚠ STAGING · TEST » (blanc sur ambre, 3,64:1). Elle sortait **premier défaut du profil, 150 occurrences**,
devant tout le reste — et elle n'existe pas sur l'app d'un vrai Mitarbeiter (`UMGEBUNG === "produktion"`).
Écartée de `ma.json` par `ecarter-bandeau.mjs` (scratchpad, non commité), avec le compte gardé dans
`resume.ecartesFauxPositif`. Correctif proposé au chef : neutraliser le bandeau dans `abri.mjs` juste après
`weltPruefen`, plutôt que de l'ignorer dans `messen.js` — il n'appartient pas à l'écran audité.

## Calques écartés, et pourquoi (mesuré, pas supposé)

- `heute⧉menu-tete` : doublon de `profil⧉menu-tete` — même feuille, ouvreur déplacé selon le gabarit.
- `plan⧉verfuegbarkeit` : `Plan.jsx:317` appelle `onProfil()` — navigation, aucun calque peint (20 cases).
- `plan⧉schicht-detail` : semaine vide dans l'état de démo, aucune carte à ouvrir.
- `chat⧉gespraech` : plein écran ≤ 1180 px, aucun calque (0/14 en tactile, deux passages).

## Le pilote de modales (non commité — son code, comme demandé)

Trois pilotes de mesure (`pilote-modale.mjs`, `pilote-entdeckung.mjs`, `pilote-sichtpruefung.mjs`) plus
trois de contrôle (`pilote-diag.mjs`, `pilote-photo.mjs`, `pilote-cakic.mjs`), tous sur `abri.mjs` :

```js
import { pruefe, abriter, weltPruefen } from "./abri.mjs";          // AVANT createServer
const server = await createServer({ configFile: "vite.config.js", logLevel: "error",
  server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
pruefe(server);                                    // code 3 si vite a lu une vraie adresse
const ctx = await browser.newContext({ /* … */ });
await abriter(ctx, fremd);                         // AVANT newPage : HTTP + WebSocket
const page = await ctx.newPage();
await page.goto(basis + "/?dev=ma&mid=<ma-du-harnais>&welt=ma");
await weltPruefen(page);                           // code 3 si la page ne parle pas au monde bidon
```

L'ouverture d'un calque, et les trois corrections qu'il a fallu pour passer de 13 calques bancals à
10 calques à 20/20 :

```js
const OVERLAY = '.mx-sheet.on, .modal-bg, [role="dialog"]:not([aria-hidden="true"]), '
  + '[aria-modal="true"]:not([aria-hidden="true"]), .datei-vorschau-bg, .phc-voile, .kmo-voile, '
  + '.k2-modal, .pa2-schleier, .tut-schleier, .nbell-panel';
const SEL = '.macontent button, .macontent [role="button"], .macontent a[href], .mx-main button, header button';

/** Recharge la page MA et attend sa barre d'onglets : chaque case repart d'un écran nu. */
async function frisch(page) {
  await page.goto(basis + "/?dev=ma&mid=<ma-du-harnais>&welt=ma");
  await weltPruefen(page);
  await page.waitForSelector('[data-anker^="ma-tab-"]', { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
}

async function oeffneModale(page, m) {                       // m = {tab, nom, anker, klasse, texte}
  await page.evaluate((v) => document.querySelector(`[data-anker="ma-tab-${v}"]`)?.click(), m.tab);
  await page.waitForTimeout(900);
  // (a) l'ouvreur se cherche sur TOUT le document, par ancre d'abord : elle survit au changement de
  //     gabarit, alors qu'un ouvreur cherché dans .macontent/header disparaît quand l'en-tête passe
  //     dans .mx-side au-dessus de 1024 px ; puis par classe, puis par libellé.
  const chercher = ([sel, anker, klasse, texte]) => { /* … même règle … */ };
  // (b) il peut arriver APRÈS le premier rendu : on l'attend jusqu'à 6 s au lieu d'une pause fixe.
  const args = [SEL, m.anker || "", m.klasse || "", m.texte || ""];
  for (let i = 0; i < 12 && !(await page.evaluate(chercher, args)); i++) await page.waitForTimeout(500);
  const ok = await page.evaluate(/* clic sur l'élément trouvé */, args);
  if (!ok) throw new Error("ouvreur introuvable");
  await page.waitForTimeout(900);
  // (c) ouvert seulement si .on / .modal-bg / [aria-modal] ET plus de 80 px de haut.
  const da = await page.evaluate((o) => [...document.querySelectorAll(o)]
    .some((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 80; }), OVERLAY);
  if (!da) throw new Error("calque non peint");
}
// par thème et par passe (tactile ≤ 1180 / souris au-delà), pour chaque calque et chaque largeur :
//   setViewportSize → frisch(page) → oeffneModale → window.__cls = 0 → messen → une ligne
//   {profil:"ma", theme, view:`${tab}⧉${nom}`, pfad, breite, touch, cls, ...mes}
// une largeur en erreur s'écrit quand même, avec sa raison : la couverture reste prouvée.
```

Les trois corrections, et ce qu'elles ont donné : (a) ancre sur tout le document → `chat⧉antraege-belege`
et `stunden⧉glocke` passent de 6/20 et 0/20 à 20/20 ; (b) attente de l'ouvreur → `material⧉stueck-detail`
passe de 11/20 à 20/20 ; (c) `.on` + hauteur > 80 px → fin des faux « ouvert » sur `.mx-sheet.mx-q-blatt`,
que `maDesign2/Blatt.jsx:43` monte en permanence (13 px fermé).

### Le détecteur de calque (diff pour les 4 autres pilotes)

```diff
-const OVERLAY = '.modal-bg, [role="dialog"], [aria-modal="true"], .blatt, .tiroir, .sheet, .drawer, .mx-blatt';
+const OVERLAY = '.mx-sheet.on, .modal-bg, [role="dialog"]:not([aria-hidden="true"]), '
+  + '[aria-modal="true"]:not([aria-hidden="true"]), .datei-vorschau-bg, .phc-voile, .kmo-voile, '
+  + '.k2-modal, .pa2-schleier, .tut-schleier, .nbell-panel';
-    .some((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 40; })
+    .some((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 80; })
```

## Masquage et porte

`masquer.mjs` (scratchpad, non commité) tire 76 formes de `src/lib/demoData.js` **de l'arbre mesuré**
(collègues, prénoms et noms séparés, lieux, fichiers), remplace par « [masqué] » dans `selecteur` et
`mesure`, vide les textes cités des écrans de paie, puis **refuse le fichier (code 4)** s'il reste une
forme. Dernier passage : 20 remplacements, porte verte. Le masquage se fait **après** chaque agrégation,
jamais avant : régénérer `ma.json` réintroduit les textes.

## POINT D'ARRÊT

**Poste terminé.** Mesure seule, aucune correction de source. Livré sur `m3/audit-ma-1111` :
`docs/audit-css-1111/ma.json` (320 cases, chacune présente), `docs/audit-css-1111/ma-RESUME.md`, ce rapport.
Rien d'autre n'est commité (ni scripts, ni sources, ni photos).

Ce qu'un successeur reprendrait, s'il fallait aller plus loin : les 4 calques écartés au § « Calques
écartés » (ils demandent un état de démo différent, pas un outil différent), et la vérification à l'œil des
défauts au-delà des 10 plus répandus.
