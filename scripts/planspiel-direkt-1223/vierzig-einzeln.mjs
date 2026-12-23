// ============================================================
//  K11 · 23.12.2026 — QUARANTE OUVERTURES ET QUARANTE RETOURS, SANS SATURER LA MACHINE (banc local, base inventée).
//  vierzig.mjs ouvre 40 navigateurs d'un coup : 4 processeurs étalent les départs, et l'effet d'un décalage ne s'y voit pas.
//  Ici : 40 ouvertures l'une après l'autre, 8 × 5 retours du réseau ; chacun est une vraie trace, avec son propre tirage au sort.
//  Les 40 traces sont ensuite posées sur le même instant zéro : le pic dit est celui de 40 appareils à la même seconde.
//  Usage : node vierzig-einzeln.mjs <cles.tsv> <ausgabe.json>   (AN=clé,clé)
// ============================================================
import fs from "node:fs"; import path from "node:path";
const { zweiStarten } = await import(path.resolve(path.dirname(new URL(import.meta.url).pathname), "zwei.mjs"));
const [karte, aus] = process.argv.slice(2), warte = (ms) => new Promise((r) => setTimeout(r, ms)), sag = (...x) => console.log(new Date().toISOString().slice(11, 19), ...x);
const bank = await zweiStarten({ karte, an: (process.env.AN || "").split(",").filter(Boolean) }), G = [];
for (let i = 0; i < 5; i++) { const s = await bank.sitzung({ drole: "mitarbeiter", breite: 390, planspiel: false }), g = { s, l: null }; s.ctx.on("request", (r) => { if (g.l && /bank\.supabase\.co\/(rest|functions)/.test(r.url())) g.l.push([Date.now(), new URL(r.url()).pathname.replace("/rest/v1/", "")]); }); G.push(g); }
const dichte = (t, ms) => { t = t.slice().sort((a, b) => a - b); let j = 0, m = 0; t.forEach((x, i) => { while (x - t[j] >= ms) j++; m = Math.max(m, i - j + 1); }); return m; };
const sagen = (name, spuren, mehr = {}) => { const z = spuren.flat().map((x) => x[0]), sek = {}; for (const x of z) { const k = Math.floor(x / 1000); sek[k] = (sek[k] || 0) + 1; } const o = { name, spuren: spuren.length, jeGeraet: +(z.length / spuren.length).toFixed(1), einGeraet1s: Math.max(...spuren.map((s) => dichte(s.map((x) => x[0]), 1000))), spitze1s: dichte(z, 1000), spitze100ms: dichte(z, 100), jeSekunde: sek, ...mehr }; sag(JSON.stringify(o)); return { ...o, spuren }; };
const erg = [];
{ const g = G[0], sp = [], fertig = [];
  for (let i = 0; i < 40; i++) { await g.s.page.goto("about:blank"); await warte(300); g.l = []; const t = Date.now(); await g.s.page.goto(bank.APP + "/", { waitUntil: "commit" });
    await g.s.page.waitForFunction(() => document.body && /DIESE WOCHE/i.test(document.body.innerText), null, { timeout: 20000, polling: 50 }).then(() => fertig.push(Date.now() - t), () => fertig.push(null)); await warte(Math.max(0, 7500 - (Date.now() - t))); sp.push(g.l.map(([x, k]) => [x - t, k])); g.l = null; }
  const f = fertig.filter((x) => x != null).sort((a, b) => a - b); erg.push(sagen("ouverture", sp, { heuteDa: f.length, heuteMs: [f[0], f[Math.floor(f.length / 2)], f.at(-1)] })); }
{ const sp = []; await warte(5000);
  for (let r = 0; r < 8; r++) { await Promise.all(G.map((g) => g.s.netz.aus())); await warte(70000); const t = Date.now(); for (const g of G) g.l = []; await Promise.all(G.map((g) => g.s.netz.an())); await warte(22000); for (const g of G) { sp.push(g.l.map(([x, k]) => [x - t, k])); g.l = null; } }
  erg.push(sagen("retour70", sp)); }
fs.writeFileSync(aus, JSON.stringify(erg)); sag("FERTIG"); await bank.zu(); process.exit(0);
