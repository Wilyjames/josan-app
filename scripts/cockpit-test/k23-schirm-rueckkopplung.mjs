// ============================================================
//  COCKPIT-TEST · KAPITEL 23 — AM SCHIRM, ZWEITER TEIL (Rückkopplung).
//
//  K23.10 : die Abteilung (p-rolle-material) schlägt zur Aufgabe
//           « TEST-COCKPIT K23 Aufgabe … » eine Frist vor und antwortet ;
//           die Geschäftsführung (p-rolle-chefin) akzeptiert in der Überwachung.
//  K23.13 : die Abteilung sendet « TEST-COCKPIT K23 Bericht », die GF liest ihn.
//  K23.4  : der Schirm « Entscheidungen » bietet « Übernehmen » an — NUR
//           gelesen : der Titel der Aufgabe käme aus dem Fakt und trüge
//           keinen TEST-COCKPIT-Präfix.
//  K23.15 : der Kompass/Digest nennt « nicht gemessen ».
//
//  Fasst nur eigene TEST-COCKPIT-Einträge an ; löscht und überschreibt
//  nichts. Nur Staging. Fotos nach --fotos (nicht committen), Namen maskiert.
//    node scripts/cockpit-test/k23-schirm-rueckkopplung.mjs [--fotos DIR]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";
import { umgebungVonHost } from "../../src/lib/umgebung.js";

const STAGING = (process.env.JOSAN_STAGING_URL || "https://josan-app-staging.josan-cockpit.workers.dev").replace(/\/+$/, "");
const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const FOTOS = path.resolve(arg("--fotos", "k23-fotos"));
const KONTO = (r) => `p-rolle-${r}@josan-test.invalid`;
const P = "TEST-COCKPIT K23";
const MASKE = ['[data-anker^="kompass"]', ".kompass", '[data-anker="gf.ma-dashboard"]', ".d4-objekte", ".d4-gitter",
  ".koo-digest", ".kf-item-g", "td", ".td-msg b", ".ef-betroffen", ".blr-fakten"];

if (umgebungVonHost(new URL(STAGING).hostname) !== "staging") { console.error(`BANK KAPUTT : ${STAGING} ist kein Staging`); process.exit(2); }
if (!process.env.JOSAN_V10_KAMPAGNE_PASSWORT) { console.error("BLOQUÉ : JOSAN_V10_KAMPAGNE_PASSWORT fehlt"); process.exit(2); }
fs.mkdirSync(FOTOS, { recursive: true });

const bericht = [];
let code = 0;
const zeile = (gruen, punkt, text) => { bericht.push(`${gruen ? "GRÜN" : "ROT "} ${punkt} ${text}`); if (!gruen) code = Math.max(code, 1); };
const foto = (page, name) => page.screenshot({ path: path.join(FOTOS, `${name}.png`), fullPage: true, mask: MASKE.map((s) => page.locator(s)) }).catch(() => {});
const text = (page) => page.evaluate(() => document.body.innerText);
async function oeffnen(page, view) {
  const ok = await page.waitForFunction((id) => {
    const b = document.querySelector(`[data-view="${id}"]`) || document.querySelector(`[data-anker="mobbar-${id}"]`);
    if (b) b.click(); return !!b;
  }, view, { timeout: 20000 }).then(() => true).catch(() => false);
  await page.waitForTimeout(4500);
  return ok;
}
// Die Karte (nächster Vorfahr mit Klasse kf-item), die unseren Titel trägt.
const karte = (page) => page.locator(".kf-item", { hasText: `${P} Aufgabe` }).last();

async function material(page, tag, schreiben) {
  if (!await oeffnen(page, "todos")) { zeile(false, "K23.10", `${tag} Menüeintrag todos fehlt`); return; }
  const k = karte(page);
  if (!await k.count()) { zeile(false, "K23.10", `${tag} Aufgabe « ${P} Aufgabe » bei Material nicht sichtbar`); await foto(page, `k23b-material-${tag}`); return; }
  zeile(true, "K23.8", `${tag} die zugewiesene Aufgabe ist bei der Materialwirtschaft sichtbar`);
  if (schreiben) {
    const frist = k.locator('[data-anker="todo.koordination.todo-organisation-frist"]');
    if (await frist.count()) {
      await frist.first().fill("2026-11-04").catch(async () => { await frist.first().click(); await page.keyboard.type("04.11.2026"); });
      await k.locator('[data-anker="todo.koordination.todo-organisation"]').first().click();
      await page.waitForTimeout(2500);
      zeile(/Organisation vorgeschlagen/.test(await text(page)), "K23.10", `${tag} Frist 04.11.2026 vorgeschlagen`);
    } else zeile(/Organisation: (vorgeschlagen|akzeptiert)|Organisation aktualisieren/.test(await k.innerText()), "K23.10", `${tag} Organisation war schon vorgeschlagen`);
    const k2 = karte(page);
    // Der Faden ist eingeklappt : « 💬 Nachrichten » öffnet ihn (TodoEcke.jsx:664).
    await k2.getByRole("button", { name: /Nachrichten/ }).first().click().catch(() => {});
    await page.waitForTimeout(800);
    const msg = k2.locator('[data-anker="todo.koordination.todo-nachricht"]');
    if (await msg.count()) {
      await msg.first().fill(`${P} Antwort: Bestand wird bis Mittwoch geprüft`);
      await k2.locator('[data-anker="todo.koordination.todo-nachricht-senden"]').first().click();
      await page.waitForTimeout(2500);
      zeile((await karte(page).innerText()).includes(`${P} Antwort`), "K23.10", `${tag} Antwort an der Aufgabe sichtbar`);
    } else zeile(false, "K23.10", `${tag} Nachrichtenfeld fehlt an der Aufgabe`);
    // K23.13 — Bericht an die Leitung.
    const neu = page.getByRole("button", { name: /＋\s*Bericht/ });
    if ((await text(page)).includes(`${P} Bericht`)) zeile(true, "K23.13", `${tag} « ${P} Bericht » liegt schon in « Meine Berichte » (kein zweiter angelegt)`);
    else if (await neu.count()) {
      await neu.first().click(); await page.waitForTimeout(800);
      const form = page.locator(".kf-item", { hasText: "Zeitraum" }).last();
      await form.locator('label:has-text("Titel") input').first().fill(`${P} Bericht ${new Date().toISOString().slice(0, 16)}`);
      await form.locator('label:has-text("Text") textarea').first().fill(`${P}: 3 Rückgaben offen, Kosten Nachbestellung 120 €.`);
      await form.getByRole("button", { name: "Senden" }).first().click();
      await page.waitForTimeout(3000);
      const t = await text(page);
      zeile(!/Fehler|nicht gespeichert/i.test(t) && t.includes(`${P} Bericht`), "K23.13", `${tag} Bericht an die Leitung gesendet`);
      zeile(false, "K23.13b", `${tag} das Bericht-Formular bietet keine Kennzahlen an (nur Titel/Text/Baustelle/SID/Anhang) → FRAGE`);
    } else zeile(false, "K23.13", `${tag} « ＋ Bericht » fehlt`);
  }
  await foto(page, `k23b-material-${tag}`);
}

async function chefin(page, tag, schreiben) {
  if (schreiben) {
    if (!await oeffnen(page, "ueberwachung")) { zeile(false, "K23.10", `${tag} Menüeintrag ueberwachung fehlt`); return; }
    const k = page.locator(".kf-item", { hasText: `${P} Aufgabe` }).last();
    const akz = k.getByRole("button", { name: /Organisation akzeptieren/ });
    if (await akz.count()) {
      await akz.first().click(); await page.waitForTimeout(2500);
      zeile(/Organisation akzeptiert/.test(await text(page)), "K23.10", `${tag} GF akzeptiert die vorgeschlagene Frist`);
    } else zeile(/akzeptiert/.test(await k.innerText().catch(() => "")), "K23.10", `${tag} Organisation ${/akzeptiert/.test(await k.innerText().catch(() => "")) ? "schon akzeptiert" : "nicht zum Akzeptieren angeboten"}`);
    await foto(page, `k23b-chefin-ueberwachung-${tag}`);
    // Der Faden der Aufgabe lebt in « Alle Aufgaben » (AufgabeZeile, « 💬 Kommentare »),
    // nicht in der Überwachung.
    if (await oeffnen(page, "todosall")) {
      const a = page.locator(".kf-item", { hasText: `${P} Aufgabe` }).last();
      await a.getByRole("button", { name: /Kommentare|💬/ }).first().click().catch(() => {});
      await page.waitForTimeout(1000);
      zeile((await a.innerText().catch(() => "")).includes(`${P} Antwort`), "K23.10", `${tag} Antwort der Abteilung beim Auftraggeber sichtbar (Alle Aufgaben › Kommentare)`);
      await foto(page, `k23b-chefin-alleaufgaben-${tag}`);
    }
  }
  if (await oeffnen(page, "berichte")) {
    const t = await text(page);
    zeile(t.includes(`${P} Bericht`), "K23.13", `${tag} Bericht « ${P} Bericht » bei der GF angekommen`);
    const z = page.locator("[data-anker='chefin-bericht-lesen'], .kf-item", { hasText: `${P} Bericht` }).first();
    if (await z.count()) {
      await z.click().catch(() => {}); await page.waitForTimeout(2000);
      const leser = await page.locator('[data-anker="bericht-leser-text"]').first().innerText().catch(() => "");
      zeile(leser.includes(P), "K23.13", `${tag} Bericht im Leser geöffnet`);
    }
    await foto(page, `k23b-chefin-berichte-${tag}`);
  } else zeile(false, "K23.13", `${tag} Menüeintrag berichte fehlt`);
  if (await oeffnen(page, "entscheidungen")) {
    const n = await page.getByRole("button", { name: /Übernehmen/ }).count();
    zeile(n > 0, "K23.4", `${tag} « Übernehmen » an ${n} Vorgängen angeboten (nicht ausgelöst : kein Präfix möglich)`);
    await foto(page, `k23b-chefin-entscheidungen-${tag}`);
  }
  if (await oeffnen(page, "gfcockpit")) {
    const t = await text(page);
    zeile(/NICHT GEMESSEN|nicht gemessen/.test(t), "K23.15", `${tag} Lücken werden genannt (« nicht gemessen »)`);
  }
}

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const { anmeldenVt2609ImFenster } = await import("../v10/oeil/vt2609-anmeldung.mjs");
try {
  for (const [rolle, w, h, schreiben] of [["material", 1280, 900, true], ["material", 390, 844, false], ["chefin", 1280, 900, true], ["chefin", 390, 844, false]]) {
    const tag = `${rolle}-${w}`;
    let ctx; let page; let r = { lebt: false };
    for (let v = 0; v < 3 && !r.lebt; v++) {
      if (ctx) await ctx.close().catch(() => {});
      ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: "de-DE", serviceWorkers: "block", ...(w < 600 ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}) });
      page = await ctx.newPage();
      try { await page.goto(STAGING + "/", { waitUntil: "domcontentloaded", timeout: 90000 }); r = await anmeldenVt2609ImFenster(page, { karte: { konto: KONTO(rolle) }, sekunden: 90 }); }
      catch (e) { r = { lebt: false, zustand: "fehler", grund: String(e.message).split("\n")[0] }; }
    }
    if (!r.lebt) { bericht.push(`BANK ${tag} : Anmeldung nicht offen (${r.zustand || ""} ${r.grund || ""})`); code = 2; await ctx.close(); continue; }
    await page.waitForTimeout(3000);
    await page.getByText("Später einrichten", { exact: false }).first().click({ timeout: 2000 }).catch(() => {});
    if (rolle === "material") await material(page, tag, schreiben); else await chefin(page, tag, schreiben);
    await ctx.close();
  }
} finally { await browser.close().catch(() => {}); }
console.log(bericht.join("\n"));
console.log(`${code === 0 ? "OK" : code === 1 ? "ROT" : "BANK KAPUTT"} — k23-schirm-rueckkopplung : grün ${bericht.filter((b) => b.startsWith("GRÜN")).length} / rot ${bericht.filter((b) => b.startsWith("ROT")).length}`);
process.exit(code);
