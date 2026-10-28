// ============================================================
//  RETEST 3.5.4 · DIE TÜR (28.10.2026) — eine Sitzung je Rolle, gegen
//  STAGING (Standard) oder LOKAL (Trockenlauf : vite + PGlite-Double aus
//  scripts/r354/_harness.mjs, DONNÉES INVENTÉES, kein Netz).
//
//    RETEST354_ZIEL=staging|lokal   (Standard staging)
//    RETEST354_URL                  Staging-Adresse (sonst JOSAN_STAGING_URL, sonst die bekannte)
//    JOSAN_V10_KAMPAGNE_PASSWORT    Passwort der Testkonten — nur gelesen, NIE ausgegeben
//
//  Jeder Prüfpunkt wird EINE Zeile :
//    OK|NICHT OK|NICHT GEPRÜFT · <Punkt> · <Prüfung> · Rolle <r> · <HH:MM:SSZ> · <HTTP/Fehler>
//  und landet zusätzlich in <BELEG>/ergebnis.jsonl. Nur Testdaten : alles,
//  was dieses Los anlegt, trägt die Marke « RETEST 3.5.4 ».
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const MARKE = "RETEST 3.5.4";
export const TEST_FICHE = `${MARKE} Büro-Test`;          // die eigens angelegte Büro-Fiche
export const TEST_FICHE_NEU = `${MARKE} Büro-Test (Name korrigiert)`;
export const ZIEL = (process.env.RETEST354_ZIEL || "staging").toLowerCase();
export const LOKAL = ZIEL === "lokal";
const HIER = path.dirname(fileURLToPath(import.meta.url));
export const BELEG = process.env.RETEST354_BELEG || path.resolve(HIER, "../../docs/AUTOPILOT/RETEST354", LOKAL ? "lokal" : "staging");
fs.mkdirSync(BELEG, { recursive: true });

export const GERAET = { desktop: { width: 1280, height: 900 }, telefon: { width: 390, height: 844 } };
const uhr = () => new Date().toISOString().slice(11, 19) + "Z";

// ---------- Protokoll ----------
export const ERGEBNIS = [];
export function melde(status, punkt, pruefung, rolle, extra = "", felder = null) {   // felder : zusätzliche Spalten für ergebnis.jsonl (z. B. { alarm, toastFehler })
  const z = { status, punkt, pruefung, rolle, zeit: uhr(), extra: String(extra || "").replace(/\s+/g, " ").slice(0, 300), ...(felder || {}) };
  ERGEBNIS.push(z);
  console.log(`${status.padEnd(13)} · ${punkt} · ${pruefung} · Rolle ${rolle} · ${z.zeit}${z.extra ? " · " + z.extra : ""}`);
  try { fs.appendFileSync(path.join(BELEG, "ergebnis.jsonl"), JSON.stringify({ ziel: ZIEL, ...z }) + "\n"); } catch { /* Protokoll ist Zugabe */ }
  return z;
}
export const pruefe = (bed, punkt, pruefung, rolle, extra, felder) => melde(bed ? "OK" : "NICHT OK", punkt, pruefung, rolle, extra, felder);

// ---------- Sitzung ----------
let LOKALE_WELT = null;   // { db, vite, browser, konten }
const LOKALE_KONTEN = {
  master: { id: "00000000-0000-4000-8000-000003540100", email: "master@r354.test", role: "disposition", drole: "master", maId: null, name: "Master Bank" },
  chefin: { id: "00000000-0000-4000-8000-000003540101", email: "chefin@r354.test", role: "disposition", drole: "chefin", maId: null, name: "Chefin Bank" },
  lohn: { id: "00000000-0000-4000-8000-000003540102", email: "lohn@r354.test", role: "disposition", drole: "lohn", maId: null, name: "Lohn Bank" },
  einsatzleiter: { id: "00000000-0000-4000-8000-000003540103", email: "el@r354.test", role: "disposition", drole: "einsatzleiter", maId: null, name: "EL Bank" },
};

async function lokaleWelt() {
  if (LOKALE_WELT) return LOKALE_WELT;
  const { weltBauen, viteStarten } = await import("../r354/_harness.mjs");
  const { lokaleWerte, lokaleSql } = await import("./lokal-welt.mjs");
  const konten = Object.values(LOKALE_KONTEN);
  const db = await weltBauen(konten, lokaleWerte(), lokaleSql());
  const vite = await viteStarten();
  const { starten } = await import("./gemeinsam.mjs");
  const browser = await starten();
  LOKALE_WELT = { db, vite, browser, konten };
  return LOKALE_WELT;
}

/** Öffnet eine Sitzung als `rolle` (chefin, lohn, einsatzleiter …). Liefert
 *  { page, schliessen, netz } ; `netz.seit(marke)` = HTTP-Fehler (≥400) an Supabase seit der Marke. */
export async function sitzung(rolle, geraet = "desktop") {
  let page, schliessen;
  if (LOKAL) {
    const w = await lokaleWelt();
    const { anmelden } = await import("../r354/_harness.mjs");
    const konto = LOKALE_KONTEN[rolle];
    if (!konto) throw new Error(`lokal : keine Rolle ${rolle}`);
    // Das Double kennt keine JSON-Pfade im select (« titel:daten->>titel ») : die Papierkorb-Liste liest die Tür selbst aus PGlite.
    const vorher = async ({ method, url }) => {
      if (method !== "GET" || !/\/rest\/v1\/papierkorb\?/.test(url)) return null;
      const r = await w.db.query(`select id, domaene, teil, eintrag_id, daten->>'vorlage' as vorlage, daten->>'akte' as akte, daten->>'titel' as titel, daten->>'name' as name,
        daten->>'nummer' as nummer, entfernt_am, rolle, grund, quelle, wiederhergestellt_am from public.papierkorb order by entfernt_am desc limit 200`);
      return { status: 200, body: JSON.stringify(r.rows) };
    };
    const s = await anmelden(w.browser, w.db, w.vite.port, konto, w.konten, GERAET[geraet], vorher);
    page = s.page;
    await page.waitForSelector("nav.side-nav, .side", { timeout: 90000 }).catch(() => {});
    schliessen = () => s.ctx.close().catch(() => {});
  } else {
    const { oeffnen } = await import("./gemeinsam.mjs");
    const s = await oeffnen(rolle, geraet);
    page = s.page;
    schliessen = () => s.browser.close().catch(() => {});
  }
  const fehler = [];
  page.on("response", async (r) => {
    const u = r.url();
    if (r.status() < 400 || !/\/(rest|auth|storage|functions)\/v1\//.test(u)) return;
    let text = ""; try { text = (await r.text()).slice(0, 240); } catch { /* Körper weg */ }
    fehler.push({ i: fehler.length, status: r.status(), pfad: new URL(u).pathname, text });
  });
  const netz = { marke: () => fehler.length, seit: (m) => fehler.slice(m), text: (m) => fehler.slice(m).map((f) => `${f.status} ${f.pfad} ${f.text}`).join(" | ") };
  await page.waitForTimeout(1500);
  return { page, schliessen, netz, rolle };
}

export async function ende() {
  if (LOKALE_WELT) { await LOKALE_WELT.browser.close().catch(() => {}); LOKALE_WELT.vite.beenden(); LOKALE_WELT = null; }
}

// ---------- Gesten ----------
/** Menüeintrag über data-view (App.jsx l.5358 : jeder Menüknopf trägt data-view=<id>). */
export async function geh(page, view) {
  const ok = await page.waitForFunction((v) => { const b = document.querySelector(`[data-view="${v}"]`); if (b) { b.click(); return true; } return false; }, view, { timeout: 20000 }).then(() => true).catch(() => false);
  await page.waitForTimeout(1800);
  return ok;
}
/** Knopf mit genau diesem Text (nach Abzug von Symbolen) in `wurzel` klicken. */
export async function knopf(page, text, wurzel = "body") {
  return page.evaluate(({ t, w }) => {
    const r = document.querySelector(w) || document.body;
    const b = [...r.querySelectorAll("button")].find((x) => (x.innerText || "").replace(/^[^\wÄÖÜäöü+]+/, "").trim() === t && !x.disabled);
    if (b) { b.click(); return true; } return false;
  }, { t: text, w: wurzel });
}
/** Die Toasts, die seit dem Aufruf erscheinen (bis `ms`). */
export async function toasts(page, ms = 4000) {
  const bis = Date.now() + ms; let t = [];
  while (Date.now() < bis) {
    t = await page.evaluate(() => [...document.querySelectorAll("[data-testid=toast]")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()));
    if (t.length) break;
    await page.waitForTimeout(200);
  }
  return t;
}
/** Fehler-Toasts (err/warn) und [role=alert]-Meldungen in `wurzel` — wartet bis `ms` auf die erste. */
export async function meldungen(page, wurzel, ms = 4000) {
  const lesen = () => page.evaluate((w) => ({
    alarm: [...document.querySelectorAll(`${w} [role=alert]`)].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean),
    toasts: [...document.querySelectorAll("[data-testid=toast]")].map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()),
    toastFehler: [...document.querySelectorAll("[data-testid=toast]")].filter((e) => /\b(err|warn)\b/.test(e.className) || /^(err|warn)/.test(e.dataset.typ || "")).map((e) => (e.innerText || "").replace(/\s+/g, " ").trim()),
  }), wurzel);
  const bis = Date.now() + ms; let m = await lesen();
  const gesehen = new Set(m.toasts);
  while (Date.now() < bis && !m.alarm.length && !m.toastFehler.length) { await page.waitForTimeout(250); m = await lesen(); m.toasts.forEach((x) => gesehen.add(x)); }
  return { alarm: m.alarm, toastFehler: m.toastFehler, toasts: [...gesehen] };   // toasts : alle gesehenen (auch Erfolg), für das Protokoll
}
export const meldungText = (m) => [m.alarm.length ? "Formular: " + m.alarm.join(" / ") : "", m.toastFehler.length ? "Fehler-Toast: " + m.toastFehler.join(" / ") : ""].filter(Boolean).join(" · ") || "kein Fehler";

/** Bildbeleg — nur Ausschnitt `sel` (Testdaten), sonst nichts. Name ohne Konto/Person. */
export async function beleg(page, name, sel) {
  const datei = path.join(BELEG, name.replace(/[^\w.-]+/g, "_") + ".png");
  try {
    if (sel) { const el = await page.$(sel); if (!el) return null; await el.screenshot({ path: datei, timeout: 30000 }); }
    else await page.screenshot({ path: datei, timeout: 30000 });
    return path.basename(datei);
  } catch (e) { console.error(`[beleg] ${name}: ${String(e.message).split("\n")[0]}`); return null; }
}
/** app_state über den Speicher der App lesen (dieselbe Sitzung, dieselbe RLS wie die Oberfläche). */
export const kvLesen = (page, key) => page.evaluate(async (k) => {
  const z = await window.storage.get(k, true);
  return z ? { value: typeof z.value === "string" ? JSON.parse(z.value) : z.value, version: z.version } : null;
}, key);

/** Läuft einen Punkt ; ein Wurf wird NICHT GEPRÜFT mit Grund, nie OK. */
export async function punkt(name, fn) {
  try { await fn(); }
  catch (e) { melde("NICHT GEPRÜFT", name, "Ablauf", "—", String((e && e.message) || e).split("\n")[0]); }
}
export const istHaupt = (url) => process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(url);
