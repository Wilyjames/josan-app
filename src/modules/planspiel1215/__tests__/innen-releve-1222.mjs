// C2-PS-INNEN-W3 · 22.12.2026 — LE RELEVÉ : chaque lieu de la ville, chaque profil, dans la vraie app montée (monde PGlite INVENTÉ, aucun réseau hors
// 127.0.0.1) : un bâtiment dessiné, une liste, une autre vue, ou rien ? Et dans chaque bâtiment : pièces au stand non lu, objets bloqués sans geste,
// documents reçus sans lien. Aucune écriture en base depuis la ville.
//   node src/modules/planspiel1215/__tests__/innen-releve-1222.mjs --dist <dist> --cles <CLES-AN-PROD.txt> [--rollen chefin,…] [--breiten 1440,390]
//     [--oeffnen] (dessine aussi chaque lieu) [--bilder <dir>] [--json <fichier>]
import fs from "node:fs";
import http from "node:http";
import path from "node:path"; import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../../scripts/r33/boot-bank/pgrest.mjs";
import { INNEN_MODELL_SCHALTER } from "../../../lib/planspielInnenModell1222.js";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const FAKE = "https://bank.supabase.co", HOST = "bank.staging.localhost";
const DIST = path.resolve(arg("dist", "dist")), BILDER = arg("bilder", null) ? path.resolve(arg("bilder")) : null;
const BREITEN = String(arg("breiten", "390,1440")).split(",").map(Number);
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });
const cles = fs.readFileSync(path.resolve(arg("cles")), "utf8").split("\n").map((z) => z.trim()).filter((z) => z && !z.startsWith("#"));
// les clés posées depuis cette liste : les fiches 17.–21.12 « Empfehlung: an » (comme __tests__/flux2-1221/flux2-app.mjs)
const FICHEN = fileURLToPath(new URL("../../../../docs/schalter", import.meta.url));
for (const f of fs.readdirSync(FICHEN)) { if (!/-12(1[7-9]|2[0-2])\.md$/.test(f)) continue; const t = fs.readFileSync(path.join(FICHEN, f), "utf8"), m = /^#\s+`?([a-z0-9_.]+:[a-z0-9_.]+|[a-z0-9_]+\.[a-z0-9_.]+)`?/m.exec(t);
  if (m && /Empfehlung[^\n]{0,8}\**\s*:?\s*\**\s*an\b|## (Pose — )?Empfehlung\s*\n+\s*\**\s*an\b/i.test(t)) cles.push(m[1]); }
// et les intérieurs AN en prod (host/__tests__/_angezeigtSzene1221.jsx#PROD_AN)
for (const d of ["ansicht", "antraege", "baustelle", "berichte", "fahrgemeinschaft", "finanzen", "fuhrpark", "kommunikation", "kraftstoff", "material", "mitarbeiter", "profile", "qm", "quellen", "signale", "unterkunft", "verwaltung", "wochenplan", "zwilling"]) cles.push(`planspiel:innen_${d}_1218`);
const rf = ((await db.query("select value from public.app_config where key = 'read_from'")).rows[0] || {}).value || {};
const stellen = async (an) => { const neu = { ...rf }; for (const k of cles) neu[k] = "an"; if (an) neu[INNEN_MODELL_SCHALTER] = "an"; else delete neu[INNEN_MODELL_SCHALTER];
  await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(neu)]); };

cles.push("planspiel:plan_konzept_1222");
const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const ROLLEN = arg("rollen", KONTEN.map((k) => k.drole).join(",")).split(","), OEFFNEN = process.argv.includes("--oeffnen"), alles = [];
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
const punkte = []; const punkt = (name, ok, was = "") => { punkte.push({ name, ok: !!ok, was: String(was).slice(0, 400) }); console.error(`${ok ? "ok  " : "ROT "} ${name} ${was}`); };

async function lauf(rolle, breite, an) {
  const konto = KONTEN.find((k) => k.drole === rolle);
  const rest = new PgRest(db, nutzer), tel = breite < 600, wo = `${rolle} ${breite} ·`;
  const ctx = await browser.newContext({ viewport: { width: breite, height: tel ? 844 : 900 }, serviceWorkers: "block", deviceScaleFactor: 2, isMobile: tel, hasTouch: tel, timezoneId: "Europe/Berlin", locale: "de-DE" });
  const page = await ctx.newPage(); const fehler = [], schreibt = []; let imFlug = 0, letzte = performance.now(), wacht = false;
  let geladen = 0; page.on("domcontentloaded", () => { geladen++; }); page.on("pageerror", (e) => fehler.push(String(e && e.message).slice(0, 160)));
  await ctx.routeWebSocket(/.*/, (ws) => { ws.onMessage((roh) => { let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m), [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (r) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: r }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: r } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) }); else if (["heartbeat", "access_token", "phx_leave"].includes(event)) antwort({}); }); });
  await ctx.route("**/*", async (route) => {
    const rq = route.request(), url = rq.url();
    if (url.startsWith(APP.slice(0, -1))) { letzte = performance.now(); return route.continue(); }
    if (!url.startsWith(FAKE)) return route.abort();
    if (wacht && !["GET", "HEAD", "OPTIONS"].includes(rq.method())) schreibt.push(`${rq.method()} ${url.replace(FAKE, "").slice(0, 70)}`);
    imFlug++; let a;
    try { a = await rest.behandeln({ method: rq.method(), url, headers: rq.headers(), body: rq.postData() }); } catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    await route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body }).catch(() => {});
    imFlug--; letzte = performance.now();
  });
  const ruhe = async (stille = 1200, max = 40000) => { const ende = performance.now() + max; await warten(200); while (performance.now() < ende) { if (!imFlug && performance.now() - letzte > stille) return; await warten(50); } };
  const bild = async (n) => { if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, `${n}-${breite}.png`) }); } };
  const lage = () => page.evaluate(() => ({ pfad: location.pathname, knopf: !!document.querySelector("#ps-rueckweg-1222"), gewaehlt: (document.querySelector(".el [data-oid][aria-pressed=true]") || { getAttribute: () => null }).getAttribute("data-oid"),
    fiche: (document.querySelector("[data-el-fiche]") || { getAttribute: () => null }).getAttribute("data-el-fiche"), fokus: document.activeElement && document.activeElement.getAttribute("data-oid"), titel: (document.querySelector(".el-kopf h2") || {}).textContent || null,
    sichtbar: (() => { const e = document.querySelector(".el [data-oid][aria-pressed=true]"); if (!e) return false; const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + 12); return !!t && e.contains(t); })() }));
  try {
    await page.goto(APP + "mein_zwilling", { waitUntil: "domcontentloaded" });
    await page.waitForSelector("input[type=email]", { timeout: 60000 });
    await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
    await page.fill("input[type=email]", konto.email); await page.fill("input[type=password]", PASSWORT);
    await page.evaluate(() => document.querySelector("form button[type=submit]").click());
    await page.waitForFunction(() => !document.querySelector("input[type=email]") && !document.querySelector(".boot"), null, { timeout: 60000 });
    await ruhe();
    await page.evaluate(() => { if (!location.pathname.startsWith("/mein_zwilling")) { history.pushState({ josanOrt: "/mein_zwilling" }, "", "/mein_zwilling"); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/mein_zwilling" } })); } });
    await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 60000 }); await page.click('[data-geste="planspiel-reiter-planspiel"]');
    await page.waitForSelector(".ps1215 .pl-svg", { timeout: 60000 }); await ruhe();
    wacht = true;
    await page.waitForFunction(() => window.PL_APP && window.PL_APP.innen && window.PL_SEITE && window.PL_SEITE.innen, null, { timeout: 60000 }); await ruhe();
    const orte = await page.evaluate(() => [...new Set([...document.querySelectorAll(".ps1215 .pl-svg [data-o]")].map((e) => e.getAttribute("data-o")))]);
    const daten = await page.evaluate(async (ids) => { const I = window.PL_APP.innen, aus = [];
      for (const id of ids) { const w = I.was(id); if (!w) { aus.push({ id, art: "fiche" }); continue; } if (w.art === "kein") { aus.push({ id, art: "kein", text: w.text }); continue; }
        let r = null; try { r = await I.lesen(w.ref); } catch (e) { r = { art: "fehler", text: String(e) }; } const m = r && r.modell, M = m && m.modell1222, S = (M && M.achse && M.achse.stufen) || [], O = (M && M.objekte) || [];
        aus.push({ id, art: M ? "gebaeude" : r && r.art !== "innen" ? r.art : "liste", domaene: r && r.domaene, titel: (M && M.ort && M.ort.titel) || (m && m.titel) || null, felder: M ? undefined : Object.keys(m || r || {}).join(","), raeume: S.length, objekte: O.length, ng: (M && M.nichtGelesen) || undefined,
          blind: S.filter((s) => !O.some((o) => o.stufe === s.id) && /nicht gelesen/i.test(`${s.leer || ""}`)).map((s) => `${(s.raum && s.raum.name) || s.name}: ${s.leer}`),
          ohneGeste: O.filter((o) => o.zustand === "blockiert" && !(o.gesten || []).length).map((o) => `${o.id} | ${o.name} | ${o.grund}`), nurAndere: O.filter((o) => o.zustand === "blockiert" && (o.gesten || []).length && !o.gesten.some((g) => g.ziel)).map((o) => `${o.id} | ${o.gesten.map((g) => `${g.name}→${g.wer}`).join(";")}`),
          ohneLink: O.filter((o) => /^(beleg|dokument)$/.test(o.art) && !(o.links || []).length && !(o.gesten || []).some((g) => g.ziel)).map((o) => `${o.id} | ${o.zustand}`) }); }
      return aus; }, orte);
    if (OEFFNEN) for (const d of daten) {
      const auf = await page.evaluate((o) => !!(window.PL_SEITE && window.PL_SEITE.innen && window.PL_SEITE.innen(o)), d.id); if (!auf) { d.bild = "nichts"; continue; }
      await page.waitForSelector(".pl-innen .el-kopf h2, .pl-innen .pi-innen, .pl-innen section", { timeout: 20000 }).catch(() => {}); await ruhe(700); await page.waitForFunction(() => !/Wird gelesen/.test((document.querySelector(".pl-innen") || {}).textContent || ""), null, { timeout: 20000 }).catch(() => {});
      d.bild = await page.evaluate(() => { const i = document.querySelector(".pl-innen"); if (!i) return "nichts"; const e = i.querySelector(".el"), k = [...i.querySelectorAll("[class]")].slice(0, 6).map((x) => String(x.className.baseVal ?? x.className).split(" ")[0]).join(">"); return (e && e.querySelector(".gb-raum") ? "gebaeude" : i.querySelector(".pi-innen") ? "liste" : "andere") + ` [${k}]` + (document.documentElement.scrollWidth > innerWidth ? " ÜBERLAUF" : ""); });
      if (!d.bild.startsWith("gebaeude")) await bild(`${rolle}-${d.id}`);
      await page.keyboard.press("Escape"); await warten(250); for (let i = 0; i < 3 && await page.$(".pl-innen .pi-innen, .pl-innen .el"); i++) { await page.click(".pl-innen .pi-zurueck, .pl-innen .pi-leiste button").catch(() => {}); await warten(250); }
    }
    alles.push({ rolle, breite, daten }); const z = {}; for (const d of daten) z[d.art] = (z[d.art] || 0) + 1; punkt(`${wo} ${orte.length} Orte`, true, JSON.stringify(z));
    punkt(`${wo} die App hat sich nicht neu geladen`, geladen === 1, `${geladen} Mal geladen`);
    punkt(`${wo} kein Seitenfehler`, !fehler.length, fehler.join(" | ")); punkte.push({ name: `${wo} Anfragen ausser GET (zur Durchsicht)`, ok: true, was: [...new Set(schreibt)].join(" | ").slice(0, 1500) });
  } catch (e) { punkt(`${wo} Ablauf`, false, String(e && e.message)); await bild("rot"); } finally { await ctx.close(); }
}
await stellen(true);
const plan = ROLLEN.flatMap((r) => BREITEN.map((b) => [r, b])); await Promise.all([0, 1, 2].map(async () => { while (plan.length) { const [r, b] = plan.shift(); await lauf(r, b, true); } }));
if (arg("json", null)) fs.writeFileSync(path.resolve(arg("json")), JSON.stringify(alles, null, 1));
await browser.close(); server.close();
console.log("ERGEBNIS " + JSON.stringify(punkte));
process.exit(punkte.every((p) => p.ok) ? 0 : 1);
