// ============================================================
//  COCKPIT-TEST · K0304.11 AM SCHIRM — « Eine wirtschaftliche Auffälligkeit
//  kann zu einer Aufgabe werden ».
//  Statistiker: Wirtschaft → Befund « TEST-COCKPIT … » anlegen → « Aufgabe
//  anlegen ». Danach der Eigentümer (Verwaltung): die Aufgabe steht in seiner
//  Liste. Legt NUR neue Einträge mit Präfix TEST-COCKPIT an; nichts wird
//  gelöscht oder überschrieben.
//
//  node scripts/cockpit-k0304/kette-befund.mjs --aus <dir>
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import { anmeldenVt2609ImFenster } from "../v10/oeil/vt2609-anmeldung.mjs";
import { kontoMail, PROFIL_KONTO } from "../v10/lauf4/ecran/konten.mjs";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const BASIS = basisPruefen("https://josan-app-staging.josan-cockpit.workers.dev");
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const A = (n) => `[data-anker="${n}"]`;

async function oeffnen(browser, rolle) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  await page.goto(BASIS + "/", { waitUntil: "domcontentloaded", timeout: 45000 });
  const a = await anmeldenVt2609ImFenster(page, { karte: { konto: kontoMail(PROFIL_KONTO[rolle]) }, sekunden: 45 });
  if (!a.lebt) throw new Error(`Anmeldung ${rolle}: ${a.grund}`);
  await warten(1500);
  return { ctx, page };
}

async function foto(page, aus, name) {
  await page.screenshot({ path: join(aus, `${name}-1440.png`) });
  await page.setViewportSize({ width: 390, height: 844 });
  await warten(600);
  await page.screenshot({ path: join(aus, `${name}-390.png`) });
  await page.setViewportSize({ width: 1440, height: 900 });
}

async function main() {
  const gefahr = journalGefahr();
  if (gefahr) throw new Error(gefahr);
  const i = process.argv.indexOf("--aus");
  const aus = i > 0 ? process.argv[i + 1] : null;
  if (!aus) throw new Error("--aus <dir> fehlt");
  mkdirSync(aus, { recursive: true });
  const stempel = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "");
  const j = process.argv.indexOf("--nur-eigentuemer");
  const nurEigentuemer = j > 0 ? process.argv[j + 1] : null;
  const titel = nurEigentuemer || `TEST-COCKPIT K0304.11 Befund ${stempel}`;
  const proxy = process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined;
  const browser = await chromium.launch({ proxy });
  const befund = { titel, schritte: [] };
  const schritt = (s, ok, mehr = {}) => { befund.schritte.push({ s, ok, ...mehr }); console.log(`${ok ? "OK " : "NEIN"} ${s}${mehr.grund ? " — " + mehr.grund : ""}`); };
  try {
    if (nurEigentuemer) throw Object.assign(new Error("nur"), { nur: true });
    // 1) Statistiker legt den Befund an
    const st = await oeffnen(browser, "statistiker");
    // Oktober 2026 ist auf Staging abgeschlossen: der Zeitraum geht auf den
    // nächsten Monat (Statistik › weiter), dann über die Seitenleiste nach Wirtschaft.
    await st.page.goto(BASIS + "/rentab", { waitUntil: "domcontentloaded" });
    await st.page.waitForSelector(".st-heute", { timeout: 30000 });
    await st.page.locator(".st-period .seg button", { hasText: "Monat" }).first().click();
    await warten(800);
    await st.page.locator(".st-heute").locator("xpath=preceding-sibling::button[1]").click();
    await warten(1500);
    schritt("Zeitraum auf den nächsten Monat", true, { zeitraum: (await st.page.locator(".st-heute").locator("xpath=..").innerText()).replace(/\s+/g, " ").slice(0, 80) });
    await st.page.locator(".side").getByText("Wirtschaft", { exact: true }).click();
    await st.page.waitForSelector(A("wirtschaft.befund.form"), { timeout: 30000 });
    await st.page.fill(A("wirtschaft.befund.titel"), titel);
    await st.page.locator(A("wirtschaft.befund.titel")).blur();
    await st.page.fill(A("wirtschaft.befund.frist"), "2026-12-15");
    await st.page.fill(A("wirtschaft.befund.nachweis"), "TEST-COCKPIT Nachweis: Zuordnung geprüft");
    await st.page.locator(A("wirtschaft.befund.nachweis")).blur();
    await warten(500);
    const knopf = st.page.locator(A("wirtschaft.befund.anlegen"));
    const gesperrt = await knopf.isDisabled();
    schritt("Formular vollständig, Knopf frei", !gesperrt, gesperrt ? { grund: await knopf.getAttribute("title") } : {});
    if (gesperrt) throw new Error("Befund-Knopf gesperrt");
    const netz = [];
    st.page.on("response", (r) => { if (r.request().method() !== "GET" && /supabase|rest|rpc/.test(r.url())) netz.push(`${r.status()} ${r.request().method()} ${r.url().replace(/^https?:\/\/[^/]+/, "").split("?")[0]}`); });
    await knopf.click();
    const toasts = [];
    for (let k = 0; k < 16; k++) {
      await warten(250);
      const t = await st.page.evaluate(() => [...document.querySelectorAll(".toast, [role=status], [role=alert], .jg-toast")].map((e) => (e.innerText || "").trim()).filter(Boolean));
      for (const x of t) if (!toasts.includes(x)) toasts.push(x);
    }
    schritt("Antwort nach dem Klick", true, { toasts, netz: netz.slice(0, 12) });
    const zeile = st.page.locator(A("wirtschaft.befund"), { hasText: titel });
    await zeile.waitFor({ timeout: 20000 }).catch(() => {});
    schritt("Befund steht in der Liste", await zeile.count() === 1);
    await zeile.scrollIntoViewIfNeeded().catch(() => {});
    await foto(st.page, aus, "k0304-11-befund");
    // 2) Aufgabe anlegen
    await zeile.locator(A("wirtschaft.befund.aufgabe")).click();
    const aid = zeile.locator(A("wirtschaft.befund.aufgabe-id"));
    await aid.waitFor({ timeout: 20000 }).catch(() => {});
    const aidText = (await aid.count()) ? (await aid.innerText()).trim() : "";
    schritt("Aufgabe verknüpft", !!aidText, { aufgabe: aidText });
    await foto(st.page, aus, "k0304-11-aufgabe");
    await st.ctx.close();
    await eigentuemer();
  } catch (e) {
    if (e && e.nur) { await eigentuemer(); } else
    schritt("Abbruch", false, { grund: String((e && e.message) || e).slice(0, 200) });
  } finally { await browser.close(); }
  writeFileSync(join(aus, "kette-befund.json"), JSON.stringify(befund, null, 1));
  if (befund.schritte.some((s) => !s.ok)) process.exit(2);

  async function eigentuemer() {
    // 3) Eigentümer (Verwaltung) sieht die Aufgabe
    const vw = await oeffnen(browser, "verwaltung");
    await vw.page.goto(BASIS + "/todos", { waitUntil: "domcontentloaded" });
    await warten(5000);
    const suche = vw.page.getByPlaceholder("Titel, Baustelle", { exact: false }).first();
    await suche.fill(titel);
    await warten(1200);
    const sieht = await vw.page.getByText(titel, { exact: false }).first().isVisible().catch(() => false);
    schritt("Eigentümer Verwaltung sieht die Aufgabe (Suche, sichtbar)", sieht);
    await foto(vw.page, aus, "k0304-11-eigentuemer");
    await vw.ctx.close();
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch((e) => { console.error(String(e.message || e)); process.exit(1); });
