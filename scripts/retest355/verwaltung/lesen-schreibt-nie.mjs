// RETEST 3.5.5 · RETEST-355 R6 — « Lesen schreibt nie » (Stammdaten, Lohn, Geo). NUR STAGING-UI, nur VT2609-Testkonten.
//   node scripts/retest355/verwaltung/lesen-schreibt-nie.mjs --trocken   Voraussetzungen melden, nichts öffnen
//   node scripts/retest355/verwaltung/lesen-schreibt-nie.mjs             echter Lauf (erst nach « STAGING FREI 3.5.5 <SHA> » des Deploy-Agenten)
//   RETEST355_URL / JOSAN_STAGING_URL  Staging-Adresse ; JOSAN_V10_KAMPAGNE_PASSWORT nur gelesen, nie ausgegeben.
// Je Ansicht : öffnen, 8 s ruhen, bis Seitenende scrollen, ALLE Anfragen mitschneiden ; erwartet 0 Schreib-Anfragen
//   (nicht-GET auf rest/v1 inkl. rpc, functions/v1). Benannte Lese-Funktion : POST admin-accounts {action:"list"} (kein Schreiben).
// NIEMALS gedrückt : « Stammdaten und Löhne abgleichen » (DiagnoseView.jsx:1294, EXT-33 S02), « Bearbeiten »/« Speichern ».
// Geo (EXT-25) : erst NACH dem Öffnen 0 Schreib-Anfragen ; die Geste im Inhalt (ein Klick auf main.main) wird nur BEOBACHTET (kein ROT).
// Rollen -> Konto : verwaltung, lohn, dispo-Ersatz = fahrgemeinschaft (Konto « dispo » gibt es nicht ; Unterkunft/Fahrgemeinschaft sind die Geo-Rollen).
// Ansichten (App.jsx NAV, train-r355 4bd9b4006) : stamm · loehne · lohnauto · lohnmonat · unterkunft · fahrgemeinschaft · lage.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { anmeldenVt2609ImFenster } from "../../v10/oeil/vt2609-anmeldung.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const BELEG = path.resolve(HIER, "../../../docs/AUTOPILOT/RETEST355/verwaltung");
const ZIEL = (process.env.RETEST355_URL || process.env.JOSAN_STAGING_URL || "https://josan-app-staging.josan-cockpit.workers.dev").replace(/\/+$/, "");
const KONTO = (r) => `p-rolle-${r}@josan-test.invalid`;
const TROCKEN = process.argv.includes("--trocken");
const ERG = [];
const FAELLE = [
  { rolle: "verwaltung", ansichten: ["stamm", "loehne", "lohnauto", "lohnmonat"] },
  { rolle: "lohn", ansichten: ["stamm", "loehne", "lohnauto", "lohnmonat"] },
  { rolle: "fahrgemeinschaft", ansichten: ["fahrgemeinschaft", "lage"], geo: true },
  { rolle: "unterkunft", ansichten: ["unterkunft"], geo: true },
];
const uhr = () => new Date().toISOString().slice(11, 19) + "Z";
function melde(status, rolle, ansicht, erwartet, beobachtet) {
  const z = { status, rolle, ansicht, erwartet, beobachtet: String(beobachtet || "").replace(/\s+/g, " ").slice(0, 300), zeit: uhr() };
  ERG.push(z); console.log(`${status.padEnd(14)} · ${rolle} · ${ansicht} · erwartet: ${erwartet} · beobachtet: ${z.beobachtet}`);
}
const starten = async () => { try { return await chromium.launch(); } catch { return chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }); } };
// Spiegel von src/lib/leseAufrufe.js (train-r355): PostgREST ruft jede RPC per POST ; Lese-Türen zählen nicht als Schreiben, werden aber gezählt (Spalte « Lese-Tür »).
const LESE_RPCS = ["app_speicher_statistik", "app_state_praefix_marken", "verlauf_seite", "glocke_meldungen", "eigene_mitarbeiter_id", "push_kette_bereit", "baustelle_lohnmonate_gesperrt", "baustelle_loeschen_vorschau", "dokumente_offene_pflicht_zaehlen", "kv_tabellen_lesen", "kv_tabellen_lesen_versioniert"];
const istLeseRpc = (n) => /(_lesen|_lesbar)$|^meine_/.test(n) || LESE_RPCS.includes(n);
const istLeseFunktion = (u, body) => /\/functions\/v1\/admin-accounts/.test(u) && /"action"\s*:\s*"list"/.test(body || "");
const rpcName = (u) => (new URL(u).pathname.match(/\/rest\/v1\/rpc\/([^/?]+)/) || [])[1];

async function sitzung(browser, rolle) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "de-DE", serviceWorkers: "block" });
  const page = await ctx.newPage();
  let r = { lebt: false };
  for (let v = 0; v < 3 && !r.lebt; v++) {
    try { await page.goto(ZIEL + "/", { waitUntil: "domcontentloaded", timeout: 90000 }); r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO(rolle) }, sekunden: 90 }); }
    catch (e) { r = { lebt: false, zustand: "fehler", grund: String(e.message).split("\n")[0] }; }
  }
  if (!r.lebt) { await ctx.close(); throw new Error(`Anmeldung ${rolle}: ${r.zustand}`); }
  await page.waitForSelector("nav.side-nav, nav", { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2500);
  const netz = { schreib: [], gelesen: 0, leseTuer: [], fehler: [] };
  page.on("request", (q) => { const u = q.url(); if (!/\/(rest|functions)\/v1\//.test(u)) return; if (q.method() === "GET" || q.method() === "HEAD" || q.method() === "OPTIONS") { netz.gelesen++; return; }
    const rpc = rpcName(u); if (rpc && istLeseRpc(rpc)) { netz.leseTuer.push(rpc); return; }
    if (!istLeseFunktion(u, q.postData())) netz.schreib.push(`${q.method()} ${new URL(u).pathname}${q.postData() && /rpc\//.test(u) ? "" : ""}`); });
  page.on("response", (x) => { if (x.status() >= 400 && /\/(rest|functions)\/v1\//.test(x.url())) netz.fehler.push(`${x.status()} ${new URL(x.url()).pathname}`); });
  return { ctx, page, netz };
}
const geh = async (page, v) => { const ok = await page.waitForFunction((id) => { const b = document.querySelector(`[data-view="${id}"]`); if (b) { b.click(); return true; } return false; }, v, { timeout: 15000 }).then(() => true).catch(() => false); await page.waitForTimeout(1500); return ok; };

async function fall(browser, f) {
  let s;
  try { s = await sitzung(browser, f.rolle); } catch (e) { return melde("NICHT MÖGLICH", f.rolle, "Anmeldung", "Sitzung", String(e.message).split("\n")[0]); }
  try {
    for (const v of f.ansichten) {
      s.netz.schreib.length = 0; s.netz.fehler.length = 0; s.netz.gelesen = 0; s.netz.leseTuer.length = 0;
      if (!(await geh(s.page, v))) { melde("NICHT MÖGLICH", f.rolle, v, "Menüeintrag vorhanden", `data-view=${v} fehlt für diese Rolle`); continue; }
      await s.page.waitForTimeout(8000);
      await s.page.evaluate(() => scrollTo(0, document.body.scrollHeight)); await s.page.waitForTimeout(1500);
      melde(s.netz.schreib.length === 0 ? "GRÜN" : "ROT", f.rolle, `${v} (Öffnen)`, "0 Schreib-Anfragen (POST/PATCH/PUT/DELETE, rpc)", `${s.netz.schreib.length} Schreib · ${s.netz.gelesen} GET · ${s.netz.leseTuer.length} Lese-Tür-POST${s.netz.leseTuer.length ? " (" + [...new Set(s.netz.leseTuer)].join(",") + ")" : ""}${s.netz.schreib.length ? " · " + [...new Set(s.netz.schreib)].join(" | ") : ""}${s.netz.fehler.length ? " · HTTP>=400: " + [...new Set(s.netz.fehler)].join(",") : ""}`);
      if (f.geo) {   // EXT-25 : Geste im Inhalt ; nur beobachten
        s.netz.schreib.length = 0;
        await s.page.mouse.click(640, 450).catch(() => {}); await s.page.waitForTimeout(3000);
        melde("BEOBACHTET", f.rolle, `${v} (nach Geste)`, "Geo-Cache darf erst jetzt senden (je Schlüssel einmal)", `${s.netz.schreib.length} Schreib: ${[...new Set(s.netz.schreib)].join(" | ") || "keine"}`);
      }
    }
  } finally { await s.ctx.close(); }
}

async function lauf() {
  fs.mkdirSync(BELEG, { recursive: true });
  if (TROCKEN) { console.log(`TROCKEN · Ziel ${ZIEL.replace(/^https?:\/\//, "")} · Passwort ${process.env.JOSAN_V10_KAMPAGNE_PASSWORT ? "gesetzt" : "FEHLT"} · Fälle ${FAELLE.map((f) => f.rolle + ":" + f.ansichten.join("+")).join(" ")}`); return; }
  if (!process.env.JOSAN_V10_KAMPAGNE_PASSWORT) throw new Error("BLOQUÉ: JOSAN_V10_KAMPAGNE_PASSWORT fehlt");
  const browser = await starten();
  try { for (const f of FAELLE) { try { await fall(browser, f); } catch (e) { melde("NICHT MÖGLICH", f.rolle, "Ablauf", "läuft durch", String(e.message).split("\n")[0]); } } }
  finally { await browser.close(); }
  fs.writeFileSync(path.join(BELEG, "ergebnis-r6.json"), JSON.stringify(ERG, null, 1));
  const n = (s) => ERG.filter((z) => z.status === s).length;
  console.log(`SUMME grün ${n("GRÜN")} · rot ${n("ROT")} · beobachtet ${n("BEOBACHTET")} · nicht möglich ${n("NICHT MÖGLICH")}`);
}
await lauf();
