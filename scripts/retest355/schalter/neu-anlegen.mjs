#!/usr/bin/env node
// RETEST 3.5.5 · R7-Nachtrag (Koordinator #19 6485248734): als `verwaltung` einen Büro-MA « RETEST 3.5.5 Neu-<Uhrzeit> » anlegen,
// dann denselben Namen noch einmal. Erwartet: 1. erscheint in der Liste, 2. sichtbare Meldung (Duplikat). Nur Staging, nur Testdaten, nichts gelöscht.
// Ausgabe: Konsole (Fehler/Warnungen) und Netz (nur Methode, Pfad, Status — keine Köpfe, keine Tokens) während des Anlegens.
process.env.RETEST354_BELEG ||= process.env.RETEST355_BELEG || "/tmp/retest355-neu";
process.env.RETEST354_ZIEL ||= "staging";
const G = await import("../../retest354/gemeinsam.mjs");
G.KONTO.verwaltung = "p-rolle-verwaltung@josan-test.invalid";
const { sitzung, ende, knopf, meldungen, meldungText } = await import("../../retest354/tuer.mjs");
const B = await import("../../retest354/buero.mjs");
const uhr = new Date().toISOString().slice(11, 16).replace(":", "");
const NAME = process.env.RETEST355_NAME || `RETEST 3.5.5 ${process.env.RETEST355_ROLLE === "master" ? "Master" : "Neu"}-${uhr}`;
const ROLLE = process.env.RETEST355_ROLLE || "verwaltung"; const s = await sitzung(ROLLE); const { page } = s;
const konsole = [], netz = [];
page.on("console", (m) => { if (["error", "warning"].includes(m.type())) konsole.push(`${m.type()}: ${m.text().replace(/(eyJ[\w-]+\.[\w-]+\.[\w-]+)/g, "<token>").slice(0, 200)}`); });
page.on("response", (r) => { const q = r.request(); if (q.method() !== "GET" && /\/rest\/v1\/|\/rpc\//.test(r.url())) netz.push(`${q.method()} ${new URL(r.url()).pathname} → ${r.status()}`); });
const { geh } = await import("../../retest354/tuer.mjs");
// `verwaltung` hat keinen Menüpunkt Lohn → Büro-Fiche im Bereich Stammdaten (Knopf « + Büro-Mitarbeiter », gleiche Maske)
const stammOeffnen = async () => { if (!(await geh(page, "stamm"))) throw new Error("Menüeintrag Stammdaten fehlt"); await page.waitForSelector(B.BP, { timeout: 30000 }); await page.waitForTimeout(1500); };
const zeile = async () => (await B.zeilen(page)).filter((x) => x.name === NAME);
async function anlegen(nr) {
  konsole.length = 0; netz.length = 0;
  if (!(await knopf(page, "+ Büro-Mitarbeiter", B.BP))) return { fehler: "Knopf « + Büro-Mitarbeiter » fehlt oder gesperrt" };
  await page.waitForSelector(B.FORM, { timeout: 10000 });
  await B.fuellen(page, /^Name/, NAME); await B.fuellen(page, "Funktion im Büro", "Test"); await B.fuellen(page, /^Eintritt/, "2026-10-01");
  // Lohnfelder sind für `verwaltung` gesperrt (title="Gesperrt"): nur füllen, was frei ist, und festhalten, was gesperrt war
  const gesperrt = [];
  const modus = page.locator(`${B.FORM} label`, { hasText: "Modus" }).first().locator(".jw-knopf");
  if (await modus.isEnabled().catch(() => false)) await B.modusWaehlen(page, "stunden"); else gesperrt.push("Modus");
  for (const [l, w] of [["Stundenlohn (€/h)", "20"], ["Soll Tag (h)", "8"]]) {
    const i = page.locator(`${B.FORM} label`, { hasText: l }).locator("input").first();
    if (await i.isEnabled().catch(() => false)) await i.fill(w); else gesperrt.push(l);
  }
  const geklickt = await knopf(page, "Anlegen", B.FORM);
  const m = await meldungen(page, "body", 8000);
  let n = 0; for (let i = 0; i < 12; i++) { n = (await zeile()).length; if (n) break; await page.waitForTimeout(1000); }
  const offen = !!(await page.$(B.FORM));
  const inForm = await page.evaluate((f) => { const e = document.querySelector(f); return e ? (e.innerText || "").replace(/\s+/g, " ").slice(0, 400) : null; }, B.FORM);
  return { nr, gesperrteFelder: gesperrt, geklickt, meldung: meldungText(m), zeilenMitName: n, formularOffen: offen, formText: inForm, konsole: [...konsole], netz: [...netz] };
}
try {
  await stammOeffnen();
  console.log("Name:", NAME);
  const a = await anlegen(1); console.log("ANLEGEN 1:", JSON.stringify(a, null, 1));
  if (a.formularOffen) { await knopf(page, "Abbrechen", B.FORM).catch(() => {}); await page.waitForTimeout(500); }
  await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForTimeout(3000); await stammOeffnen();
  const nachNeuladen = await zeile(); console.log("nach Neuladen: Zeilen mit Namen =", nachNeuladen.length);
  if (nachNeuladen.length && process.env.RETEST355_LOHN) {   // Stundenlohn nach dem Neuladen sichtbar? (Bearbeiten öffnen, lesen, Abbrechen — nichts speichern)
    if (await B.zeileKnopf(page, nachNeuladen[0].key, "Bearbeiten")) {
      await page.waitForSelector(B.FORM, { timeout: 10000 }); await page.waitForTimeout(800);
      const lohn = await page.evaluate((f) => { const e = document.querySelector(f); const t = e ? (e.innerText || "").replace(/\s+/g, " ") : ""; const inp = e ? [...e.querySelectorAll("label")].map((l) => [(l.innerText || "").split("\n")[0].trim(), (l.querySelector("input") || {}).value]).filter((x) => /stundenlohn|soll tag|gilt ab/i.test(x[0])) : []; return { felder: inp, giltAb: /gilt ab/i.test(t) }; }, B.FORM);
      console.log("LOHN nach Neuladen:", JSON.stringify(lohn));
      await knopf(page, "Abbrechen", B.FORM).catch(() => {});
    } else console.log("LOHN nach Neuladen: Bearbeiten an der Zeile fehlt");
  }
  if (process.env.RETEST355_NUR_EINMAL) { console.log("(nur ein Anlegen)"); } else {
  const b = await anlegen(2); console.log("ANLEGEN 2 (gleicher Name):", JSON.stringify(b, null, 1));
  if (b.formularOffen) await knopf(page, "Abbrechen", B.FORM).catch(() => {});
  }
  console.log("am Ende: Zeilen mit Namen =", (await zeile()).length);
} catch (e) { console.log("Fehler:", String(e.message).slice(0, 300)); } finally { await s.schliessen(); await ende(); }
