// ============================================================
//  C2-PLANSPIEL-FLUX-2 (21.12.2026, compte 2) — la VRAIE ville du Planspiel, relevée dans Chromium.
//  Build de prod local + monde de banc PGlite (scripts/r33/boot-bank/welt.mjs, données INVENTÉES) + double PostgREST.
//  read_from = celui du monde + les clés « an » de la prod (--cles, copie de docs/plan-1217/CLES-AN-PROD.txt du bus) + les
//  fiches docs/schalter « Empfehlung: an » des 17.–21.12. La clé de ce lot (fix:planspiel_flux_lesen_1221) : --an → « an »,
//  sinon absente (AUS, l'état de prod).
//  Relève : les boutons de dimension de la légende des flux (« nicht gelesen » ou un nombre), la ligne Netz-Verlauf,
//  PL_APP.fluss, et les panneaux du haut qui se recouvrent (rectangles visibles qui se coupent).
//  node src/modules/planspiel1215/__tests__/flux2-1221/flux2-app.mjs --dist <dist> --cles <liste> [--an] [--aus <dir>]
//    [--breiten 390,1280] [--rollen chefin] [--praefix vorher]
//  Aucun réseau hors 127.0.0.1 ; aucun vrai nom, aucun montant. Une ligne « ERGEBNIS {json} ».
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const AN = process.argv.includes("--an");
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = path.resolve(arg("dist", "dist"));
const AUS = arg("aus", null) ? path.resolve(arg("aus")) : null;
const PRAEFIX = arg("praefix", AN ? "nachher" : "vorher");
const BREITEN = String(arg("breiten", "390,1280")).split(",").map(Number);
const ROLLEN = String(arg("rollen", "chefin")).split(",");
const EIGEN = "fix:planspiel_flux_lesen_1221";
// --langsam rpc:ms[,rpc:ms] : une lecture d'APRÈS les sources retardée (téléphone lent) — la ville tourne déjà, appDatenLaden n'est pas fini
const LANGSAM = new Map(String(arg("langsam", "")).split(",").filter(Boolean).map((z) => { const [n, ms] = z.split(":"); return [n, Number(ms) || 0]; }));
const DEPOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../../../..");
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf", ".mjs": "text/javascript" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });

// les fiches « Empfehlung: an » des 17.–21.12 (docs/schalter/*-1217.md … *-1221.md) : la clé du titre « # <clé> — … »
function fichenAn() {
  const D = path.join(DEPOT, "docs/schalter"), out = [];
  for (const f of fs.readdirSync(D)) {
    if (!/-12(1[7-9]|2[01])\.md$/.test(f)) continue;
    const t = fs.readFileSync(path.join(D, f), "utf8"), m = /^#\s+`?([a-z0-9_.]+:[a-z0-9_.]+|[a-z0-9_]+\.[a-z0-9_.]+)`?/m.exec(t);
    if (m && /Empfehlung[^\n]{0,8}\**\s*:?\s*\**\s*an\b|## (Pose — )?Empfehlung\s*\n+\s*\**\s*an\b/i.test(t)) out.push(m[1]);
  }
  return out;
}
const cles = [...fs.readFileSync(path.resolve(arg("cles")), "utf8").split("\n").map((z) => z.trim()).filter((z) => z && !z.startsWith("#")), ...fichenAn()];
const rf = ((await db.query("select value from public.app_config where key = 'read_from'")).rows[0] || {}).value || {};
const neu = { ...rf };
for (const k of cles) if (k !== EIGEN) neu[k] = "an";
if (AN) neu[EIGEN] = "an"; else delete neu[EIGEN];
await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(neu)]);
console.error(`[read_from] ${Object.keys(neu).length} clés (${cles.length} AN) ; ${EIGEN} = ${neu[EIGEN] || "absente"}`);

const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });

/** Dans la page : la légende des flux, PL_APP.fluss, et les panneaux du haut qui se recouvrent. */
const MESSEN = () => {
  const sicht = (e) => { if (!e || !e.getClientRects().length) return false; const s = getComputedStyle(e); return s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0.05; };
  const kurz = (s) => String(s || "").replace(/\s+/g, " ").trim().slice(0, 90);
  const leg = document.querySelector(".pl-fluss-leg, [data-fluss-leg]");
  const knoepfe = [...document.querySelectorAll(".pl-fluss-dim")].map((b) => ({ dim: b.dataset.k, text: kurz(b.textContent), sicht: sicht(b) }));
  const A = window.PL_APP || null; let F = null; try { F = A && A.fluss; } catch (e) { F = "wirft: " + e.message; }
  const fluss = F && typeof F === "object" ? { netz: F.netz ? F.netz.ereignisse.length : null, draehte: F.draehte ? F.draehte.lebend : null, folgen: F.katalog ? F.katalog.folgen.length : null, signale: F.katalog ? F.katalog.signale.length : null } : F;
  const q = A && A._q; const quellen = q ? { netzVerlauf: q.netzVerlauf == null ? null : q.netzVerlauf.fehler ? "fehler: " + kurz(q.netzVerlauf.fehler) : "gelesen", draehte: Array.isArray(q.draehte) ? q.draehte.length : q.draehte === undefined ? "undefined" : kurz(JSON.stringify(q.draehte)) } : null;
  // les panneaux de la ville : tout bloc VISIBLE à fond plein (position absolute/fixed/sticky, ou enfant direct de l'en-tête
  //  .pl-kopf), hors carte (svg) et hors grands conteneurs ; deux panneaux qui ne s'emboîtent pas ne doivent pas se couper
  const wurzel = document.querySelector(".ps1215") || document.body;
  const r = (e) => e.getBoundingClientRect();
  const fond = (e) => { const s = getComputedStyle(e), m = /rgba?\(([^)]+)\)/.exec(s.backgroundColor), al = m ? (m[1].split(",")[3] === undefined ? 1 : Number(m[1].split(",")[3])) : 0; return al > 0.3 || (s.backdropFilter && s.backdropFilter !== "none"); };
  const kopf = wurzel.querySelector(".pl-kopf");
  const kand = [...wurzel.querySelectorAll("*")].filter((e) => { if (!sicht(e) || e.closest("svg") || e.closest(".pl-karte")) return false; const p = getComputedStyle(e).position; const imKopf = kopf && e.parentElement === kopf;
    if (!imKopf && p !== "absolute" && p !== "fixed" && p !== "sticky") return false; if (!imKopf && !fond(e)) return false; const b = r(e); return b.width > 40 && b.height > 16 && b.width * b.height < innerWidth * innerHeight * 0.5 && b.bottom > 0 && b.top < innerHeight; });
  const flEl = document.querySelector(".pl-fluss-leg"); if (flEl && sicht(flEl) && !kand.includes(flEl) && !flEl.closest(".pl-zeichen")) kand.push(flEl);
  const aussen = kand.filter((e) => !kand.some((o) => o !== e && o.contains(e)));
  const name = (e) => (String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className).trim().split(/\s+/)[0] || e.tagName.toLowerCase()) + " «" + kurz(e.textContent).slice(0, 28) + "»";
  const panels = aussen.map((e) => { const b = r(e); return { name: name(e), x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) }; });
  const ueber = [];
  for (let i = 0; i < panels.length; i++) for (let j = i + 1; j < panels.length; j++) { const a = panels[i], b = panels[j];
    const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    if (w > 2 && h > 2) ueber.push(`${a.name} ⟂ ${b.name} (${w}×${h})`); }
  const imTiroir = !!(flEl && flEl.closest(".pl-zeichen"));
  return { imTiroir, stand: (document.querySelector(".pl-fluss-stand") || {}).textContent || null, legende: leg ? kurz(leg.textContent) : null, knoepfe, fluss, quellen, panels, ueber, ng: (document.body.innerText.match(/nicht gelesen/g) || []).length };
};

async function profil(drole) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const out = {};
  for (const breite of BREITEN) {
    const tel = breite < 600;
    const ctx = await browser.newContext({ viewport: { width: breite, height: tel ? 844 : 900 }, serviceWorkers: "block", deviceScaleFactor: 1, isMobile: tel, hasTouch: tel, timezoneId: process.env.TZ_BANC || "Europe/Berlin", locale: "de-DE" });
    const page = await ctx.newPage();
    const fehler = []; const fremd = []; const antworten = []; const rufe = [];
    page.on("pageerror", (e) => fehler.push(String(e && e.message).slice(0, 160)));
    await ctx.routeWebSocket(/.*/, (ws) => {
      ws.onMessage((roh) => {
        let m; try { m = JSON.parse(String(roh)); } catch { return; }
        const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
        const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
        if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
        else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
      });
    });
    let imFlug = 0, letzte = performance.now();
    await ctx.route("**/*", async (route) => {
      const rq = route.request(); const url = rq.url();
      if (url.startsWith(APP.slice(0, -1))) { letzte = performance.now(); return route.continue(); }
      if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
      imFlug++;
      const rpc = (/\/rpc\/([a-z0-9_]+)/.exec(url) || [])[1]; if (rpc) rufe.push(rpc);
      if (rpc && LANGSAM.has(rpc)) await warten(LANGSAM.get(rpc));
      let a;
      try { a = await rest.behandeln({ method: rq.method(), url, headers: rq.headers(), body: rq.postData() }); }
      catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
      if (/rpc\//.test(url) && a.status >= 400) antworten.push(`${a.status} ${url.replace(FAKE, "").slice(0, 80)} ${String(a.body).slice(0, 100)}`);
      await route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }).catch(() => {});
      imFlug--; letzte = performance.now();
    });
    const ruhe = async (stille = 1500, max = 30000) => { const ende = performance.now() + max; await warten(200);
      while (performance.now() < ende) { if (!imFlug && performance.now() - letzte > stille) return; await warten(50); } };
    await page.goto(APP + "mein_zwilling", { waitUntil: "domcontentloaded" });
    await page.waitForSelector("input[type=email]", { timeout: 120000 });
    await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
    await page.fill("input[type=email]", konto.email);
    await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot"), null, { timeout: 120000 })
      .catch(async (e) => { if (AUS) await page.screenshot({ path: path.join(AUS, `login-${drole}-${breite}.png`) }); console.error("[login] " + (await page.evaluate(() => document.body.innerText.slice(0, 400)))); throw e; });
    await ruhe(3000, 60000);
    if (!(await page.evaluate(() => location.pathname.startsWith("/mein_zwilling")))) await page.evaluate(() => { history.pushState({ josanOrt: "/mein_zwilling" }, "", "/mein_zwilling"); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/mein_zwilling" } })); });
    await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 60000 });
    await page.click('[data-geste="planspiel-reiter-planspiel"]');
    await page.waitForSelector(".ps1215 .pl-svg", { timeout: 120000 });
    if (LANGSAM.size) await warten(Number(arg("warten-ms", 5000)));   // lecture retardée en vol : on relève PENDANT qu'elle court
    else { await ruhe(2000, 60000); await warten(Number(arg("warten-ms", 5000))); }
    const start = await page.$(".pl-start:not([hidden]) .pl-zu"); if (start) { await start.click().catch(() => {}); await warten(400); }
    await page.evaluate(() => { const e = document.querySelector(".ps1215"); if (e) e.scrollIntoView({ block: "start" }); }); await warten(800);
    const m = await page.evaluate(MESSEN);
    // le tiroir « Zeichen » ouvert (là où la légende des flux est rangée, clé AN) : il ne doit couper aucun panneau non plus
    if (AUS) { fs.mkdirSync(AUS, { recursive: true }); await page.screenshot({ path: path.join(AUS, `${PRAEFIX}-${drole}-${breite}.png`) }); }
    const zs = await page.$(".pl-zeichen > summary"); if (zs) { await zs.click().catch(() => {}); await warten(1200); m.offen = await page.evaluate(MESSEN); if (AUS) await page.screenshot({ path: path.join(AUS, `${PRAEFIX}-${drole}-${breite}-zeichen.png`) }); }
    m.fehler = fehler; m.fremd = fremd.length; m.rufe = rufe; m.rpcFehler = antworten.slice(0, 20);
    out[breite] = m;
    await ctx.close();
    console.error(`[${drole} ${breite}] ${m.knoepfe.map((k) => k.text).join(" | ")} · ${m.ueber.length} recouvrements`);
  }
  return out;
}

const aus = {};
for (const r of ROLLEN) aus[r] = await profil(r);
await browser.close(); server.close();
console.log("ERGEBNIS " + JSON.stringify({ an: AN, profile: aus }));
process.exit(0);
