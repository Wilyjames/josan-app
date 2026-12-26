// S2 25.12.2026 : warum sagt Wily « Zahlen der Statistik: nicht gelesen » ? Fragt, wartet, zeigt Konsole und fehlgeschlagene Aufrufe. KARTE=… DIST=… node …
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST }), s = await bank.sitzung({ drole: process.env.WER || "chefin", planspiel: false }), p = s.page;
p.on("console", (m) => { if (/warn|error/.test(m.type())) console.log("·", m.type(), m.text().slice(0, 300)); }); p.on("requestfailed", (r) => console.log("✗", r.url().slice(0, 160), (r.failure() || {}).errorText));
p.on("response", (r) => { if (r.status() >= 400) console.log("http", r.status(), r.url().slice(0, 200)); });
await s.geh("/assistent"); await s.ruhig(12000, 1000); await p.locator("[data-anker='assistent.frage'] input, [data-anker='assistent.eingabe']").last().fill(process.env.SATZ || "Wie viele Stunden wurden in KW 52 gearbeitet"); await p.locator("[data-anker='assistent.fragen']").last().click();
for (let i = 0; i < 40; i += 1) { await p.waitForTimeout(1000); const t = (await p.locator("[data-anker='assistent.faden'] .ja-wechsel").last().innerText().catch(() => "")).replace(/\s+/g, " "); if (i % 8 === 7 || !/wird gelesen/u.test(t)) { console.log(i, t.slice(0, 500)); if (!/wird gelesen/u.test(t)) break; } }
await bank.zu(); process.exit(0);
