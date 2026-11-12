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
| Sortie | `node scripts/m3-css/audit-json.mjs buero docs/audit-css-1111/buero.json $S/buero.jsonl` |

Chiffres : **5458 défauts** en 184 groupes (sélecteur × critère) ; 573 cases avec au moins un défaut, 487 sans.
Par critère : `cible<44` 4094 · `var-non-definie` 848 · `contraste` 306 · `texte-deborde` 198 · `sombre-casse` 12 · `hscroll` 0 · `chevauchement` 0 · `sticky-transparent` 0 · `cls` 0.
Le détail, les 15 défauts les plus répandus et la liste des écrans sont dans `docs/audit-css-1111/buero-RESUME.md`.

Deux constats à trancher par le chef, valables pour les 5 profils (ils sont argumentés dans le RÉSUMÉ) :
1. `src/styles/bueroEcrans.js:30` enferme toutes les règles « 44 px » dans `@media (pointer:coarse)` : en souris, fil d'Ariane 18 px et bandeau Ressort 34 px. Réel, mais voulu par HOTFIX-ECRANS bureau ②. Le cahier écrit « cible < 44×44 » sans distinction souris/tactile ; je n'ai **rien retiré seul**.
2. `--slate`, `--t-basis`, `--line-soft`, `--st-err` ne sont définis nulle part (`grep` dans `src` + `index.html`) et sont utilisés dans des fichiers partagés : un seul correctif commun sert les 5 profils.

**Données personnelles** : le `.json` relève 40 caractères de texte par mesure. Un seul nom de personne y figurait (données de démonstration), remplacé par `[masqué]` (6 occurrences) avant le commit ; vérifié par `grep`. Aucun écran de paie dans ce profil (pas de `lohn*`), aucune donnée de paie dans le fichier.

## 2. Sécurité navigateur (alerte A, règle M3 …1k45) — les 3 points, appliqués

1. **Sonde reprise telle quelle** @`444a8ce680` : elle force les 7 variables Supabase à `http://127.0.0.1:9` / `bidon` AVANT vite, retire `SUPABASE_ACCESS_TOKEN`, et s'arrête (code 3) si vite a lu une vraie adresse. Première ligne observée : « clés bidon vérifiées (7 variables Supabase à 127.0.0.1:9 / bidon) » ; dernière : « fini en 326 s ; requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) ». L'app a journalisé `[realtime] app_state_rt : Kanal abgewiesen (TIMED_OUT)` — le canal temps réel ne trouve personne, preuve qu'aucune adresse réelle n'a été jointe.
2. **Tout autre processus** sous `env -u SUPABASE_ACCESS_TOKEN VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_URL_STAGING=http://127.0.0.1:9 VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=bidon VITE_SUPABASE_KEY_STAGING=bidon VITE_SUPABASE_KEY=bidon VITE_SUPABASE_ANON_KEY=bidon <commande>`. Dans le pilote de modales : `ctx.route` qui abort tout ce qui n'est pas `http(s)://127.0.0.1|localhost`, **et** `ctx.routeWebSocket` qui ferme de même, posé avant `newPage`.
3. **Jamais de `dist/` servi** (aucun `vite preview`), **jamais un domaine de prod ou de staging** : seul le serveur vite DEV sur `127.0.0.1`, sur les sources.

**Arrêt navigateur (ordre A …bg3j, relayé par M3.chef-css)** : vérifié à 06:32:00Z — `ps -eo pid,args | grep -E "vitest|chrom|vite|playwright" | grep -v grep` est VIDE, aucun processus node. La sonde s'était terminée seule à 06:31:23Z ; rien n'a eu besoin d'être tué. **Je ne relance rien** jusqu'au feu vert.

**Faute trouvée dans l'outillage partagé** (pas ma sonde, mais le même dossier) : `scripts/m3-css/foto.mjs` et `scripts/m3-css/explore.mjs` n'ont **pas** le durcissement — ils créent le serveur vite sans forcer les clés bidon (vite lit donc les vraies `VITE_SUPABASE_URL_PRODUKTION` de la machine, et `src/supabase.js` a de toute façon une adresse de prod en repli) et n'ont que `page.route`, qui ne voit pas les WebSocket. Un simple `node scripts/m3-css/foto.mjs …` suffit à ouvrir un realtime PROD depuis un HeadlessChrome — exactement l'alerte de 06:04Z. Diff de durcissement de `foto.mjs` (appliqué dans mon arbre d'audit, **non commité** ; `explore.mjs` demande les mêmes 3 ajouts) au § 4.

## 3. Pilote des modales et tiroirs — ÉCRIT, JAMAIS LANCÉ

Contrôlé par `node --check`, jamais exécuté : l'arrêt navigateur est tombé avant son premier lancement. Il vit dans `$S/audit/scripts/m3-css/modale.mjs` (worktree d'audit, non commité).
Deux temps : `--entdecken` dresse la liste des modales du profil en cliquant les ouvreurs candidats de chaque écran et en guettant `.modal-bg, .k2-modal, [role=dialog], .side-ov` ; `--messen plan.json` ouvre chaque modale retenue aux 10 largeurs × 2 thèmes, appelle la même fonction `messen` que la sonde et écrit dans le même `.jsonl`, `view = "<écran>⧉<modale>"`.
Au feu vert : `--entdecken` (≈ 10 min), choix des 5 à 10 modales les plus utilisées, `--messen`, puis `audit-json.mjs` à nouveau sur le même `.jsonl` — la dernière mesure gagne, rien n'est refait.

```js
// =============================================================================
//  M3.audit-buero · 12.11.2026 — PILOTE DES MODALES ET TIROIRS (profil Verwaltung).
//  Même durcissement que la sonde (alerte A) : 7 variables Supabase forcées à
//  127.0.0.1:9 / bidon AVANT vite, SUPABASE_ACCESS_TOKEN retiré, contrôle d'arrêt
//  sur ce que vite a lu, ctx.route ET ctx.routeWebSocket hors 127.0.0.1/localhost.
//  Jamais de dist/ : on ne sert que les sources.
//
//  node scripts/m3-css/modale.mjs --entdecken --views a,b --out plan.json
//  node scripts/m3-css/modale.mjs --messen plan.json --out buero.jsonl [--themes hell,dunkel]
//  La mesure écrit les MÊMES lignes que la sonde, view = « <écran>⧉<modale> ».
// =============================================================================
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

const BIDON = "http://127.0.0.1:9";
for (const k of ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_URL"]) process.env[k] = BIDON;
for (const k of ["VITE_SUPABASE_KEY_PRODUKTION", "VITE_SUPABASE_KEY_STAGING", "VITE_SUPABASE_KEY", "VITE_SUPABASE_ANON_KEY"]) process.env[k] = "bidon";
delete process.env.SUPABASE_ACCESS_TOKEN;
const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
{
  const e = server.config.env || {};
  const faux = Object.entries(e).filter(([k, v]) => /SUPABASE_URL/.test(k) && v !== BIDON);
  if (faux.length) { console.error("ARRÊT : vite a lu une vraie adresse Supabase (" + faux.map(([k]) => k).join(", ") + ")"); process.exit(3); }
  console.log("clés bidon vérifiées (" + Object.keys(e).filter((k) => /SUPABASE/.test(k)).length + " variables Supabase à 127.0.0.1:9 / bidon)");
}
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];

async function oeffnen(theme, touch) {
  const ctx = await browser.newContext({ hasTouch: !!touch, viewport: { width: touch ? 1180 : 1440, height: 900 }, colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
  await ctx.addInitScript((dunkel) => {
    try { if (dunkel) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ }
    window.__cls = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch { /* pas de layout-shift */ }
  }, theme === "dunkel");
  await ctx.routeWebSocket(/.*/, (ws) => { let h = ""; try { h = new URL(ws.url()).hostname; } catch { /* url illisible */ } if (h === "127.0.0.1" || h === "localhost") ws.connectToServer(); else { fremd.push("ws:" + ws.url()); ws.close(); } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.hostname === "localhost" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo&welt=komm");
  await page.getByText("Verwaltung", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1500);
  const ist = await page.evaluate(() => document.documentElement.dataset.theme);
  if ((theme === "dunkel") !== (ist === "dark")) throw new Error(`thème ${theme} non posé (data-theme=${ist})`);
  return { ctx, page };
}

const SCHLEIER = '.modal-bg, .k2-modal, [role="dialog"], .side-ov, .sheet-bg, .blatt-bg';
const gehe = async (page, view) => {
  const ok = await page.evaluate((v) => { const el = document.querySelector(`.side [data-view="${v}"]`); if (!el) return false; el.click(); return true; }, view);
  await page.waitForTimeout(900);
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  return ok;
};
const offen = (page) => page.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((x) => x.getClientRects().length); if (!e) return null; const t = e.querySelector(".modal-h b, .modal-h, h2, h3, header"); return ((t || e).textContent || "").replace(/\s+/g, " ").trim().slice(0, 40); }, SCHLEIER);
const zu = async (page) => {
  for (let i = 0; i < 3 && (await offen(page)) !== null; i++) {
    await page.keyboard.press("Escape").catch(() => {});
    await page.waitForTimeout(300);
    if ((await offen(page)) === null) break;
    await page.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((x) => x.getClientRects().length); const b = e && (e.querySelector(".modal-x, .m-x, [aria-label*='chlie'], [data-anker*='schliessen'], [data-anker*='zu']") || null); if (b) b.click(); }, SCHLEIER);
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

## 4. Durcissement de `scripts/m3-css/foto.mjs` (dans mon arbre d'audit, non commité)

```diff
--- scripts/m3-css/foto.mjs
+++ scripts/m3-css/foto.mjs
@@ -1,13 +1,26 @@
 // M3.chef-css — photo d'un écran : node scripts/m3-css/foto.mjs <profil> <view> <breite> <hell|dunkel> <png>
 import { createServer } from "vite"; import { chromium } from "playwright";
+// 12.11 (alerte A, règle M3 …1k45) : la machine porte les VRAIES clés Supabase ; vite les lit et
+// src/supabase.js retombe sinon sur une adresse de prod cuite. On force tout à 127.0.0.1:9 AVANT vite,
+// on retire le jeton, et on s'arrête si vite a lu autre chose. Jamais de dist/ : on ne sert que les sources.
+const BIDON = "http://127.0.0.1:9";
+for (const k of ["VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_URL"]) process.env[k] = BIDON;
+for (const k of ["VITE_SUPABASE_KEY_PRODUKTION", "VITE_SUPABASE_KEY_STAGING", "VITE_SUPABASE_KEY", "VITE_SUPABASE_ANON_KEY"]) process.env[k] = "bidon";
+delete process.env.SUPABASE_ACCESS_TOKEN;
 const [profil = "admin", view = "lage", breite = "1440", theme = "hell", png = "foto.png"] = process.argv.slice(2);
 const WAHL = { admin: "Administrator", gf: "Geschäftsführung", dispo: "Einsatzleitung", buero: "Verwaltung" };
 const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
-await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
+await server.listen();
+{ const e = server.config.env || {}; const faux = Object.entries(e).filter(([k, v]) => /SUPABASE_URL/.test(k) && v !== BIDON);
+  if (faux.length) { console.error("ARRÊT : vite a lu une vraie adresse Supabase (" + faux.map(([k]) => k).join(", ") + ")"); process.exit(3); }
+  console.log("clés bidon vérifiées (" + Object.keys(e).filter((k) => /SUPABASE/.test(k)).length + " variables Supabase à 127.0.0.1:9 / bidon)"); }
+const basis = "http://127.0.0.1:" + server.httpServer.address().port;
 const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: +breite, height: +breite < 500 ? 780 : 900 }, reducedMotion: "reduce" });
 if (theme === "dunkel") await ctx.addInitScript(() => { try { localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* */ } });
+// 12.11 (alerte A 06:04Z) : page.route ne voit PAS les WebSocket — on les coupe hors 127.0.0.1 avant toute page.
+await ctx.routeWebSocket(/.*/, (ws) => { let h = ""; try { h = new URL(ws.url()).hostname; } catch { /* url illisible */ } if (h === "127.0.0.1" || h === "localhost") ws.connectToServer(); else ws.close(); });
 const p = await ctx.newPage();
-await p.route("**/*", r => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.protocol === "data:") ? r.continue() : r.abort(); });
+await p.route("**/*", r => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.hostname === "localhost" || u.protocol === "data:" || u.protocol === "blob:") ? r.continue() : r.abort(); });
 if (profil === "ma") { await p.goto(basis + "/?dev=ma&mid=timon-neuber&welt=ma"); await p.waitForSelector('[data-anker^="ma-tab-"]', { timeout: 120000 }); await p.waitForTimeout(1200); await p.evaluate((v) => document.querySelector(`[data-anker="ma-tab-${v}"]`)?.click(), view); }
 else { await p.goto(basis + "/?dev=dispo&welt=komm"); await p.getByText(WAHL[profil], { exact: true }).first().click({ timeout: 120000 }); await p.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 }); await p.waitForTimeout(1200); await p.evaluate((v) => document.querySelector(`.side [data-view="${v}"]`).click(), view); }
 await p.waitForTimeout(1500);
```

`scripts/m3-css/explore.mjs` a besoin des mêmes trois ajouts (clés bidon + contrôle d'arrêt avant `createServer`, `ctx.routeWebSocket` avant `newPage`, `localhost` et `blob:` dans le filtre de `route`). À répercuter aux 4 autres postes d'audit par le chef.

## 5. POINT D'ARRÊT

**En attente du feu vert navigateur** (garde d'A.chef-lib + feu vert de M3). Rien ne tourne.

Fait et poussé : base d'audit, sonde complète sur les 26 écrans et 27 onglets (1060/1060 cases, 0 erreur, 0 manquante), `buero.json` masqué et vérifié, `buero-RESUME.md`, pilote de modales écrit et contrôlé, `foto.mjs` durci dans l'arbre d'audit.

Reste à faire, dans cet ordre, dès le feu vert :
1. `node scripts/m3-css/modale.mjs --entdecken --out $S/plan.json` dans le worktree d'audit (sous l'`env` du § 2.2) ; choisir les 5 à 10 modales les plus utilisées du profil (création, détail, filtres, anfordern, prüfen).
2. `node scripts/m3-css/modale.mjs --messen $S/plan.json --out $S/buero.jsonl` (ajout au même `.jsonl`).
3. `node scripts/m3-css/audit-json.mjs buero docs/audit-css-1111/buero.json $S/buero.jsonl` ; re-masquer les noms propres ; viser à nouveau 0 erreur et 0 manquante.
4. Vérifier à l'œil (`foto.mjs` durci) les 10 défauts les plus répandus, marquer les faux positifs dans le RÉSUMÉ avec leur raison ; compléter la liste des modales dans le RÉSUMÉ.
5. RENDU au chef (bus + `send_message`) : branche, tête, base d'audit, couverture en chiffres nus, défauts par critère, écrans/onglets/modales comptés, durée, diff de `foto.mjs`.

Le `.jsonl` partiel (1060 lignes) est gardé dans le scratchpad de la session ; s'il est perdu (conteneur recyclé), la sonde se rejoue entièrement en 326 s.
