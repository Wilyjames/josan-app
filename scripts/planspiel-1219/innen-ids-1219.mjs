// ============================================================
//  PLANSPIEL-2 · 19.12.2026 — BANC « AUCUN ID TECHNIQUE VISIBLE » dans les intérieurs (ordre COORD 08:59, après VERDICTS-CLES).
//  Les 6 domaines du relevé CSS (Kraftstoff, Fuhrpark, Material, Unterkunft, Fahrgemeinschaft, Anträge), ouverts par
//  PL_APP.innen.oeffnen, la couche des intérieurs + fix:planspiel_texte_1219 AN (scène ?innen=1&an=…), tous les <details> ouverts.
//  Rouge si le texte visible porte : une clé de source « uebersicht: … », un id d'élément « bed.x / abl.x », un nom de clé
//  « fix:… », un mot snake_case, « (Innen) », « [object Object] ». Profils chefin + einsatzleiter, 390 et 1280.
//  N'est PAS lancé clé AUS : AUS reste l'octet d'hier (COORD). Lecture seule, aucun fichier écrit.
//  node scripts/planspiel-1219/innen-ids-1219.mjs
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEPOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ELEMENTE = { kraftstoff: "bed.kraftstoff", fuhrpark: "abl.fahrzeug_schaden", material: "bed.material", unterkunft: "bed.unterkunft", fahrgemeinschaft: "bed.fahrt", antraege: "abl.auslagen" };
const PROFILE = ["chefin", "einsatzleiter"], BREITEN = [390, 1280];
const AN = ["fix:planspiel_texte_1219"];
const MUSTER = [
  ["clé de source", /(^|\n)\s*[a-z][a-zA-Z]*: nicht gelesen/],
  ["id d'élément", /\b(bed|abl|prof|bs|bau|geb|sig|ges)\.[a-z0-9_]+/],
  ["nom de clé", /\b(fix|planspiel|concept|v2audit|kvs):[a-z0-9_]+/],
  ["snake_case", /\b[a-z]+_[a-z0-9_]+\b/],
  ["(Innen)", /\(Innen\)/],
  ["[object Object]", /\[object Object\]/],
];
let rot = 0, ok = 0;
const sag = (b, m) => { if (b) ok++; else rot++; console.log(`${b ? "OK " : "ROT"} ${m}`); };

const server = await createServer({ root: DEPOT, configFile: path.join(DEPOT, "vite.config.js"), server: { port: 0, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
await server.listen();
const basis = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch();
try {
  for (const p of PROFILE) for (const breite of BREITEN) {
    const ctx = await browser.newContext({ viewport: { width: breite, height: 844 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
    const page = await ctx.newPage(); const fehler = [];
    page.on("pageerror", (e) => fehler.push(e.message.slice(0, 160)));
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
    await page.goto(`${basis}/scripts/planspiel-1219/szene/visuel.html?p=${p}&innen=1&an=${AN.join(",")}`, { timeout: 180000 });
    await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 180000 });
    await page.click('[data-geste="planspiel-reiter-planspiel"]');
    await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 180000 });
    await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.innen), null, { timeout: 30000 });
    for (const [d, id] of Object.entries(ELEMENTE)) {
      const text = await page.evaluate(async (id) => {
        document.querySelectorAll(".ps1215 .pl-innen").forEach((x) => x.remove());
        const pl = document.querySelector(".ps1215 .pl"), el = document.createElement("section"); el.className = "pl-innen"; pl.appendChild(el); pl.setAttribute("data-innen", "");
        window.PL_APP.innen.oeffnen(el, id, { kw: window.PL.bauWoche ? window.PL.bauWoche() : null, titel: window.PL.info(id) ? window.PL.info(id).name : null, zu: () => {} });
        for (let i = 0; i < 100 && !el.querySelector(".pi-innen"); i++) await new Promise((r) => setTimeout(r, 100));
        if (!el.querySelector(".pi-innen")) return null;
        for (let n = 0; n < 4; n++) { el.querySelectorAll("details").forEach((x) => (x.open = true)); await new Promise((r) => setTimeout(r, 100)); }
        return el.innerText;
      }, id);
      if (text == null) { sag(false, `${d} ${p} ${breite} : intérieur non ouvert (${id})`); continue; }
      const treffer = MUSTER.map(([n, re]) => { const m = text.match(re); return m ? `${n} « ${m[0].trim()} »` : null; }).filter(Boolean);
      sag(treffer.length === 0, `${d} ${p} ${breite} : ids techniques visibles ${treffer.length}${treffer.length ? " — " + treffer.join(" | ") : ""}`);
    }
    sag(fehler.length === 0, `${p} ${breite} : erreurs de page ${fehler.length}${fehler.length ? " — " + fehler[0] : ""}`);
    await ctx.close();
  }
} finally { await browser.close(); await server.close(); }
console.log(`\n${rot ? "ROUGE" : "VERT"} : ${ok} OK, ${rot} ROT (clé AN : ${AN.join(", ")} + couche des intérieurs)`);
process.exit(rot ? 1 : 0);
