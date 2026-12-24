// Z0 · 24.12.2026 — Recht 9 in der montierten App : « Was kostet das Mietmaterial? » mit zwei erfundenen Mieten in der Welt der Bank ; der Server gibt dem Statistiker die Preise ohne Kaution.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> DIST=… node scripts/z0-mietmaterial.mjs
import { bankStarten } from "./planspiel-abnahme-1222/bank.mjs";
const MIETE = [{ id: "z0-m1", bezeichnung: "Übungs-Bagger", menge: 2, beginn: "2026-12-15", preisArt: "tag", preis: 10, status: "laufend", nebenkosten: [{ id: "a", art: "lieferung", betrag: 50 }, { id: "b", art: "kaution", betrag: 777 }] }, { id: "z0-m2", bezeichnung: "Übungs-Zaun", menge: 3, beginn: "2026-11-20", rueckgabeIst: "2026-11-30", preisArt: "pauschal", preis: 300, status: "zurueckgegeben", nebenkosten: [] }];
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, an: [], weltFertig: async (db) => { await db.query("update public.app_state set value = (jsonb_set(value::text::jsonb, '{miete}', $1::jsonb))::text where key = 'state:material'", [JSON.stringify(MIETE)]); } });
const FELD = '[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])';
for (const drole of ["statistiker", "chefin", "teamleiter"]) {
  const s = await bank.sitzung({ drole, breite: 1440, hoehe: 900, planspiel: false });
  try {
    await s.geh("/assistent"); await s.ruhig(15000, 900); const f = s.page.locator(FELD).first(); await f.fill("Was kostet das Mietmaterial?"); await f.press("Enter"); await s.page.waitForTimeout(5000);
    console.log(drole, "|", await s.page.evaluate(() => { const a = [...document.querySelectorAll(".ja-antwort")]; return a.length ? a.at(-1).innerText.replace(/\s+/g, " ").slice(0, 520) : "nichts"; }));
  } finally { await s.zu(); }
}
await bank.zu?.(); process.exit(0);
