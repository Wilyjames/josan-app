import fs from "node:fs"; const { WURZEL, KARTE, OUT } = process.env; fs.mkdirSync(OUT, { recursive: true });
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs"), { weltFaelle } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/welt-faelle.mjs"); let DB;
const bank = await bankStarten({ karte: KARTE, welt: weltFaelle({}), an: ["zwilling:folgen_vor_geste_1224", "zwilling:loest_alles_1224", "zwilling:dossier_1225", "planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223"], weltFertig: async (db) => { DB = db; } });
const zettel = async () => (await DB.query("select typ, count(*)::int n from public.notifications group by 1 order by 1")).rows.map((r) => r.typ + " " + r.n).join(", ");
for (const [breite, dunkel] of [[390, false], [1440, true]]) {
  const s = await bank.sitzung({ drole: "lnb", breite, planspiel: false, uhr: new Date(), skala: 2 }), p = s.page, sag = (...a) => console.log("»", breite, ...a), n = `${breite}${dunkel ? "-dunkel" : ""}`;
  try { await s.geh("/ln"); await s.ruhig(12000); if (dunkel) await p.evaluate(() => { document.documentElement.dataset.theme = "dark"; }); await p.waitForTimeout(3000);
    const tab = p.locator("button").filter({ hasText: /^\W*Fehlend/ }).first(); if (await tab.count()) { await tab.click(); await p.waitForTimeout(4000); } else sag("TASTEN", (await p.locator("button").allInnerTexts()).slice(0, 60).join(" | "));
    const h = p.locator('[data-anker="zwilling.hier"]'); sag("ZAHL", await h.count(), "vorher", await zettel()); if (!await h.count()) { await p.screenshot({ path: `${OUT}/${n}-leer.png` }); continue; }
    sag("TEXT", (await h.first().innerText()).replace(/\s+/g, " ")); await h.first().evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(800); await p.screenshot({ path: `${OUT}/${n}-1.png` });
    await h.first().locator("button.loes-ja").first().click(); await p.waitForTimeout(9000); sag("DANACH", (await h.first().innerText()).replace(/\s+/g, " "), "·", await zettel()); await p.screenshot({ path: `${OUT}/${n}-2.png` });
    const z = h.first().getByText("Rückgängig"); if (await z.count()) { await z.click(); await p.waitForTimeout(6000); sag("ZURÜCK", (await h.first().innerText()).replace(/\s+/g, " "), "·", await zettel()); }
  } catch (e) { sag("ABBRUCH", String(e).slice(0, 400)); await p.screenshot({ path: `${OUT}/${n}-abbruch.png` }); } await s.zu();
}
await bank.zu(); process.exit(0);
