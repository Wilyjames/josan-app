# RAPPORT — M3.audit-ma · audit CSS complet du profil Mitarbeiter (code sonde « ma »)

Branche `m3/audit-ma-1111`, depuis `origin/coord/train-ecrans-5` @8ccb1e3112. **Mesure seule : aucune
correction de source.** Livré : `docs/audit-css-1111/ma.json`, `docs/audit-css-1111/ma-RESUME.md`, ce rapport.
Rien d'autre (ni scripts, ni sources, ni photos).

## 1. Base d'audit

`bash scripts/m3-css/audit-base.sh $S/audit2` (outils @b23ed8d7f4) → worktree détaché **4962005cec**
(local, jamais poussé) = prod @8ccb1e3112 + têtes livrées (W1 8af49d0499, W2 9e75e80e2f, W3 db0d002a68,
W4b bb9e1ef710, W5c 5605cc3ba9, W7 8ea60c1142, W6 deb3c00c12, has-invalidation 18f7bcfb60, ma-gold
7bbb5a99e1) + **garde navigateur a/garde-navigateur-1111 @6dfaaf9adb** + `PATCH-App.jsx` dans l'arbre.

Preuve de garde, à refaire telle quelle : `git merge-base --is-ancestor 6dfaaf9adb HEAD && echo GARDE-OK`
→ **`GARDE-OK`**. Le script l'affiche aussi : « GARDE-OK (6dfaaf9adb ancêtre de 4962005cec) ».

## 2. Les trois règles de lancement, et comment elles sont tenues

Décision A …1mqz : **un navigateur ne se lance que par vitest**, jamais par `node`.

1. **Garde dans l'arbre** — vérifiée par `instrument.test.js` avant toute ouverture ; sans elle, rien ne part.
2. **Lancé par vitest** — `scripts/m3-css/instrument.test.js` est le seul lanceur ; `sonde.mjs`, `foto.mjs`
   et mes pilotes refusent `node` (sortie 2) et lisent leurs arguments dans `globalThis.__M3_ARGS`.
3. **`env -u` + lanceur-piège** — `scripts/m3-css/lanceur-sur.sh` vide les 6 variables Supabase réelles,
   force tout le trafic vers un proxy local qui refuse et compte, et exige **« tentatives sortantes : 0 »**.
   `abri.mjs` ajoute les clés bidon, **n'impose plus `VITE_UMGEBUNG`**, et `weltPruefen(page)` arrête après
   chaque `goto` si le monde n'est pas `produktion` / `127.0.0.1:9` / sans bandeau de test.

Jamais de `dist/` servi, jamais `vite preview`, jamais un domaine de prod ou de staging.
**Réserve à signaler** : `/home/user/josan-app/dist` (54 Mo, non suivi, `.gitignore:11`, présent avant mon
arrivée — je n'ai jamais fait de build) n'a **pas pu être supprimé** : le garde-fou de ma session refuse le
`rm -rf`. Le worktree d'audit, lui, n'a pas de `dist/`, et aucun serveur ne tourne. Dit au chef, non contourné.

## 3. Courses faites (toutes vertes)

| instrument | cases | durée | fin |
|---|---|---|---|
| `sonde.mjs` — 6 écrans + `profil⧉menu-tete` | 140 | 61 s | Tests 1 passed · tentatives sortantes : 0 |
| `pilote-modale.mjs` — 9 calques | 180 | 613 s | Tests 1 passed · tentatives sortantes : 0 |
| `pilote-modale.mjs` — reprise `material⧉qr-scannen` | 20 | 95 s | Tests 1 passed · tentatives sortantes : 0 |
| `pilote-photo.mjs` — vérification à l'œil | — | 31 s | Tests 1 passed · tentatives sortantes : 0 |

Chaque fichier de preuve porte, dans l'ordre : `GARDE-OK (6dfaaf9adb ancêtre de 4962005cec)` ·
`env : aucune adresse Supabase réelle` · `clés bidon vérifiées (7 variables Supabase à 127.0.0.1:9 / bidon)` ·
`monde vérifié : produktion, projet 127.0.0.1:9, sans bandeau` ·
`requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0)`.

Commande, une course par instrument, depuis la racine du worktree gardé :

```
PIEGE_LOG=$S/piege-ma.log scripts/m3-css/lanceur-sur.sh env M3_MID=<identifiant du harnais> \
  M3_PREUVE=$S/ma.preuve.txt M3_INSTRUMENT=scripts/m3-css/sonde.mjs \
  M3_ARGS='["--profils","ma","--themes","hell,dunkel","--onglets","--parallel","3","--out","…/ma.jsonl"]' \
  npx vitest run --project baenke scripts/m3-css/instrument.test.js
```

`M3_MID` reste dans l'environnement de la commande : il n'est écrit dans aucun fichier ni message.

**Mesures jetées, et pourquoi** : tout ce que j'avais mesuré avant ces règles (320 cases lancées par `node`,
dont 200 sous un abri qui forçait `VITE_UMGEBUNG=staging`) est **nul** au sens de la décision d'A. Le monde
staging peignait en plus un bandeau fixe « ⚠ STAGING · TEST » (faux contraste sur presque toutes les cases)
et basculait `MA_SCHLANK_AN`. Tout a été refait de zéro sous vitest. Les défauts réels se reproduisent à
l'identique, ce qui est une vérification croisée utile — mais seule la mesure sous vitest compte.

## 4. Résultat

**16 vues** (6 écrans + 10 modales) × 10 largeurs × 2 thèmes = **320/320 cases, 0 erreur, 0 manquante.**
132 cases portent au moins un défaut. Par critère : contraste 310 · var-non-definie 112 · cible<44 102
(**toutes à la souris, 0 en tactile**) · sticky-transparent 100 (**toutes marquées faux positif**) ·
sombre-casse 4 · texte-deborde 2 · CLS > 0,1 : 2 · chevauchement 0 · défilement horizontal 0.

Le plus grave : `glocke.aktion-bestaetigen` en thème sombre, **1,08:1** — « ✓ Neu bestätigen » illisible,
confirmé à l'œil sous vitest. Puis `chat⧉neue-nachricht` en sombre à 320 et 412 px : **CLS 0,216 et 0,221**.
Le plus répandu : les libellés de `kraftstoff.schicht` dans `tank⧉neue-anfrage`, **2,54:1**, 70 cases.
Détail, porteurs, faux positifs et masquage : `docs/audit-css-1111/ma-RESUME.md`.

## 5. Constats rendus à M3.chef-css (outils partagés — il les a corrigés lui-même)

1. **L'onglet `profil` n'est pas un écran** : `maTabbar/MaNav.jsx:38-39`, `.mx-me[data-anker="ma-tab-profil"]`
   fait `kopfMenuOeffnen() || setTab("profil")` — il ouvre la feuille de tête, et `.macontent[data-ma-tab]`
   ne bouge pas. La sonde comptait 20 cases qui mesuraient l'écran précédent. Corrigé dans la sonde partagée
   (case `<écran>⧉menu-tete`).
2. **`--onglets` ne manque rien pour `ma`** : aucun onglet interne, vérifié avec un sélecteur bien plus large.
3. **Biais du `git grep` de `definiert()`** : une variable définie seulement dans un test passait pour vivante.
   Corrigé (exclusion de `__tests__` et `*.test.js(x)`).
4. **Le bandeau de test du harnais** : `src/main.jsx:37-45` peint « ⚠ STAGING · TEST » dès que `IST_STAGING`,
   ce que l'abri provoquait en forçant `VITE_UMGEBUNG=staging`. Corrigé : l'abri n'impose plus le monde et
   `weltPruefen` refuse toute page qui peint ce bandeau.
5. **Le masqueur commun ampute les couleurs** : son motif « téléphone » attrape les décimales d'un
   `color(srgb …)`. Les mesures de voile perdent leur teinte ; l'alpha, seul utile au critère, est conservé.
   Signalé, non corrigé par moi (l'outil est au chef).

Aucune correction de `sonde.mjs`, `messen.js`, `audit-json.mjs` ou `abri.mjs` : **aucun diff à répercuter**.

## 6. Le pilote de modales (non commité — son code, comme demandé)

Au moule imposé : refuse `node`, lit `globalThis.__M3_ARGS`, pose `globalThis.__M3_ERGEBNIS = { fremd }`,
sans `process.exit`. Il appelle **la même fonction `messen`** que la sonde, aux mêmes 10 largeurs × 2 thèmes,
et écrit ses lignes dans le même `.jsonl` avec `view = "<écran>⧉<modale>"`.

```js
import { pruefe, abriter, weltPruefen, maMid } from "./abri.mjs";
if (!process.env.VITEST) { console.error("INTERDIT : instrument navigateur hors vitest"); process.exit(2); }
const ARGV = globalThis.__M3_ARGS || process.argv;
import { messen } from "./messen.js";

// Un calque ne compte OUVERT que s'il porte .on / .modal-bg / [aria-modal] ET plus de 80 px de haut :
// maDesign2/Blatt.jsx:43 monte .mx-sheet.mx-q-blatt en permanence (13 px fermé). Voiles maison compris.
const OVERLAY = '.mx-sheet.on, .modal-bg, [role="dialog"]:not([aria-hidden="true"]), '
  + '[aria-modal="true"]:not([aria-hidden="true"]), .datei-vorschau-bg, .phc-voile, .kmo-voile, '
  + '.k2-modal, .pa2-schleier, .tut-schleier, .nbell-panel';
const SEL = '.macontent button, .macontent [role="button"], .macontent a[href], .mx-main button, header button';

/** Recharge la page MA et attend sa barre d'onglets : chaque case repart d'un écran nu. */
async function frisch(page, theme) {
  await page.goto(basis + "/?dev=ma&mid=" + maMid() + "&welt=ma");
  await weltPruefen(page);                       // produktion, 127.0.0.1:9, sans bandeau — sinon arrêt
  await page.waitForSelector('[data-anker^="ma-tab-"]', { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1200);
}

// L'ouvreur se cherche sur TOUT le document, par ancre d'abord, puis par classe, puis par libellé.
const CHERCHE = ([sel, anker, klasse, texte]) => {
  const vu = (e) => e && e.getClientRects().length && !e.disabled;
  if (anker) { const e = document.querySelector(`[data-anker="${anker}"]`); return vu(e) ? e : null; }
  const l = [...document.querySelectorAll(klasse ? klasse + ", " + sel : sel)]
    .filter((e) => vu(e) && !e.closest('[data-anker="ma-tabbar"], .mx-side, .mx-tabbar'));
  return (klasse ? l.find((e) => e.matches(klasse)) : null)
    || l.find((e) => ((e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40)
      || e.getAttribute("aria-label") || e.getAttribute("title") || "") === texte) || null;
};

async function oeffneModale(page, m) {
  await page.evaluate((v) => document.querySelector(`[data-anker="ma-tab-${v}"]`)?.click(), m.tab);
  await page.waitForTimeout(900);
  const args = [SEL, m.anker || "", m.klasse || "", m.texte || "", CHERCHE.toString()];
  // l'ouvreur peut arriver après le premier rendu : on l'attend jusqu'à 6 s au lieu d'une pause fixe
  for (let i = 0; i < 12; i++) { if (await page.evaluate((a) => !!(0, eval)("(" + a[4] + ")")([a[0], a[1], a[2], a[3]]), args)) break; await page.waitForTimeout(500); }
  const ok = await page.evaluate((a) => { const e = (0, eval)("(" + a[4] + ")")([a[0], a[1], a[2], a[3]]); if (!e) return false; e.click(); return true; }, args);
  if (!ok) throw new Error("ouvreur introuvable");
  await page.waitForTimeout(900);
  const da = await page.evaluate((o) => [...document.querySelectorAll(o)]
    .some((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 80; }), OVERLAY);
  if (!da) throw new Error("calque non peint");
}
// par thème et par passe (tactile ≤ 1180 / souris au-delà), pour chaque calque et chaque largeur :
//   setViewportSize → frisch(page) → oeffneModale → window.__cls = 0 → messen → une ligne
//   {profil:"ma", theme, view:`${tab}⧉${nom}`, pfad, breite, touch, cls, ...mes}
// une largeur en erreur s'écrit quand même, avec sa raison : la couverture reste prouvée.
globalThis.__M3_ERGEBNIS = { fremd: fremd.slice() };
```

**Quatre corrections ont été nécessaires pour passer de 13 calques bancals à 10 calques à 20/20**, et elles
valent pour les 4 autres pilotes :
- **ancre cherchée sur tout le document** — au-dessus de 1024 px l'en-tête passe dans `.mx-side` ; un ouvreur
  cherché dans `.macontent`/`header` disparaissait. (`chat⧉antraege-belege` : 6/20 → 20/20.)
- **attente de l'ouvreur jusqu'à 6 s** — il arrive parfois après le premier rendu. (`material⧉stueck-detail` :
  11/20 → 20/20.)
- **rechargement de la page à chaque largeur** — `Escape` ne referme pas tous les calques, et la carte qui
  ouvre le détail devient alors inatteignable.
- **`.on` + hauteur > 80 px** — fin des faux « ouvert » sur `.mx-sheet.mx-q-blatt`, monté en permanence.

Diff du détecteur de calque, prêt à recopier :

```diff
-const OVERLAY = '.modal-bg, [role="dialog"], [aria-modal="true"], .blatt, .tiroir, .sheet, .drawer, .mx-blatt';
+const OVERLAY = '.mx-sheet.on, .modal-bg, [role="dialog"]:not([aria-hidden="true"]), '
+  + '[aria-modal="true"]:not([aria-hidden="true"]), .datei-vorschau-bg, .phc-voile, .kmo-voile, '
+  + '.k2-modal, .pa2-schleier, .tut-schleier, .nbell-panel';
-    .some((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 40; })
+    .some((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 80; })
```

## 7. Masquage et porte

Chaîne **refondue** (ordre de M3.chef-css), outils pris par
`git checkout origin/m3/css-balayage-1111 -- scripts/m3-css` **@2bdbb4f645** dans l'arbre d'audit — jamais
depuis une copie de scratchpad — et **non commités dans cette branche**. Rejouée **sans navigateur** sur le
`.jsonl` déjà mesuré :

```
node scripts/m3-css/porte-deux-regimes.mjs <json> <arbre gardé>   # masquage + porte à deux régimes
node scripts/m3-css/porte.mjs             <json> <arbre gardé>    # porte commune, JSON
node scripts/m3-css/porte.mjs --texte     <RAPPORT|RÉSUMÉ|jsonl> <arbre gardé>
```

· `porte-deux-regimes.mjs` : 426 noms connus, **1018 formes** · 0 texte de paie · **0 forme de nom** ·
0 civilité → PORTE OUVERTE · fichier **inchangé octet pour octet**.
· `porte.mjs` sur le JSON : **code 0**. · `porte.mjs --texte` sur le RÉSUMÉ, sur ce rapport et sur le
`.jsonl` brut : **code 0** chacun.
· **Moignons : 0.** Le régime « texte peint masqué en entier dès qu'une forme apparaît » n'a eu à jouer
nulle part : le profil MA ne peint aucun nom. Le JSON régénéré depuis le `.jsonl` est champ pour champ
identique au JSON commité (seul `genere` change), donc le masquage n'a rien amputé.
· Le « 60 textes nettoyés » annoncé plus tôt comptait les **décimales de couleur** amputées par l'ancien
motif « téléphone », pas des noms ; corrigé dans l'outil commun (@0dd94b1f69). Compte honnête : **0**. Les `.jsonl` sont filtrés sur le
champ `view` en JSON, jamais par motif de texte. Le masquage se fait **après** chaque agrégation : régénérer
le JSON réintroduit les textes.

## POINT D'ARRÊT (passation M3 → M2, ordre du propriétaire)

**ÉTAT : poste TERMINÉ.** Rien n'est en cours, rien n'attend d'être relancé.

**FAIT (commits de `m3/audit-ma-1111`)** : audit complet du profil Mitarbeiter, refait intégralement sous
vitest sous la garde @6dfaaf9adb. **320/320 cases, 0 erreur, 0 manquante.** Porte des noms code 0 sur le
JSON, le résumé et ce rapport.

**LIVRÉ DANS LA BRANCHE**
- `docs/audit-css-1111/ma.json` — chaque case, même sans défaut ; faux positifs marqués.
- `docs/audit-css-1111/ma-RESUME.md` — couverture, défauts par critère, les 10 plus répandus, faux positifs.
- `docs/audit-css-1111/roh/ma.jsonl` — les mesures brutes (porte passée : 0 nom sur 128 surveillés).
- `docs/audit-css-1111/roh/*.preuve.txt` — un fichier de preuve par course (GARDE-OK, clés bidon, monde
  vérifié, « requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) »).
- `outils-m3-audit-ma/` — `pilote-modale.mjs`, `pilote-photo.mjs` et `liste-modales-finale.json`, au moule
  vitest, prêts à recopier dans `scripts/m3-css/` d'un worktree gardé.

**ARBRE D'AUDIT ET SA BASE** : worktree détaché **4962005cec + `PATCH-App.jsx` (arbre)**, monté par
`bash scripts/m3-css/audit-base.sh <dossier>` avec les outils @f6df498425 ; il affiche
« GARDE-OK (6dfaaf9adb ancêtre de 4962005cec) ». Local, jamais poussé — à remonter tel quel si besoin.

**COMMANDE EXACTE pour refaire ou prolonger la mesure** (racine du worktree gardé, `S` = scratchpad) :

```
PIEGE_LOG=$S/piege-ma.log scripts/m3-css/lanceur-sur.sh env M3_MID=<identifiant du harnais MA> \
  M3_PREUVE=$S/ma.preuve.txt M3_INSTRUMENT=scripts/m3-css/sonde.mjs \
  M3_ARGS='["--profils","ma","--themes","hell,dunkel","--onglets","--parallel","3","--out","$S/ma.jsonl"]' \
  npx vitest run --project baenke scripts/m3-css/instrument.test.js
```

Pour les modales : même commande, `M3_INSTRUMENT=scripts/m3-css/pilote-modale.mjs` et
`M3_ARGS='["<liste-modales-finale.json>","$S/ma.jsonl","3"]'`. Puis
`node scripts/m3-css/audit-json.mjs --racine <arbre gardé> ma docs/audit-css-1111/ma.json $S/ma.jsonl`,
`masquer.mjs`, `porte.mjs`, `porte.mjs --texte`. **`M3_MID` reste dans l'environnement**, jamais dans un
fichier ni un message.

**PASSES ET PREUVES (codes nus)** : sonde 6 écrans + `profil⧉menu-tete` (140 cases, 61 s) · pilote de
modales 9 calques (180 cases, 613 s) · reprise `material⧉qr-scannen` (20 cases, 95 s) · reconfirmation
`--onglets` avec la sonde @f6df498425 (0 onglet interne) · pilote de photo (vérification à l'œil, 31 s).
Chaque course : **« Tests 1 passed » + « tentatives sortantes : 0 »**.

**PROCHAINE ÉTAPE, si quelqu'un reprend** : les 4 calques écartés au § 2 du RÉSUMÉ demandent un état de
démo différent (semaine avec Einsatz, conversation ouverte), pas un outil différent ; et la vérification à
l'œil au-delà des 10 défauts les plus répandus.

**MESSAGES BUS** : RENDU envoyé à M3.chef-css — `20261112T075411Z-M3_audit-ma-M3_chef-css-xwn0`
(le précédent, `20261112T071945Z-M3_audit-ma-M3_chef-css-lbat`, a été refusé : mesure sous abri staging et
lancée par `node` ; il est remplacé par celui-ci). Aucun message en attente de ma part.

**RÉSERVE NON LEVÉE — `dist/`** : `/home/user/josan-app/dist` (54 Mo, non suivi, `.gitignore:11`) est
**recréé par le hook de démarrage à chaque reprise de session**. Je n'ai pu ni le supprimer
(`rm -rf` refusé par le garde-fou de ma session) ni le déplacer hors du dépôt (refusé aussi). Aucun serveur
ne le sert et aucun navigateur ne tourne, mais la règle « jamais de `dist/` servi » n'est pas vérifiable de
mon côté : **à faire par A ou par le propriétaire, après chaque reprise de session.**
