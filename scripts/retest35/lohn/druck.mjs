// RETEST 3.5 · Lohn · ① Stundenlöhne + Zeiterfassung drucken: das PDF trägt ALLE Zeilen,
// auch die nie gescrollten (Platzhalter vor dem Druck). Nur Lesen; Schreibungen werden gezählt.
// Das PDF selbst wird NICHT abgelegt (echte Namen/Löhne) — nur Zahlen.
import { oeffnen, geh, shot } from "./gemeinsam.mjs";
const rolle = process.argv[2] || "lohn";
const { browser, page } = await oeffnen(rolle);
const schreib = [];
page.on("request", (r) => { const m = r.method(); if (m !== "GET" && m !== "HEAD" && m !== "OPTIONS" && !/\/auth\/v1\/|_lesen|\/rpc\/.*lesen/.test(r.url())) schreib.push(m + " " + new URL(r.url()).pathname); });
const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
const pdfText = async (buf) => { const d = await getDocument({ data: new Uint8Array(buf), useSystemFonts: true }).promise; let t = ""; for (let i = 1; i <= d.numPages; i++) t += (await (await d.getPage(i)).getTextContent()).items.map((x) => x.str).join(" ") + "\n"; return { seiten: d.numPages, text: n(t) }; };
const n = (s) => String(s || "").replace(/[’‘`´ʼ]/g, "'").replace(/\s+/g, "");
const erg = { rolle };

// --- Stundenlöhne
geh(page, "Stundenlöhne"); await page.waitForTimeout(2500);
await page.evaluate(() => window.scrollTo(0, 0));
await shot(page, `01-${rolle}-stundenloehne-desktop`);
const sl = () => page.evaluate(() => {
  const sec = [...document.querySelectorAll("main.main section.sec")].find((s) => /STUNDENLÖHNE \(BRUTTO/i.test((s.querySelector(".sec-t") || {}).textContent || ""));
  const tbl = sec && sec.querySelector(".tbl.loehne");
  const z = tbl ? [...tbl.querySelectorAll("tbody > tr")].filter((tr) => !tr.hasAttribute("data-platzhalter")) : [];
  return { gesetzt: !!sec, zeilen: z.length, platzhalter: document.querySelectorAll("main.main [data-platzhalter]").length,
    namen: z.map((tr) => ((tr.querySelector("td.b") || {}).firstChild || {}).textContent || "").filter(Boolean) };
});
const slVor = await sl(); const s0 = schreib.length;
const slPdf = await pdfText(await page.pdf({ format: "A4", landscape: true, printBackground: true }));
await page.waitForTimeout(800); const slNach = await sl();
const fehltSl = slNach.namen.filter((x) => !slPdf.text.includes(n(x)));
if (process.env.RETEST_LOKAL) console.error("[lokal] fehlt SL:", fehltSl, fehltSl.map((x) => { const k = n(x).slice(0, 12); const i = slPdf.text.indexOf(k); return [k, i, i >= 0 ? JSON.stringify(slPdf.text.slice(i, i + 30)) : null, slPdf.text.split(k).length - 1]; }));
erg.stundenloehne = { vor: { gesetzt: slVor.gesetzt, zeilen: slVor.zeilen, platzhalter: slVor.platzhalter }, nach: { zeilen: slNach.zeilen, platzhalter: slNach.platzhalter },
  pdfSeiten: slPdf.seiten, abschnittImPdf: /STUNDENLÖHNE\(BRUTTO/i.test(slPdf.text), konditionenImPdf: /KonditionenmitGültig-ab/i.test(slPdf.text),
  geruestImPdf: /Wirdgeladen/i.test(slPdf.text), namenFehlenImPdf: fehltSl.length, letzterImPdf: slNach.namen.length ? slPdf.text.includes(n(slNach.namen.at(-1))) : null, schreibungen: schreib.slice(s0) };

// --- Zeiterfassung (Lohn-Monat → Zeiterfassung) — frisch geladen: druckLaeuft() bleibt nach dem ersten Druck wahr
await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector("nav.side-nav", { timeout: 60000 }); await page.waitForTimeout(2500);
geh(page, "Lohn-Monat"); await page.waitForTimeout(2500);
const tab = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Zeiterfassung/.test(x.textContent || "") && !x.closest("nav")); if (b) { b.click(); return true; } return false; });
await page.waitForTimeout(3000); await page.evaluate(() => window.scrollTo(0, 0));
await shot(page, `02-${rolle}-zeiterfassung-desktop`);
const ze = () => page.evaluate(() => ({ kaesten: document.querySelectorAll('main.main [data-anker="ze-kasten"]').length,
  platzhalter: document.querySelectorAll("main.main .block-platzhalter").length,
  zeilen: document.querySelectorAll("main.main .ze-tbl tbody > tr").length,
  tage: [...document.querySelectorAll('main.main [data-anker="ze-kasten"] .ze-kasten-tag')].map((x) => x.textContent.trim()),
  zellen: [...document.querySelectorAll("main.main .ze-tbl tbody > tr")].map((tr) => ((tr.querySelector("td") || {}).innerText || "").split(/\n+/)).flat().map((s) => s.trim()).filter(Boolean) }));
const zeVor = await ze(); const s1 = schreib.length;
const zePdf = await pdfText(await page.pdf({ format: "A4", landscape: true, printBackground: true }));
await page.waitForTimeout(800); const zeNach = await ze();
const zaehl = (arr) => arr.reduce((m, x) => (m.set(n(x), (m.get(n(x)) || 0) + 1), m), new Map());
const tageFehlen = [...zaehl(zeNach.tage)].filter(([t, k]) => zePdf.text.split(t).length - 1 < k).length;
const zellenFehltL = [...zaehl(zeNach.zellen)].filter(([t, k]) => t && zePdf.text.split(t).length - 1 < k); const zellenFehlen = zellenFehltL.length;
if (process.env.RETEST_LOKAL) console.error("[lokal] fehlt ZE:", zellenFehltL.map(([t, k]) => [t, k, zePdf.text.split(t).length - 1]));
erg.zeiterfassung = { tabGefunden: tab, vor: { kaesten: zeVor.kaesten, platzhalter: zeVor.platzhalter, zeilen: zeVor.zeilen }, nach: { kaesten: zeNach.kaesten, platzhalter: zeNach.platzhalter, zeilen: zeNach.zeilen },
  pdfSeiten: zePdf.seiten, tageGruppenFehlenImPdf: tageFehlen, ersteZellenFehlenImPdf: zellenFehlen, geruestImPdf: /Wirdgeladen/i.test(zePdf.text), schreibungen: schreib.slice(s1) };
console.log(JSON.stringify(erg, null, 1));
await browser.close();
