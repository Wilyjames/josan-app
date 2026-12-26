// SCHLÜSSEL AUS : « Frag Wily » im Team ohne team:wily_alles_1226. Keine neuen Reiter, eine Frage und ein « Ja » samt Rücknahme gehen wie vorher (gebaute App, PGlite, alles erfunden).
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"); let rot = 0;
const ok = (w, was, da = "") => { if (!w) rot += 1; console.log(`${w ? "gut" : "ROT"} · ${was} ${String(da).replace(/\s+/g, " ").slice(0, 200)}`); };
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, an: ["josan:zwilling_eins_1223", "josan:wily_plattform_1224", "team:wily_buero_1225", ...(arg("an", "") || "").split(",").filter((k) => k && k !== "team:wily_alles_1226")], ohne: ["team:wily_alles_1226"] });
for (const [drole, breite] of [["verwaltung", 390], ["einsatzleiter", 1440]]) {
  const s = await bank.sitzung({ drole, breite, planspiel: false, skala: 2 }), p = s.page, n = `${drole}-${breite}`, W = "[data-anker='team.wily']";
  try {
    await s.ruhig(20000); await s.geh("/showroom"); await s.ruhig(12000, 1500); await p.locator("[data-anker='team.zeile.wily']").first().click(); await p.waitForSelector(`${W} [data-anker='assistent.eingabe']`); await s.ruhig(15000, 1500);
    ok(!(await p.locator(`${W} [data-anker^='team.wily.reiter-']`).count()), `${n} keine neuen Reiter`); ok(!(await p.evaluate(() => document.documentElement.hasAttribute("data-wily-team"))), `${n} keine Marke am Rand`); await p.screenshot({ path: `${arg("bild")}/aus-${n}-1.png` });
    const frag = async (t) => { await p.locator(`${W} [data-anker='assistent.eingabe']`).last().fill(t); await p.locator(`${W} [data-anker='assistent.fragen']`).last().click(); await s.ruhig(12000, 1800); }, letzte = p.locator(`${W} [data-anker='assistent.faden'] .ja-wechsel`).last();
    await frag("Was ist heute wichtig?"); const a = await letzte.innerText(); ok(a.length > 40, `${n} Antwort`, a);
    if (drole === "verwaltung") { await frag("Gib Ida Fantasius vom 18.01.2027 bis 20.01.2027 Urlaub"); await letzte.locator("[data-anker='assistent.befehl.ja']").click(); await s.ruhig(12000, 2500); const z = letzte.getByRole("button", { name: /rückgängig/i }).first(); ok(await z.count() > 0, `${n} « Ja » ausgeführt`); await z.click(); await p.waitForTimeout(6000); ok(/Zurückgenommen/.test(await letzte.innerText()), `${n} zurückgenommen`); }
    await p.screenshot({ path: `${arg("bild")}/aus-${n}-2.png` }); ok(!s.konsole.length, `${n} Konsole`, s.konsole.slice(0, 2).join(" | "));
  } catch (e) { ok(false, `${n} Ablauf`, e.message); await p.screenshot({ path: `${arg("bild")}/aus-${n}-fehler.png` }).catch(() => {}); } await s.zu();
}
await bank.zu(); console.log(rot ? `${rot} ROT` : "ALLES GUT"); process.exit(rot ? 1 : 0);
