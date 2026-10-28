// RETEST 3.5.4 ln · LN im geschlossenen Oktober « neu zuordnen » (Box-Ebene), Doppelklick, Rückweg.
// Aufruf: node neu-zuordnen.mjs <rolle> <trocken|echt>. Nur VT2609-Boxen; Ausgabe nur VT2609-Text.
import fs from "node:fs";
import crypto from "node:crypto";
import { oeffnen, geh, clientName } from "./gemeinsam.mjs";
const rolle = process.argv[2] || "master"; const echt = process.argv[3] === "echt";
const VON = { tag: "07.10.26", bs: "VT2609-B02 Mannheim" }, NACH = "VT2609-B05 Darmstadt";
const NAMEN = JSON.parse(fs.readFileSync("src/__tests__/vt2609/welt/datensatz.json", "utf8")).mitarbeiter.map((m) => m.name);
const P = []; const punkt = (ansicht, schritt, erwartet, beobachtet, ok) => { P.push({ ansicht, schritt, erwartet, beobachtet, ok }); console.log(`${ok ? "GRÜN" : "ROT"} · ${ansicht} · ${schritt} · erwartet: ${erwartet} · beobachtet: ${beobachtet}`); };
const { browser, page } = await oeffnen(rolle);
const klick = (txt) => page.evaluate((t) => { const b = [...document.querySelectorAll("main.main button")].find((x) => x.innerText.trim().startsWith(t)); if (b) { b.click(); return true; } return false; }, txt);
const lohnZeilen = async () => {
  await geh(page, "Lohn-Monat"); await page.waitForTimeout(6000);
  return page.evaluate((namen) => { const t = (document.querySelector("main.main") || document.body).innerText;
    return { monat: (t.match(/(Oktober|10\/)\s*2026/) || [""])[0], gesperrt: (t.match(/gesperrt|geschlossen|abgeschlossen/gi) || []).length,
      zeilen: t.split("\n").filter((z) => namen.some((n) => z.includes(n))) }; }, NAMEN);
};
const zurLnWoche = async () => {
  await geh(page, "Leistungsnachweise"); await page.waitForTimeout(4000);
  for (let i = 0; i < 6; i++) { const kw = await page.evaluate(() => (document.body.innerText.match(/KW \d+/) || [""])[0]); if (kw === "KW 41") break;
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "‹"); b && b.click(); }); await page.waitForTimeout(3000); }
};
const karten = (bs) => page.evaluate(({ tag, bs }) => [...document.querySelectorAll("main.main .ln-card")].filter((c) => c.innerText.includes("🗓 " + tag) && c.innerText.includes(bs)).map((c) => c.innerText.split("\n").slice(0, 3).join(" | ")), { tag: VON.tag, bs });
const verlauf = async () => { await klick("Verlauf"); await page.waitForTimeout(3000);
  const z = await page.evaluate(() => (document.querySelector("main.main").innerText.split("\n")).filter((x) => /VT2609/.test(x)));
  await klick("Ohne LN (Zeitraum)"); await page.waitForTimeout(2000); return z; };
const verschieben = async (vonBs, nachBs, doppelt) => {
  const ok = await page.evaluate(({ tag, bs }) => { const c = [...document.querySelectorAll("main.main .ln-card")].find((k) => k.innerText.includes("🗓 " + tag) && k.innerText.includes(bs) && /AKZEPTIERT|geprüft\?/.test(k.innerText));
    const b = c && [...c.querySelectorAll("button")].find((x) => /Anderer Baustelle zuordnen/.test(x.innerText)); if (b) { b.click(); c.setAttribute("data-retest354", "1"); return true; } return false; }, { tag: VON.tag, bs: vonBs });
  if (!ok) return { ok: false, grund: "Karte/Knopf nicht gefunden" };
  await page.waitForTimeout(800);
  const panel = page.locator('[data-retest354="1"] .ln-panel').first();
  await panel.locator('[aria-haspopup], button').first().click(); await page.waitForTimeout(500);
  const opts = await page.locator('[role="option"]').allInnerTexts();
  const ziel = opts.find((o) => o.includes(nachBs) && o.includes(VON.tag.slice(0, 5)));
  if (!ziel) { await page.keyboard.press("Escape"); return { ok: false, grund: "kein VT2609-Ziel " + nachBs + " in Liste (" + opts.filter((o) => /VT2609/.test(o)).length + " VT2609-Optionen)" }; }
  await page.locator('[role="option"]', { hasText: ziel }).first().click(); await page.waitForTimeout(400);
  const gewaehlt = await panel.innerText();
  if (!echt) { await panel.locator("button", { hasText: "Abbrechen" }).click(); return { ok: true, trocken: true, ziel, gewaehlt: gewaehlt.split("\n").slice(0, 3).join(" | ") }; }
  const btn = panel.locator("button", { hasText: "Verschieben" });
  if (doppelt) await btn.dblclick(); else await btn.click();
  await page.waitForTimeout(3500);
  const toast = await page.evaluate(() => [...document.querySelectorAll('[class*="toast"], [role="status"], [role="alert"]')].map((t) => t.innerText).join(" ⏐ ").slice(0, 300));
  return { ok: true, ziel, toast };
};

console.log("client:", await clientName(page));
const lohnVor = await lohnZeilen();
const hVor = crypto.createHash("sha256").update(lohnVor.zeilen.join("\n")).digest("hex").slice(0, 12);
console.log("lohn vorher:", lohnVor.monat, "VT2609-Zeilen", lohnVor.zeilen.length, "hash", hVor, "sperr-Wörter", lohnVor.gesperrt);
await zurLnWoche();
console.log("vorher VON:", JSON.stringify(await karten(VON.bs)), "NACH:", JSON.stringify(await karten(NACH)));
const vVor = await verlauf(); console.log("verlauf vorher VT2609-Zeilen:", vVor.length);
const r1 = await verschieben(VON.bs, NACH, true);
console.log("neu zuordnen (Doppelklick):", JSON.stringify(r1));
if (echt && r1.ok) {
  const vNach = await verlauf();
  const neu = vNach.filter((z) => !vVor.includes(z));
  console.log("verlauf nachher:", vNach.length, "neue Zeilen:", JSON.stringify(neu.slice(0, 6)));
  console.log("nachher VON:", JSON.stringify(await karten(VON.bs)), "NACH:", JSON.stringify(await karten(NACH)));
  const lohnNach = await lohnZeilen();
  const hNach = crypto.createHash("sha256").update(lohnNach.zeilen.join("\n")).digest("hex").slice(0, 12);
  console.log("lohn nachher:", lohnNach.monat, "VT2609-Zeilen", lohnNach.zeilen.length, "hash", hNach, "sperr-Wörter", lohnNach.gesperrt);
  // Rückweg per App-Geste: die verschobene Box von NACH zurück an VON.
  await zurLnWoche();
  const r2 = await verschieben(NACH, VON.bs, false);
  console.log("rückweg:", JSON.stringify(r2));
  console.log("ende VON:", JSON.stringify(await karten(VON.bs)), "NACH:", JSON.stringify(await karten(NACH)));
  const lohnEnde = await lohnZeilen();
  console.log("lohn ende hash", crypto.createHash("sha256").update(lohnEnde.zeilen.join("\n")).digest("hex").slice(0, 12));
}
await browser.close();
