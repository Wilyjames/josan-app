// S5 · 25.12.2026 — « Wily commence » (V8) vu dans l'app montée (monde inventé, PGlite) : l'ouverture, « die zweite », une question sur le dossier, « später ». JA=1 : « ja » appuie vraiment, dans la base en mémoire du banc.
//  KARTE=<clés.tsv> BANK_TMP=<d> DIST=<dist> node scripts/ki-1224/beginnt.mjs <dossier images> [profils…]
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus, ...profile] = process.argv.slice(2), FELD = '[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])';
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, an: [] });
for (const p of profile.length ? profile : ["master"]) for (const breite of [1440, 390]) {
  const s = await bank.sitzung({ drole: p, breite, hoehe: 900, planspiel: false }); if (process.env.LAUT) s.page.on("console", (m) => /WB/.test(m.text()) && console.log(m.text())); try {
    const los = async (q, n) => { if (q) { const f = s.page.locator(FELD).first(); await f.fill(q); await f.press("Enter"); await s.page.waitForTimeout(2500); } await s.page.screenshot({ path: `${aus}/${p}-${breite}-${n}.png` }); console.log(p, breite, n, "|", await s.page.evaluate(() => [...document.querySelectorAll(".ja-wechsel")].slice(-1).map((e) => e.innerText.replace(/\s+/g, " ").slice(0, 700)).join(""))); };
    await s.geh("/"); await s.page.waitForTimeout(3000); await s.page.screenshot({ path: `${aus}/${p}-${breite}-0start.png` });
    await s.geh("/assistent"); await s.page.locator(FELD).first().waitFor({ timeout: 30000 }); await s.page.waitForTimeout(9000); const u = s.page.getByText("Unterhaltung", { exact: true }).first(); if (await u.count()) { await u.click(); await s.page.waitForTimeout(1500); } await los("", "1offen"); if (process.env.JA) { await los("ja", "7ja"); await s.page.waitForTimeout(6000); await los("", "8danach"); await los("weiter", "9weiter"); continue; } await los("die zweite", "2zweite"); await los("was fehlt?", "3fehlt"); await los("warum gesperrt?", "4warum"); await los("weiter", "5weiter"); await los("später", "6spaeter");
  } catch (e) { console.log(p, breite, "FEHLER", String(e.message).slice(0, 300)); } finally { await s.zu?.(); }
}
await bank.zu?.(); process.exit(0);
