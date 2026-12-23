// ============================================================
//  S2-HANDELN 23.12.2026 (MA-2, défaut 3) — « Was passiert, wenn … ausfällt? » : la même durée chez chaque profil, et la liste du Planungsassistent chez qui écrit au plan.
//    BANK_TMP=<d> node scripts/josan-handeln-1223/ausfall-alle.mjs --karte <CLES.tsv> [--profile chefin,einsatzleiter,…] [--breite 1440] [--dist <d>] ; rc 1 : une durée ou une liste diffère.
// ============================================================
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, breite = +arg("breite", "1440");
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs");
const bank = await bankStarten({ karte: arg("karte"), an: ["josan:zwilling_eins_1223", "planspiel:fassung_1223"], ohne: [], dist: arg("dist") });
const A = (x) => `[data-anker="assistent.${x}"]`, f = "Was passiert, wenn Joris Fernbach heute ausfällt?", DAUER = new Set(), LISTE = new Set(); let rot = 0;
for (const drole of arg("profile", "chefin,master,einsatzleiter,teamleiter,kraftstoff,material,projektmanager,statistiker,unterkunft,fahrgemeinschaft").split(",")) {
  const s = await bank.sitzung({ drole, breite, planspiel: false, ...(breite < 768 ? { hoehe: 780 } : {}) }), p = s.page; await s.ruhig(20000, 1500); await s.geh("/assistent"); await s.ruhig(8000, 600);
  await p.locator(`${A("frage")} input, ${A("eingabe")}`).last().fill(f); await p.locator(A("fragen")).last().click();
  let t = "", alt = "x"; const t0 = Date.now(); while (Date.now() - t0 < 60000) { await p.waitForTimeout(1200); t = await p.evaluate(() => document.body.innerText.slice(document.body.innerText.lastIndexOf("\nJosan\n") + 7)); if (t === alt && !/wird gelesen|Ich schaue in den Zwilling/.test(t) && t.length > 60) break; alt = t; }
  const k = t.split("War das hilfreich")[0].replace(/\s+/g, " "), std = (/(\d+(?:,\d+)?) Std\./.exec(k) || [])[1], n = (/in (\d+) Schichten/i.exec(k) || [])[1], namen = [...k.matchAll(/\d\. ([^:]{3,40}): ohne/g)].map((m) => m[1]).slice(0, 4).join(", "), wer = (/Sehen k[^.]+\./.exec(k) || [])[0];
  DAUER.add(`${std}|${n}`); if (namen) LISTE.add(namen); const gut = !!std && !!n && !!(namen || wer) && !/für 0 gibt/.test(k); if (!gut) rot += 1; console.log(`${gut ? "ok  " : "ROT "} ${drole} : ${std} Std., ${n} Schichten ; ${namen || wer || k.slice(0, 300)}`);
  await p.close().catch(() => {});
}
if (DAUER.size !== 1 || LISTE.size !== 1) { rot += 1; console.log("ROT  Dauer:", [...DAUER].join(" / "), "Liste:", [...LISTE].join(" / ")); }
console.log(`${rot} rouge(s)`); await bank.zu(); process.exit(rot ? 1 : 0);
