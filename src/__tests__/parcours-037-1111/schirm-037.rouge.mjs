// ROUGE VOULU : cinq fautes d'écran du parcours 037 (Disposition · Team, Chat, Mitteilungen, cloche), jouées dans le vrai build — à verdir par les corrections dans src/modules/dispoteam/komm/KommTeam.jsx (l.444, l.920, l.1099, l.1119, l.1180) et src/legacy/App.jsx (l.4713)
//
//  ① Lage › « Nachrichten beantworten (1) » (un Mitarbeiter a écrit à la Disposition) : le tap ouvre
//     Team › Anfragen, qui ne montre PLUS les Nachrichten depuis le 09.11 (useAnfragen.js:105-110,
//     NICHT_IN_TEAM). Le message reste introuvable depuis là. Même chemin pour toute cible {view:"msgs"}
//     (cloche « Antworten », Warnung « Problem gemeldet »). Cause : KommTeam.jsx:444 setPanel("anfr").
//     Attendu : Team › Chats, la ligne du Mitarbeiter visible.
//  ② Compte Disposition à profil simple SANS schreiben.chat_anheften (Statistiker) : le menu d'une bulle
//     de « Ganzes Team » offre « Anheften » ; le tap → 403 et le toast technique « Keine Berechtigung —
//     Nachrichten anheften (schreiben.chat_anheften) ». Cause : KommTeam.jsx:920 (onAnheften sans le
//     droit). Attendu : pas de bouton sans le droit.
//  ③ Compte Disposition SANS profil : tap sur « Dispo-Team · 1 ungelesen » → toast « Team — Diese
//     Ansicht ist für dein Profil nicht freigegeben (kein_profil) » : le code interne s'affiche.
//     Cause : App.jsx:4713 `tt(DROLE_LABEL[drole]||drole)`. Attendu : « (Kein Profil) » — et, mieux,
//     pas de bouton (banc dispo-team-kopf-ohne-profil.rouge.test.js).
//  ④ Team › Profil › « Dein Name » = « Kai Probe » (« So erscheinst du in allen Chats von Team ») ; puis
//     réponse à un Mitarbeiter dans son fil : les collègues lisent « Allgemein · P-Dispo-Doppel » (nom
//     tiré de l'e-mail) et Team › Einstellungen titre encore « P-Dispo-Doppel ». Cause : KommTeam.jsx
//     l.1180 (MaFaden von={ich.name…}) et l.1099 (EinstellungenPanel name={ich.name}). Attendu : le nom
//     saisi (même expression que ProfilPanel l.1100).
//  ⑤ Navigateur qui bloque les notifications : le bandeau de Team › Chats lit « …neue Nachrichten
//     erhaltenIm Browser blockiert… » (deux phrases collées). Cause : KommTeam.jsx:1119, un <span> en
//     ligne là où le bouton voisin est en bloc. Attendu : la 2e phrase sur sa ligne.
//
//  Local seulement : build de prod servi sur 127.0.0.1, monde de banc PGlite (scripts/r33/boot-bank),
//  Supabase doublé (PgRest), tout autre hôte coupé, WebSocket répondu localement.
//  Usage : TZ=UTC node src/__tests__/parcours-037-1111/schirm-037.rouge.mjs --dist <dossier du build>
//  (build : VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank
//   VITE_MA_SCHLANK=aus npx vite build --outDir <dossier>, puis `__BUILD__` remplacé dans sw.js).
//  TZ=UTC : le monde de banc compte les lundis en millisecondes (welt.mjs:103, rapport 031 F7).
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
  { id: "00000000-0000-4000-8000-00000000d371", email: "p037-dispo-ohne@bank.test", drole: null, droles: [] },
  { id: "00000000-0000-4000-8000-00000000d372", email: "p037-dispo-doppel@bank.test", drole: "einsatzleiter", droles: ["einsatzleiter", "teamleiter"] },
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
async function anmelden(page, email, reiter = "Disposition") {
  await page.goto(APP); await page.waitForSelector("input[type=email]", { timeout: 120000 });
  const tab = page.getByRole("button", { name: reiter, exact: true }); if (await tab.count()) await tab.first().click();
  await page.fill("input[type=email]", email); await page.fill("input[type=password]", PASSWORT);
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
}
const menue = (page, n) => page.evaluate((name) => { const b = [...document.querySelectorAll(".side button")].find((x) => x.innerText.trim().split("\n")[0] === name); if (!b) throw new Error("menu " + name); b.click(); }, n);
const haupt = (page) => page.evaluate(() => (document.querySelector("main, .main, .content") || document.body).innerText);
const toasts = (page) => page.evaluate(() => [...document.querySelectorAll("[class*=toast], [role=status], [role=alert]")].map((e) => e.innerText).join(" | "));
async function teamOeffnen(page) {
  await menue(page, "Kommunikation"); await page.waitForTimeout(2000);
  await page.locator("button.zentrale-glied", { hasText: "Team" }).first().click(); await page.waitForTimeout(2500);
}
async function rail(page, a) {
  if (!(await page.locator(`[data-anker="team.rail.${a}"]`).isVisible())) { await page.locator('[data-anker="team.kopf.umschalten.liste"]').click(); await page.waitForTimeout(500); }
  await page.locator(`[data-anker="team.rail.${a}"]`).click(); await page.waitForTimeout(2000);
}

const ergebnis = {};
try {
  // Préparation : un Mitarbeiter écrit à la Disposition (MA-Team › Disposition).
  const cm = await kontext(); const ma = await cm.newPage();
  await anmelden(ma, "p-rolle-mitarbeiter@bank.test", "Mitarbeiter");
  await ma.waitForSelector('[data-anker="ma-tab-chat"]', { timeout: 120000 });
  await ma.locator('[data-anker="ma-tab-chat"]').first().click(); await ma.waitForTimeout(2500);
  await ma.getByText("Einsatzplan, Schichten, Verfügbarkeit").first().click(); await ma.waitForTimeout(2000);
  await ma.fill('input[placeholder="Nachricht an die Disposition"]', "P037 Frage an die Dispo");
  await ma.locator('button[aria-label*="enden"]:visible').last().click(); await ma.waitForTimeout(2000);
  await cm.close();

  // ① Lage → « Nachrichten beantworten » (compte double profil, Einsatzleitung)
  const cd = await kontext(); const d = await cd.newPage();
  await anmelden(d, "p037-dispo-doppel@bank.test");
  await d.getByText("Einsatzleitung", { exact: true }).first().click({ timeout: 60000 });
  await d.getByText("Nachrichten beantworten").first().waitFor({ timeout: 60000 });
  await d.getByText("Nachrichten beantworten").first().click(); await d.waitForTimeout(3000);
  const t1 = await haupt(d);
  ergebnis["① Lage « Nachrichten beantworten » → le message du Mitarbeiter est visible"] = /P037 Frage an die Dispo/.test(t1);

  // ⑤ bandeau des notifications bloquées (le Chromium de banc les refuse)
  await rail(d, "chats");
  const banner = await d.evaluate(() => { const t = document.querySelector('[data-anker="team.push"] .t'); if (!t) return null; const s = t.querySelector("span"); return { text: t.innerText, display: s ? getComputedStyle(s).display : "-" }; });
  if (!banner) kaputt("ecran", "bandeau team.push absent (notifications non bloquées ?)");
  ergebnis["⑤ bandeau : « Im Browser blockiert » sur sa propre ligne"] = !/erhaltenIm/.test(banner.text.replace(/\s+/g, (s) => (s.includes("\n") ? "\n" : " "))) && banner.display !== "inline";

  // ④ nom Team saisi, puis réponse dans le fil du Mitarbeiter
  await rail(d, "me");
  await d.getByRole("button", { name: "Ändern" }).first().click(); await d.waitForTimeout(500);
  await d.fill('input[placeholder="Vorname Nachname"]', "Kai Probe");
  await d.getByRole("button", { name: "Speichern" }).first().click(); await d.waitForTimeout(1500);
  await rail(d, "set");
  const setTitel = (await haupt(d)).split("Einstellungen\n")[1] || "";
  ergebnis["④a Einstellungen titre le nom saisi « Kai Probe »"] = /^\s*DU\s*\n\s*Kai Probe/.test(setTitel);
  await rail(d, "chats");
  await d.getByText("Dorian Hellmann", { exact: true }).first().click(); await d.waitForTimeout(2000);
  await d.locator("textarea:visible").first().fill("P037 Antwort der Dispo");
  await d.locator('button[aria-label="Senden"]:visible').last().click(); await d.waitForTimeout(2000);
  const msgs = (await db.query("select value::jsonb v from public.app_state where key = 'state:msgs'")).rows[0].v;
  const antwort = msgs.find((m) => m && m.text === "P037 Antwort der Dispo");
  if (!antwort) kaputt("ecran", "la réponse au Mitarbeiter n'est pas enregistrée");
  ergebnis["④b fil du Mitarbeiter : l'expéditeur est « Kai Probe » (pas « P-Dispo-Doppel »)"] = antwort.von === "Kai Probe";
  await cd.close();

  // ② Statistiker : « Anheften » dans Ganzes Team
  const cs = await kontext(); const s = await cs.newPage();
  await anmelden(s, "p-rolle-statistiker@bank.test");
  await s.waitForSelector(".side button", { timeout: 120000 }); await s.waitForTimeout(3000);
  await teamOeffnen(s);
  await s.getByText("Ganzes Team", { exact: true }).first().click(); await s.waitForTimeout(2500);
  await s.locator("textarea:visible").first().fill("P037 Statistik-Notiz");
  await s.locator('button[aria-label="Senden"]:visible').last().click(); await s.waitForTimeout(2000);
  const mn = s.locator('button[aria-label="Nachrichtenmenü"]:visible');
  await mn.nth((await mn.count()) - 1).click(); await s.waitForTimeout(800);
  ergebnis["② Statistiker (sans schreiben.chat_anheften) : pas de « Anheften »"] = (await s.getByRole("button", { name: "Anheften" }).count()) === 0;
  await cs.close();

  // ③ compte sans profil : tap sur le bouton Dispo-Team
  const co = await kontext(); const o = await co.newPage();
  await anmelden(o, "p037-dispo-ohne@bank.test");
  await o.waitForSelector('button[data-anker="dispoteam.kopf"]', { timeout: 120000 }); await o.waitForTimeout(2000);
  await o.locator('button[data-anker="dispoteam.kopf"]').click(); await o.waitForTimeout(1200);
  const t3 = await toasts(o);
  ergebnis["③ refus du compte sans profil : pas de code interne « kein_profil » à l'écran"] = !/kein_profil/.test(t3 + (await haupt(o)));
  await co.close();
} catch (e) { await browser.close(); server.close(); kaputt("geste", e); }
await browser.close(); server.close();
let rot = 0;
for (const [k, ok] of Object.entries(ergebnis)) { console.log(`${ok ? "VERT " : "ROUGE"} ${k}`); if (!ok) rot++; }
process.exit(rot ? 1 : 0);
