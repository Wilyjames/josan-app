import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs"; import { weltUrsachen } from "/home/user/josan-app/scripts/zwilling-loest-1224/welt-ursachen.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad";
const bank = await bankStarten({ karte: S + "/karte-prod.tsv", dist: process.env.DIST, bauen: false, welt: weltUrsachen(), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224", "zwilling:dossier_1225"] });
for (const breite of [1440, 390]) {
  const s = await bank.sitzung({ drole: "lohn", breite, planspiel: false, skala: 1 }), p = s.page; p.setDefaultTimeout(9000);
  const K = '[data-anker="zn.lohn"]', txt = () => p.locator(K).first().innerText().then((t) => t.replace(/\n/g, " · "));
  try {
    await s.geh("/mein_zwilling"); await s.ruhig(8000); await p.waitForSelector(K + " .abn-loesen", { timeout: 20000 }); await p.locator(K).scrollIntoViewIfNeeded(); await p.waitForTimeout(1500);
    console.log(breite, "KARTE", await txt(), "breit", await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await p.screenshot({ path: `${S}/sechs/lohn-${breite}.png` });
    await p.click(K + ' [data-geste="lohnkette-oeffnen"]'); await p.waitForTimeout(3500); await p.screenshot({ path: `${S}/sechs/lohn-blatt-${breite}.png`, fullPage: true });
    console.log(breite, "BLATT", await p.evaluate(() => [...document.querySelectorAll(".abn-schritt")].map((l) => l.innerText.replace(/\n/g, " · ").slice(0, 260)).join("\n")));
    await p.locator('.abn-schritt[data-schritt="pruefung"]').scrollIntoViewIfNeeded(); await p.screenshot({ path: `${S}/sechs/lohn-schritt-${breite}.png` });
    await p.click('[data-geste="abn-zurueck"]'); await p.waitForTimeout(2500);
    await p.click(K + ' [data-loesung="lohn-satz"]'); await p.waitForTimeout(2500); console.log(breite, "FELD", await txt()); 
    await p.locator(K+" form").getByText("Bitte wählen").first().click(); await p.waitForTimeout(700); console.log("WAHL", (await p.locator("[role=option]").allInnerTexts()).slice(0,4)); await p.locator("[role=option]").nth(1).click(); await p.locator(K + " form input").last().fill("14,50"); await p.screenshot({ path: `${S}/sechs/lohn-feld-${breite}.png` });
    await p.click(K + ' form button[type="submit"]'); await p.waitForTimeout(6000); console.log(breite, "NACH", await txt()); await p.screenshot({ path: `${S}/sechs/lohn-nach-${breite}.png` });
    /* NAMEN2 */ console.log(breite, 'KNÖPFE DANACH', await p.locator(K + ' button').allInnerTexts());
    const z = p.locator(K + ' [data-loesen="zurueck"]'); if (await z.count()) { await z.first().click(); await p.waitForTimeout(6000); console.log(breite, "ZURÜCK", await txt()); }
    await p.click(K + ' [data-dossier="ansehen"]'); await p.waitForTimeout(12000); console.log(breite, "DOSSIER", await p.evaluate(() => (sessionStorage.getItem("josan-dossier-1225") || "").slice(0, 700))); await p.screenshot({ path: `${S}/sechs/lohn-stadt-${breite}.png` });
  } catch (e) { console.log(breite, "FEHLER", String(e.message).slice(0, 300)); await p.screenshot({ path: `${S}/sechs/lohn-fehler-${breite}.png` }); }
  await s.zu();
}
await bank.zu(); process.exit(0);
