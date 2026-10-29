#!/usr/bin/env node
// RETEST 3.5.5 · R1 lohn · Nachlauf (Koordinator #19 6488144192): Stundenlohn von « RETEST 3.5.5 Büro-Test » einmal neu speichern,
// « gilt ab » lesen (erwartet 01.10.2026, sonst 01.11.), danach die Spalten Büro (h) und Büro € über data-lbl lesen (erwartet 26 h und 520,00 €, bzw. « — » bei ab 01.11.).
// Schreibt nur an der Testperson ; nichts gelöscht ; den Monat und fremde Einträge nicht anfassen.
import { sitzung, ende, punkt, pruefe, melde, ampel, geh, klick, toasts, ERGEBNIS, ZIEL, MARKE355, istHaupt } from "../master/tuer355.mjs";
const rolle = "lohn", NAME = `${MARKE355} Büro-Test`;
const BP = "[data-anker='lohn.buero-personal']", FORM = "[data-anker='lohn.buero-personal.form']";
const oeffnen = async (page) => {
  await geh(page, "lohnauto");
  await page.waitForFunction(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Büro"); if (b) b.click(); return !!b; }, null, { timeout: 30000 });
  await page.waitForSelector(BP, { timeout: 30000 }); await page.waitForTimeout(3000);
};
const bearbeiten = async (page) => {
  await page.evaluate(({ bp, n }) => { const tr = [...document.querySelectorAll(`${bp} tbody tr[data-buero-key]`)].find((t) => (t.querySelector("td b")?.innerText || "").trim() === n); [...(tr?.querySelectorAll("button") || [])].find((b) => b.innerText.trim() === "Bearbeiten")?.click(); }, { bp: BP, n: NAME });
  await page.waitForSelector(FORM, { timeout: 10000 });
};
export async function lauf() {
  const s = await sitzung(rolle); const { page, netz } = s;
  try {
    await punkt("Stundenlohn neu speichern", async () => {
      const P = "Stundenlohn neu speichern";
      await oeffnen(page); await bearbeiten(page);
      const feld = page.locator(`${FORM} label`, { hasText: "Stundenlohn (€/h)" }).locator("input").first();
      const vorher = await feld.inputValue(); const m = netz.marke();
      await feld.fill(""); await feld.fill("20");   // einmal NEU eingeben (leer, dann 20), damit eine neue Kondition entsteht
      await klick(page, /^Speichern$/, FORM);
      const t = await toasts(page, 7000); await page.waitForTimeout(2500);
      pruefe(t.some((x) => /gespeichert/.test(x)), P, "Speichern (Toast)", rolle, `vorher « ${vorher || "leer"} » · ${t.join(" / ") || "kein Toast"} · ${netz.text(m) || "HTTP ok"}`);
      await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForTimeout(3500);
      await oeffnen(page);
      const zeile = await page.evaluate(({ bp, n }) => { const tr = [...document.querySelectorAll(`${bp} tbody tr[data-buero-key]`)].find((t) => (t.querySelector("td b")?.innerText || "").trim() === n); return tr ? tr.innerText.replace(/\s+/g, " ").trim() : ""; }, { bp: BP, n: NAME });
      const gilt = (zeile.match(/gilt ab (\d\d\.\d\d\.\d{4})/) || [])[1] || "";
      melde("INFO", P, "Zeile nach Reload", rolle, zeile.slice(0, 200));
      pruefe(/Stundenlohn 20,00 €\/h/.test(zeile), P, "Stundenlohn 20,00 €/h nach Neuladen", rolle, zeile.slice(0, 160));
      melde(gilt === "01.10.2026" ? "OK" : "INFO", P, "gilt ab", rolle, gilt || "kein « gilt ab » in der Zeile (= gilt ab Eintritt?)");
      // Spalten Büro (h) und Büro € über data-lbl, Zeile der Testperson in der Monatsübersicht
      const spalten = await page.evaluate((n) => { const out = []; for (const tr of document.querySelectorAll("tr")) { if (!(tr.innerText || "").includes(n)) continue; const tds = [...tr.querySelectorAll("td[data-lbl]")]; if (tds.length) out.push(Object.fromEntries(tds.map((td) => [td.dataset.lbl, (td.innerText || "").replace(/\s+/g, " ").trim().slice(0, 40)]))); } return out; }, NAME);
      melde("INFO", P, "Zeilen mit data-lbl", rolle, JSON.stringify(spalten).slice(0, 280));
      const sp = spalten.find((x) => Object.keys(x).some((k) => /Büro/i.test(k)));
      const h = sp && Object.entries(sp).find(([k]) => /Büro.*\(h\)|Büro \(h\)/i.test(k)); const eur = sp && Object.entries(sp).find(([k]) => /Büro\s*€/i.test(k));
      if (!sp) return melde("NICHT GEPRÜFT", P, "Spalten Büro (h) / Büro €", rolle, "keine Zeile mit data-lbl-Spalten « Büro » für die Testperson gefunden");
      const erw = gilt === "01.10.2026";
      pruefe(erw ? /^26(,0+)?\b/.test(h ? h[1] : "") : /—|^0/.test(h ? h[1] : ""), P, `Büro (h) ${erw ? "= 26" : "« — » (gilt ab 01.11.)"}`, rolle, `${h ? h.join(" = ") : "Spalte fehlt"}`);
      pruefe(erw ? /520,00/.test(eur ? eur[1] : "") : /—|0,00/.test(eur ? eur[1] : ""), P, `Büro € ${erw ? "= 520,00" : "« — » (gilt ab 01.11.)"}`, rolle, `${eur ? eur.join(" = ") : "Spalte fehlt"}`);
    });
  } finally { await s.schliessen(); }
}
if (istHaupt(import.meta.url)) {
  console.log(`RETEST 3.5.5 lohn Nachlauf · Ziel ${ZIEL} · Start ${new Date().toISOString()}`);
  try { await lauf(); } finally { await ende(); }
  for (const z of ERGEBNIS) console.log(`${ampel(z.status).padEnd(13)} | ${z.punkt} | ${z.pruefung} | ${z.extra}`);
  process.exitCode = ERGEBNIS.some((z) => z.status === "NICHT OK") ? 1 : 0;
}
