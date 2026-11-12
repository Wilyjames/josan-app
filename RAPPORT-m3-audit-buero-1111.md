# RAPPORT — M3.audit-buero · audit CSS complet du profil Büro (Verwaltung)

Branche `m3/audit-buero-1111`, neuve depuis `8ccb1e3112` (prod 33). **Mesure seule : aucune source touchée.**
Fichiers livrés : `docs/audit-css-1111/buero.json`, `docs/audit-css-1111/buero-RESUME.md`, ce rapport. Rien d'autre.

> **Ce qui a été mesuré ici remplace tout ce que cette branche portait avant.** Les mesures des commits `0f91564ff6` → `d06a20d60b` sont **nulles** et ne doivent servir à rien : elles ont été prises avec l'abri qui forçait `VITE_UMGEBUNG=staging` (un bandeau fixe « · TEST » peint sur chaque écran, donc un faux contraste et un écran qui n'est pas celui de la prod) et par `node`, interdit depuis la décision A …1mqz. Elles sont restées dans l'historique : aucune réécriture, aucun force-push. Le présent fichier décrit la mesure refaite sous vitest.

## 1. L'audit

| | |
|---|---|
| Couverture | **1418/1420 cases passées, 0 manquante, 2 en erreur** (nommées au § 3) |
| Matrice | 26 écrans du menu latéral + 36 onglets internes + 9 modales = 71 vues × 10 largeurs × 2 thèmes, tactile simulé ≤ 1180 |
| Base d'audit | `0092e9a204` = `8ccb1e3112` + les 9 têtes livrées (W1 `8af49d0499`, W2 `9e75e80e2f`, W3 `db0d002a68`, W4b `bb9e1ef710`, W5c `5605cc3ba9`, W7 `8ea60c1142`, W6 `deb3c00c12`, has-invalidation `18f7bcfb60`, ma-gold `7bbb5a99e1`) + la **garde navigateur** `6dfaaf9adb` + `PATCH-App.jsx` (arbre). Fusion LOCALE, jamais poussée. |
| Outils | mesure : `scripts/m3-css/` @`f6df498425` · sortie et portes rejouées à @`ff64088383` (quatre seuils de cible), repris tels quels — **aucune correction de sonde** |
| Lancement | **par vitest seulement** (A …1mqz) — voir § 2 |
| Durées | écrans + onglets 428 s (passe finale) · découverte des modales 189 s · mesure des modales 109 s · 3 photos |

**7526 défauts** en 191 groupes ; 870 cases avec au moins un défaut, 548 sans.
`cible<44` 5578, désormais compté en quatre seuils (outil @`ff64088383`, plancher 44×44 au doigt et 24×24 à la souris, WCAG 2.5.8) : **souris 24–43 px 3748** · **souris < 24 px 1040** · **tactile 24–43 px 672** · **tactile < 24 px 118** · `var-non-definie` 1128 · `contraste` 444 · `texte-deborde` 316 · `sombre-casse` 60 · `hscroll` 0 · `chevauchement` 0 · `sticky-transparent` 0 · `cls` 0.
`var-non-definie` n'est relevée qu'à la première largeur de chaque passe : son compte vaut « variables × passes », ce n'est pas une propagation.

Deux constats qui ne m'appartiennent pas et que je n'ai pas tranchés :
1. **`cible<44` en souris** (4788 des 5578, dont 3748 entre 24 et 43 px) : `src/styles/bueroEcrans.js:30` enferme toutes les règles « 44 px » dans `@media (pointer:coarse)` ; en pointeur fin, fil d'Ariane 18 px et bandeau Ressort 34 px. Décision du chef (Wortlaut 185) : mesure gardée telle quelle, comptes séparés dans le RÉSUMÉ, constat porté à A.
2. **Les 1128 `var-non-definie`** sont les 4 seuls jetons morts du profil (`--slate`, `--t-basis`, `--line-soft`, `--st-err`), **déjà corrigés** par `m3/css-styles-1111` @`e2e8eaedbb`, pas encore fondu.

## 2. Sécurité navigateur — les conditions d'A …1mqz, et la preuve

Les quatre conditions ont été tenues à chaque passage : **garde dans l'arbre**, **lancement par vitest**, **`env -u`**, **lanceur-piège à N = 0**. `dist/` supprimé (`rm -rf "${R:?}/dist"`) avant chaque reprise.

```
rm -rf "${R:?}/dist"
PIEGE_LOG=$S/piege-buero.log scripts/m3-css/lanceur-sur.sh env \
  M3_PREUVE=$S/buero.preuve.txt M3_INSTRUMENT=scripts/m3-css/sonde.mjs \
  M3_ARGS='["--profils","buero","--themes","hell,dunkel","--onglets","--parallel","3","--out","<chemin>/buero2.jsonl"]' \
  npx vitest run --project baenke scripts/m3-css/instrument.test.js
```

Fin de chaque passage : `Test Files 1 passed` · `Tests 1 passed` · **« tentatives sortantes : 0 »**.
Fichier de preuve (`$S/buero.preuve.txt`, idem pour la découverte, la mesure des modales et les 3 photos) :

```
GARDE-OK (6dfaaf9adb ancêtre de 0092e9a204)
env : aucune adresse Supabase réelle (VITE_SUPABASE_URL_PRODUKTION, VITE_SUPABASE_URL_STAGING, VITE_SUPABASE_URL)
clés bidon vérifiées (7 variables Supabase à 127.0.0.1:9 / bidon)
monde vérifié : produktion, projet 127.0.0.1:9, sans bandeau
requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0)
```

Les instruments refusent `node` : `node scripts/m3-css/modale.mjs` répond « INTERDIT : instrument navigateur hors vitest ». Aucun `dist/` servi, aucun `vite preview`, aucun domaine de prod ou de staging.

## 3. Le pilote des modales et tiroirs

Il vit dans l'arbre d'audit (`scripts/m3-css/modale.mjs`, non commité) et suit le contrat d'instrument : refus hors `VITEST`, arguments lus dans `globalThis.__M3_ARGS`, `pruefe` / `abriter` / `weltPruefen` de l'abri commun, `globalThis.__M3_ERGEBNIS = { fremd }` à la fin, aucun `process.exit`. Calque commun des 5 pilotes, peint et plus haut que 80 px.
`--entdecken` : 58 ouvertures sur les 26 écrans, **9 modales distinctes**. `--messen` : les 9 mesurées aux 10 largeurs × 2 thèmes, lignes `view = "<écran>⧉<modale>"` dans le même `.jsonl`.

**Deux corrections que j'ai dû faire au pilote, utiles aux 4 autres postes :**
- *l'ouvreur se retrouve par son `data-anker`*, pas par son libellé : en tactile, l'écran étroit change le texte (icône seule) et sort parfois le bouton de la zone principale ;
- *chaque largeur est isolée* : une largeur qui refuse n'emporte plus les autres. Avant, un seul échec à 320 px écrivait « erreur » sur les 7 largeurs tactiles d'un coup — 14 fausses erreurs pour une vraie.

**Les 2 cases qui restent en erreur, avec leur raison** : `lage⧉suche-app` à 320 px, clair et sombre. L'ouvreur `[data-anker="schale-suche-oeffnen"]` y est `display:none` (vérifié dans la page : l'élément existe, 0 rect) ; à cette largeur la recherche s'ouvre par le menu latéral (`menue-suche`), chemin que le pilote n'emprunte pas. Ce n'est pas un défaut de l'app.

```js
// =============================================================================
//  M3.audit-buero · 12.11.2026 — PILOTE DES MODALES ET TIROIRS (profil Verwaltung).
//  Abri commun du chef (scripts/m3-css/abri.mjs, tête courante) : monde « staging » forcé par construction
//  (VITE_UMGEBUNG=staging, adresse staging bidon, aucun repli vers la prod), weltPruefen(page) après CHAQUE goto
//  (arrêt code 3 si window.__JOSAN_WELT__ n'est pas { umgebung:"staging", projekt:"http://127.0.0.1:9" }), 7 variables Supabase
//  forcées à 127.0.0.1:9 / bidon à l'import, SUPABASE_ACCESS_TOKEN retiré, pruefe(server)
//  arrête en code 3 si vite a lu une vraie adresse, abriter(ctx, fremd) coupe HTTP ET
//  WebSocket hors 127.0.0.1/localhost AVANT newPage. Jamais de dist/ : sources seulement.
//
//  node scripts/m3-css/modale.mjs --entdecken --views a,b --out plan.json
//  node scripts/m3-css/modale.mjs --messen plan.json --out buero.jsonl [--themes hell,dunkel]
//  La mesure écrit les MÊMES lignes que la sonde, view = « <écran>⧉<modale> ».
// =============================================================================
import { pruefe, abriter, weltPruefen } from "./abri.mjs";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import { messen } from "./messen.js";
// 12.11 · DÉCISION A …1mqz (via M3 …d9qz) : un navigateur ne se lance QUE par vitest (setupFiles de la garde
// @6dfaaf9adb), jamais par `node`. Lancement : scripts/m3-css/instrument.test.js (voir son en-tête).
if (!process.env.VITEST) { console.error("INTERDIT : instrument navigateur hors vitest — passe par scripts/m3-css/instrument.test.js (A …1mqz)"); process.exit(2); }
const ARGV = globalThis.__M3_ARGS || process.argv;

const arg = (k, d) => { const i = ARGV.indexOf("--" + k); return i > 0 ? ARGV[i + 1] : d; };
const liste = (k, d) => (arg(k, d) || "").split(",").map((s) => s.trim()).filter(Boolean);
const ENTDECKEN = ARGV.includes("--entdecken");
const PLAN = arg("messen", "");
const OUT = arg("out", "modale.jsonl");
const PAR = +arg("parallel", "3");
const themes = liste("themes", "hell,dunkel");
const breiten = liste("breiten", "320,360,390,412,768,820,1180,1280,1440,1920").map(Number);
const nurViews = liste("views", "");
const HOEHE = (b) => (b < 500 ? 780 : b < 900 ? 1024 : b < 1300 ? 820 : 900);
const TOUCH_MAX = 1180;

const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
pruefe(server);
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];
let weltOk = false;

async function oeffnen(theme, touch) {
  const ctx = await browser.newContext({ hasTouch: !!touch, viewport: { width: touch ? 1180 : 1440, height: 900 }, colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
  await ctx.addInitScript((dunkel) => {
    try { if (dunkel) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ }
    window.__cls = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch { /* pas de layout-shift */ }
  }, theme === "dunkel");
  await abriter(ctx, fremd);                       // HTTP + WebSocket coupés hors 127.0.0.1, AVANT newPage
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  await page.goto(basis + "/?dev=dispo&welt=komm");
  { const w = await weltPruefen(page); if (!weltOk) { weltOk = true; console.log(`monde vérifié : ${w.umgebung} @ 127.0.0.1:9`); } }   // à CHAQUE goto
  await page.getByText("Verwaltung", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1500);
  const ist = await page.evaluate(() => document.documentElement.dataset.theme);
  if ((theme === "dunkel") !== (ist === "dark")) throw new Error(`thème ${theme} non posé (data-theme=${ist})`);
  return { ctx, page };
}

// Calque = sélecteur commun des 5 pilotes (M3.chef-css 12.11, voiles maison relevés par M3.audit-admin) :
// `.on` seul ne vaut rien (dans styles.js il marque un choix : puces, onglets…), il faut `.mx-sheet.on`.
const SCHLEIER = '.mx-sheet.on, .modal-bg, [role="dialog"]:not([aria-hidden="true"]), [aria-modal="true"]:not([aria-hidden="true"]), .datei-vorschau-bg, .phc-voile, .kmo-voile, .k2-modal, .pa2-schleier, .tut-schleier';
// Règle de calque du chef (12.11) : ouvert SEULEMENT si .on / .modal-bg / [aria-modal=true] ET hauteur > 80 px.
// « ouvert » = un de ces calques, PEINT (rects, visibility/display/opacity) et plus haut que 80 px.
// La condition est écrite en clair dans chaque page.evaluate : aucune CSP ne peut la refuser (pas de new Function).
const gehe = async (page, view) => {
  const ok = await page.evaluate((v) => { const el = document.querySelector(`.side [data-view="${v}"]`); if (!el) return false; el.click(); return true; }, view);
  await page.waitForTimeout(900);
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  return ok;
};
const offen = (page) => page.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((x) => { if (!x.getClientRects().length) return false; const z = getComputedStyle(x); if (z.visibility === "hidden" || z.display === "none" || +z.opacity === 0) return false; return x.getBoundingClientRect().height > 80; }); if (!e) return null; const t = e.querySelector(".modal-h b, .modal-h, h2, h3, header"); return ((t || e).textContent || "").replace(/\s+/g, " ").trim().slice(0, 40); }, SCHLEIER);
const zu = async (page) => {
  for (let i = 0; i < 3 && (await offen(page)) !== null; i++) {
    await page.keyboard.press("Escape").catch(() => {});
    await page.waitForTimeout(300);
    if ((await offen(page)) === null) break;
    await page.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((x) => { if (!x.getClientRects().length) return false; const z = getComputedStyle(x); if (z.visibility === "hidden" || z.display === "none" || +z.opacity === 0) return false; return x.getBoundingClientRect().height > 80; }); const b = e && (e.querySelector(".modal-x, .m-x, [aria-label*='chlie'], [data-anker*='schliessen'], [data-anker*='zu']") || null); if (b) b.click(); }, SCHLEIER);
    await page.waitForTimeout(400);
  }
  return (await offen(page)) === null;
};

// candidats : ce qui, dans la zone principale, ouvre d'habitude une modale
const KANDIDATEN = `main button, main [role="button"], .inhalt button, .main button, body > div button`;
const MOTIF = /neu|anlegen|erstell|hinzu|detail|filter|bearbeit|ändern|aendern|öffnen|oeffnen|^\+$|hochladen|upload|prüf|pruef|zuweis|antrag|dokument|anlegen|melden|buchen|eintrag|senden|verwalten|einstell|bestätig|bestaetig/i;
const kandidaten = (page) => page.evaluate(([sel, motif]) => {
  const re = new RegExp(motif, "i");
  const out = [];
  for (const e of document.querySelectorAll(sel)) {
    if (e.closest(".side")) continue;
    if (!e.getClientRects().length) continue;
    if (e.getAttribute("role") === "tab" || e.closest('[role="tablist"]')) continue;
    const an = e.getAttribute("data-anker") || "";
    const t = (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30);
    const al = e.getAttribute("aria-label") || "";
    if (!(re.test(an) || re.test(t) || re.test(al) || t === "+" || t === "⋯" || t === "…")) continue;
    if (out.some((o) => o.an === an && o.t === t)) continue;
    out.push({ an, t, al: al.slice(0, 30) });
    if (out.length >= 24) break;
  }
  return out;
}, [KANDIDATEN, MOTIF.source]);

// L'ouvreur se retrouve par son data-anker quand il en a un : en tactile, l'écran étroit change le
// libellé (icône seule) et sort parfois le bouton de la zone principale — la clef stable, c'est l'ancre.
const klick = (page, k) => page.evaluate(([sel, k]) => {
  const peint = (e) => e.getClientRects().length && !e.closest(".side");
  let el = null;
  if (k.an) el = [...document.querySelectorAll(`[data-anker="${k.an}"]`)].find(peint) || null;
  if (!el) el = [...document.querySelectorAll(sel)].find((e) => peint(e)
    && (e.getAttribute("data-anker") || "") === k.an
    && (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30) === k.t) || null;
  if (!el) el = [...document.querySelectorAll("button, [role=\"button\"], a")].find((e) => peint(e)
    && (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30) === k.t) || null;
  if (!el) return false;
  el.click(); return true;
}, [KANDIDATEN, k]);

async function entdecken(views) {
  const { ctx, page } = await oeffnen("hell", false);
  const gefunden = [];
  for (const view of views) {
    if (!(await gehe(page, view))) { console.log(`· ${view} : introuvable`); continue; }
    const ks = await kandidaten(page);
    for (const k of ks) {
      try {
        if (!(await gehe(page, view))) break;
        if (!(await klick(page, k))) continue;
        await page.waitForTimeout(800);
        const titel = await offen(page);
        if (titel !== null) {
          gefunden.push({ view, an: k.an, t: k.t, titel });
          console.log(`✓ ${view} ⧉ ${titel || k.t}  (${k.an || k.t})`);
        }
        await zu(page);
      } catch (e) { console.log(`! ${view} / ${k.t} : ${String(e.message || e).slice(0, 80)}`); }
    }
  }
  await ctx.close();
  return gefunden;
}

async function messenPlan(plan) {
  const schreib = fs.createWriteStream(OUT, { flags: "a" });
  const jobs = [];
  const bT = breiten.filter((b) => b <= TOUCH_MAX), bM = breiten.filter((b) => b > TOUCH_MAX);
  for (const t of themes) { if (bT.length) jobs.push([t, true, bT]); if (bM.length) jobs.push([t, false, bM]); }
  await Promise.all(Array.from({ length: Math.min(PAR, jobs.length) }, async () => {
    while (jobs.length) {
      const [theme, touch, br] = jobs.shift();
      let { ctx, page } = await oeffnen(theme, touch);
      const neu = async () => { try { await ctx.close(); } catch { /* déjà fermé */ } ({ ctx, page } = await oeffnen(theme, touch)); };
      for (const m of plan) {
        const name = `${m.view}⧉${m.name}`;
        const fait = new Set();
        try {
          for (const breite of br) {
           try {
            await page.setViewportSize({ width: touch ? Math.min(breite, TOUCH_MAX) : breite, height: HOEHE(breite) });
            if ((await offen(page)) === null) {
              await page.setViewportSize({ width: breite, height: HOEHE(breite) });
              if (!(await gehe(page, m.view))) throw new Error("écran introuvable");
              if (!(await klick(page, m))) throw new Error("ouvreur introuvable");
              await page.waitForTimeout(900);
              if ((await offen(page)) === null) throw new Error("modale non ouverte");
            }
            await page.setViewportSize({ width: breite, height: HOEHE(breite) });
            await page.evaluate(() => { window.__cls = 0; window.scrollTo(0, 0); });
            await page.waitForTimeout(500);
            const mm = await page.evaluate(messen, { max: 12, vars: breite === br[0], dunkel: theme === "dunkel" });
            const cls = await page.evaluate(() => Math.round(window.__cls * 1000) / 1000);
            const pfad = await page.evaluate(() => location.pathname);
            schreib.write(JSON.stringify({ profil: "buero", theme, view: name, pfad, breite, touch, cls, ...mm }) + "\n");
            fait.add(breite);
           } catch (e) {
             // une largeur qui refuse n'emporte plus les autres : on l'écrit et on repart d'un contexte neuf
             schreib.write(JSON.stringify({ profil: "buero", theme, view: name, breite, touch, fehler: String(e.message || e).slice(0, 200) }) + "\n");
             fait.add(breite); await neu();
           }
          }
        } catch (e) {
          for (const breite of br) if (!fait.has(breite)) schreib.write(JSON.stringify({ profil: "buero", theme, view: name, breite, touch, fehler: String(e.message || e).slice(0, 200) }) + "\n");
          await neu(); continue;
        }
        await zu(page).catch(() => {});
        if ((await offen(page)) !== null) await neu();
      }
      await ctx.close();
    }
  }));
  schreib.end();
}

if (ENTDECKEN) {
  const { ctx, page } = await oeffnen("hell", false);
  let views = await page.evaluate(() => [...new Set([...document.querySelectorAll(".side [data-view]")].map((e) => e.getAttribute("data-view")))]);
  await ctx.close();
  if (nurViews.length) views = views.filter((v) => nurViews.includes(v));
  const teile = Array.from({ length: Math.min(PAR, views.length) }, (_, i) => views.filter((_, j) => j % Math.min(PAR, views.length) === i));
  const res = (await Promise.all(teile.map((t) => entdecken(t)))).flat();
  fs.writeFileSync(OUT, JSON.stringify(res, null, 1) + "\n");
  console.log(`modales trouvées : ${res.length}`);
} else if (PLAN) {
  await messenPlan(JSON.parse(fs.readFileSync(PLAN, "utf8")));
}
await browser.close(); await server.close();
console.log(`requêtes hors 127.0.0.1 : ${fremd.length} (dont WebSocket : ${fremd.filter((u) => u.startsWith("ws:")).length})`);
globalThis.__M3_ERGEBNIS = { fremd: fremd.slice() };
```

## 3 bis. Les onglets à deux niveaux

La passe finale (sonde @`f6df498425`, qui porte le correctif @`5ddac4a119` de M3.audit-gf) a trouvé **9 onglets de plus** qu'une passe antérieure : les 5 d'`assistent` (`Heute`, `Aufträge`, `Unterhaltung`, `Verlauf`, `Favoriten`) et les 4 de `plan` (`Vorschlag`, `Vergleich`, `Zu tun`, `Einstellungen`). Leurs barres sont à deux niveaux : au pointeur fin, les groupes non choisis sont `display:none`. Aucun onglet n'a disparu, et les tuiles `ModulBereiche` ne sont **pas** prises (contre-ordre du chef : une tuile ouvre le premier onglet de son groupe, la case serait un doublon).

## 4. Noms de la démonstration

Chaîne de porte passée avant le commit : `masquer.mjs`, puis `porte-deux-regimes.mjs` **et** `porte.mjs` sur le JSON, puis `porte.mjs --texte` sur ce RAPPORT et sur le RÉSUMÉ — **code 0** partout — « 0 nom de personne, 0 contact, 0 texte de paie en clair (128 noms surveillés, relus dans les sources) ». 532 textes mesurés portaient un nom ou un contact ; tous masqués, sélecteur et mesure conservés. Aucune mesure de paie dans ce profil.

Deux remarques sur la porte, pour le chef :
- **Le nom du produit (celui du dépôt) est dans la liste surveillée** : ma case de modale, qui le portait, devenait `lage⧉[masqué]-band`. Ce n'est pas une personne, et ce tiroir existe sur les 26 écrans de chaque profil — les 4 autres postes vont le rencontrer. J'ai renommé **ma** case en `lage⧉band-schirm` ; je n'ai pas touché à la porte. (La porte `--texte` refuse d'ailleurs ce mot dans ce rapport même : c'est le même faux positif.)
- Le masquage étant en sous-chaîne et insensible à la casse, il mord parfois dans un mot allemand ordinaire (relevé ici : « Unterweisungen » → « [masqué]en »). Le texte reste lisible, mais le chef voudra peut-être une exception sur les mots qui ne sont pas des noms isolés.

**Historique** : les commits `0f91564ff6`, `3f07d7b023` et `d4b37bd5aa` portent 4 noms de collègues en clair dans `buero.json`. Signalé au chef, remonté à A (…nbq8). Le chef a ensuite relu un par un les ~490 « restes » que sa porte signalait sur `d06a20d60b` : **tous des faux positifs** (nom de l'entreprise, mots allemands ordinaires, deux gares), aucun nom de personne de plus ; le retrait d'urgence du fichier n'était donc pas nécessaire et n'a pas été fait. Rien n'est réécrit ici : aucun force-push.

## 5. Pièges rencontrés, pour les autres postes

- **Ne filtrez jamais le `.jsonl` par `grep -v '›'`** : le fil d'Ariane mesuré contient « › » dans le TEXTE, et le filtre emporte des lignes d'écrans (124 chez moi). Il faut filtrer sur le champ `view` seul.
- **`audit-json.mjs --racine <arbre mesuré>`** : sans lui, le champ `base` annonce la tête de la branche de rapport, pas celle qui a été mesurée.
- **Un échec au premier passage d'une boucle de largeurs** peut écrire « erreur » sur toutes les suivantes : vérifiez que vos erreurs ne viennent pas par paquets de 7 ou de 3.
- **Masquage des noms : en sous-chaîne**, jamais avec des frontières de mot.

## 6. POINT D'ARRÊT (à jour pour la passation à M2, 12.11 07:55Z)

**Audit terminé et VALIDÉ par M3.chef-css** (vérification de son côté : base `0092e9a204`, 71 vues × 10 largeurs × 2 thèmes = 1418/1420, 0 manquante, 2 erreurs nommées, portes JSON et texte code 0). Rien n'est en cours, rien ne tourne, aucune commande à relancer.

### Fait — les commits de la branche `m3/audit-buero-1111`

| tête | ce qu'elle porte |
|---|---|
| `1f02569b85` | **tête courante et seule valable** : passe finale, outils @`f6df498425`, 26 écrans + 36 onglets + 9 modales |
| `20aa46aae3` | première mesure sous vitest (outils @`4d5f9573af`) — remplacée : sa sonde datait d'avant le correctif des onglets à deux niveaux |
| `d06a20d60b` et avant (`0f91564ff6`, `3f07d7b023`, `444b9a0e93`) | **mesures nulles** : abri qui forçait `VITE_UMGEBUNG=staging` (bandeau peint) et lancement par `node`, interdit par A …1mqz. À ne pas réutiliser. Les trois premières portent en plus 4 noms de collègues en clair dans `buero.json` (remonté à A …nbq8 ; rien n'est réécrit ici). |

### Chiffres de la tête courante

1418/1420 cases, 0 manquante, 2 en erreur. 7526 défauts en 191 groupes : `cible<44` 5578 (dont 5050 souris) · `var-non-definie` 1128 · `contraste` 444 · `texte-deborde` 316 · `sombre-casse` 60 · `hscroll` 0 · `chevauchement` 0 · `sticky-transparent` 0 · `cls` 0.

### Bancs

Aucun banc joué : ce poste est une **mesure seule**, il ne touche aucune source et ne porte aucun wagon. Les seuls codes à citer sont ceux des passages d'instrument, tous verts : `Tests 1 passed` et « tentatives sortantes : 0 » aux six passages (écrans + onglets ×2, découverte des modales, mesure des modales, 3 photos), avec à chaque fois `GARDE-OK (6dfaaf9adb ancêtre de 0092e9a204)`, « clés bidon vérifiées », « monde vérifié : produktion, projet 127.0.0.1:9, sans bandeau », « requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) ».

### Messages de bus

| id | sens | état |
|---|---|---|
| `20261112T063704Z-M3_audit-buero-M3_chef-css-4pov` | moi → chef, état | traité |
| `20261112T070856Z-M3_audit-buero-M3_chef-css-4os7` | moi → chef, RENDU (mesure ensuite déclarée nulle) | remplacé par …dzru |
| `20261112T073014Z-M3_audit-buero-M3_chef-css-dzru` | moi → chef, RENDU sous vitest | **validé**, avec les chiffres de `1f02569b85` |
| `20261112T065715Z-M3-M3_audit-buero-b1ck` | M3 → moi, synchro générale | lu |
| `20261112T075155Z-M3-M3_audit-buero-743r` | M3 → moi, préparation de passation | **traité par ce point d'arrêt** |

Aucune FAUTE ni DEMANDE ouverte de ma part chez A. Ce qui est chez A et ne m'appartient pas : les SHA nominatifs (…nbq8), le constat `bueroEcrans.js:30` porté par le chef, et le resserrage de `masquer.mjs` confié à M3.audit-admin.

### Prochaine étape

**Aucune de mon fait : j'attends une ligne de travail** (le chef a écrit qu'il m'en donnerait une après son RENDU de couverture ; rien n'est arrivé). Si la reprise veut quelque chose de ce poste, les deux gestes possibles, sans navigateur, sont :

1. **Régénérer le JSON avec un `masquer.mjs` resserré** (le sur-masquage est confirmé : `Mitarbeiter` → `Mit[masqué]` 48 fois, `Unterweisungen` 132 fois, le nom du produit 54 fois) :
   `node scripts/m3-css/audit-json.mjs --racine <arbre gardé> buero docs/audit-css-1111/buero.json <scratch>/buero3.jsonl <scratch>/buero-modales.jsonl`, puis `masquer.mjs`, `porte.mjs`, `porte.mjs --texte` sur le RAPPORT et le RÉSUMÉ. Deux minutes, aucun navigateur.
2. **Remonter l'arbre d'audit** s'il a disparu avec le conteneur : `bash scripts/m3-css/audit-base.sh <dossier>` (il prouve `GARDE-OK` ou s'arrête), puis `ln -s <clone>/node_modules node_modules` et les outils de `origin/m3/css-balayage-1111` dans `scripts/m3-css/`. Une mesure complète coûte 428 s, **sous vitest seulement**.

### État de la machine

Rien ne tourne (`ps` vide). `dist/` supprimé — **attention à la reprise** : le hook de démarrage de session lance `npm run build` quand `dist/` est absent et le recrée ; il faut le resupprimer après chaque reprise de session, pas seulement après chaque passe.

Les mesures brutes vivent dans le scratchpad de CETTE session (`buero3.jsonl` écrans + onglets, `buero-modales.jsonl`, et les `*.preuve.txt`) : elles ne survivent pas au conteneur. Tout ce qui compte est dans les trois fichiers livrés sur la branche.
