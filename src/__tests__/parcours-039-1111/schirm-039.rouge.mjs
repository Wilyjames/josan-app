// ROUGE VOULU : six fautes d'écran du parcours 039 (Disposition · Fuhrpark, Fahrgemeinschaft, Unterkunft), jouées dans le vrai build — à verdir par les corrections dans
//   src/modules/fuhrpark/components/FuhrparkBereich.jsx (l.107, l.782, l.2202), src/modules/fuhrpark/repository.js (l.825),
//   src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx (l.23, l.575), src/modules/unterkunft/ukBedarf.js (l.127)
//
//  ① Fuhrpark › Verbrauch « Auto » = 999 › « Verbrauch speichern » : la question « Bitte Wert prüfen »
//     porte la pastille 🗑 rouge d'une suppression (FuhrparkBereich.jsx:107, `frage` sans `gefahr: false`).
//  ② Fuhrpark › Auto ↔ Mitarbeiter › « Aktueller Fahrer (sofort) » : « Fahrer sofort wechseln? » porte
//     aussi 🗑 (FuhrparkBereich.jsx:782).
//  ③ Fuhrpark › Versicherung › Von 01.12.2026, Bis 01.01.2026 › Speichern : « ✓ Versicherung gespeichert »
//     (repository.js:825, aucune garde Von ≤ Bis — celle des Zuordnungen existe, logic.js:448).
//  ④ Fuhrpark › Kfz-Kosten HORS LIGNE › Speichern : « ✓ Kfz-Kosten gespeichert » alors que la liste reste
//     vide et que rien n'est parti (motif de la maison : « ⚠ Noch nicht gesendet … », MaterialMaBereich.jsx:558).
//  ⑤ Fahrgemeinschaften › Fahrten › « + Neue Fahrt » › Fahrer : les personnes sans permis sont offertes
//     sans marque, puis refusées à l'enregistrement ; le Fuhrpark les marque « ⛔ … — Kein Führerschein erfasst »
//     (`fahrerOptionLabel`, fuhrpark/logic.js:1063).
//  ⑥ Unterkunft › 🛏 Bedarf (KW courante) : « fehlt: PLZ/Ort der Baustelle » pour Karlsruhe Gbf alors que
//     le registre des Baustellen-Adressen porte « Beispielweg 2, 76137 Karlsruhe » (ukBedarf.js:127).
//
//  Local seulement : build de prod servi sur 127.0.0.1, monde de banc PGlite (scripts/r33/boot-bank),
//  Supabase doublé (PgRest), tout autre hôte coupé, service worker bloqué.
//  Usage : TZ=UTC node src/__tests__/parcours-039-1111/schirm-039.rouge.mjs --dist <dossier du build>
//  (build : VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank
//   VITE_MA_SCHLANK=aus npx vite build --outDir <dossier>).
//  Code : 0 vert ; 1 rouge ; 2 banc cassé. DONNÉES ERFUNDEN (monde de banc).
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
if (process.env.TZ !== "UTC") kaputt("tz", "lancer avec TZ=UTC (welt.mjs compte les lundis en millisecondes)");
const FAKE = "https://bank.supabase.co"; const HOST = "bank.staging.localhost";
const MIME = { ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm", ".pdf": "application/pdf" };
const server = http.createServer((req, res) => {
  let f = path.join(DIST, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
  res.end(fs.readFileSync(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;

let db; try { ({ db } = await weltBauen({})); } catch (e) { kaputt("welt", e); }
const rest = new PgRest(db, new Map(KONTEN.map((k) => [k.email, k])));
let browser; try { browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] }); } catch (e) { kaputt("chromium", e); }
const netz = { aus: false };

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
    if (!url.startsWith(FAKE) || netz.aus) return route.abort();
    let a; try { a = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { a = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    return route.fulfill({ status: a.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(a.headers || {}) }, body: a.body });
  });
  return ctx;
}
async function anmelden(email) {
  const ctx = await kontext(); const page = await ctx.newPage(); page.setDefaultTimeout(15000);
  await page.goto(APP); await page.waitForSelector("input[type=email]", { timeout: 120000 });
  const tab = page.getByRole("button", { name: "Disposition", exact: true }); if (await tab.count()) await tab.first().click();
  await page.fill("input[type=email]", email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  await page.waitForSelector(".side button", { state: "attached", timeout: 60000 }); await page.waitForTimeout(3000);
  return { ctx, page };
}
const menue = async (page, n) => {
  const ok = await page.evaluate((name) => { const b = [...document.querySelectorAll(".side button")].find((x) => x.innerText.trim().split("\n")[0].replace(/\d+$/, "") === name); if (!b) return false; b.click(); return true; }, n);
  if (!ok) throw new Error("menu absent : " + n);
  await page.waitForTimeout(1500);
};
const toasts = (page) => page.evaluate(() => [...document.querySelectorAll("[class*=toast]")].map((t) => t.innerText.trim()).filter(Boolean));
const neueToasts = async (page, vorher, ms = 12000) => {
  const alt = new Set(vorher);
  for (let t = 0; t < ms; t += 500) { await page.waitForTimeout(500); const n = (await toasts(page)).filter((x) => !alt.has(x)); if (n.length) return n; }
  return [];
};
const frageKopf = async (page) => (await page.locator("[role=dialog] .modal-h").first().innerText()).replace(/\s+/g, " ").trim();

let rot = 0; const urteil = (nr, text, gut) => { console.log(`${nr} ${text} → ${gut ? "VERT" : "ROUGE"}`); if (!gut) rot++; };
try {
  // ---------- Fuhrpark (profil fuhrpark) ----------
  const { ctx: c1, page: p1 } = await anmelden("p-rolle-fuhrpark@bank.test");
  await menue(p1, "Fuhrpark");
  await p1.locator('input[placeholder="8"]').fill("999");
  await p1.getByRole("button", { name: "Verbrauch speichern" }).click();
  await p1.waitForSelector("[role=dialog]");
  const k1 = await frageKopf(p1);
  urteil("①", `« Verbrauch 999 » ouvre « ${k1} »`, /Bitte Wert prüfen/.test(k1) && !k1.includes("🗑"));
  await p1.getByRole("button", { name: "Korrigieren" }).click(); await p1.waitForTimeout(500);

  await p1.getByRole("button", { name: /Fahrzeug hinzufügen/ }).click();
  await p1.locator('input[placeholder="GG-JS 123"]').fill("P0-39 1");
  await p1.getByRole("button", { name: "Fahrzeug speichern" }).click(); await p1.waitForTimeout(2000);
  await menue(p1, "Führerscheine");
  await p1.locator("tr", { hasText: "Dorian Hellmann" }).getByRole("button", { name: "✎" }).click(); await p1.waitForTimeout(600);
  await p1.locator("label", { hasText: "Führerschein-Nr." }).locator("input").fill("P039-B-1");
  await p1.locator("label", { hasText: "Gültig bis" }).locator("input").fill("2031-05-31");
  await p1.getByRole("button", { name: /^(Speichern|Führerschein speichern)$/ }).first().click(); await p1.waitForTimeout(2000);
  await menue(p1, "Auto ↔ Mitarbeiter");
  await p1.locator("[data-anker=fuhrpark-zuordnen-sofort] button.jw-knopf").click(); await p1.waitForTimeout(300);
  await p1.locator("[role=option]:visible", { hasText: "Dorian Hellmann" }).first().click();
  await p1.waitForSelector("[role=dialog]");
  const k2 = await frageKopf(p1);
  urteil("②", `« Aktueller Fahrer » ouvre « ${k2} »`, /Fahrer sofort wechseln/.test(k2) && !k2.includes("🗑"));
  await p1.getByRole("button", { name: "Abbrechen" }).click(); await p1.waitForTimeout(500);

  await menue(p1, "Versicherung");
  await p1.getByRole("button", { name: /^＋ Versicherung/ }).click(); await p1.waitForTimeout(500);
  const L = (t) => p1.locator("main label").filter({ hasText: new RegExp("^" + t) }).locator("input").first();
  await L("Versicherungsnummer").fill("KH-P039-1"); await L("Von").fill("2026-12-01"); await L("Bis").fill("2026-01-01");
  let vor = await toasts(p1);
  await p1.getByRole("button", { name: "Speichern", exact: true }).click();
  const t3 = await neueToasts(p1, vor);
  urteil("③", `Versicherung 01.12.2026 → 01.01.2026 : « ${t3[0] || "—"} »`, t3.length > 0 && !/✓/.test(t3[0]));

  await menue(p1, "Kfz-Kosten");
  await p1.getByRole("button", { name: /^＋ Kfz-Kosten/ }).click(); await p1.waitForTimeout(500);
  await L("Bezeichnung").fill("P039 hors ligne"); await L("Betrag").fill("120,50");
  netz.aus = true; await c1.setOffline(true);
  vor = await toasts(p1); const t0 = Date.now();
  await p1.getByRole("button", { name: "Speichern", exact: true }).click();
  const t4 = await neueToasts(p1, vor, 60000);   // hors ligne, la réponse met 8 à 25 s (reprises réseau ; famille P046-7 / P062-4)
  urteil("④", `Kfz-Kosten hors ligne : « ${t4[0] || "—"} » après ${Date.now() - t0} ms`, t4.length > 0 && !/^✓/.test(t4[0]));
  netz.aus = false; await c1.setOffline(false);
  await c1.close();

  // ---------- Fahrgemeinschaft (profil fahrgemeinschaft) ----------
  const { ctx: c2, page: p2 } = await anmelden("p-rolle-fahrgemeinschaft@bank.test");
  await menue(p2, "Fahrgemeinschaften");
  await p2.getByRole("button", { name: "Fahrten", exact: true }).first().click(); await p2.waitForTimeout(800);
  await p2.locator(".uk-karte", { hasText: "+ Neue Fahrt" }).locator("label", { hasText: "Fahrer" }).locator("button.jw-knopf").click(); await p2.waitForTimeout(300);
  const opts = await p2.locator("[role=option]:visible").allInnerTexts();
  const ohne = opts.filter((o) => /Fabian Nack|Milan Alder|Timon Neuber|Bertil Bornemann/.test(o));
  urteil("⑤", `Fahrer sans permis offerts : ${ohne.map((o) => o.replace(/\s+/g, " ")).join(" ; ")}`, ohne.length > 0 && ohne.every((o) => o.includes("⛔")));
  await c2.close();

  // ---------- Unterkunft (profil unterkunft) ----------
  const { ctx: c3, page: p3 } = await anmelden("p-rolle-unterkunft@bank.test");
  await menue(p3, "Unterkunft");
  await p3.getByRole("button", { name: "🛏 Bedarf" }).first().click(); await p3.waitForTimeout(1500);
  const zeilen = await p3.evaluate(() => [...document.querySelectorAll("tr")].map((tr) => tr.innerText.replace(/\s+/g, " ")).filter((t) => /Karlsruhe Gbf/.test(t)));
  const falsch = zeilen.filter((t) => /PLZ\/Ort der Baustelle/.test(t));
  urteil("⑥", `Bedarf Karlsruhe Gbf (registre complet) : ${falsch.length}/${zeilen.length} lignes « fehlt: PLZ/Ort der Baustelle »`, zeilen.length > 0 && falsch.length === 0);
  await c3.close();
} catch (e) { kaputt("geste", e); }
await browser.close(); server.close();
process.exit(rot ? 1 : 0);
