// Z0 · 24.12.2026 — « Mach die letzte Stufe vom Zwilling rückgängig » in der montierten App : Wily stellt nichts um und führt zur Zeile. Erfundene Welt.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> DIST=… node scripts/z0-stufe.mjs <bild-dossier>
import { bankStarten } from "./planspiel-abnahme-1222/bank.mjs";
const bilder = process.argv[2], bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, an: (process.env.AN || "").split(",").filter(Boolean) });
await bank.db.query("insert into public.zwilling_regler_verlauf (art, ziel, vorher, nachher, von_profil, am) values ('autonomie','bereich:planung','{\"stufe\":2}','{\"stufe\":3}','master', now() - interval '2 hours')");
const stand = async () => (await bank.db.query("select count(*)::int n from public.zwilling_regler_verlauf where art='autonomie'")).rows[0].n, vor = await stand();
const FELD = '[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])';
for (const [drole, breite, dunkel, q, anker] of [["master", 1440, false, "Mach die letzte Stufe vom Zwilling rückgängig", "zst.zuletzt"], ["master", 390, true, "Stell die Planung auf Stufe 4", "zst.bereich.plan"], ["chefin", 1440, true, "Mach die letzte Stufe vom Zwilling rückgängig", "zst.zuletzt"], ["verwaltung", 1440, false, "Mach die letzte Stufe vom Zwilling rückgängig", null]]) {
  const s = await bank.sitzung({ drole, breite, hoehe: breite === 390 ? 844 : 1000, dunkel, planspiel: false });
  try {
    await s.geh("/assistent"); await s.ruhig(12000, 700); if (dunkel) await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    const f = s.page.locator(FELD).first(); await f.fill(q); await f.press("Enter"); await s.page.waitForTimeout(3500); const a = s.page.locator(".ja-antwort").last();
    console.log(drole, breite, "|", q, "|", (await a.innerText().catch(() => "nichts")).replace(/\s+/g, " ").slice(0, 520)); await s.page.screenshot({ path: `${bilder}/stufe-${drole}-${breite}-antwort.png` });
    if (anker) {
      await a.getByRole("button", { name: /öffnen/ }).last().click(); await s.page.waitForTimeout(7000);
      console.log("  ziel:", await s.page.evaluate((k) => { const e = document.querySelector(`[data-anker="${k}"]`), r = e && (e.querySelector("button[data-bereich]") || e).getBoundingClientRect(); return JSON.stringify({ pfad: location.pathname, oben: r && Math.round(r.top), hoch: r && Math.round(r.height), fenster: innerHeight, text: e && e.innerText.replace(/\s+/g, " ").slice(0, 260) }); }, anker)); await s.page.screenshot({ path: `${bilder}/stufe-${drole}-${breite}-ziel.png` });
    }
  } finally { await s.zu(); }
}
console.log("Umstellungen vorher / nachher:", vor, await stand()); await bank.zu?.(); process.exit(0);
