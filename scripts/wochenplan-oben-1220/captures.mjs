// ============================================================
//  fix:wochenplan_assistent_oben_1220 (n°137, compte 3) — captures et mesures du Wochenplan (Einsatzleitung), clé AUS / AN,
//  390 (téléphone) et 1280 (bureau), en Europe/Berlin et en UTC. L'app réelle (vite dev, harnais ?dev=dispo). Carte des clés :
//  la prod relevée le 19.12 (c2-prod-r0-1219) + la carte Tausch (concept:v2_tausch_verlauf_1220, _echt_1219, _echte_daten_1217)
//  pour faire paraître la pastille du Chef. DONNÉES INVENTÉES : les semaines du monde démo remplacées par trois Baustellen
//  « (erfunden) » (même monde que scripts/hotfix-wochenplan-1215/captures.mjs). Horloge figée 15.12.2026 14:30. Rien hors 127.0.0.1.
//  Mesures : l'ordre (barre des jours, Planungsassistent, 1re Baustelle, Plan senden, Planungsqualität, Entfernungs-Matrix) ;
//  la pastille Tausch (texte, nombre de lignes) ; le tiroir du Planungsassistent s'ouvre-t-il depuis sa nouvelle place ;
//  le <main> AUS (ids React neutralisés) écrit pour la comparaison à 053f28f7a9 (WURZEL_APP=<arbre de la base> NUR_AUS=1).
//  Usage : node scripts/wochenplan-oben-1220/captures.mjs [sortie]
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const HIER = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const WURZEL = path.resolve(process.env.WURZEL_APP || HIER);
const OUT = path.resolve(process.argv[2] || path.join(HIER, "docs/captures/wochenplan-oben-1220"));
const NUR = process.env.NUR ? new RegExp(process.env.NUR) : null;
const basisKarte = { ...JSON.parse(fs.readFileSync(path.join(HIER, "src/__tests__/c2-prod-r0-1219/karte-prod-r0-1219.json"), "utf8")).karte_r0, "concept:v2_tausch_verlauf_1220": "an", "concept:v2_tausch_echt_1219": "an", "concept:v2_echte_daten_1217": "an" };
delete basisKarte["rechte:menue_erst_nach_tabelle"];
const karteFuer = (an) => ({ ...basisKarte, ...(an ? { "fix:wochenplan_assistent_oben_1220": "an" } : {}) });

// le monde démo, ses semaines remplacées par des Baustellen inventées
const plugin = { name: "banc-wp1220", enforce: "pre", transform(code, id) {
  if (id.endsWith("/src/data/backendFlag.js")) return code + "\n;if(typeof window!=='undefined'&&window.__KARTE__)_readFromFuerBank(window.__KARTE__);\n";
  if (id.endsWith("/src/lib/demoData.js")) {
    if (!code.includes("export function demoData(){")) throw new Error("demoData introuvable");
    return code.replace("export function demoData(){", "function __demoData1215(){") + "\nexport function demoData(){const d=__demoData1215();if(typeof window!=='undefined'&&window.__WELT1215__)window.__WELT1215__(d);return d;}\n";
  }
  return null; } };

function weltErsetzen(d) {
  const ma = (d.stammdaten.mitarbeiter || []).slice(0, 12);
  const wer = (i) => { const m = ma[i % Math.max(1, ma.length)] || {}; return { name: m.name || `Person ${i + 1} (erfunden)`, id: m.id || "" }; };
  const MO_SO = [0, 1, 2, 3, 4, 5, 6], MO_FR = [0, 1, 2, 3, 4];
  let n = 0;
  const kasten = (zeile, titel, spur, uhr, aktiv, leute) => ({
    ...(zeile ? { zeile } : {}), ...(spur ? { spur } : {}), addr: "", rechnr: "",
    titles: Array.from({ length: 7 }, (_, i) => (aktiv.includes(i) ? titel : "")),
    days: Array.from({ length: 7 }, (_, i) => (aktiv.includes(i) ? { uhrzeit: typeof uhr === "function" ? uhr(i) : uhr, kunde: "Kunde Muster (erfunden)", anr: "A-0000", ln: "", lo: "", re: "", status: "Erfolgreich", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `wp1215-${n++}` } : { uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "" })),
    pers: leute.map((p) => ({ perDay: Array.from({ length: 7 }, (_, i) => (aktiv.includes(i) ? { funktion: "100 SiPo", gemeldet: p.name, abgerechnet: "", maId: p.id } : {})) })),
  });
  const B = "zl-bergfeld-1215", BT = "Bergfeld Nord (erfunden)", H = "zl-hafenkante-1215", HT = "Hafenkante Süd (erfunden)";
  const kw51 = [
    kasten(B, BT, "T", "07:00-18:00", MO_SO, [wer(0)]), kasten(B, BT, "T", "07:00-18:00", MO_SO, [wer(1)]), kasten(B, BT, "T", "07:00-18:00", MO_FR, [wer(2)]),
    kasten(B, BT, "N", (d2) => (d2 < 5 ? "18:00-06:30" : "19:00-07:00"), MO_SO, [wer(3)]),
    kasten(H, HT, "F", "06:00-14:00", MO_FR, [wer(4)]), kasten(H, HT, "F", "06:00-14:00", MO_FR, [wer(5)]),
    kasten(H, HT, "S", (d2) => (d2 === 3 ? "13:30-22:00" : "14:00-22:00"), MO_FR, [wer(6)]), kasten(H, HT, "N", "22:00-06:00", MO_FR, [wer(7)]),
    kasten(null, null, null, (d2) => (d2 === 2 ? "08:00" : "08:00-16:30"), [1, 2], [wer(8)]),   // mercredi : l'heure de fin manque (« Uhrzeit fehlt »)
  ];
  kw51[8].titles = kw51[8].titles.map((t) => (t ? "Ostring Mitte (erfunden)" : ""));
  for (const w of d.weeks) {
    if (/^14\.12/.test(w.tag)) w.blocks = kw51;
    else if (/^21\.12/.test(w.tag)) w.blocks = [kasten(null, null, null, "07:00-15:00", [0], [{ name: "", id: "" }])].map((b) => ({ ...b, titles: b.titles.map((t) => (t ? "Ostring Mitte (erfunden)" : "")) }));
    else w.blocks = [kasten(null, null, null, "07:00-15:00", [0, 1], [wer(9)])].map((b) => ({ ...b, titles: b.titles.map((t) => (t ? "Ostring Mitte (erfunden)" : "")) }));
  }
}

const server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, plugins: [plugin] });
await server.listen();
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];
const HOEHE = { 390: 844, 1280: 800 };

async function oeffnen({ breite, dunkel, an }) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: HOEHE[breite] }, timezoneId: process.env.TZ_SEITE || "Europe/Berlin", locale: "de-DE", reducedMotion: "reduce", deviceScaleFactor: 1, ...(breite < 500 ? { hasTouch: true, isMobile: true } : {}) });
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date(process.env.UHR || "2026-12-15T14:30:00+01:00") });
  await page.addInitScript(({ k, f }) => { window.__KARTE__ = k; window.__WELT1215__ = new Function("d", `(${f})(d)`); }, { k: karteFuer(an), f: weltErsetzen.toString() });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); fremd.push(u.hostname); return r.abort(); });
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
  const oben = (e) => (e ? Math.round(e.getBoundingClientRect().top + scrollY) : null);
  const titel = (t) => [...document.querySelectorAll("main .dispo-falte-titel, main b, main h3, main .zp-zeile-titel")].find((x) => x.textContent.trim() === t) || null;
  const assist = document.querySelector("[data-anker='planung.panel']");
  const ueber = document.querySelector("[data-v2-tausch-verlauf] .v2e-ueber");
  const lh = ueber ? parseFloat(getComputedStyle(ueber).lineHeight) || parseFloat(getComputedStyle(ueber).fontSize) * 1.3 : 0;
  const m = (document.querySelector("main") || document.body).cloneNode(true);
  const html = m.outerHTML.replace(/ (id|aria-controls|aria-labelledby|aria-describedby|for)="[^"]*"/g, "");
  return { tage: oben(document.querySelector("[data-anker=plan] .wm-tage-leiste")), assistent: oben(assist), ersteBaustelle: oben(document.querySelector(".wm-linie")),
    planSenden: oben(titel("Plan senden")), qualitaet: oben(titel("Planungsqualität")), matrix: oben(titel("Entfernungs-Matrix")),
    obenOrt: !!(assist && assist.closest("[data-anker='wochenplan.assistent-oben']")),
    tausch: ueber ? { text: ueber.textContent, zeilen: Math.round(ueber.getBoundingClientRect().height / lh), breite: Math.round(ueber.getBoundingClientRect().width) } : null,
    sw: document.scrollingElement.scrollWidth, iw: innerWidth, html };
});

fs.mkdirSync(OUT, { recursive: true });
const NUR_AUS = process.env.NUR_AUS === "1";
const zeilen = [];
for (const tz of NUR_AUS ? ["Europe/Berlin"] : ["Europe/Berlin", "UTC"]) for (const breite of [390, 1280]) for (const an of NUR_AUS ? [false] : [false, true]) {
  const name = `plan-${breite}-${an ? "an" : "aus"}`;
  if (NUR && !NUR.test(name)) continue;
  process.env.TZ_SEITE = tz;
  const { ctx, page } = await oeffnen({ breite, dunkel: false, an });
  const mass = await messen(page);
  const { html, ...rest } = mass;
  if (tz === "Europe/Berlin") {
    fs.writeFileSync(path.join(OUT, `.main-${name}.html`), html);
    if (!NUR_AUS) {
      await page.screenshot({ path: path.join(OUT, `${name}-oben.png`) });
      await page.screenshot({ path: path.join(OUT, `${name}-ganz.png`), fullPage: true });
      const t = await page.$("[data-v2-tausch-verlauf]");
      if (t) { await t.scrollIntoViewIfNeeded(); await page.waitForTimeout(300); await page.screenshot({ path: path.join(OUT, `${name}-tausch.png`) }); }
    }
  }
  let tiroir = null;
  if (!NUR_AUS && an && breite === 390) {   // la ligne ouvre-t-elle son tiroir depuis sa nouvelle place ?
    const k = await page.$("[data-anker='wochenplan.assistent-oben'] .pa2-griff, [data-anker='wochenplan.assistent-oben'] summary, [data-anker='wochenplan.assistent-oben'] button");
    if (k) { await k.scrollIntoViewIfNeeded(); await k.click(); await page.waitForTimeout(800);
      tiroir = await page.evaluate(() => { const e = document.querySelector(".pa2-koerper.pa2-auf"); if (!e) return { offen: false }; const r = e.getBoundingClientRect(); return { offen: true, sichtbar: r.height > 0 && r.top < innerHeight && r.bottom > 0, oben: Math.round(r.top), hoehe: Math.round(r.height) }; });
      if (tz === "Europe/Berlin") await page.screenshot({ path: path.join(OUT, `${name}-tiroir.png`) }); }
  }
  const z = { tz, name, ...rest, tiroir };
  zeilen.push(z); console.log(JSON.stringify(z));
  await ctx.close();
}
fs.writeFileSync(path.join(OUT, NUR_AUS ? ".mesures-aus.json" : "mesures.json"), JSON.stringify({ wurzel: path.basename(WURZEL), fremd: [...new Set(fremd)], zeilen }, null, 1));
console.log("fremd", fremd.length);
await browser.close(); await server.close();
