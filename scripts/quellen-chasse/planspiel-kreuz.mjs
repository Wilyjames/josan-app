#!/usr/bin/env node
// QUELLEN · vérification indépendante « 0 chiffre de daten.json à l'écran » (Planspiel 1215), DOM + canvas.
// Usage : node scripts/quellen-chasse/planspiel-kreuz.mjs <checkout-app> [--aus <dossier>] [--profil chefin] [--app-json <fichier>]
//  · sert <app>/src/modules/planspiel1215/host/planspiel.gen.js SEUL (aucun import) sur 127.0.0.1, réseau extérieur coupé ;
//  · démarre la ville en MODE APP (window.PL_APP présent) avec des lecteurs VIDES (pire cas : aucun lecteur réel n'a lu) —
//    ou l'objet --app-json ; clés de la ville : celles de l'objet ;
//  · fillText / strokeText de tous les canvas 2D interceptés (addInitScript) ; DOM : innerText + title + aria-label ;
//  · tournée : chaque question (FRAGEN), chaque lieu (PL.ids() → PL_SEITE.oeffne), chaque onglet visible ;
//  · liste interdite tirée de <app>/docs/planspiel-1215/daten.json (heures, pertes, écarts, basis/ende, ist_h ; offen ;
//    welt : name/kw/stand) et de zahlen-register.json (gold.anzeige) ; classe META (compteurs catalogue) rapportée à part.
// Sortie : <aus>/kreuz.json + kreuz.md (hors dépôt) ; code 1 (STRICT) si MÉTIER, GOLD, WELT, OFFEN ou ARTEFAKT est vu hors ERLAUBT
// (muster.mjs), 0 sinon, 2 si le banc n'a pas tourné. Les cas arbitrés restent dans le relevé, marqués « erlaubt ».
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { createRequire } from "node:module";
import { musterAus, erlaubt } from "./muster.mjs";

const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const APPDIR = path.resolve(process.argv[2] || ".");
const AUS = path.resolve(arg("--aus", fs.mkdtempSync(path.join(os.tmpdir(), "kreuz-"))));
const PROFIL = arg("--profil", "chefin");
const BREITE = Number(arg("--breite", "1440")); const HOEHE = BREITE <= 500 ? 760 : 900;
const AN = process.argv.includes("--an");   // fix:planspiel_keine_fakezahlen_1219 : PL_APP.lesen.ohneFakezahlen = true (host/leser.js)
const GEN = path.join(APPDIR, "src/modules/planspiel1215/host/planspiel.gen.js");
const DOCS = path.join(APPDIR, "docs/planspiel-1215");
if (!fs.existsSync(GEN)) { console.error(`pas de ${GEN}`); process.exit(2); }
fs.mkdirSync(AUS, { recursive: true });

// ---------------------------------------------------------------- la liste interdite (muster.mjs)
const MUSTER = musterAus(APPDIR);

// ---------------------------------------------------------------- la page
const APP_OBJ = arg("--app-json") ? JSON.parse(fs.readFileSync(arg("--app-json"), "utf8")) : { profil: PROFIL, leitung: ["chefin", "master"].includes(PROFIL), lesen: AN ? { ohneFakezahlen: true } : {} };
const SEITE = `<!doctype html><meta charset="utf-8"><title>kreuz</title><body><div id="w" style="width:100vw;height:100vh"></div>
<script type="module">import { planspielStarten, PS_CSS } from "/gen.js";
const s = document.createElement("style"); s.textContent = PS_CSS; document.head.appendChild(s);
window.__fehler = []; try { planspielStarten(document.getElementById("w"), ${JSON.stringify(APP_OBJ)}); } catch (e) { window.__fehler.push(String(e && e.stack || e)); }
</script>`;
const server = http.createServer((q, r) => {
  const u = q.url.split("?")[0];
  if (u === "/" || u === "/index.html") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(SEITE); }
  if (u === "/gen.js") { r.writeHead(200, { "content-type": "text/javascript" }); return r.end(fs.readFileSync(GEN)); }
  r.writeHead(404); r.end();
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const req = createRequire(path.join(APPDIR, "package.json"));
let chromium; try { ({ chromium } = req("playwright")); } catch { ({ chromium } = createRequire(import.meta.url)("playwright")); }
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: BREITE, height: HOEHE } });
const raus = [];
await page.route("**/*", (r) => { const h = new URL(r.request().url()).hostname; if (h === "127.0.0.1") return r.continue(); raus.push(r.request().url()); return r.abort(); });
const konsole = []; page.on("pageerror", (e) => konsole.push(String(e))); page.on("console", (m) => { if (m.type() === "error") konsole.push(m.text()); });
await page.addInitScript(() => {
  window.__canvas = [];
  const fang = (proto) => { for (const f of ["fillText", "strokeText"]) { const alt = proto[f]; proto[f] = function (t, ...r) { try { window.__canvas.push(String(t)); } catch {} return alt.call(this, t, ...r); }; } };
  fang(CanvasRenderingContext2D.prototype); if (typeof OffscreenCanvasRenderingContext2D !== "undefined") fang(OffscreenCanvasRenderingContext2D.prototype);
});
await page.goto(`http://127.0.0.1:${server.address().port}/`);
let bereit = true;
try { await page.waitForFunction(() => window.PL_BEREIT, null, { timeout: 120000 }); } catch { bereit = false; }
const funde = []; const stationen = [];
const sammeln = async (station) => {
  const { dom, canvas } = await page.evaluate(() => {
    const t = [document.body.innerText || ""];
    document.querySelectorAll("[title],[aria-label]").forEach((e) => { const a = e.getAttribute("title"); const b = e.getAttribute("aria-label"); if (a) t.push(a); if (b) t.push(b); });
    const c = window.__canvas.splice(0); return { dom: t.join("\n"), canvas: c };
  });
  stationen.push(station);
  for (const [quelle, texte] of [["DOM", dom.split("\n")], ["CANVAS", canvas]]) for (const z of texte) for (const m of MUSTER) if (m.re.test(z)) funde.push({ station, quelle, klasse: m.klasse, wert: m.wert, text: z.trim().slice(0, 200) });
};
if (bereit) {
  await page.waitForTimeout(1500); await sammeln("start");
  const fragen = await page.evaluate(() => { try { return [...document.querySelectorAll("[data-frage]")].map((e) => e.getAttribute("data-frage")); } catch { return []; } });
  for (const f of [...new Set(["ueberblick", "laeuft", "platz", "wenn", "baustellen", ...fragen])]) {
    await page.evaluate((x) => { try { window.PL_SEITE && window.PL_SEITE.frage && window.PL_SEITE.frage(x); } catch {} }, f); await page.waitForTimeout(150); await sammeln(`frage:${f}`);
  }
  const ids = await page.evaluate(() => { try { return window.PL.ids(); } catch { return []; } });
  for (const id of ids) { await page.evaluate((x) => { try { window.PL_SEITE.oeffne(x); } catch {} }, id); await page.waitForTimeout(60); await sammeln(`ort:${id}`); }
  // les histoires, LUES telles que le lecteur les reçoit (PL.spiel.geschichte), y compris celles sans bouton à l'écran
  const kenn = await page.evaluate(() => { const P = window.PL; const ids = (P && P.ids ? P.ids() : []);
    const k = ["kreis", "stunde", "tour", ...ids.filter((i) => /^prof\./.test(i)).flatMap((i) => [`profil:${i.slice(5)}`, `ausfall:${i.slice(5)}`])];
    try { for (const a of (P.A.ablaeufe() || [])) if (a && a.id) k.push(`abl:${a.id}`); } catch {}
    try { for (const g of (P.A.signale() || [])) if (g && g.typ) k.push(`sig:${g.typ}`); } catch {}
    return k; });
  for (const k of kenn) {
    const g = await page.evaluate((x) => { try { const r = window.PL.spiel.geschichte(x); if (!r) return []; const t = []; (function w(o) { if (typeof o === "string") t.push(o); else if (Array.isArray(o)) o.forEach(w); else if (o && typeof o === "object") Object.values(o).forEach(w); })(r); return t; } catch (e) { return []; } }, k);
    stationen.push(`geschichte:${k}`);
    for (const z of g) for (const m of MUSTER) if (m.re.test(z)) funde.push({ station: `geschichte:${k}`, quelle: "GESCHICHTE", klasse: m.klasse, wert: m.wert, text: z.trim().slice(0, 200) });
  }
  const reiter = await page.$$("[data-reiter], [role=tab]");
  for (const r of reiter) { try { await r.click({ timeout: 2000 }); await page.waitForTimeout(150); await sammeln(`reiter:${await r.innerText()}`); } catch { /* invisible */ } }
}
const fehler = await page.evaluate(() => window.__fehler || []).catch(() => []);
await browser.close(); server.close();
for (const f of funde) if (erlaubt(f)) f.erlaubt = true;
const zaehle = (k) => funde.filter((f) => f.klasse === k && !f.erlaubt).length;
const ROT = ["METIER", "GOLD", "WELT", "OFFEN", "ARTEFAKT"];
const ergebnis = { app: APPDIR, profil: PROFIL, bereit, stationen: stationen.length, muster: MUSTER.map(({ klasse, wert }) => ({ klasse, wert })), raus, konsole: konsole.slice(0, 20), fehler,
  zaehler: Object.fromEntries([...ROT, "META"].map((k) => [k, zaehle(k)])), funde };
fs.writeFileSync(path.join(AUS, "kreuz.json"), JSON.stringify(ergebnis, null, 1));
const einmal = new Map(); for (const f of funde) { const k = `${f.klasse}|${f.quelle}|${f.wert}|${f.text}`; if (!einmal.has(k)) einmal.set(k, { ...f, stationen: [] }); einmal.get(k).stationen.push(f.station); }
const md = [`# Kreuz Planspiel — ${APPDIR}`, "", `Profil ${PROFIL} · ${BREITE} px · clé ${AN ? "AN" : "AUS"} · lecteurs ${arg("--app-json") ? "fournis" : "VIDES (pire cas)"} · prête : ${bereit} · ${stationen.length} stations · requêtes sortantes ${raus.length} · erreurs ${konsole.length + fehler.length}`, "",
  `| Classe | Trouvés |`, `|---|---|`, ...Object.entries(ergebnis.zaehler).map(([k, v]) => `| ${k} | ${v} |`), "", "## Trouvailles (dédoublonnées)", "",
  ...[...einmal.values()].map((f) => `- **${f.klasse}** ${f.quelle} « ${f.wert} » — ${f.text.replace(/\|/g, "/")} (${f.stationen.length} stations, ex. ${f.stationen[0]})`)];
fs.writeFileSync(path.join(AUS, "kreuz.md"), md.join("\n") + "\n");
console.log(md.slice(0, 12).join("\n")); console.log(`→ ${AUS}/kreuz.md`);
process.exit(!bereit ? 2 : ROT.some((k) => zaehle(k) > 0) ? 1 : 0);
