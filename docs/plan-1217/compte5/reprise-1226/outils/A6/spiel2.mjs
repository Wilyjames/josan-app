import fs from "fs"; const { bankStarten } = await import(`${process.cwd()}/scripts/planspiel-abnahme-1222/bank.mjs`);
const L = fs.readFileSync(process.env.PH, "utf8").trim().split("\n"), D = process.env.DR || "lohn", B = Number(process.env.B || 1440), S = process.env.S;
const bank = await bankStarten({ karte: process.env.KARTE, dist: S+"/bank5/dist", an: ["josan:zwilling_eins_1223"] });
const s = await bank.sitzung({ drole: D, breite: B, hoehe: B < 700 ? 844 : 900, planspiel: false }), p = s.page; let i = 0;
const feld = () => p.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first();
const text = async () => (await p.evaluate(() => (document.querySelector(".shell .content") || document.body).innerText)).replace(/\s+/g, " ");
const nach = async (q) => { const t = await text(), k = t.lastIndexOf("☆"); return t.slice(Math.max(0, k + 1), k + 900).split(/Wer kann am|Erkennung in der App|Was fehlt für meine/)[0]; };
await s.geh("/assistent"); await s.ruhig(15000, 900);
for (const q0 of L) { const q = q0.replace(/^!/, ""), stehen = q0[0] === "!"; i++; try { await s.geh("/heute"); await s.ruhig(6000, 500); await s.geh("/assistent"); await s.ruhig(8000, 600); const n = p.getByRole("button", { name: /Neue Unterhaltung|Neuer Chat|Neu beginnen/ }); if (await n.count()) await n.first().click().catch(() => {}); await p.waitForTimeout(500);
  await feld().fill(q); await feld().press("Enter"); const ja = p.getByRole("button", { name: /^Ja, ausführen$/ }); await p.waitForTimeout(6500); console.log(`${i}. ${q}\n   KARTE ${(await nach(q)).slice(0, 560)}`); await p.screenshot({ path: `${S}/mg/f/sp${D}${B}-${i}a.png` });
  if (await ja.count()) { await ja.last().click(); await p.waitForTimeout(7000); const t = await nach(q); console.log(`   JA    ${t.slice(0, 420)}`); await p.screenshot({ path: `${S}/mg/f/sp${D}${B}-${i}b.png` }); const r = p.getByRole("button", { name: /rückgängig/i }); if (stehen) console.log("   BLEIBT"); else if (await r.count()) { await r.last().click(); await p.waitForTimeout(5500); console.log(`   ZUR   ${(await nach(q)).slice(-260)}`); } else console.log("   ZUR   kein Knopf"); } } catch (e) { console.log(i, q, "PANNE", String(e).slice(0, 200)); } }
await s.zu(); await bank.zu(); process.exit(0);
