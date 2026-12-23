process.chdir("/home/user/josan-app");
const { bankStarten } = await import("/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs"); const { HEUTE } = await import("/home/user/josan-app/scripts/planspiel-abnahme-1222/woche.mjs");
const bank = await bankStarten({ karte: process.argv[2], an: ["josan:zwilling_eins_1223", "planspiel:fassung_1223"], ohne: [] });
const A = (x) => `[data-anker="assistent.${x}"]`, tag = HEUTE.split("-").reverse().join(".");
for (const drole of process.argv[3].split(",")) {
  const s = await bank.sitzung({ drole, breite: 1440, planspiel: false }), p = s.page; await s.ruhig(20000, 2500);
  for (const f of process.argv[4] ? ["Was passiert, wenn Joris Fernbach heute ausfällt?", `Wer kann am ${tag.replace(/^23/, "24")} die 325 BÜP in Testdorf BÜ übernehmen?`] : ["Was passiert, wenn Joris Fernbach heute ausfällt?", `Wer kann am ${tag} die 325 BÜP in Testdorf BÜ übernehmen?`]) {
    await s.geh("/assistent"); await s.ruhig(8000, 600); const feld = p.locator(`${A("frage")} input, ${A("eingabe")}`).last(); await feld.fill(f); await p.locator(A("fragen")).last().click();
    let t = "", alt = "x"; const t0 = Date.now(); while (Date.now() - t0 < 60000) { await p.waitForTimeout(1200); t = await p.evaluate(() => document.body.innerText.slice(document.body.innerText.lastIndexOf("\nJosan\n") + 7)); if (t === alt && !/wird gelesen|Ich schaue in den Zwilling/.test(t) && t.length > 60) break; alt = t; }
    console.log(`\n### ${drole} · ${f}\n${t.split("War das hilfreich")[0].replace(/\s+/g, " ").slice(0, 1500)}`);
  }
}
await bank.zu(); process.exit(0);
