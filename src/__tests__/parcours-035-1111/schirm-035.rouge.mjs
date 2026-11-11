// ROUGE VOULU : trois fautes d'écran du parcours 035 (Disposition · Anträge), jouées dans le vrai build — à verdir par les corrections dans src/legacy/App.jsx (l.13637, l.13502) et src/styles/refonte/kommunikation.js (l.221)
//
//  ① /antr en Einsatzleitung : « Bestätigen » / « Ablehnen » d'une Krankmeldung dont l'AU n'est pas ouverte
//     sont DÉSACTIVÉS mais peints comme actifs (opacité 1, curseur main) — kommunikation.js:220-221 n'a pas
//     de règle :disabled. Attendu : opacité réduite ou curseur « not-allowed ».
//  ② /antr en Verwaltung : un Urlaub GENEHMIGT repasse « eingereicht » d'UN tap sur « → offen » — aucune
//     question, aucun motif — alors que « → stornieren », juste à côté et au même effet (jours recrédités,
//     message au Mitarbeiter), exige la question ET le motif (règle (1) A1-17, App.jsx:13615-13636).
//     App.jsx:13637 `onClick={()=>setStatus(a.id,"eingereicht")}`. Attendu : une question avec motif.
//  ③ /antr en Einsatzleitung : la bande d'aide dit « Vorschüsse und Gespräche bearbeitet die Chefin » et
//     tait le Schicht-Tausch ; or le Vorschuss se décide en Geschäftsführung/Lohnbuchhaltung (la section
//     Vorschüsse le dit 30 lignes plus bas), le Gespräch en Geschäftsführung/Teamleiter, et l'Einsatzleitung
//     décide le Tausch (antragZiel). « Chefin » n'est pas un libellé de l'app (« Geschäftsführung »).
//     App.jsx:13502. Attendu : ni « Chefin », ni une répartition contraire à `antragZiel`.
//
//  Local seulement : build de prod servi sur 127.0.0.1, monde de banc PGlite (scripts/r33/boot-bank),
//  Supabase doublé (PgRest), tout autre hôte coupé. Comptes Disposition inventés (role = disposition) :
//  double profil Einsatzleitung + Teamleiter ; double profil Verwaltung + Einsatzleitung.
//  Usage : TZ=UTC node src/__tests__/parcours-035-1111/schirm-035.rouge.mjs --dist <dossier du build>
//  (build : VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank
//   VITE_MA_SCHLANK=aus npx vite build --outDir <dossier>, puis `__BUILD__` remplacé dans sw.js).
//  TZ=UTC : le monde de banc glisse d'un jour au passage à l'heure d'hiver sinon (parcours 031, F7).
//  Code : 0 vert ; 1 rouge ; 2 banc cassé.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { weltBauen, PASSWORT, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const DIST = path.resolve(arg("dist", ""));
const kaputt = (w, e) => { console.error(`BANC CASSÉ (${w}): ${e && e.message ? e.message : e}`); process.exit(2); };
if (!fs.existsSync(path.join(DIST, "index.html"))) kaputt("dist", "index.html introuvable — --dist <build>");
if (process.env.TZ !== "UTC") kaputt("tz", "lancer avec TZ=UTC");
const FAKE = "https://bank.supabase.co"; const HOST = "bank.staging.localhost";
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;

let db; try { ({ db } = await weltBauen({})); } catch (e) { kaputt("welt", e); }
const EXTRA = [   // ERFUNDEN
  { id: "00000000-0000-4000-8000-00000000d352", email: "p035-dispo-doppel@bank.test", drole: "einsatzleiter", droles: ["einsatzleiter", "teamleiter"] },
  { id: "00000000-0000-4000-8000-00000000d353", email: "p035-dispo-verw@bank.test", drole: "verwaltung", droles: ["verwaltung", "einsatzleiter"] },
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
async function anmelden(page, email, profil) {
  await page.goto(APP); await page.waitForSelector("input[type=email]", { timeout: 120000 });
  const tab = page.getByRole("button", { name: "Disposition", exact: true }); if (await tab.count()) await tab.first().click();
  await page.fill("input[type=email]", email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.getByText(profil, { exact: true }).first().click({ timeout: 60000 });
  await page.waitForSelector(".side button", { timeout: 60000 }); await page.waitForTimeout(3000);
  await page.evaluate(() => { const b = [...document.querySelectorAll(".side button")].find((x) => x.innerText.trim().split("\n")[0].replace(/\d+$/, "").trim() === "Anträge"); if (!b) throw new Error("menu Anträge"); b.click(); });
  await page.waitForSelector("[data-anker=antr]", { timeout: 30000 }); await page.waitForTimeout(1500);
}
const antraege = async () => JSON.parse((await db.query("select value from public.app_state where key='state:antraege'")).rows[0].value);

let rot = 0;
try {
  // ① + ③ Einsatzleitung
  const c1 = await kontext(); const p1 = await c1.newPage();
  await anmelden(p1, "p035-dispo-doppel@bank.test", "Einsatzleitung");
  const knopf = p1.locator("[data-anker=antr] .antrag-btns > button.ok[disabled]").first();
  if (!(await knopf.count())) kaputt("ecran", "aucun « Bestätigen » désactivé (Krankmeldung avec AU non ouverte) dans le monde");
  const s = await knopf.evaluate((e) => { const c = getComputedStyle(e); return { opacity: c.opacity, cursor: c.cursor }; });
  const ok1 = Number(s.opacity) < 1 || s.cursor === "not-allowed" || s.cursor === "default";
  console.log(`① « Bestätigen » désactivé : opacity ${s.opacity}, cursor ${s.cursor} → ${ok1 ? "VERT" : "ROUGE (a l'air actif)"}`);
  if (!ok1) rot++;
  const hinweis = (await p1.locator("[data-anker=antr] > .hint").first().innerText().catch(() => "")).trim();
  const ok3 = !!hinweis && !/Chefin/.test(hinweis) && !/Vorschüsse und Gespräche bearbeitet die/.test(hinweis);
  console.log(`③ bande d'aide Einsatzleitung : « ${hinweis} » → ${ok3 ? "VERT" : "ROUGE (« Chefin », répartition fausse)"}`);
  if (!hinweis) kaputt("ecran", "bande d'aide Einsatzleitung absente");
  if (!ok3) rot++;
  await c1.close();

  // ② Verwaltung : « → offen » sur un Urlaub genehmigt
  const vorher = (await antraege()).find((a) => a.typ === "urlaub" && a.status === "genehmigt");
  if (!vorher) kaputt("welt", "aucun Urlaub genehmigt dans le monde");
  const c2 = await kontext(); const p2 = await c2.newPage();
  await anmelden(p2, "p035-dispo-verw@bank.test", "Verwaltung");
  const offen = p2.locator("[data-anker=antr]").getByRole("button", { name: "→ offen", exact: true });
  if (!(await offen.count())) kaputt("ecran", "« → offen » introuvable");
  await offen.first().click(); await p2.waitForTimeout(1500);
  const frageDa = await p2.locator("[role=dialog], [role=alertdialog]").count();
  await p2.waitForTimeout(1500);
  const nachher = (await antraege()).find((a) => a.id === vorher.id);
  const ok2 = frageDa > 0 && nachher.status === "genehmigt";
  console.log(`② « → offen » sur Urlaub genehmigt (${vorher.name}) : question ${frageDa ? "posée" : "AUCUNE"}, statut ${nachher.status} → ${ok2 ? "VERT" : "ROUGE (défait d'un tap, sans motif)"}`);
  if (!ok2) rot++;
  await c2.close();
} catch (e) { kaputt("geste", e); }
await browser.close(); server.close();
process.exit(rot ? 1 : 0);
