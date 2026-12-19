// ============================================================
//  PLANSPIEL-3 · 18.12.2026 — E9 (LISTE-RESTE-V2-1218 §A) : recette et mesure du Planspiel jumeau.
//  À SEC par défaut (--trocken) : vite sur 127.0.0.1, la scène du banc navigateur de l'app
//  (host/__tests__/browser/planspiel.html, DONNÉES INVENTÉES, lue telle quelle, jamais modifiée) et la page de banc des
//  intérieurs (lesen/innen/ansicht, données de banc). Toute requête hors 127.0.0.1 est bloquée ET comptée.
//
//  MESURES
//   A · délai « changement dans l'app → vue dans le Planspiel » (cible 3–5 s, pouls E1/E2, clé planspiel:jumeau_live_1218) :
//       une sonnette app_state est sonnée par la porte de l'app (window.storage.subscribe, la même que le temps réel) ;
//       fin = la relecture de la ville (PL_APP.pulsRelesen) revenue + la peinture suivante. N fois : médiane, P90, max.
//   B · ouverture d'un intérieur : clic → première peinture de .pi-innen, pour chaque vue (baustelle, aperçu, mitarbeiter,
//       wochenplan, profil chefin, profil einsatzleiter). Médiane et max.
//   B-Stadt · ouverture DEPUIS LA VILLE (branchement PLANSPIEL, host/innenMotor.jsx, clé planspiel:innen_ansicht_1218) :
//       scène ?innen=1&bau=1, un clic clavier (Entrée, le même chemin que la souris) sur un élément de la ville → première
//       peinture de .pi-innen dans la couche (.pl-innen .pli). Chaque élément que la table ouvre (une seule maison bau.*, un seul quartier bs.*) ; Échap referme.
//   C · mémoire : tas JS (CDP Runtime.getHeapUsage, ramasse-miettes forcé) avant / après 10 ouvertures-fermetures ; écart en Mo.
//   D · erreurs de console (pageerror + console.error) : 0 attendu.   E · hôtes externes : 0 attendu.
//  MODE STAGING (--staging=<url> --ja-lesen) : LECTURE SEULE. Aucun clic d'écriture, aucune clé changée, aucune sonnette
//  sonnée : A attend passivement la prochaine sonnette réelle (au plus --warten=<s>, défaut 600) et mesure sonnette → relecture.
//  Refusé sans --ja-lesen. La coordination le lance, pas ce script tout seul.
//
//  Usage : node scripts/planspiel-1218/e9-messung.mjs [--trocken] [--n=10] [--aus=<dossier>]
//          node scripts/planspiel-1218/e9-messung.mjs --staging=https://… --ja-lesen --session=<storageState.json> [--warten=600]
//  Sortie : <aus>/e9-messung.json + e9-messung.md (défaut docs/planspiel-1215/jumeau-1218/mesure-e9).
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const STAGING = typeof ARG.staging === "string" ? ARG.staging : null;
if (STAGING && ARG["ja-lesen"] !== true) { console.error("--staging verlangt --ja-lesen (nur lesen, nichts schreiben)."); process.exit(2); }
const N = Math.max(1, Number(ARG.n) || 10);
const SESSION = typeof ARG.session === "string" ? ARG.session : null;   // staging : storageState d'une session ouverte par la coordination
const WARTEN_S = Math.max(10, Number(ARG.warten) || 600);
const AUS = path.resolve(typeof ARG.aus === "string" ? ARG.aus : path.join(WURZEL, "docs/planspiel-1215/jumeau-1218/mesure-e9"));
const ZIEL = { aMinMs: 3000, aMaxMs: 5000, bMaxMs: 1500, cMaxMb: 10 };

const SZENE = "/src/modules/planspiel1215/host/__tests__/browser/planspiel.html";
const A = "/src/modules/planspiel1215/lesen/innen/ansicht";
const BANK = "/__e9_innen.html";
const EINSTIEG = "virtual:e9-innen";
const VIEWS = ["baustelle", "baustellen", "mitarbeiter", "wochenplan", "profilChefin", "profilEinsatzleiter"];

// la page de banc des intérieurs : un bouton par vue, la vue montée au clic, démontée par « schliessen »
const bankPlugin = {
  name: "e9-innen",
  resolveId(id) { return id === EINSTIEG || id === "/@id/" + EINSTIEG ? "\0" + EINSTIEG : null; },
  load(id) {
    if (id !== "\0" + EINSTIEG) return null;
    return `import React from "react"; import { createRoot } from "react-dom/client";
import BaustelleAnsicht from "${A}/baustelle.jsx"; import MitarbeiterAnsicht from "${A}/mitarbeiter.jsx";
import WochenplanAnsicht from "${A}/wochenplan.jsx"; import ProfilAnsicht from "${A}/profil.jsx";
import { bank } from "${A}/__tests__/bankdaten.js";
const V = { baustelle: BaustelleAnsicht, baustellen: BaustelleAnsicht, mitarbeiter: MitarbeiterAnsicht, wochenplan: WochenplanAnsicht, profilChefin: ProfilAnsicht, profilEinsatzleiter: ProfilAnsicht };
const B = bank("chefin");
const root = createRoot(document.getElementById("w"));
window.__e9 = {
  oeffnen: (d) => { window.__e9_t0 = performance.now(); root.render(React.createElement(V[d], { innen: B[d], onZurueck: () => {}, onZiel: () => {} })); },
  schliessen: () => root.render(null),
};
document.getElementById("bereit").textContent = "bereit";`;
  },
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url.startsWith(BANK)) return next();
      const html = await server.transformIndexHtml(req.url, `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>E9</title></head><body><p id="bereit"></p><main id="w"></main><script type="module" src="/@id/${EINSTIEG}"></script></body></html>`);
      res.setHeader("content-type", "text/html"); res.end(html);
    });
  },
};

const median = (l) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.floor((s.length - 1) / 2)] : null; };
const quantil = (l, q) => { const s = [...l].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.ceil(q * s.length) - 1)] : null; };
const rund = (x) => (x == null ? null : Math.round(x));

const fremd = [], fehler = [];
async function seite(browser, basis, erlaubt) {
  const ctx = await browser.newContext({ ...(SESSION ? { storageState: SESSION } : {}), viewport: { width: 1280, height: 900 }, timezoneId: "Europe/Berlin", locale: "de-DE", reducedMotion: "reduce", deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => fehler.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") fehler.push(`console: ${m.text().slice(0, 300)}`); });
  await page.route("**/*", (r) => {
    const u = new URL(r.request().url());
    if (erlaubt(u)) return r.continue();
    fremd.push(u.origin); return r.abort();
  });
  void basis;
  return { ctx, page };
}

/** A · délai sonnette → relecture revenue → peinture. `sonnen` = true en --trocken (sonnette synthétique), false en staging. */
async function messungA(page, { sonnen }) {
  // la porte du temps réel (window.storage.subscribe) : on GARDE la vraie et on note l'heure de chaque sonnette ; en --trocken
  // une sonnette synthétique est ajoutée (même chemin que le temps réel). Posé AVANT l'ouverture de la ville (pulsStarten).
  await page.evaluate((synth) => {
    const echt = window.storage && typeof window.storage.subscribe === "function" ? window.storage : null;
    const horcher = new Set();
    window.__e9_klingeln = [];
    const sub = (cb) => {
      const wrap = (c) => { window.__e9_klingeln.push(performance.now()); cb(c); };
      horcher.add(wrap);
      const ab = echt ? echt.subscribe.call(echt, wrap) : null;
      return () => { horcher.delete(wrap); if (typeof ab === "function") ab(); };
    };
    if (echt) { echt.__e9_subscribe = echt.subscribe; echt.subscribe = sub; } else window.storage = { subscribe: sub };
    if (synth) window.__e9_sonnen = (key) => { for (const f of [...horcher]) f({ key }); };
  }, sonnen);
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true && window.PL_APP && typeof window.PL_APP.pulsRelesen === "function" && !!window.PL_PULS, null, { timeout: 120000 });
  // la relecture de la ville, chronométrée (le pouls appelle PL_APP.pulsRelesen ; rien d'autre n'est changé)
  await page.evaluate(() => {
    const orig = window.PL_APP.pulsRelesen;
    window.__e9_relesen = [];
    window.PL_APP.pulsRelesen = (k) => Promise.resolve(orig(k)).then((r) => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => { window.__e9_relesen.push(performance.now()); ok(r); }))));
  });
  const werte = [];
  for (let i = 0; i < (sonnen ? N : 1); i++) {
    const vorher = await page.evaluate(() => window.__e9_relesen.length);
    let t0;
    if (sonnen) t0 = await page.evaluate((k) => { const t = performance.now(); window.__e9_sonnen(k); return t; }, `e9:messung:${i}`);
    else {
      const k0 = await page.evaluate(() => window.__e9_klingeln.length);
      await page.waitForFunction((n) => window.__e9_klingeln.length > n, k0, { timeout: WARTEN_S * 1000 }).catch(() => null);
      t0 = await page.evaluate((n) => window.__e9_klingeln[n] ?? null, k0);
      if (t0 == null) break;
    }
    const ok = await page.waitForFunction((n) => window.__e9_relesen.length > n, vorher, { timeout: 30000 }).then(() => true, () => false);
    if (!ok) { werte.push(null); continue; }
    const t1 = await page.evaluate((n) => window.__e9_relesen[n], vorher);
    werte.push(t1 - t0);
    await page.waitForTimeout(6000);   // fenêtre de 2 s + marge : chaque mesure part d'un pouls au repos
  }
  const gut = werte.filter((x) => x != null);
  return { n: werte.length, verloren: werte.length - gut.length, medianMs: rund(median(gut)), p90Ms: rund(quantil(gut, 0.9)), maxMs: rund(gut.length ? Math.max(...gut) : null),
    werteMs: werte.map(rund), ziel: `≤ ${ZIEL.aMaxMs} ms (visé ${ZIEL.aMinMs / 1000}–${ZIEL.aMaxMs / 1000} s ; plus court = mieux)`,
    ok: gut.length > 0 && werte.length === gut.length && quantil(gut, 0.9) <= ZIEL.aMaxMs };
}

/** B + C · ouverture des intérieurs, puis mémoire après 10 ouvertures-fermetures. */
async function messungBC(page, basis) {
  await page.goto(basis + BANK, { timeout: 120000 });
  await page.waitForFunction(() => document.getElementById("bereit").textContent === "bereit", null, { timeout: 120000 });
  const cdp = await page.context().newCDPSession(page);
  const tas = async () => { await cdp.send("HeapProfiler.collectGarbage"); await page.waitForTimeout(200); await cdp.send("HeapProfiler.collectGarbage"); return (await cdp.send("Runtime.getHeapUsage")).usedSize; };
  const oeffnen = async (d) => {
    await page.evaluate((x) => window.__e9.oeffnen(x), d);
    await page.waitForSelector(".pi-innen", { timeout: 30000 });
    return page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(performance.now() - window.__e9_t0)))));
  };
  const schliessen = async () => { await page.evaluate(() => window.__e9.schliessen()); await page.waitForSelector(".pi-innen", { state: "detached", timeout: 30000 }); };
  // un premier tour « à froid » (modules chargés), non compté
  for (const d of VIEWS) { await oeffnen(d); await schliessen(); }
  const b = {};
  for (const d of VIEWS) { const l = []; for (let i = 0; i < 3; i++) { l.push(await oeffnen(d)); await schliessen(); } b[d] = { medianMs: rund(median(l)), maxMs: rund(Math.max(...l)) }; }
  const vor = await tas();
  for (let i = 0; i < 10; i++) { await oeffnen(VIEWS[i % VIEWS.length]); await schliessen(); }
  const nach = await tas();
  const mb = (nach - vor) / (1024 * 1024);
  const bMax = Math.max(...Object.values(b).map((x) => x.maxMs));
  return {
    B: { je: b, maxMs: bMax, ziel: `≤ ${ZIEL.bMaxMs} ms`, ok: bMax <= ZIEL.bMaxMs },
    C: { vorMb: +(vor / 1048576).toFixed(2), nachMb: +(nach / 1048576).toFixed(2), deltaMb: +mb.toFixed(2), ziel: `≤ ${ZIEL.cMaxMb} Mo`, ok: mb <= ZIEL.cMaxMb },
  };
}

/** B-Stadt · ouverture d'un intérieur depuis la ville : Entrée sur l'élément → .pi-innen peint dans la couche. */
async function messungBStadt(page) {
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true && window.PL_APP && window.PL_APP.innen && typeof window.PL_APP.innen.was === "function", null, { timeout: 120000 });
  await page.waitForTimeout(900);
  // chaque élément de la ville que la table du moteur ouvre (une seule maison bau.*, un seul quartier bs.*) ; rien n est inventé ici
  const ziele = await page.evaluate(() => {
    const I = window.PL_APP.innen, je = {};
    for (const e of document.querySelectorAll(".ps1215 .o[data-o]")) {
      const id = e.dataset.o; if (id === "bau.ohne-name") continue;
      let w = null; try { w = I.was(id); } catch { w = null; }
      if (!w || w.art !== "innen") continue;
      const r = w.ref, d = typeof r === "string" ? (/^([a-z]+):/.exec(r) || [null, r])[1] : (r && r.domaene) || "?";
      const k = id.startsWith("bs.") ? "baustellen (Übersicht)" : String(d);
      if (!je[k]) je[k] = id;
    }
    return je;
  });
  const oeffnen = async (id) => {
    await page.focus(`.ps1215 .o[data-o="${id}"]`);
    await page.evaluate(() => { window.__e9_t0 = performance.now(); });
    await page.keyboard.press("Enter");
    await page.waitForSelector(".ps1215 .pl-innen .pli .pi-innen", { timeout: 30000 });
    return page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(performance.now() - window.__e9_t0)))));
  };
  const schliessen = async () => { await page.keyboard.press("Escape"); await page.waitForSelector(".ps1215 .pl-innen .pli", { state: "detached", timeout: 30000 }); await page.waitForTimeout(150); };
  for (const id of Object.values(ziele)) { await oeffnen(id); await schliessen(); }   // à froid, non compté
  const je = {};
  for (const [d, id] of Object.entries(ziele)) { const l = []; for (let i = 0; i < 3; i++) { l.push(await oeffnen(id)); await schliessen(); } je[d] = { element: id, medianMs: rund(median(l)), maxMs: rund(Math.max(...l)) }; }
  const maxMs = Object.keys(je).length ? Math.max(...Object.values(je).map((x) => x.maxMs)) : null;
  return { je, maxMs, ziel: `≤ ${ZIEL.bMaxMs} ms`, ok: maxMs != null && maxMs <= ZIEL.bMaxMs };
}

async function main() {
  fs.mkdirSync(AUS, { recursive: true });
  const browser = await chromium.launch();
  let server = null, basis;
  const aus = { modus: STAGING ? "staging (lecture seule)" : "trocken (vite local, données inventées)", am: new Date().toISOString(), n: N };
  try {
    if (STAGING) {
      basis = STAGING.replace(/\/$/, "");
      const host = new URL(basis).host;
      const { ctx, page } = await seite(browser, basis, (u) => u.host === host || /\.supabase\.co$/.test(u.hostname) || u.protocol === "data:" || u.protocol === "blob:");
      // lecture seule : la session de la coordination est déjà ouverte (storageState) ; ce script ne clique sur aucune écriture
      await page.goto(basis, { timeout: 120000 });
      aus.A = await messungA(page, { sonnen: false });
      await ctx.close();
      aus.B = aus.C = { hinweis: "nur trocken (Bank-Ansichten)" };
    } else {
      server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, plugins: [bankPlugin] });
      await server.listen();
      basis = "http://127.0.0.1:" + server.httpServer.address().port;
      const lokal = (u) => u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:";
      { // A : la scène du banc navigateur, clé du pouls AN
        const { ctx, page } = await seite(browser, basis, lokal);
        await page.goto(`${basis}${SZENE}?p=chefin&an=1&live=1`, { timeout: 120000 });
        await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 120000 });
        aus.A = await messungA(page, { sonnen: true });
        await ctx.close();
      }
      { // B-Stadt : la ville, clé des intérieurs AN
        const { ctx, page } = await seite(browser, basis, lokal);
        await page.goto(`${basis}${SZENE}?p=chefin&an=1&bau=1&design=1&innen=1`, { timeout: 120000 });
        await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 120000 });
        aus.BStadt = await messungBStadt(page);
        await ctx.close();
      }
      { // B, C : la page de banc des intérieurs
        const { ctx, page } = await seite(browser, basis, lokal);
        Object.assign(aus, await messungBC(page, basis));
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
    if (server) await server.close();
  }
  aus.D = { fehler: fehler.length, liste: fehler.slice(0, 20), ok: fehler.length === 0 };
  aus.E = { fremdeHosts: [...new Set(fremd)], ok: STAGING ? true : fremd.length === 0 };
  aus.ok = ["A", "B", "BStadt", "C", "D", "E"].every((k) => !aus[k] || aus[k].ok !== false);
  fs.writeFileSync(path.join(AUS, "e9-messung.json"), JSON.stringify(aus, null, 1) + "\n");
  const z = (x) => (x == null ? "nicht gemessen" : x);
  const L = ["# E9 — mesure du Planspiel jumeau (généré par scripts/planspiel-1218/e9-messung.mjs)", "",
    `Mode : **${aus.modus}**. Résultat global : **${aus.ok ? "PASS" : "FAIL"}**.`, "",
    "| Mesure | Valeur | Cible | |", "|---|---|---|---|",
    `| A · changement → vue (médiane / P90 / max, n=${aus.A.n}) | ${z(aus.A.medianMs)} / ${z(aus.A.p90Ms)} / ${z(aus.A.maxMs)} ms${aus.A.verloren ? ` · ${aus.A.verloren} perdues` : ""} | ${aus.A.ziel} | ${aus.A.ok ? "PASS" : "FAIL"} |`,
    ...(aus.B && aus.B.je ? [`| B · ouverture d'un intérieur (max) | ${aus.B.maxMs} ms | ${aus.B.ziel} | ${aus.B.ok ? "PASS" : "FAIL"} |`,
      `| C · mémoire après 10 ouvertures-fermetures | ${aus.C.deltaMb >= 0 ? "+" : ""}${aus.C.deltaMb} Mo (${aus.C.vorMb} → ${aus.C.nachMb}) | ${aus.C.ziel} | ${aus.C.ok ? "PASS" : "FAIL"} |`] : []),
    ...(aus.BStadt && aus.BStadt.je ? [`| B-Stadt · ouverture depuis la ville (max) | ${aus.BStadt.maxMs} ms | ${aus.BStadt.ziel} | ${aus.BStadt.ok ? "PASS" : "FAIL"} |`] : []),
    `| D · erreurs de console | ${aus.D.fehler} | 0 | ${aus.D.ok ? "PASS" : "FAIL"} |`,
    `| E · hôtes externes | ${aus.E.fremdeHosts.length} | 0 | ${aus.E.ok ? "PASS" : "FAIL"} |`, ""];
  if (aus.BStadt && aus.BStadt.je) { L.push("| Depuis la ville | élément | médiane | max |", "|---|---|---:|---:|"); for (const [d, v] of Object.entries(aus.BStadt.je)) L.push(`| ${d} | ${v.element} | ${v.medianMs} ms | ${v.maxMs} ms |`); L.push(""); }
  if (aus.B && aus.B.je) { L.push("| Intérieur | médiane | max |", "|---|---:|---:|"); for (const [d, v] of Object.entries(aus.B.je)) L.push(`| ${d} | ${v.medianMs} ms | ${v.maxMs} ms |`); L.push(""); }
  L.push("A en --trocken mesure la chaîne du pouls (sonnette → fenêtre de 2 s → relecture → peinture) sans réseau : le vrai délai vient du mode staging.");
  fs.writeFileSync(path.join(AUS, "e9-messung.md"), L.join("\n") + "\n");
  console.log(JSON.stringify({ ok: aus.ok, A: [aus.A.medianMs, aus.A.p90Ms, aus.A.maxMs], B: aus.B && aus.B.maxMs, BStadt: aus.BStadt && aus.BStadt.maxMs, C: aus.C && aus.C.deltaMb, D: aus.D.fehler, E: aus.E.fremdeHosts.length }));
}
main().catch((e) => { console.error(e); process.exit(1); });
