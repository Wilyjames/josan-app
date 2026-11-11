// ROUGE VOULU : trois fautes d'écran du parcours 031 (Disposition · Plan), jouées dans le vrai build — à verdir par les corrections dans src/legacy/App.jsx (l.18001 ; l.9994-10001, l.10236, l.10247…)
//
//  ① « Mein Konto » d'un compte Disposition SANS profil (drole vide) affiche la
//     puce « 🔑 Master » — App.jsx:18001 `tt(DROLE_LABEL[drole]||"Master")`.
//     Attendu : « Kein Profil » (le bandeau du même écran le dit déjà).
//  ② Teamleiter (lecture seule du Wochenplan, `darfSchreiben("plan","teamleiter")`
//     = false) : le Kasten s'ouvre avec « Nur lesen — für den Wochenplan fehlt das
//     Schreibrecht », mais Uhrzeit, A-Nr., Hinweis, Adresse, Rechnungs-Nr. (les
//     `GeduldigesFeld` du Kasten) restent saisissables : la frappe reste à l'écran,
//     rien ne part, rien ne le dit. Le champ « Kunde » porte `disabled={nurLesen}` ;
//     les GeduldigesFeld du Kasten ne le portent pas. Attendu : `disabled={nurLesen}`.
//
//  ③ Double tap sur « Schichten anlegen » (feuille `wochenplan.schichten-bogen`,
//     App.jsx:11987-12010) : le 1er tap ferme la feuille, le 2e tombe sur l'onglet
//     « Datencenter » de la barre du bas. Attendu : on reste dans le Wochenplan.
//
//  Local seulement : build de prod servi sur 127.0.0.1, monde de banc PGlite
//  (scripts/r33/boot-bank), Supabase doublé (PgRest), tout autre hôte coupé.
//  Usage : node src/__tests__/parcours-031-1111/schirm-031.rouge.mjs --dist <dossier du build>
//  (build : VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank
//   VITE_MA_SCHLANK=aus, vite build --outDir <dossier>, puis `__BUILD__` remplacé dans sw.js).
//  Le processus Node DOIT tourner en TZ=UTC : le monde de banc compte les lundis en
//  millisecondes et glisse d'un jour au passage à l'heure d'hiver sinon (welt.mjs:103).
//  Code : 0 vert ; 1 rouge ; 2 banc cassé.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";
import { KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", ""));
const kaputt = (w, e) => { console.error(`BANC CASSÉ (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };
if (!fs.existsSync(path.join(DIST, "index.html"))) kaputt("dist", "index.html introuvable — --dist <build>");
if (process.env.TZ !== "UTC") kaputt("tz", "lancer avec TZ=UTC");
const FAKE = "https://bank.supabase.co"; const HOST = "bank.staging.localhost";
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;

let db; try { ({ db } = await weltBauen({})); } catch (e) { kaputt("welt", e); }
// Deux comptes Disposition du parcours (ERFUNDEN) : sans profil ; double profil Einsatzleitung + Teamleiter.
const EXTRA = [
  { id: "00000000-0000-4000-8000-00000000d031", email: "p031-dispo-ohne@bank.test", drole: null, droles: [] },
  { id: "00000000-0000-4000-8000-00000000d032", email: "p031-dispo-doppel@bank.test", drole: "einsatzleiter", droles: ["einsatzleiter", "teamleiter"] },
];
for (const k of EXTRA) {
  await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [k.id, k.email]);
  await db.query("insert into public.profiles (id, email, role, drole, droles, aktiv) values ($1,$2,'disposition',$3,$4,true) on conflict (id) do nothing", [k.id, k.email, k.drole, k.droles]);
}
const rest = new PgRest(db, new Map([...KONTEN, ...EXTRA].map((k) => [k.email, k])));
let browser; try { browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); } catch (e) { kaputt("chromium", e); }

async function kontext() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.routeWebSocket(/.*/, (ws) => ws.onMessage((roh) => {
    let m; try { m = JSON.parse(String(roh)); } catch { return; }
    const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
    const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
    if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
    else antwort({});
  }));
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP.slice(0, -1))) return route.continue();
    if (!url.startsWith(FAKE)) return route.abort();
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  return ctx;
}
async function anmelden(page, email) {
  await page.goto(APP); await page.waitForSelector("input[type=email]", { timeout: 120000 });
  const tab = page.getByRole("button", { name: "Disposition", exact: true }); if (await tab.count()) await tab.first().click();
  await page.fill("input[type=email]", email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
}
const menue = (page, n) => page.evaluate((name) => { const b = [...document.querySelectorAll(".side button")].find((x) => x.innerText.trim().split("\n")[0] === name); if (!b) throw new Error("menu " + name); b.click(); }, n);

let rot = 0;
try {
  // ① la puce de rôle d'un compte sans profil
  const c1 = await kontext(); const p1 = await c1.newPage();
  await anmelden(p1, "p031-dispo-ohne@bank.test");
  await p1.waitForSelector(".rf-verwaltung-konto-rolle", { timeout: 60000 });
  const chip = (await p1.locator(".rf-verwaltung-konto-rolle").first().innerText()).trim();
  const ok1 = !/Master/.test(chip);
  console.log(`① Mein Konto, compte sans profil : puce « ${chip} » → ${ok1 ? "VERT" : "ROUGE (attendu : Kein Profil)"}`);
  if (!ok1) rot++;
  await c1.close();

  // ② Teamleiter : le Kasten en lecture seule ne prend pas de frappe
  const c2 = await kontext(); const p2 = await c2.newPage();
  await anmelden(p2, "p031-dispo-doppel@bank.test");
  await p2.getByText("Teamleiter", { exact: true }).first().click({ timeout: 60000 });
  await p2.waitForTimeout(3000);
  await menue(p2, "Wochen-Übersicht"); await p2.waitForTimeout(1000);
  await p2.getByRole("button", { name: "Wochenplan", exact: true }).first().click(); await p2.waitForTimeout(3000);
  await p2.locator("b.wm-zeit:visible").first().tap(); await p2.waitForTimeout(1500);
  const nurLesen = await p2.getByText("Nur lesen — für den Wochenplan fehlt das Schreibrecht.").count();
  if (!nurLesen) kaputt("ecran", "le Kasten en lecture seule n'est pas ouvert");
  const felder = ["kasten-uhrzeit", "kasten-anr", "kasten-adresse", "kasten-rechnr", "kasten-hinweis"];
  const offen = [];
  for (const a of felder) {
    const el = p2.locator(`[data-anker=${a}] input, input[data-anker=${a}]`).first();
    if (!(await el.count())) continue;
    if (!(await el.isDisabled()) && (await el.getAttribute("readonly")) == null) offen.push(a);
  }
  console.log(`② Kasten « Nur lesen » (Teamleiter) : champs encore saisissables : ${offen.length ? offen.join(", ") : "aucun"} → ${offen.length ? "ROUGE" : "VERT"}`);
  if (offen.length) rot++;
  await c2.close();

  // ③ double tap sur « Schichten anlegen » (Einsatzleitung) : on reste dans le Wochenplan
  const c3 = await kontext(); const p3 = await c3.newPage();
  await anmelden(p3, "p031-dispo-doppel@bank.test");
  await p3.getByText("Einsatzleitung", { exact: true }).first().click({ timeout: 60000 });
  await p3.waitForTimeout(3000);
  await menue(p3, "Wochen-Übersicht"); await p3.waitForTimeout(1000);
  await p3.getByRole("button", { name: "Wochenplan", exact: true }).first().click(); await p3.waitForTimeout(3000);
  await p3.getByRole("button", { name: "＋ Schicht" }).first().tap(); await p3.waitForTimeout(800);
  await p3.locator("label.k2-marke", { hasText: "Spätschicht" }).locator("input").check();
  await p3.getByRole("button", { name: /Schichten anlegen/ }).dblclick();
  await p3.waitForTimeout(2500);
  const ok3 = /\/plan\//.test(p3.url());
  console.log(`③ double tap « Schichten anlegen » : écran ${new URL(p3.url()).pathname} → ${ok3 ? "VERT" : "ROUGE (le 2e tap a ouvert un autre écran)"}`);
  if (!ok3) rot++;
  await c3.close();
} catch (e) { kaputt("geste", e); }
await browser.close(); server.close();
process.exit(rot ? 1 : 0);
