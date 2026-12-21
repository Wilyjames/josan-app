// ============================================================
//  PLANSPIEL FLUX 21.12 — preuve et mesure : la ville (planspiel.gen.js) démarrée dans Chromium « comme dans l'app »
//  (window.PL_APP posé + accesseur PL_APP.fluss de host/fluss1221.js), 390 et 1280, SANS AUCUN GESTE.
//  Trois états :
//   · « katalog »  : rien lu (ni Netz-Verlauf, ni Drähte) — seuls les liens RÉELS du catalogue 1217 (embarqué) coulent ;
//                    la légende dit « nicht gelesen » pour le reste ; aucune pastille ;
//   · « daten »    : Drähte = la trace RÉELLE des 160 décisions du 28.11 (draht-entscheidungen-20261128.json) ; Netz-Verlauf =
//                    DÉMONSTRATION de capture (Vorgänge/Aktionen/Vorschläge sur de vrais ids du catalogue V2 1216, heures
//                    tirées sur 7 jours) — jamais dans l'app, seulement dans cette page ;
//   · « reduced »  : prefers-reduced-motion (données « daten ») — rien ne bouge, rien de plus n'est dessiné.
//  Mesure sur 60 s : pastilles parties (flux/minute), images/s, saccades (> 50 ms), fils qui coulent (dashoffset).
//  Usage : node scripts/planspiel-flux-1221/captures.mjs [<planspiel.gen.js>] [<dossier>] [<secondes>]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { chromiumOeffnen, buendeln } from "../../src/__tests__/mod-gemeinsam-1111/_chromium.js";

const GEN = process.argv[2] || "src/modules/planspiel1215/host/planspiel.gen.js";
const AUS = process.argv[3] || "docs/captures/planspiel-flux-1221";
const SEK = Number(process.argv[4]) || 60;
const NUR_DIM = process.argv[5] === "dim";   // « dim » : seulement le banc des dimensions (390 et 1280) → dimensionen.json
const BUEHNE = `
import { planspielStarten, PS_CSS } from ${JSON.stringify(GEN)};
import { flussAnlegen } from "src/modules/planspiel1215/host/fluss1221.js";
import V2 from "src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json";
import D1 from "src/lib/zwilling/draht-entscheidungen-20261128.json";
const JETZT = Date.parse("2026-12-21T16:00:00Z");
window.__start = (art) => {
  const s = document.createElement("style"); s.textContent = PS_CSS; document.head.appendChild(s);
  const h = document.createElement("div"); h.className = "ps1215"; h.style.height = "100vh"; document.getElementById("platz").appendChild(h);
  const app = { profil: "chefin", leitung: true }; window.PL_APP = app;
  if (art !== "katalog") {
    let z = 7; const r = () => ((z = (z * 1103515245 + 12345) % 2147483648) / 2147483648);   // tirage fixe : la même séquence à chaque capture
    const A = V2.ablaeufe.filter((a) => a.profil !== "lohn" && (a.schritte || []).length > 1), vorgaenge = [], aktionen = [], vorschlaege = [];
    for (let i = 0; i < 160; i++) { const a = A[Math.floor(r() * A.length)], nr = 1 + Math.floor(r() * (a.schritte.length - 1)), t = JETZT - Math.floor(r() * 7 * 86400000), d = new Date(t).toISOString();
      const k = r(); if (k < 0.5) vorgaenge.push({ id: i, ablauf_id: a.id, nr, signal: "demo", eroeffnet_am: d, stand: r() < 0.6 ? "geschlossen" : "offen", geschlossen_am: new Date(t + 3600000 * (1 + r() * 20)).toISOString() });
      else if (k < 0.8) aktionen.push({ id: i, ablauf_id: a.id, nr, signal: "demo", erledigt_am: d, simuliert: false }); else vorschlaege.push({ id: i, ablauf_id: a.id, nr, quelle: "demo", erstellt_am: d }); }
    app._q = { netzVerlauf: { vorgaenge, aktionen, vorschlaege }, draehte: Object.entries(D1.entscheidungen || {}).map(([draht_id, v]) => ({ draht_id, entscheidung: v.entscheidung, stufe: v.stufe })), karte: {} };
  } else app._q = { karte: {} };
  flussAnlegen(app, () => JETZT);
  planspielStarten(h, app);
  window.dispatchEvent(new Event("resize"));
};
window.__messen = (ms) => new Promise((fertig) => {
  const gesehen = new WeakSet(); let flussDinge = 0, bilder = 0, saccaden = 0, max = 0, t0 = performance.now(), tl = t0, wegeBewegt = 0;
  const weg = document.querySelector(".ps1215 .fluss-weg"), off0 = weg ? getComputedStyle(weg).strokeDashoffset : null;
  const f = (t) => { const d = t - tl; tl = t; bilder++; if (d > 50) saccaden++; if (d > max) max = d;
    document.querySelectorAll(".ps1215 .fluss-ding").forEach((g) => { if (!gesehen.has(g)) { gesehen.add(g); flussDinge++; } });
    if (weg && getComputedStyle(weg).strokeDashoffset !== off0) wegeBewegt = 1;
    if (t - t0 < ms) requestAnimationFrame(f); else { const sek = (t - t0) / 1000; fertig({ sek: +sek.toFixed(1), flussProMinute: +(flussDinge / sek * 60).toFixed(1), pastillen: flussDinge, bilderJeSek: +(bilder / sek).toFixed(1), saccaden, maxBildMs: Math.round(max),
      fileDraht: document.querySelectorAll(".ps1215 .fluss-draht").length, fileFolge: document.querySelectorAll(".ps1215 .fluss-folge").length, fileSignal: document.querySelectorAll(".ps1215 .fluss-signal").length, fileFliessen: !!wegeBewegt,
      legende: (document.querySelector(".ps1215 .pl-fluss-leg") || {}).textContent || null, still: document.querySelector(".ps1215 .pl-svg").classList.contains("still") }); } };
  requestAnimationFrame(f);
});
`;

const c = await chromiumOeffnen(); if (!c.browser) { console.error("Chromium absent :", c.grund); process.exit(1); }
const skript = await buendeln(BUEHNE);
fs.mkdirSync(AUS, { recursive: true });
const bericht = {};
for (const [breite, hoehe] of [[390, 844], [1280, 900]]) for (const art of NUR_DIM ? ["daten"] : ["katalog", "daten", "reduced"]) {
  const ruhig = art === "reduced";
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: 1, reducedMotion: ruhig ? "reduce" : "no-preference", timezoneId: "Europe/Berlin" });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage(); const fehler = []; page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>:root{--fs-xs:.75rem;--fs-xxs:.6875rem}html,body{margin:0;background:#06141D}#platz{height:100vh}</style></head><body><div id="platz"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate((a) => window.__start(a === "reduced" ? "daten" : a), art);
  await page.waitForFunction(() => document.querySelector(".ps1215 .pl-svg") && document.querySelectorAll(".ps1215 .lichter circle").length > 0, null, { timeout: 60000 });
  await page.waitForTimeout(6000);
  const name = `${breite}-${art}`;
  if (NUR_DIM) {   // chaque dimension seule : ses fils/points restent vifs, toutes les autres en sourdine ; « Alle » : tout vif
    const DIMS = ["draht", "folge", "signal", "vorschlag", "vorgang", "erledigt", "aktion"];
    await page.evaluate(() => { const k = document.querySelector(".ps1215 .pl-fluss-kopf"); if (k && k.getAttribute("aria-expanded") === "false") k.click(); });
    const lage = () => page.evaluate(() => { const o = {}; for (const e of document.querySelectorAll(".ps1215 .fluss-weg, .ps1215 .fluss-ding")) { const k = e.dataset.dim, z = o[k] || (o[k] = { vif: 0, leise: 0 }); z[e.classList.contains("fluss-leise") ? "leise" : "vif"]++; } return o; });
    const ergebnis = {};
    const klick = (k) => page.evaluate((k) => document.querySelector(`.ps1215 .pl-fluss-dim[data-k="${k}"]`).click(), k);
    // les points : chaque point lancé pendant l'attente est noté (vif ou en sourdine) au moment où il naît
    await page.evaluate(() => { window.__neu = []; new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.classList && n.classList.contains("fluss-ding")) window.__neu.push(n); }).observe(document.querySelector(".ps1215 .fx"), { childList: true }); });
    for (const d of DIMS) { await klick("alle"); await klick(d); await page.evaluate(() => { window.__neu = []; }); await page.waitForTimeout(d === "draht" || d === "folge" || d === "signal" ? 300 : 30000);
      const l = await lage(); const neu = await page.evaluate(() => window.__neu.map((n) => [n.dataset.dim, n.classList.contains("fluss-leise")]));
      for (const [k, leise] of neu) { const z = l[k] || (l[k] = { vif: 0, leise: 0 }); z[leise ? "leise" : "vif"]++; } ergebnis[d] = { lage: l, ok: !!(l[d] && l[d].vif > 0) && Object.entries(l).every(([k, z]) => (k === d ? z.leise === 0 : z.vif === 0)) };
      if (d === "folge" || d === "vorgang") await page.screenshot({ path: path.join(AUS, `${breite}-dimension-${d}.png`) }); }
    await klick("alle"); await page.waitForTimeout(300); const a = await lage();
    ergebnis.alle = { lage: a, ok: Object.values(a).every((z) => z.leise === 0) };
    bericht[name] = { dimensionen: ergebnis, alleOk: Object.values(ergebnis).every((x) => x.ok), fehler }; console.log(name, JSON.stringify(bericht[name]).slice(0, 400)); await ctx.close(); continue;
  }
  const mess = page.evaluate((ms) => window.__messen(ms), SEK * 1000);
  if (!ruhig) for (let i = 0; i < 4; i++) { await page.screenshot({ path: path.join(AUS, `${name}-${i}.png`) }); await page.waitForTimeout(700); }
  else await page.screenshot({ path: path.join(AUS, `${name}.png`) });
  bericht[name] = { ...(await mess), fehler };
  if (art === "daten") {   // le sélecteur par dimension : on ouvre la légende si elle est pliée, puis on ne garde que « Folgen », puis « Vorgänge » en plus
    const zaehl = () => page.evaluate(() => { const v = (s) => [...document.querySelectorAll(s)].filter((x) => x.style.display !== "none").length; return { draht: v(".ps1215 .fluss-draht"), folge: v(".ps1215 .fluss-folge"), signal: v(".ps1215 .fluss-signal"), gedrueckt: [...document.querySelectorAll(".ps1215 .pl-fluss-dim[aria-pressed=true]")].map((b) => b.dataset.k) }; });
    await page.evaluate(() => { const k = document.querySelector(".ps1215 .pl-fluss-kopf"); if (k && k.getAttribute("aria-expanded") === "false") k.click(); });
    await page.waitForTimeout(300); await page.screenshot({ path: path.join(AUS, `${breite}-auswahl-alle.png`) }); const alle = await zaehl();
    await page.click('.ps1215 .pl-fluss-dim[data-k="folge"]'); await page.waitForTimeout(400); await page.screenshot({ path: path.join(AUS, `${breite}-auswahl-folgen.png`) }); const folgen = await zaehl();
    await page.click('.ps1215 .pl-fluss-dim[data-k="vorgang"]'); await page.waitForTimeout(6000); await page.screenshot({ path: path.join(AUS, `${breite}-auswahl-folgen-vorgaenge.png`) }); const zwei = await zaehl();
    await page.click('.ps1215 .pl-fluss-dim[data-k="alle"]'); await page.waitForTimeout(300); const wieder = await zaehl();
    bericht[name].auswahl = { alle, folgen, folgenUndVorgaenge: zwei, wiederAlle: wieder };
  }
  console.log(name, JSON.stringify(bericht[name]));
  await ctx.close();
}
await c.browser.close();
fs.writeFileSync(path.join(AUS, NUR_DIM ? "dimensionen.json" : "mesure.json"), JSON.stringify({ gen: GEN, sekunden: SEK, bericht }, null, 1) + "\n");
