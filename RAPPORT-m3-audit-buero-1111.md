# RAPPORT — M3.audit-buero · audit CSS complet du profil Büro (Verwaltung)

Branche `m3/audit-buero-1111`, neuve depuis `8ccb1e3112` (prod 33). **Mesure seule : aucune source touchée.**
Fichiers livrés : `docs/audit-css-1111/buero.json`, `docs/audit-css-1111/buero-RESUME.md`, ce rapport. Rien d'autre.

## 1. Ce qui est fait

| | |
|---|---|
| Base d'audit | `bash scripts/m3-css/audit-base.sh $S/audit` → `ebca2fab48` = `8ccb1e3112` + les 9 têtes livrées (W1 `8af49d0499`, W2 `9e75e80e2f`, W3 `db0d002a68`, W4b `bb9e1ef710`, W5c `5605cc3ba9`, W7 `8ea60c1142`, W6 `deb3c00c12`, has-invalidation `18f7bcfb60`, ma-gold `7bbb5a99e1`) + `PATCH-App.jsx` appliqué dans l'arbre. Fusion LOCALE, jamais poussée. App.jsx 22 520 l. |
| Sonde | partagée, `scripts/m3-css/sonde.mjs` @`444a8ce680` (origin/m3/css-balayage-1111), **non modifiée** |
| Commande | `env -u SUPABASE_ACCESS_TOKEN VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 … node scripts/m3-css/sonde.mjs --profils buero --themes hell,dunkel --onglets --parallel 4 --out $S/buero.jsonl` |
| Quand | début 06:25:57Z, fin 06:31:23Z (326 s), 12.11.2026 |
| Couverture | **1060/1060 cases passées, 0 erreur, 0 manquante** — 26 écrans + 27 onglets internes × 10 largeurs × 2 thèmes |
| Réseau | `requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0)` |
| Sortie | `node scripts/m3-css/audit-json.mjs --racine $S/audit buero docs/audit-css-1111/buero.json $S/buero.jsonl`, outil @`647bc3367a` (régénéré 06:42Z : `--racine` lit la tête et les sources dans l'arbre MESURÉ — le champ `base` du JSON dit donc `ebca2fab48 + PATCH-App.jsx (arbre)` et non la tête de la branche de rapport ; et une `var` définie seulement dans un test ne compte plus comme définie). Chiffres inchangés : les 4 jetons morts du profil ne sont définis nulle part, pas même dans un test. |

Chiffres : **5458 défauts** en 184 groupes (sélecteur × critère) ; 573 cases avec au moins un défaut, 487 sans.
Par critère : `cible<44` **souris** (> 1180) 3668 · `cible<44` **tactile** (≤ 1180) 426 · `var-non-definie` 848 · `contraste` 306 · `texte-deborde` 198 · `sombre-casse` 12 · `hscroll` 0 · `chevauchement` 0 · `sticky-transparent` 0 · `cls` 0.
Le détail, les 15 défauts les plus répandus et la liste des écrans sont dans `docs/audit-css-1111/buero-RESUME.md`.

**Décisions du chef appliquées au RÉSUMÉ** (M3.chef-css, 12.11, §5 — elles valent pour les 5 profils, je n'ai rien tranché seul) :
1. `cible<44` en souris : la mesure est **gardée telle quelle** (Wortlaut 185 « 44 px … partout, à toutes les largeurs » ; `c-stat-08` étend les 44 px au bureau), mais les deux comptes sont **séparés** dans le RÉSUMÉ. Le constat que `src/styles/bueroEcrans.js:30` enferme toutes les règles « 44 px » dans `@media (pointer:coarse)` — d'où 18 px (fil d'Ariane) et 34 px (bandeau Ressort) en pointeur fin — est **un constat pour A**, porté au regroupement par le chef.
2. `--slate`, `--t-basis`, `--line-soft`, `--st-err` : **déjà corrigés** par `m3/css-styles-1111` @`e2e8eaedbb` (rendu à A, pas encore fondu, donc absent de la base d'audit) ; marqués comme tels dans le RÉSUMÉ. Ce sont les 4 seules `var` mortes du profil : les 848 relevés tombent avec ce wagon.

**Données personnelles — 30 occurrences masquées, et une faute de méthode à partager.** Les noms de `src/lib/demoData.js` sont de vrais collègues. La sonde relève 40 caractères de `textContent`, **collés** : un nom y apparaît soudé à ce qui l'entoure (`PersonFabian Nack2Pflicht offen: 2`). Mon premier contrôle cherchait les formes avec frontières de mot (`(?<![\w-])…(?![\w-])`) : il n'a vu que `Timon Neuber` (isolé) et a laissé passer `Fabian Nack`, `Bertil Bornemann`, `Milan Alder`, `Dorian Hellmann`. Repris en **sous-chaîne** : les 5 personnes, 30 occurrences, sont remplacées par `[masqué]` ; sélecteur et mesure conservés ; `grep` de contrôle vide, JSON revalidé. Les lieux (`Kaiserslautern Hbf`, `Karlsruhe Gbf`, `Mannheim Rbf`, `Ludwigshafen Rbf`, `Homburg (Saar)`) sont gardés : ce sont des chantiers, pas des personnes. **La porte de masquage commune doit chercher en sous-chaîne**, sinon elle laisse passer exactement ce que j'ai laissé passer.

**À signaler à A** : trois commits déjà poussés de cette branche (`0f91564ff6`, `3f07d7b023`, `d4b37bd5aa`) portent `buero.json` avec ces 4 noms en clair. Le masquage est fait dans la tête courante ; l'historique, lui, ne peut pas être repris ici (aucun force-push, aucune réécriture d'historique). La décision revient à A.

Aucun écran de paie dans ce profil (pas de `lohn*`), aucune donnée de paie dans le fichier.

## 2. Sécurité navigateur (alerte A, règle M3 …1k45) — les 3 points, appliqués

1. **Sonde reprise telle quelle** @`444a8ce680` : elle force les 7 variables Supabase à `http://127.0.0.1:9` / `bidon` AVANT vite, retire `SUPABASE_ACCESS_TOKEN`, et s'arrête (code 3) si vite a lu une vraie adresse. Première ligne observée : « clés bidon vérifiées (7 variables Supabase à 127.0.0.1:9 / bidon) » ; dernière : « fini en 326 s ; requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) ». L'app a journalisé `[realtime] app_state_rt : Kanal abgewiesen (TIMED_OUT)` — le canal temps réel ne trouve personne, preuve qu'aucune adresse réelle n'a été jointe.
2. **Tout autre processus** sous `env -u SUPABASE_ACCESS_TOKEN VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_URL_STAGING=http://127.0.0.1:9 VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=bidon VITE_SUPABASE_KEY_STAGING=bidon VITE_SUPABASE_KEY=bidon VITE_SUPABASE_ANON_KEY=bidon <commande>`. Dans le pilote de modales : HTTP **et** WebSocket coupés hors `127.0.0.1`/`localhost` sur tout le contexte, avant `newPage` — c'est ce que fait `abriter(ctx, fremd)`.
3. **Jamais de `dist/` servi** (aucun `vite preview`), **jamais un domaine de prod ou de staging** : seul le serveur vite DEV sur `127.0.0.1`, sur les sources.

**Arrêt navigateur (ordre A …bg3j, relayé par M3.chef-css)** : vérifié à 06:32:00Z — `ps -eo pid,args | grep -E "vitest|chrom|vite|playwright" | grep -v grep` est VIDE, aucun processus node. La sonde s'était terminée seule à 06:31:23Z ; rien n'a eu besoin d'être tué. **Je ne relance rien** jusqu'au feu vert.

**Outillage partagé** : `foto.mjs` et `explore.mjs` n'étaient pas durcis à 06:23Z (vite lisait les vraies `VITE_SUPABASE_URL_PRODUKTION`, et `page.route` ne voit pas les WebSocket) — origine plausible du HeadlessChrome de l'alerte de 06:04Z. Signalé au chef, **corrigé centralement** par lui depuis 06:29Z : abri commun `scripts/m3-css/abri.mjs`, importé par `sonde.mjs`, `foto.mjs` et `explore.mjs`. Vérifié ici sur la tête @`35a774b863` : `foto.mjs` l. 2 et `explore.mjs` l. 1 importent `{ pruefe, abriter }` de `./abri.mjs`. Mon durcissement local est donc **jeté** : rien n'est livré de mon côté sur `scripts/`.

## 3. Pilote des modales et tiroirs — ÉCRIT, JAMAIS LANCÉ

Contrôlé par `node --check`, jamais exécuté : l'arrêt navigateur est tombé avant son premier lancement. Il vit dans `$S/audit/scripts/m3-css/modale.mjs` (worktree d'audit, non commité).
Il passe par l'abri commun `./abri.mjs` — qui force désormais le monde **staging** par construction (`VITE_UMGEBUNG=staging`, adresse staging bidon, aucun repli vers la prod) et expose `weltPruefen(page)`, appelé après **chaque** `goto` (arrêt code 3 si `window.__JOSAN_WELT__` n'est pas `{ umgebung:"staging", projekt:"http://127.0.0.1:9" }`) — et applique le **calque commun des 5 pilotes** donné par le chef (12.11, voiles maison relevés par M3.audit-admin) : `.mx-sheet.on, .modal-bg, [role="dialog"]:not([aria-hidden="true"]), [aria-modal="true"]:not([aria-hidden="true"]), .datei-vorschau-bg, .phc-voile, .kmo-voile, .k2-modal, .pa2-schleier, .tut-schleier` — **peint** (rects, `visibility`/`display`/`opacity`) **et** plus haut que 80 px. `.on` seul ne vaut rien : dans `styles.js` il marque un choix (puces, onglets).
Deux temps : `--entdecken` dresse la liste des modales du profil en cliquant les ouvreurs candidats de chaque écran et en guettant le calque ; `--messen plan.json` ouvre chaque modale retenue aux 10 largeurs × 2 thèmes, appelle la même fonction `messen` que la sonde et écrit dans le même `.jsonl`, `view = "<écran>⧉<modale>"`.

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

const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const liste = (k, d) => (arg(k, d) || "").split(",").map((s) => s.trim()).filter(Boolean);
const ENTDECKEN = process.argv.includes("--entdecken");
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

const klick = (page, k) => page.evaluate(([sel, k]) => {
  const el = [...document.querySelectorAll(sel)].find((e) => !e.closest(".side") && e.getClientRects().length
    && (e.getAttribute("data-anker") || "") === k.an
    && (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30) === k.t);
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
process.exit(0);
```

## 4. POINT D'ARRÊT

**En attente du feu vert navigateur** (garde d'A.chef-lib + feu vert de M3). Rien ne tourne ; `ps` vide depuis 06:32:00Z.

Fait et poussé : base d'audit, sonde complète sur les 26 écrans et 27 onglets (1060/1060 cases, 0 erreur, 0 manquante), `buero.json` masqué et vérifié, `buero-RESUME.md` (décisions du chef intégrées), pilote de modales écrit, porté sur `abri.mjs` et contrôlé.

**La base d'audit a changé** : `audit-base.sh` (tête courante) fusionne en plus la **garde navigateur** `6dfaaf9adb` (`a/garde-navigateur-1111`, feu vert A …dtsn) et refuse de monter l'arbre sans elle. Worktree reconstruit ici : `0092e9a204` + `PATCH-App.jsx`, `GARDE-OK` prouvé. Mon premier passage a donc été mesuré sur `ebca2fab48`, c'est-à-dire **sans** cette garde.

**Proposition au chef, plutôt que de mêler deux bases** : rejouer la sonde **entière** (26 écrans + onglets) sur `0092e9a204`, et non les seuls onglets. Le passage complet coûte 326 s, et `audit-json.mjs` n'écrit qu'un seul champ `base` : agréger un premier passage fait sur `ebca2fab48` avec un second fait sur `0092e9a204` donnerait un JSON qui annonce une base que la moitié des cases n'a pas vue. Au feu vert je pars donc sur un `buero2.jsonl` neuf et complet, sauf contre-ordre.

Acquis si le chef préfère quand même ne rejouer que les onglets : les **26 écrans** du menu latéral (`$S/buero-ecrans.jsonl`, 396 lignes).
À rejouer au feu vert : les **27 onglets internes** (20 d'entre eux portent un compteur collé au libellé — `lage›Heute22`, `datencenter›Dossiers18`, `dokumente›100 SI 🔒5` — et la sonde @`35a774b863` les nomme désormais par un attribut stable, sinon par le libellé sans puce ni chiffres collés), puis les **modales**.

Dans cet ordre, dès le feu vert :
1. Outils déjà repris dans le worktree d'audit depuis @`b3013eee4d` : `abri.mjs`, `sonde.mjs` (onglets : clef stable, compteurs `zaehler`/`sup`, libellés en double numérotés « #2 »), `foto.mjs`, `explore.mjs`, `messen.js`, `audit-json.mjs`.
2. `node scripts/m3-css/sonde.mjs --profils buero --themes hell,dunkel --onglets --parallel 4 --out $S/buero2.jsonl` (sous l'`env` du § 2.2) — passage complet, fichier neuf : ni les deux nommages d'onglets ni les deux bases ne se mêlent. Contrôler les trois lignes : « clés bidon vérifiées », « monde vérifié : staging @ 127.0.0.1:9 », « requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) ».
3. `node scripts/m3-css/modale.mjs --entdecken --out $S/plan.json`, choix des 5 à 10 modales les plus utilisées du profil (création, détail, filtres, `dokument-anfordern`, `prüfen`), puis `node scripts/m3-css/modale.mjs --messen $S/plan.json --out $S/buero2.jsonl`.
4. Sortie : `node scripts/m3-css/audit-json.mjs --racine $S/audit buero docs/audit-css-1111/buero.json $S/buero2.jsonl` (le premier passage n'entre pas : base différente). Si le chef impose de garder les 26 écrans du premier passage, ajouter `$S/buero-ecrans.jsonl` — déjà filtré des lignes « › », 396 lignes — devant `$S/buero2.jsonl`. Re-masquer les noms propres ; viser à nouveau 0 erreur et 0 manquante.
5. Masquer les noms de `src/lib/demoData.js` **en sous-chaîne** (pas de frontière de mot : la sonde colle les textes), vérifier par `grep`, puis vérifier à l'œil (`foto.mjs`) les 10 défauts les plus répandus et marquer les faux positifs dans le RÉSUMÉ avec leur raison ; compléter la liste des modales.
6. RENDU au chef (bus + `send_message`) : branche, tête, base d'audit, couverture en chiffres nus, défauts par critère, écrans/onglets/modales comptés, durée, corrections de sonde (aucune à ce jour).

Le `.jsonl` du premier passage (1060 lignes) et sa version sans onglets sont gardés dans le scratchpad de la session ; s'ils sont perdus (conteneur recyclé), la sonde se rejoue entièrement en 326 s.
