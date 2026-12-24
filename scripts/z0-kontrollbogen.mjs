// Z0 · 24.12.2026 — Recht 4 in der montierten App : « Erstell den Kontrollbogen für … », die Karte, das « Ja », der Schirm « Kontrolle vorbereiten ». Erfundene Welt ; der Bogen wird nicht angelegt.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> DIST=… node scripts/z0-kontrollbogen.mjs [bild.png]
import { bankStarten } from "./planspiel-abnahme-1222/bank.mjs";
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, an: ["dokumente:kontrolle_vorbereiten=ein"] });
const FELD = '[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])', KARTE = '[data-anker="assistent.befehl"]', kurz = (t) => String(t || "").replace(/\s+/g, " ").slice(0, 420);
for (const drole of ["projektmanager", "qm", "fuhrpark"]) {
  const s = await bank.sitzung({ drole, breite: 1440, hoehe: 900, planspiel: false });
  try {
    await s.geh("/assistent"); await s.ruhig(15000, 900); const f = s.page.locator(FELD).first(); await f.fill("Erstell den Kontrollbogen für Musterstadt Gbf"); await f.press("Enter"); await s.page.waitForTimeout(4000);
    const k = s.page.locator(KARTE).last(); console.log(drole, "| Karte :", (await k.count()) ? kurz(await k.innerText()) : "keine");
    const ja = k.getByRole("button", { name: /^Ja/ }); if (await ja.count() && await ja.first().isEnabled()) { await ja.first().click(); await s.page.waitForTimeout(3500); console.log(drole, "| nach Ja :", kurz(await s.page.evaluate(() => { const d = [...document.querySelectorAll('[role="dialog"], dialog')].at(-1); return d ? d.innerText : "kein Fenster"; }))); if (process.argv[2] && drole === "projektmanager") await s.page.screenshot({ path: process.argv[2] }); }
  } finally { await s.zu(); }
}
await bank.zu?.(); process.exit(0);
