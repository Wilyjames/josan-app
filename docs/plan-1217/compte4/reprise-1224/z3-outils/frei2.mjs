// SÄTZE FREI SAGEN : node --import uhr.mjs frei.mjs <drole> <breite> <datei mit Sätzen> [an-schlüssel,…] → was Wily antwortet, ohne « Ja » (Z3, 25.12.)
import { readFileSync } from "node:fs";
const S = "/tmp/claude-0/s/742886069821/scratchpad", Z = S + "/base20/scripts/planspiel-abnahme-1222/"; const { bankStarten } = await import(Z + "bank.mjs"), { weltFaelle } = await import(Z + "welt-faelle.mjs");
const [, , drole, br, datei, mehr = ""] = process.argv, breite = +br, saetze = readFileSync(datei, "utf8").split("\n").map((x) => x.trim()).filter(Boolean);
const b = await bankStarten({ karte: S + "/k-c9.tsv", dist: S + "/bank/ec-wq", bauen: false, welt: weltFaelle({}), an: ["josan:zwilling_eins_1223", ...mehr.split(",").filter(Boolean)] });
const s = await b.sitzung({ drole, breite, planspiel: false, skala: 1, uhr: new Date(), ...(breite <= 414 ? { hoehe: 780 } : {}) }), p = s.page, A = (x) => `[data-anker="assistent.${x}"]`;
try { await s.ruhig(20000, 2000);
  for (const satz of saetze) { await s.geh("/assistent"); await s.ruhig(8000, 700); const f = p.locator(`${A("frage")} input, ${A("eingabe")}`).last(); const vor = (await p.evaluate(() => document.body.innerText)).length; await f.fill(satz); await f.press("Enter");
    let t0 = "", n = 0; for (let i = 0; i < 60; i++) { await p.waitForTimeout(250); const t = await p.evaluate(() => document.body.innerText); if (t === t0 && i > 8 && !/liest nach|wird geprüft|denkt/.test(t)) { if (++n > 5) break; } else n = 0; t0 = t; }
    const i = t0.lastIndexOf(satz), x = (i >= 0 ? t0.slice(i + satz.length) : t0.slice(-700)).replace(/\s+/g, " ").slice(0, 620); await p.screenshot({ path: `${S}/fr-${breite}-${saetze.indexOf(satz)}.png` }); console.log("» " + satz + "\n   " + x + "\n"); }
} catch (e) { console.log("HALT", String(e.message).slice(0, 400)); }
console.log("konsole", s.konsole.slice(0, 3)); await s.zu(); await b.zu(); process.exit(0);
