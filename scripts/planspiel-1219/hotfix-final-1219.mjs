// ============================================================
//  PLANSPIEL-2 · 19.12.2026 — BANC DE FUSION « hotfix-planspiel-final » (ordre COORD 06:36) : sur l'arbre FUSIONNÉ
//  (Klickzonen 39289e771c + ROUGES + PLANSPIEL keine-fakezahlen), scène de l'audit (carte prod ist-prod-1219-0050 + clés AN) :
//   ① clic : klick-1219 (clé intérieurs AUS) → 48/48, voisin 0, maisons volées 0, à 390 et 1280 ;
//   ② la ville (sans intérieur ouvert) : 0 « Kopie », 0 « Baustelle A/B », 0 « (erfunden) », 0 « [object Object] » ;
//   ③ chaque intérieur (un élément par domaine de la table zuordnung, ouvert par PL_APP.innen.oeffnen, clés AN) : 0 « Kopie »,
//      0 « Baustelle A/B », 0 « [object Object] », 0 « 0 laufend » ; « (erfunden) » y vient des DONNÉES du banc (noms
//      inventés de la scène) : compté à part, avec la preuve statique qu'aucun texte « erfunden » n'est écrit dans le code
//      des intérieurs (lesen/innen/**, hors bancs).
//  Usage : node scripts/planspiel-1219/hotfix-final-1219.mjs [--an=clé1,clé2] [--breiten=390,1280] [--profile=chefin,einsatzleiter]
//  Sortie 0 si tout est vert, 1 sinon. Défaut --an : les clés des intérieurs + fix:planspiel_null_1218,
//  fix:planspiel_laufend_null_1219, fix:planspiel_texte_1219, fix:planspiel_gesten_null_1219, fix:planspiel_keine_fakezahlen_1219
//  (COORD 06:47 : avec keine_fakezahlen AN, « (erfunden) » ne doit apparaître NULLE PART, intérieurs compris → ROUGE).
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const BREITEN = (typeof ARG.breiten === "string" ? ARG.breiten : "390,1280").split(",").map(Number);
const PROFILE = (typeof ARG.profile === "string" ? ARG.profile : "chefin,einsatzleiter").split(",");
const AN = (typeof ARG.an === "string" ? ARG.an : "fix:planspiel_null_1218,fix:planspiel_laufend_null_1219,fix:planspiel_texte_1219,fix:planspiel_gesten_null_1219,fix:planspiel_keine_fakezahlen_1219").split(",").filter(Boolean);
const DEMO = /\bKopie\b|\bBaustelle [AB]\b/;
const OBJ = /\[object Object\]/;
const NULL_LAUFEND = /(^|[^\d])0\s*(laufend|Abläufe laufen)/i;
const ERFUNDEN = /\(erfunden\)/;
let rot = 0;
const sag = (ok, t) => { if (!ok) rot += 1; console.log(`${ok ? "OK  " : "ROT "} ${t}`); };

// ① clic
const k = execFileSync("node", [path.join(W, "scripts/planspiel-1219/klick-1219.mjs")], { cwd: W, encoding: "utf8", maxBuffer: 1 << 26 }).split("\n").filter((z) => z.startsWith("=="));
for (const b of [390, 1280]) {
  const z = k.find((x) => x.startsWith(`== ${b} :`)) || "", v = k.find((x) => x.startsWith(`== ${b} · maisons`)) || "";
  sag(/ok 48 · voisin 0 · rien 0/.test(z) && /VOLÉ par un lieu 0/.test(v), `① clic ${b} : ${z.replace(/^== /, "")} | ${v.replace(/^== \d+ · /, "")}`);
}
// preuve statique : aucun « erfunden » écrit dans le code des intérieurs
const innenDir = path.join(W, "src/modules/planspiel1215/lesen/innen");
const statisch = [];
const lauf = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (f.name !== "__tests__") lauf(p); } else if (/\.(js|jsx)$/.test(f.name) && /erfunden/.test(fs.readFileSync(p, "utf8"))) statisch.push(path.relative(W, p)); } };
lauf(innenDir);
sag(statisch.length === 0, `③ code des intérieurs sans « erfunden » : ${statisch.length ? statisch.join(", ") : "aucun fichier"}`);

const TABELLE = JSON.parse(fs.readFileSync(path.join(innenDir, "zuordnung.gen.json"), "utf8")).elemente;
const JE_DOMAENE = {};
for (const [id, z] of Object.entries(TABELLE)) if (z && z.domaene && !z.keinInneres && !JE_DOMAENE[z.domaene]) JE_DOMAENE[z.domaene] = id;

const server = await createServer({ root: W, configFile: path.join(W, "vite.config.js"), server: { port: 0, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
await server.listen();
const basis = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch();
try {
  for (const breite of BREITEN) for (const p of PROFILE) {
    const page = await (await browser.newContext({ viewport: { width: breite, height: breite <= 414 ? 844 : 900 }, timezoneId: "Europe/Berlin", locale: "de-DE" })).newPage();
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
    await page.goto(`${basis}/scripts/planspiel-1219/szene/visuel.html?p=${p}&innen=1&an=${encodeURIComponent(AN.join(","))}`, { timeout: 180000 });
    await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 180000 });
    await page.click('[data-geste="planspiel-reiter-planspiel"]');
    await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 180000 });
    await page.waitForFunction(() => !!(window.PL_APP && window.PL_APP.innen), null, { timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const sicht = () => page.evaluate(() => {
      const zu = (el) => { for (let e = el; e && e.nodeType === 1; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) === 0) return false; } return true; };
      const svg = [...document.querySelectorAll(".ps1215 svg text, .ps1215 svg tspan")].filter(zu).map((t) => t.textContent).join("\n");
      return `${(document.querySelector(".ps1215") || document.body).innerText}\n${svg}`;
    });
    const stadt = (await sicht()).split("\n");
    const sz = (re) => [...new Set(stadt.filter((z) => re.test(z)))];
    for (const [name, re] of [["Kopie / Baustelle A/B", DEMO], ["(erfunden)", ERFUNDEN], ["[object Object]", OBJ]]) { const t = sz(re); sag(t.length === 0, `② ville ${breite} ${p} : ${name} ${t.length}${t.length ? " — " + t.slice(0, 3).join(" | ") : ""}`); }
    const befund = { DEMO: [], OBJ: [], NULL: [], ERF: 0, offen: 0, zu: [] };
    for (const [dom, id] of Object.entries(JE_DOMAENE)) {
      const ok = await page.evaluate((id) => { const pl = document.querySelector(".ps1215 .pl"); if (!pl || !window.PL_APP || !window.PL_APP.innen) return false; for (const s of pl.querySelectorAll(":scope > .pl-innen")) s.remove();
        const el = document.createElement("section"); el.className = "pl-innen"; pl.appendChild(el); pl.setAttribute("data-innen", "");
        try { window.PL_APP.innen.oeffnen(el, id, { kw: window.PL.bauWoche ? window.PL.bauWoche() : null, titel: window.PL.info(id) ? window.PL.info(id).name : null, zu: () => { el.remove(); pl.removeAttribute("data-innen"); } }); return true; } catch { return false; } }, id);
      const da = ok && await page.waitForFunction(() => { const s = document.querySelector(".ps1215 .pl-innen .pli"); if (!s) return false; if (s.querySelector(".pi-innen")) return true; const st = s.querySelector(".pli-stand"); return !!st && !/Wird gelesen/.test(st.textContent); }, null, { timeout: 20000 }).then(() => true, () => false);
      if (!da) { befund.zu.push(dom); continue; }
      befund.offen += 1;
      await page.waitForTimeout(300);
      const t = await page.evaluate(() => (document.querySelector(".ps1215 .pl-innen") || {}).innerText || "");
      const zl = t.split("\n");
      for (const z of zl) { if (DEMO.test(z)) befund.DEMO.push(`${dom}: ${z.slice(0, 60)}`); if (OBJ.test(z)) befund.OBJ.push(`${dom}: ${z.slice(0, 60)}`); if (ERFUNDEN.test(z)) befund.ERF += 1; }
      // « 0 laufend » : la case « Abläufe laufen » à 0, ou une ligne « 0 laufend »
      const nullLauf = await page.evaluate(() => [...document.querySelectorAll(".ps1215 .pl-innen .pi-zahl")].filter((d) => /laufen/i.test(d.textContent) && /^\s*0\s*$/.test((d.querySelector("b") || {}).textContent || "")).length);
      if (nullLauf) befund.NULL.push(`${dom}: case « Abläufe laufen » = 0`);
      for (const z of zl) if (NULL_LAUFEND.test(z)) befund.NULL.push(`${dom}: ${z.slice(0, 60)}`);
      await page.evaluate(() => { const pl = document.querySelector(".ps1215 .pl"); for (const s of pl.querySelectorAll(":scope > .pl-innen")) s.remove(); pl.removeAttribute("data-innen"); });
    }
    sag(befund.offen > 0, `③ intérieurs ${breite} ${p} : ${befund.offen} ouverts / ${Object.keys(JE_DOMAENE).length} domaines${befund.zu.length ? ` (non ouverts : ${befund.zu.join(", ")})` : ""}`);
    sag(befund.DEMO.length === 0, `③ intérieurs ${breite} ${p} : Kopie / Baustelle A/B ${befund.DEMO.length}${befund.DEMO.length ? " — " + befund.DEMO.slice(0, 3).join(" | ") : ""}`);
    sag(befund.OBJ.length === 0, `③ intérieurs ${breite} ${p} : [object Object] ${befund.OBJ.length}${befund.OBJ.length ? " — " + befund.OBJ.slice(0, 3).join(" | ") : ""}`);
    sag(befund.NULL.length === 0, `③ intérieurs ${breite} ${p} : « 0 laufend » ${befund.NULL.length}${befund.NULL.length ? " — " + [...new Set(befund.NULL)].slice(0, 4).join(" | ") : ""}`);
    if (AN.includes("fix:planspiel_keine_fakezahlen_1219")) sag(befund.ERF === 0, `③ intérieurs ${breite} ${p} : « (erfunden) » ${befund.ERF} (keine_fakezahlen AN : 0 attendu)`);
    else console.log(`INFO ③ intérieurs ${breite} ${p} : « (erfunden) » ${befund.ERF} ligne(s) — noms inventés des données de la scène (keine_fakezahlen AUS)`);
    await page.context().close();
  }
} finally { await browser.close(); await server.close(); }
console.log(rot ? `== ROUGE : ${rot} point(s)` : "== VERT");
process.exit(rot ? 1 : 0);
