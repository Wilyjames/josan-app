// ============================================================
//  hotfix:einsatz_ruhig_1215 — captures du Wochenplan (Einsatzleitung) : prod d'aujourd'hui (clé AUS) / clé AN, même
//  monde factice. (Copie réduite de scripts/guten-tag-1215/captures.mjs ; carte : la prod du 15.12.)
//  L'app réelle (vite dev, harnais ?dev=dispo), carte des clés de prod (carte-prod-entlasten-aus-plus5.json). Seul écart :
//  `rechte:menue_erst_nach_tabelle` est retirée (le monde factice n'a pas de table role_permissions). Horloge figée :
//  mardi 15.12.2026, 14:30 Europe/Berlin. Aucune requête hors 127.0.0.1. Données inventées.
//  Mesures : la position du Wochenplan (`[data-anker=plan]`) en rem, AUS et AN ; le diff HTML de la page :
//  <main> AN moins les deux cartes = <main> AUS moins les deux cartes (ids React neutralisés).
//  Usage : node scripts/einsatz-ruhig-1215/captures.mjs [sortie]   (défaut docs/captures/einsatz-ruhig-1215)
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const WURZEL = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const OUT = path.resolve(process.argv[2] || path.join(WURZEL, "docs/captures/einsatz-ruhig-1215"));
const NUR = process.env.NUR ? new RegExp(process.env.NUR) : null;
const basisKarte = JSON.parse(fs.readFileSync(path.join(WURZEL, "src/__tests__/guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
delete basisKarte["rechte:menue_erst_nach_tabelle"];
const karteFuer = (an) => ({ ...basisKarte, ...(an ? { "hotfix:einsatz_ruhig_1215": "an" } : {}) });

const kartePlugin = { name: "karte-banc", enforce: "pre", transform(code, id) {
  if (id.endsWith("/src/data/backendFlag.js")) return code + "\n;if(typeof window!=='undefined'&&window.__KARTE__)_readFromFuerBank(window.__KARTE__);\n";
  return null; } };
const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, plugins: [kartePlugin] });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];
const HOEHE = { 390: 844, 1440: 900 };

async function oeffnen({ breite, dunkel, an }) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: HOEHE[breite] }, timezoneId: "Europe/Berlin", locale: "de-DE", reducedMotion: "reduce", deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date("2026-12-15T14:30:00+01:00") });
  await page.addInitScript((k) => { window.__KARTE__ = k; }, karteFuer(an));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  await page.getByText("Einsatzleitung", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(2500);
  const klick = (v) => page.evaluate((x) => { const b = document.querySelector(`.side [data-view="${x}"]`); if (b) b.click(); window.scrollTo(0, 0); }, v);
  await klick("lage"); await page.waitForTimeout(1200);
  await klick("plan"); await page.waitForTimeout(9000);
  await klick("lage"); await page.waitForTimeout(800);
  await klick("plan"); await page.waitForSelector("[data-anker=plan]", { timeout: 60000 }); await page.waitForTimeout(5000);
  if (dunkel) await page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
  await page.evaluate(() => { for (const b of document.querySelectorAll(".nbell-ruf-x")) try { b.click(); } catch { /* */ } window.scrollTo(0, 0); });
  await page.waitForTimeout(800);
  return { ctx, page };
}

const messen = (page) => page.evaluate(() => {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const top = (s) => { const e = document.querySelector(s); return e ? (e.getBoundingClientRect().top + scrollY) / rem : null; };
  const hoch = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().height / rem : null; };
  const text = (s) => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, " ").trim() : null; };
  // le <main> sans les deux cartes, ids React neutralisés
  const m = (document.querySelector("main") || document.body).cloneNode(true);
  for (const a of ["zwilling.plan-abdeckung", "zwilling.plan-ablauf"]) { const e = m.querySelector(`[data-anker="${a}"]`); if (e) e.remove(); }
  const html = m.outerHTML.replace(/ (id|aria-controls|aria-labelledby|aria-describedby|for)="[^"]*"/g, "");
  return { rem, planTopRem: top("[data-anker=plan]"), abdeckungRem: hoch("[data-anker='zwilling.plan-abdeckung']"), ablaufRem: hoch("[data-anker='zwilling.plan-ablauf']"),
    abdeckung: text("[data-anker='zwilling.plan-abdeckung'] .zer-z") || text("[data-anker='zwilling.plan-abdeckung'] .zvh-kopf, [data-anker='zwilling.plan-abdeckung'] .zvh-ruhig-t"),
    ablauf: text("[data-anker='zwilling.plan-ablauf'] .zer-z") || text("[data-anker='zwilling.plan-ablauf'] .zvh-kopf, [data-anker='zwilling.plan-ablauf'] .zvh-ruhig-t"),
    sw: document.scrollingElement.scrollWidth, iw: innerWidth, html };
});

fs.mkdirSync(OUT, { recursive: true });
const zeilen = [];
for (const breite of [1440, 390]) for (const dunkel of [false, true]) {
  const name = `plan-${breite}-${dunkel ? "sombre" : "clair"}`;
  if (NUR && !NUR.test(name)) continue;
  // le compteur « +N » du JosanBand (monde factice, semence asynchrone) bouge parfois d'un cran entre deux ouvertures,
  // clé AUS comme AN : la paire est refaite (au plus 3 fois) et chaque essai est noté.
  let mass = {}; const versuche = [];
  for (let versuch = 0; versuch < 3; versuch++) {
  mass = {};
  for (const an of [false, true]) {
    const { ctx, page } = await oeffnen({ breite, dunkel, an });
    await page.screenshot({ path: path.join(OUT, `${name}-${an ? "an" : "aus"}.png`) });
    mass[an ? "an" : "aus"] = await messen(page);
    if (an && !dunkel) {   // le détail ouvert (Abdeckung puis Ablauf), pour la relecture
      for (const a of ["zwilling.plan-abdeckung", "zwilling.plan-ablauf"]) {
        await page.evaluate((x) => { const b = document.querySelector(`[data-anker="${x}-details"]`); if (b) b.click(); }, a);
        await page.waitForTimeout(400);
      }
      await page.screenshot({ path: path.join(OUT, `${name}-an-details-offen.png`), fullPage: true });
    }
    await ctx.close();
  }
  versuche.push(mass.aus.html === mass.an.html ? "gleich" : (() => { const a = mass.aus.html.split(/(?=<)/), b = mass.an.html.split(/(?=<)/); const i = a.findIndex((x, j) => x !== b[j]); return `anders: ${(a[i] || "").slice(0, 80)} | ${(b[i] || "").slice(0, 80)}`; })());
  if (mass.aus.html === mass.an.html) break;
  }
  const gleich = mass.aus.html === mass.an.html;
  if (!gleich) {
    fs.writeFileSync(path.join(OUT, `${name}-aus-ohne-karten.html`), mass.aus.html);
    fs.writeFileSync(path.join(OUT, `${name}-an-ohne-karten.html`), mass.an.html);
  }
  const z = { name, breite, dunkel, htmlGleich: gleich, versuche, htmlLaenge: mass.aus.html.length, planAufRem: +(mass.aus.planTopRem - mass.an.planTopRem).toFixed(2) };
  for (const k of ["aus", "an"]) { const { html, ...rest } = mass[k]; void html; z[k] = rest; }
  zeilen.push(z);
  console.log(name, JSON.stringify({ ...z, aus: { ...z.aus }, an: { ...z.an } }));
}
// côte à côte : avant | après (1440 clair)
if (fs.existsSync(path.join(OUT, "plan-1440-clair-aus.png"))) {
  const page = await browser.newPage({ viewport: { width: 2940, height: 960 }, deviceScaleFactor: 1 });
  const b64 = (f) => "data:image/png;base64," + fs.readFileSync(path.join(OUT, f)).toString("base64");
  await page.setContent(`<body style="margin:0;background:#f4efe4;font:600 18px Inter,sans-serif;color:#2a2418;display:flex;gap:20px;padding:10px">
    <figure style="margin:0"><figcaption style="padding:6px 0">Avant — prod (hotfix:einsatz_ruhig_1215 AUS)</figcaption><img src="${b64("plan-1440-clair-aus.png")}" width="1440"></figure>
    <figure style="margin:0"><figcaption style="padding:6px 0">Après — hotfix:einsatz_ruhig_1215 AN</figcaption><img src="${b64("plan-1440-clair-an.png")}" width="1440"></figure></body>`);
  await page.screenshot({ path: path.join(OUT, "cote-a-cote-plan-1440-clair.png"), fullPage: true });
  await page.close();
}
fs.writeFileSync(path.join(OUT, "mesures.json"), JSON.stringify({ fremd, zeilen }, null, 1));
console.log("fremd", fremd.length);
await browser.close(); await server.close();
