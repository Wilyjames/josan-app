// RETEST 3.5 · Lohn · ② DATEV-PNr. setzen (ungültig/doppelt → Hinweis mit Namen) und
// ③ Export mit fehlender PNr. → Prüfliste, keine Datei.
// Testwert 99935 (RETEST35) auf EINER Zeile; am Ende wird das Feld wieder geleert.
// Ausgabe/Belege: Zahlen, Hinweistexte mit Namen (nur Schirm), keine Datei.
import fs from "node:fs";
import path from "node:path";
import { oeffnen, geh, shot, BELEG } from "./gemeinsam.mjs";
const WERT = "99935";
const PNR = 'main.main input[aria-label="DATEV-Personalnummer"]';
const erg = {};

async function stundenloehne(page) {
  geh(page, "Stundenlöhne"); await page.waitForTimeout(2500);
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint"))); await page.waitForTimeout(1500);
  await page.waitForSelector(PNR, { timeout: 30000 });
}
const zeile = (page, i) => page.evaluate(({ sel, i }) => { const f = document.querySelectorAll(sel)[i]; const tr = f && f.closest("tr");
  const td = f && f.closest("td"); const h = td && td.querySelector('.hint[role="alert"]');
  return { name: tr ? (((tr.querySelector("td.b") || {}).firstChild || {}).textContent || "").trim() : null, wert: f ? f.value : null, hinweis: h ? h.textContent.trim() : "" }; }, { sel: PNR, i });
async function tippen(page, i, wert) {
  // Fokus statt Klick: am Telefon liegt die klebende Namensspalte über dem Feld (Playwright-Klick abgefangen).
  const f = page.locator(PNR).nth(i); await f.scrollIntoViewIfNeeded(); await f.focus();
  await f.press("Control+A"); await f.press("Backspace"); if (wert) await f.type(wert, { delay: 20 });
  await f.press("Tab"); await page.waitForTimeout(1200);
}
async function export_(page, rolle, tuer) {
  let dl = 0; const h = () => { dl++; }; page.on("download", h);
  if (tuer === "lohn-monat") {
    geh(page, "Lohn-Monat"); await page.waitForTimeout(2500);
    await page.evaluate(() => { const b = [...document.querySelectorAll("main.main button")].find((x) => (x.textContent || "").trim() === "Alle Mitarbeiter"); if (b) b.click(); });
    await page.waitForTimeout(1500);
  } else { geh(page, "Lohn"); await page.waitForTimeout(3000); }
  const knopf = await page.evaluate((tuer) => { const b = tuer === "lohn-monat"
      ? [...document.querySelectorAll("main.main button")].find((x) => (x.textContent || "").trim() === "DATEV-Export")
      : document.querySelector('[data-anker="lohn-export-datev"]');
    if (!b) return "fehlt"; if (b.disabled) return "gesperrt: " + (b.title || ""); b.scrollIntoView({ block: "center" }); b.click(); return "geklickt"; }, tuer);
  await page.waitForTimeout(2000);
  const box = await page.evaluate(() => { const m = [...document.querySelectorAll(".modal-bg, [role=dialog], [role=alertdialog]")].find((x) => /DATEV-Export/.test(x.innerText || ""));
    const t = [...document.querySelectorAll(".toast, [role=status]")].map((x) => x.innerText.trim()).filter(Boolean);
    return { box: !!m, titel: m ? (m.innerText || "").split("\n")[0] : null, zeilen: m ? (m.innerText.match(/DATEV-Personalnummer fehlt/g) || []).length : 0,
      knoepfe: m ? [...m.querySelectorAll("button")].map((b) => b.innerText.trim()) : [], keineDatei: m ? /keine Datei/.test(m.innerText) : false, toasts: t.slice(0, 3) }; });
  await shot(page, `05-${rolle}-export-${tuer}-desktop`);
  // « Zur Akte » öffnet die Zeile der ersten Person in den Stundenlöhnen
  let zurAkte = null;
  if (box.box) {
    await page.evaluate(() => { const m = [...document.querySelectorAll(".modal-bg, [role=dialog], [role=alertdialog]")].find((x) => /DATEV-Export/.test(x.innerText || ""));
      const b = [...m.querySelectorAll("button")].find((x) => /Zur Akte/.test(x.innerText)); if (b) b.click(); });
    await page.waitForTimeout(2500);
    zurAkte = await page.evaluate(() => ({ titel: (document.querySelector(".top-t, header h1, .tb-t") || {}).textContent || "", suche: ((document.querySelector("main.main section.sec input.inp.search")) || {}).value || "" }));
    zurAkte = { titel: zurAkte.titel.trim(), sucheGesetzt: !!zurAkte.suche };
  }
  await page.waitForTimeout(1500); page.off("download", h);
  return { knopf, ...box, zurAkte, downloads: dl };
}

// --- lohn: ungültig, gültig setzen, Persistenz
let { browser, page } = await oeffnen("lohn");
await stundenloehne(page);
const A = 0, B = 1;
// eigener Testwert eines abgebrochenen Laufs zuerst entfernen
for (const i of [A, B]) if ((await zeile(page, i)).wert === WERT) await tippen(page, i, "");
const a0 = await zeile(page, A), b0 = await zeile(page, B);
if (a0.wert || b0.wert) throw new Error("Zeile 0/1 trägt schon eine PNr. — Abbruch, nichts überschrieben");
await tippen(page, A, "0"); const ungueltig = await zeile(page, A);
await page.locator(PNR).nth(A).scrollIntoViewIfNeeded(); await shot(page, "03-lohn-pnr-ungueltig-desktop");
await tippen(page, A, WERT); const gesetzt = await zeile(page, A);
await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector("nav.side-nav", { timeout: 60000 }); await page.waitForTimeout(2500);
await stundenloehne(page); const nachLaden = await zeile(page, A);
await tippen(page, B, WERT); const doppelt = await zeile(page, B);
await page.locator(PNR).nth(B).scrollIntoViewIfNeeded(); await shot(page, "04-lohn-pnr-doppelt-desktop");
erg.lohn = {
  ungueltig: { hinweis: ungueltig.hinweis, wertNachBlur: ungueltig.wert },
  gueltig: { wertNachBlur: gesetzt.wert, hinweis: gesetzt.hinweis, nachNeuladen: nachLaden.wert },
  doppelt: { hinweis: doppelt.hinweis.replace(a0.name, "<Name Zeile A>"), nenntNamenA: !!a0.name && doppelt.hinweis.includes(a0.name) },
};
const bNach = await (async () => { await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector("nav.side-nav", { timeout: 60000 }); await page.waitForTimeout(2500); await stundenloehne(page); return zeile(page, B); })();
erg.lohn.doppelt.zeileBNachNeuladen = bNach.wert;
erg.lohn.export = { lohnMonat: await export_(page, "lohn", "lohn-monat"), lohnBereich: await export_(page, "lohn", "lohn-bereich") };
await browser.close();

// --- Telefon 390: Hinweis doppelt (lohn)
({ browser, page } = await oeffnen("lohn", "telefon"));
await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Menü|☰/.test(x.getAttribute("aria-label") || x.textContent || "")); if (b) b.click(); });
await page.waitForTimeout(800); await stundenloehne(page);
await tippen(page, B, WERT); const tel = await zeile(page, B);
await page.locator(PNR).nth(B).scrollIntoViewIfNeeded(); await shot(page, "04-lohn-pnr-doppelt-telefon");
const verdeckt = await page.evaluate((sel) => { const f = document.querySelectorAll(sel)[1]; const r = f.getBoundingClientRect(); const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e === f ? null : (e && (e.tagName + "." + e.className)); }, PNR);
erg.telefon = { feldVerdecktVon: verdeckt, hinweis: !!tel.hinweis, nenntNamenA: !!a0.name && tel.hinweis.includes(a0.name), breite: await page.evaluate(() => document.documentElement.scrollWidth) };
await browser.close();

// --- chefin: doppelt + Export
({ browser, page } = await oeffnen("chefin"));
await stundenloehne(page);
const cA = await zeile(page, A);
await tippen(page, B, WERT); const cd = await zeile(page, B);
await page.locator(PNR).nth(B).scrollIntoViewIfNeeded(); await shot(page, "04-chefin-pnr-doppelt-desktop");
erg.chefin = { siehtWertA: cA.wert, doppelt: { hinweis: cd.hinweis.replace(a0.name, "<Name Zeile A>"), nenntNamenA: !!a0.name && cd.hinweis.includes(a0.name) },
  export: { lohnMonat: await export_(page, "chefin", "lohn-monat"), lohnBereich: await export_(page, "chefin", "lohn-bereich") } };
await browser.close();

// --- lohn: Testwert wieder entfernen
({ browser, page } = await oeffnen("lohn"));
await stundenloehne(page); await tippen(page, A, "");
await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector("nav.side-nav", { timeout: 60000 }); await page.waitForTimeout(2500);
await stundenloehne(page); erg.aufraeumen = { zeileANachLeeren: (await zeile(page, A)).wert };
await browser.close();
fs.writeFileSync(path.join(BELEG, "pnr-ergebnis.json"), JSON.stringify(erg, null, 1) + "\n");
console.log(JSON.stringify(erg, null, 1));
