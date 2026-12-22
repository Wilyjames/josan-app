// ============================================================
//  C2-PS-KONZEPT-T5 · 22.12.2026 — mission 3 : RELEVÉ dans la ville montée (vite local, requêtes hors 127.0.0.1 coupées, monde inventé).
//  Toutes les histoires que le lecteur de la ville (docs/planspiel-1215/plan/p5-spiel.js, PL.spiel) sait jouer, jouées avec la
//  Selbstständigkeit lue réglée à --stufe (défaut 4). Pour chaque histoire : ses pas, et ce qui arrête le mode « auto » :
//  pas gris (Lohn), pas « ohne Halt » (fonction sans profil), décision qui attend un humain (ent.art ≠ « allein »).
//  Usage : node scripts/planspiel-t5-trous-1222/releve.mjs [--stufe=4] [--alle=1]  → scratchpad (chemin --aus=<fichier.json>)
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
const HIER = path.dirname(new URL(import.meta.url).pathname), DEPOT = path.resolve(HIER, "../..");
const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const STUFE = Number(ARG.stufe) || 4, AUS = ARG.aus || path.join(HIER, `releve-stufe${STUFE}.json`);
const { paieAttrappe } = await import(path.join(DEPOT, "scripts/paie-attrappe/vite-plugin.mjs"));
const server = await createServer({ root: DEPOT, plugins: [paieAttrappe()], configFile: path.join(DEPOT, "vite.config.js"), server: { port: 0, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
await server.listen();
const basis = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch();
let out;
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: "Europe/Berlin", locale: "de-DE" });
  const page = await ctx.newPage(); const fehler = [];
  page.on("pageerror", (e) => fehler.push(e.message.slice(0, 200))); page.on("console", (m) => { if (m.type() === "error" && !/realtime|CHANNEL_ERROR|Failed to load resource|ERR_FAILED/.test(m.text())) fehler.push(`console: ${m.text().slice(0, 300)}`); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  await page.goto(`${basis}/scripts/planspiel-t5-trous-1222/szene/konzept.html?p=chefin&alle=1&stufe=${STUFE}${ARG.an ? `&an=${ARG.an}` : ""}`, { timeout: 180000 });
  await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 180000 });
  await page.click('[data-geste="planspiel-reiter-planspiel"]');
  await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 180000 });
  await page.waitForFunction(() => window.PL_APP && window.PL_APP.lesen, null, { timeout: 120000 }).catch(() => {}); await page.waitForTimeout(3000);
  out = await page.evaluate(() => {
    const PL = window.PL, A = PL.A, S = PL.spiel, M = PL.motor;
    const ken = [];
    for (const a of A.ablaeufe()) ken.push(["abl", a.id, a.name || a.id]);
    for (const k of (A.ketten ? A.ketten() : [])) ken.push(["kette", k.code, k.code]);
    for (const d of S.ausloeser()) ken.push(["dr", d.id, `${d.quelle}:${d.typ}→${d.nach || ""}`]);
    for (const e of (A.stadt().konzept.ereignisse || [])) ken.push(["ev", e.id, e.t || e.id]);
    for (const s of (A.signale ? A.signale() : [])) ken.push(["sig", s.typ, s.typ]);
    for (const z of (PL.Z && PL.Z.SZENARIEN) || []) ken.push(["sz", z.id, z.titel || z.id]);
    for (const p of PL.ids().filter((x) => /^prof\./.test(x)).map((x) => x.slice(5))) { ken.push(["profil", p, p]); ken.push(["ausfall", p, p]); }
    ken.push(["kreis", "", "Regelkreis"], ["stunde", "", "Weg der Stunde"], ["tour", "", "Rundgang"]);
    const diag = { url: location.search, spiel: typeof (window.PL_APP && window.PL_APP.spielAblaeufe), anzahl: A.ablaeufe().length, eigen: window.PL_APP ? Object.getOwnPropertyNames(window.PL_APP) : null, meisterWerte: window.PL_APP && window.PL_APP.werte ? window.PL_APP.werte["autopilot.meister"] : "keine werte", meisterEins: (() => { try { const e = M.eins("autopilot.meister"); return e ? { s: e.s, live: !!e.live } : null; } catch (x) { return String(x); } })(), netzVoll: (() => { try { return M.domStand("netz"); } catch (x) { return String(x); } })() };
    const netz = (() => { try { const n = M.domStand("netz"); return { stufe: n.stufe, art: n.art }; } catch (e) { return String(e); } })();
    const R = [];
    for (const [art, id, name] of ken) {
      const k = id ? `${art}:${id}` : art; let ok = false;
      try { ok = S.start(k, null, {}); } catch (e) { R.push({ k, art, name, fehler: String(e).slice(0, 120) }); continue; }
      const L = ok ? S.lauf() : null;
      if (!L) { R.push({ k, art, name, leer: true }); continue; }
      const sch = L.schritte.map((s) => ({ grau: !!s.grau, ohneHalt: !!s.gestrichelt && !s.ziel, ent: s.ent ? s.ent.art : null, nur: s.nur ?? null, wennNein: s.wennNein ?? null, titel: String(s.titel || "").slice(0, 80) }));
      R.push({ k, art, name: String(L.titel || name).slice(0, 100), n: sch.length, grau: sch.filter((s) => s.grau).length, ohneHalt: sch.filter((s) => s.ohneHalt).length,
        wartet: sch.filter((s) => s.ent && s.ent !== "allein").map((s) => s.ent), allein: sch.filter((s) => s.ent === "allein").length, titel: sch.map((s) => s.titel) });
      S.ende();
    }
    return { diag, netz, zahl: R.length, R };
  });
  out.fehler = fehler;
} finally { await browser.close(); await server.close(); }
fs.writeFileSync(AUS, JSON.stringify(out, null, 1));
const R = out.R, je = {};
for (const r of R) { const j = (je[r.art] = je[r.art] || { alle: 0, leer: 0, bisEnde: 0, wartet: 0, grau: 0, ohneHalt: 0 }); j.alle++; if (r.leer || r.fehler) { j.leer++; continue; } if (r.wartet.length) j.wartet++; else j.bisEnde++; if (r.grau) j.grau++; if (r.ohneHalt) j.ohneHalt++; }
console.log(JSON.stringify({ diag: out.diag, stufe: STUFE, netz: out.netz, fehler: out.fehler.length, je }, null, 1)); console.log("→", AUS);
