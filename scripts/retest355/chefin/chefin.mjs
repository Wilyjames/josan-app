// RETEST 3.5.5 · RETEST-355-2 · Rollen chefin (+ geschaeftsfuehrung) — PHASE B erst auf « START » des Koordinators.
// OFFEN FÜR START (GESCHLOSSEN-Punkte RETEST-355-2, nur lesend aus dem Code):
//  · Nur Rolle chefin; kein Konto « geschaeftsfuehrung » (Leitstand: keine neuen Konten auf Staging).
//  · Dashboards-Reset: dashboardsZuruecksetzen (src/lib/backup.js:1046, EXT-26) ruft nurMaster() → für chefin NICHT MÖGLICH;
//    master-Pfad nicht freigegeben → NICHT GEPRÜFT. Läuft nur mit RETEST355_RESET=ja (nicht freigegeben).
//    Verhalten « Fehler erst am Ende » : Schleife über STATE_KEYS, fehlgeschlagen[] → Audit/Verlauf/Fehler-Toast (nur im Code lesbar).
//  · Papierkorb: Selektoren [data-testid=papierkorb|papierkorb-zeile|papierkorb-wiederherstellen] (EXT-21).
//    VORSCHLAG, bestätigt START: Test-Kasten nur mit Marke « RETEST 3.5.5 » in VT2609; sonst NICHT GEPRÜFT.
//  · Menü-Zähler/Badge: Vorher-Zahlen kommen mit START als RETEST355_VORHER_ZAEHLER="ln=..;postfach=..;pflicht=.."; sonst nur absolute Werte.
//  · Boot: Vergleich nur mit lokalen Bank-Werten (EXT-27 RENDU #35 6480096550) — nicht direkt vergleichbar mit Staging; sonst absolute Zahlen.
// Staging: nur VT2609-Konten, Passwort nur aus process.env.JOSAN_V10_KAMPAGNE_PASSWORT (nie ausgegeben).
//   node scripts/retest355/chefin/chefin.mjs [--trocken]   (--trocken : nur Syntax/Konfiguration, kein Netz)
//   RETEST355_RESET=ja  erst, wenn der Koordinator den Dashboards-Reset ausdrücklich freigibt (zerstörerisch).
import fs from "node:fs";
import path from "node:path";
import { oeffnen, STAGING, menue, GERAET } from "../../retest354/gemeinsam.mjs";
import { melde, pruefe, geh, toasts, meldungen, meldungText, beleg, punkt, kvLesen } from "../../retest354/tuer.mjs";

const TROCKEN = process.argv.includes("--trocken");
const KOPF_RPC = "dokumente_koepfe_stand_lesen";
const P = { boot: "Boot chefin", zaehler: "Menü-Zähler/Badge", pk: "Papierkorb Wiederherstellen", reset: "Dashboards-Reset (EXT-26)" };
const ziffern = (s) => (String(s).match(/\d+/g) || []).join(",");

/** Boot: Zeit bis bedienbar + Bytes der Kopf-Lesung nach « bedienbar ». Frischer Kontext = kalt (kein Cache, kein SW). */
async function boot(geraet) {
  const { starten } = await import("../../retest354/gemeinsam.mjs");
  const { anmeldenVt2609ImFenster } = await import("../../v10/oeil/vt2609-anmeldung.mjs");
  const browser = await starten();
  try {
    const ctx = await browser.newContext({ viewport: GERAET[geraet], locale: "de-DE", serviceWorkers: "block",
      ...(geraet === "telefon" ? { isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : {}) });
    const page = await ctx.newPage();
    const kopf = []; let bedienbar = null;
    page.on("response", async (r) => {
      if (!r.url().includes(KOPF_RPC)) return;
      let b = 0; try { b = (await r.body()).length; } catch { /* weg */ }
      kopf.push({ nachBedienbar: bedienbar !== null, b, status: r.status() });
    });
    const t0 = Date.now();
    await page.goto(STAGING + "/", { waitUntil: "domcontentloaded", timeout: 90000 });
    const a = await anmeldenVt2609ImFenster(page, { karte: { konto: "p-rolle-chefin@josan-test.invalid" }, sekunden: 90 });
    if (!a.lebt) throw new Error(`Anmeldung nicht offen: ${a.zustand}`);
    await page.waitForFunction(() => !document.querySelector(".boot") && document.querySelector("nav") && !/Lädt/.test((document.querySelector("main,.main,#root")||document.body).innerText.slice(0, 400)), null, { timeout: 60000 });
    bedienbar = Date.now() - t0;
    await page.waitForTimeout(6000);   // Nachlauf: Kopf-Lesung nach « bedienbar » mitschreiben
    const nach = kopf.filter((k) => k.nachBedienbar);
    return { ms: bedienbar, kopfAlle: kopf.length, kopfBytesNach: nach.reduce((s, k) => s + k.b, 0), kopfNach: nach.length, kopfBytesVor: kopf.filter((k) => !k.nachBedienbar).reduce((s, k) => s + k.b, 0) };
  } finally { await browser.close().catch(() => {}); }
}

export async function lauf() {
  for (const g of ["telefon", "desktop"]) await punkt(P.boot, async () => {
    const r = await boot(g);
    melde("INFO", P.boot, `Zeit bis bedienbar (${g}, kalt)`, "chefin", `${r.ms} ms`);
    melde("INFO", P.boot, `Kopf-Lesung ${KOPF_RPC} (${g})`, "chefin", `vor bedienbar ${r.kopfBytesVor} B · nach bedienbar ${r.kopfNach}× ${r.kopfBytesNach} B (Vergleich mit Zahl vor Deploy: START liefert sie)`);
  });

  let sitz;
  try {
    sitz = await oeffnen("chefin", "desktop"); const { page } = sitz;
    // Menü-Zähler LN/Postfach + Badge « offene Pflicht » : Rohwerte, Vergleich gegen die Zahlen vor dem Deploy
    await punkt(P.zaehler, async () => {
      const eintraege = await menue(page);
      const z = await page.evaluate(() => [...document.querySelectorAll("nav [data-view]")].map((b) => ({ v: b.dataset.view, t: (b.innerText || "").replace(/\s+/g, " ").trim() })).filter((x) => /\d/.test(x.t) || /ln|postfach|pflicht/i.test(x.v)));
      melde("INFO", P.zaehler, "Menü-Einträge mit Zähler/Badge", "chefin", z.map((x) => `${x.v}=${x.t}`).join(" | ") || eintraege.join(", "));
      await geh(page, "ln").catch(() => {});
      const pflicht = await page.evaluate(() => [...document.querySelectorAll("*")].filter((e) => !e.children.length && /offene Pflicht/i.test(e.innerText || "")).map((e) => e.innerText.trim()).slice(0, 5));
      melde("INFO", P.zaehler, "Badge « offene Pflicht »", "chefin", pflicht.join(" | ") || "nicht sichtbar");
      const vorher = process.env.RETEST355_VORHER_ZAEHLER;   // z. B. "ln=3;postfach=2;pflicht=1" aus dem START-Wort
      if (vorher) pruefe(ziffern(z.map((x) => x.t).join(" ") + " " + pflicht.join(" ")) === ziffern(vorher), P.zaehler, "gleich wie vor Deploy", "chefin", `vorher ${vorher}`);
    });
    // Papierkorb: nur eigenen Test-Kasten (Marke « RETEST 3.5.5 »)
    await punkt(P.pk, async () => {
      await geh(page, "dokumente");
      await page.waitForSelector("[data-testid=papierkorb]", { timeout: 15000 }).catch(() => {});
      const z = await page.evaluate(() => [...document.querySelectorAll("[data-testid=papierkorb-zeile]")].filter((tr) => /RETEST 3\.5\.5/.test(tr.innerText) && tr.querySelector("[data-testid=papierkorb-wiederherstellen]")).map((tr) => tr.dataset.id));
      if (!z.length) { melde("NICHT GEPRÜFT", P.pk, "eigener Test-Kasten « RETEST 3.5.5 » im Papierkorb", "chefin", "keiner vorhanden — START muss einen anlegen/benennen"); return; }
      await page.evaluate((id) => document.querySelector(`[data-testid=papierkorb-zeile][data-id="${id}"]`).setAttribute("data-r355", "1"), z[0]);
      await page.click("[data-r355='1'] [data-testid=papierkorb-wiederherstellen]");
      const t = await toasts(page, 6000); const m = await meldungen(page, "body", 1500);
      pruefe(t.some((x) => /Wiederhergestellt/.test(x)) && !m.toastFehler.length, P.pk, "Wiederherstellen (chefin)", "chefin", `Toast: ${t.join(" / ") || "—"} · ${meldungText(m)}`);
      await geh(page, "verlauf");
      const zeile = await page.evaluate(() => [...document.querySelectorAll("body *")].some((e) => !e.children.length && /wiederhergestellt/i.test(e.innerText || "") && /RETEST 3\.5\.5/.test(e.closest("tr,li,div")?.innerText || "")));
      pruefe(zeile, P.pk, "Verlauf-Zeile « wiederhergestellt » vorhanden", "chefin");
    });
    // Dashboards-Reset: zerstörerisch → nur mit ausdrücklicher Freigabe
    await punkt(P.reset, async () => {
      if (process.env.RETEST355_RESET !== "ja") { melde("NICHT GEPRÜFT", P.reset, "vollständig, Fehler erst am Ende", "chefin", "keine ausdrückliche Reset-Freigabe (RETEST355_RESET=ja) — zerstörerisch, Staging geteilt"); return; }
      await geh(page, "diagnose");
      const k = await page.$("button:has-text('Alle Dashboards zurücksetzen')");
      if (!k) { melde("NICHT MÖGLICH", P.reset, "Knopf sichtbar", "chefin", "Knopf nur für Administrator (master) — chefin sieht ihn nicht"); return; }
      await k.click();
      await page.fill("textarea", "RETEST 3.5.5"); await page.fill("input[type=text]", "ZURÜCKSETZEN").catch(() => {});
      await page.click("button:has-text('Zurücksetzen')");
      const m = await meldungen(page, "body", 30000);
      melde(m.toastFehler.length ? "NICHT OK" : "OK", P.reset, "Reset ohne Fehler-Toast (Fehler erst am Ende, kein halber Zustand)", "chefin", meldungText(m) + " · " + m.toasts.join(" / "));
    });
  } finally { if (sitz) await sitz.browser.close().catch(() => {}); }
  void fs; void path; void beleg; void kvLesen;
}

if (TROCKEN) console.log(`trocken: Ziel ${STAGING} · Passwort ${process.env.JOSAN_V10_KAMPAGNE_PASSWORT ? "gesetzt" : "FEHLT"} · kein Lauf`);
else { await lauf(); }
