// ============================================================
//  COCKPIT-TEST · KAPITEL 10 — DAS SPIEL AM SCHIRM (Staging).
//  Auftrag #20 6524717732. Meldet ein Kampagnenkonto über die Tür der Maison
//  an (anmeldenVt2609ImFenster: das Passwort liest nur sie, nie dieses Skript),
//  öffnet „Leistungsnachweise“ und hält Bildschirmfotos bei 390 px und am
//  Desktop fest. Fotos gehen in --aus (außerhalb des Repos).
//
//  node scripts/cockpit/k10-schirm.mjs --konto p-rolle-lnb --aus DIR [--schritt lesen]
// ============================================================
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { anmeldenVt2609ImFenster } from "../v10/oeil/vt2609-anmeldung.mjs";
import { kontoMail } from "../v10/lauf4/ecran/konten.mjs";
import { basisPruefen, journalGefahr } from "../v10/lauf4/ecran/anmelden.mjs";

const args = process.argv.slice(2);
const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const BASIS = basisPruefen(arg("--basis", "https://josan-app-staging.josan-cockpit.workers.dev"));
const KONTO = arg("--konto", "p-rolle-lnb");
const AUS = arg("--aus");
if (!AUS) { console.error("--aus fehlt"); process.exit(2); }
const gefahr = journalGefahr();
if (gefahr) { console.error(gefahr); process.exit(2); }
mkdirSync(AUS, { recursive: true });

const browser = await chromium.launch();
const bericht = [];
const foto = async (page, name) => { const p = join(AUS, `${name}.png`); await page.screenshot({ path: p, fullPage: false }); bericht.push({ foto: p }); };
try {
  const context = await browser.newContext({ locale: "de-DE", timezoneId: "Europe/Berlin", viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const netzFehler = [];
  page.on("requestfailed", (q) => { try { const u = new URL(q.url()); netzFehler.push(`${q.method()} ${u.host}${u.pathname} ${q.failure() ? q.failure().errorText : ""}`); } catch { /* */ } });
  page.on("response", (q) => { if (q.status() >= 400) { try { const u = new URL(q.url()); netzFehler.push(`${q.status()} ${q.request().method()} ${u.host}${u.pathname}`); } catch { /* */ } } });
  bericht.push({ netzFehler });
  await page.goto(BASIS, { waitUntil: "domcontentloaded", timeout: 90000 });
  const r = await anmeldenVt2609ImFenster(page, { karte: { konto: kontoMail(KONTO), kurz: KONTO }, sekunden: 45 });
  bericht.push({ anmeldung: { lebt: r.lebt, zustand: r.zustand, grund: r.grund } });
  if (!r.lebt) {
    const t = await page.evaluate(() => document.body.innerText);
    const i = t.indexOf("Dein Konto");
    bericht.push({ schirm: i >= 0 ? t.slice(i, i + 200) : t.slice(0, 300) });
    await foto(page, `${KONTO}-anmeldung`);
    throw new Error("Anmeldung: " + r.grund);
  }
  await page.waitForTimeout(2500);
  await foto(page, `${KONTO}-start-desktop`);
  // Navigation „Leistungsnachweise“.
  const nav = page.getByText(arg("--nav", "Leistungsnachweise"), { exact: true }).first();
  if (await nav.count()) await nav.click({ timeout: 15000 }); else bericht.push({ nav: "nicht gefunden" });
  await page.waitForTimeout(2500);
  await foto(page, `${KONTO}-ln-desktop`);
  bericht.push({ ln_text: (await page.evaluate(() => document.body.innerText)).slice(0, 3000) });
  // --klick "A|B|C": Texte nacheinander anklicken, nach jedem ein Foto (Desktop + 390).
  const klicks = (arg("--klick", "") || "").split("|").map((x) => x.trim()).filter(Boolean);
  for (const [i, t] of klicks.entries()) {
    try {
      const knopf = page.getByRole("button", { name: t, exact: true }).first();
      if (await knopf.count()) await knopf.click({ timeout: 10000 }); else await page.getByText(t, { exact: false }).first().click({ timeout: 10000 });
      await page.waitForTimeout(Number(arg("--warten", "2000")));
      await foto(page, `${KONTO}-k${i + 1}-desktop`);
      bericht.push({ klick: t, text: (await page.evaluate(() => (document.querySelector("main") || document.body).innerText)).slice(0, 2500) });
    } catch (e) { bericht.push({ klick: t, fehler: String(e.message).slice(0, 160) }); }
  }
  // --upload DATEI: Papier-LN erfassen (nur Testdateien „TEST-COCKPIT…“), dann „Nur nicht zugeordnete“.
  const upload = arg("--upload");
  if (upload) {
    if (!/TEST-COCKPIT/.test(upload)) throw new Error("--upload nur mit TEST-COCKPIT-Datei");
    await page.getByRole("button", { name: "＋ Papier-Leistungsnachweis erfassen" }).first().click({ timeout: 10000 });
    await page.fill('[data-anker="ln-postfach.papier-herkunft"]', "TEST-COCKPIT Schirmtest K10");
    await page.setInputFiles('[data-anker="ln-postfach.papier-datei"]', upload);
    // Bis die Warteschlange leer ist („… Änderung wartet“), höchstens 90 s.
    for (let i = 0; i < 45; i++) {
      await page.waitForTimeout(2000);
      const wartet = await page.evaluate(() => /Änderung(en)? wartet/.test(document.body.innerText));
      if (!wartet && i > 1) break;
    }
    bericht.push({ warteschlange: await page.evaluate(() => (document.body.innerText.match(/[^\n]*Änderung(en)? wartet[^\n]*/) || ["leer"])[0]) });
    await foto(page, `${KONTO}-upload-desktop`);
    const nz = page.getByText(/Nur nicht zugeordnete/).first();
    bericht.push({ nurNichtZugeordnet: await nz.innerText().catch(() => null) });
    await nz.click().catch(() => {});
    await page.waitForTimeout(3000);
    await foto(page, `${KONTO}-upload-liste-desktop`);
    const t = await page.evaluate(() => document.body.innerText);
    const i = t.indexOf("TEST-COCKPIT Schirmtest K10");
    bericht.push({ upload: i >= 0 ? t.slice(Math.max(0, i - 300), i + 700) : "TEST-COCKPIT-Eintrag nicht gefunden", fehlerText: (t.match(/[^\n]*(Fehler|nicht möglich|abgelehnt)[^\n]*/g) || []).slice(0, 5) });
  }
  // --korrektur: am (einzigen) nicht zugeordneten TEST-COCKPIT-Scan „Korrektur anfordern“,
  // erst ohne Grund absenden, dann mit „TEST-COCKPIT …“-Grund.
  if (args.includes("--korrektur")) {
    await page.getByText(/Nur nicht zugeordnete/).first().click();
    await page.waitForTimeout(2500);
    const karte = page.locator("text=Ohne Baustelle").first().locator("xpath=ancestor::*[.//button[contains(., 'Korrektur anfordern')]][1]");
    await karte.getByRole("button", { name: /Korrektur anfordern/ }).first().click({ timeout: 10000 });
    await page.waitForTimeout(2000);
    await foto(page, `${KONTO}-korrektur-dialog-desktop`);
    const t = await page.evaluate(() => document.body.innerText);
    const i = t.indexOf("Korrektur");
    bericht.push({ korrekturDialog: t.slice(Math.max(0, t.lastIndexOf("Ohne Baustelle")), t.lastIndexOf("Ohne Baustelle") + 1500), i });
  }
  // --zuordnen-ansehen: am nicht zugeordneten TEST-COCKPIT-Scan „Zuordnen“ öffnen (nicht bestätigen).
  if (args.includes("--zuordnen-ansehen")) {
    await page.getByText(/Nur nicht zugeordnete/).first().click();
    await page.waitForTimeout(2500);
    const karte = page.locator("text=Ohne Baustelle").first().locator("xpath=ancestor::*[.//button[contains(., 'Zuordnen')]][1]");
    await karte.getByRole("button", { name: /Zuordnen/ }).first().click({ timeout: 10000 });
    await page.waitForTimeout(2000);
    await foto(page, `${KONTO}-zuordnen-desktop`);
    const t = await page.evaluate(() => document.body.innerText);
    const i = t.lastIndexOf("Ohne Baustelle");
    bericht.push({ zuordnenDialog: t.slice(i, i + 1800) });
  }
  // --optionen: die Auswahllisten der Seite (Vorlagen, Träger, Prüfung, Ablehnungsgründe).
  if (args.includes("--optionen")) bericht.push({ optionen: await page.evaluate(() => [...document.querySelectorAll("main select")].map((x) => [...x.options].map((o) => o.text.trim()))) });
  bericht.push({ knoepfe: await page.evaluate(() => [...document.querySelectorAll("main button, main [role=tab]")].map((b) => b.innerText.trim()).filter((x) => x && x.length < 40).slice(0, 120)) });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(1500);
  await foto(page, `${KONTO}-ln-390`);
  await context.close();
} catch (e) {
  bericht.push({ fehler: String((e && e.message) || e).slice(0, 300) });
} finally {
  await browser.close();
  writeFileSync(join(AUS, `${KONTO}-bericht.json`), JSON.stringify(bericht, null, 1));
  console.log(JSON.stringify(bericht.filter((b) => !b.ln_text), null, 1));
}
