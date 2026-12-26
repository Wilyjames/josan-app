import fs from "node:fs"; const { WURZEL, OUT, KARTE, DIST } = process.env; fs.mkdirSync(OUT, { recursive: true });
const { bankStarten } = await import(WURZEL + "/scripts/planspiel-abnahme-1222/bank.mjs");
const bank = await bankStarten({ dist: DIST, karte: KARTE, an: ["zwilling:folgen_vor_geste_1224", "zwilling:loest_alles_1224", "zwilling:dossier_1225", "planung:bester_plan_vor_senden_1224", "planspiel:fassung_geste_1223", "planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223"] });
for (const [breite, dunkel] of JSON.parse(process.env.LAEUFE)) {
  const s = await bank.sitzung({ drole: "einsatzleiter", breite, dunkel, planspiel: false, skala: 1 }), p = s.page, n = `${breite}`;
  await s.geh("/plan"); await s.ruhig(15000); await p.waitForTimeout(3000);
  const z = p.locator(".wm-zelle:visible"); console.log("» zellen", await z.count(), JSON.stringify((await z.allInnerTexts()).map((t, i) => i + ":" + t.replace(/\n/g, " / ").slice(0, 90)).slice(0, 40)));
  const i = Number(process.env.Z || -1), wahl = i >= 0 ? z.nth(i) : p.locator(".wm-zelle:visible").filter({ hasText: /offen|fehlt/ }).first();
  await wahl.click(); await p.waitForTimeout(5000); const plus = p.locator('[data-anker="kasten.mitarbeiter-plus"]:visible'); console.log("» plus", await plus.count());
  if (await plus.count()) { const e = plus.first(), um = () => e.evaluate((x) => { let k = x; for (let j = 0; j < 3; j += 1) k = k.parentElement; return k.innerText.slice(-1800); }); await e.evaluate((x) => x.scrollIntoView({ block: "center" })); await p.waitForTimeout(500); await p.screenshot({ path: `${OUT}/${n}-vor.png` }); console.log("» VOR", await um());
    await e.click(); await p.waitForTimeout(4000); await p.screenshot({ path: `${OUT}/${n}-nach.png` }); console.log("» NACH", await um()); }
  await s.zu();
}
await bank.zu(); process.exit(0);
