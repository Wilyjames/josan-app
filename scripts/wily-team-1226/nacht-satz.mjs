// DERSELBE SATZ IN DER NACHT ? Der Streifen « Ersatzpläne » der Lage, je Profil (gebaute App, PGlite, alles erfunden).
//   node scripts/wily-team-1226/nacht-satz.mjs --karte <tsv> --dist <dist> --aus <ordner> [--profile a,b] [--breite 390] [--dunkel 1] [--an schalter,…]
import fs from "node:fs"; import path from "node:path"; const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { weltFaelle } = await import("../planspiel-abnahme-1222/welt-faelle.mjs");
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, AUS = arg("aus", "/tmp/nacht-satz"), dunkel = arg("dunkel") === "1", breite = Number(arg("breite", "1440")); fs.mkdirSync(AUS, { recursive: true });
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, welt: weltFaelle({}), an: ["josan:zwilling_eins_1223", "josan:wily_plattform_1224", ...(arg("an", "") || "").split(",").filter(Boolean)] });
for (const drole of (arg("profile", "einsatzleiter,fuhrpark")).split(",")) {
  const s = await bank.sitzung({ drole, breite, dunkel, planspiel: false, skala: 2 }), p = s.page;
  try {
    await s.ruhig(20000); const z = p.locator("[data-anker='lage.ersatzplaene']").first();
    for (const w of ["/", "/lage", "/smart"]) { await s.geh(w); await s.ruhig(20000, 3000); if (await z.waitFor({ timeout: 25000 }).then(() => true, () => false)) { console.log(drole, "· Weg", w); break; } }
    if (dunkel) await p.evaluate(() => { document.documentElement.dataset.theme = "dark"; });
    await p.waitForFunction(() => !/Wird gerade neu/.test((document.querySelector("[data-anker='lage.ersatzplaene']") || {}).textContent || ""), null, { timeout: 60000 }).catch(() => {});
    console.log(drole, "·", (await z.innerText({ timeout: 3000 }).catch(() => "nicht da")).replace(/\s+/g, " "), "· breiter als der Schirm:", await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1));
    await z.scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(500); await p.screenshot({ path: path.join(AUS, `${drole}-nacht-${breite}${dunkel ? "-dunkel" : ""}.png`) });
  } catch (e) { console.log(drole, "· Fehler", e.message.slice(0, 200)); } await s.zu();
}
await bank.zu(); process.exit(0);
