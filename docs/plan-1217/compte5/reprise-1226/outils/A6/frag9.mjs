import fs from "fs"; const { bankStarten } = await import(`${process.cwd()}/scripts/planspiel-abnahme-1222/bank.mjs`);
const L = fs.readFileSync(process.env.PH, "utf8").trim().split("\n").map((l) => l.split("\t")), D = process.env.DROLE;
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.S+"/bank5/dist", an: ["josan:zwilling_eins_1223"] });
const s = await bank.sitzung({ drole: D, breite: 1440, hoehe: 900, planspiel: false });
const feld = () => s.page.locator('[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])').first();
await s.geh("/assistent"); await s.ruhig(15000, 900); let i = 0;
for (const [, q, will] of L.filter((l) => l[0] === D)) { await s.geh("/heute"); await s.ruhig(6000,500); await s.geh("/assistent"); await s.ruhig(8000, 600); if(process.env.NEU){ const n=s.page.getByRole("button",{name:/Neue Unterhaltung|Neuer Chat|Neu beginnen/}); if(await n.count()) await n.first().click().catch(()=>{}); await s.page.waitForTimeout(500);} 
  try { await feld().fill(q); await feld().press("Enter"); await s.page.waitForTimeout(6500); const t = (await s.page.evaluate(() => (document.querySelector(".shell .content") || document.body).innerText)).replace(/\s+/g, " "), k = t.lastIndexOf(q.slice(-14)); await s.page.screenshot({path:process.env.S+"/mg/f/ph"+i+".png"}); console.log(`${++i}. ${q}\n   WILL ${will}\n   ${s.page.url().replace(/.*\/\/[^/]+/, "")} ${t.slice(Math.max(0,k - 20), k + 520).split(/Wer kann am|Erkennung in der App|Was fehlt für meine Schicht/)[0]}`); } catch (e) { console.log(++i, q, "PANNE", String(e).slice(0, 150)); } }
await s.zu(); await bank.zu(); process.exit(0);
