// WER= DIST= : tippe la première phrase proposée (celle de la ligne en tête) et lis la réponse ; image avant/après
import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env, z = fs.readFileSync(S + "/b/wily.mjs", "utf8").split("\n").find((l) => l.startsWith("const wieProd"));
const wieProd = new Function("fs", "BES", z + "\nreturn wieProd;")(fs, "/home/user/josan-app/docs/plan-1217/compte3/besoins/"), OUT = S + "/wily"; fs.mkdirSync(OUT, { recursive: true });
const b = await bankStarten({ weltFertig: wieProd, karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) });
await Promise.all(E.WER.split(",").map(async (w) => { try { const s = await b.sitzung({ drole: w, breite: 1440, planspiel: false, skala: 1 }), p = s.page; await s.geh("/mein_zwilling"); await p.waitForTimeout(6000);
  await p.locator('[data-anker="zn.wily"] summary').click({ timeout: 20000 }); const k = p.locator('[data-geste="zn-wily-vorschlag"]').first(), t0 = await k.innerText(); await p.screenshot({ path: `${OUT}/${w}-zeile.png` }); await k.click(); await p.waitForTimeout(3500);
  await p.getByRole("button", { name: "Fragen", exact: true }).first().click(); await p.waitForTimeout(5000); const t = await p.evaluate(() => document.querySelector("main").innerText); await p.screenshot({ path: `${OUT}/${w}-antwort.png` });
  console.log(w, "|", t0, "\n   →", t.slice(t.lastIndexOf(t0)).split("War das hilfreich")[0].replace(/\s+/g, " ").slice(0, 700)); } catch (e) { console.log(w, "FEHLER", e.message.slice(0, 200)); } }));
await b.zu(); process.exit(0);
