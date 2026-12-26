// WER= DIST= : la même seconde, le nombre de la page « Mein digitaler Zwilling » et la réponse de Wily (deux tours, pour laisser le Zwilling écrire ses ordres)
import fs from "node:fs";
import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env, src = fs.readFileSync(S + "/b/wily.mjs", "utf8"), wieProdZeile = src.split("\n").find((l) => l.startsWith("const wieProd"));
const BES = "/home/user/josan-app/docs/plan-1217/compte3/besoins/"; const wieProd = new Function("fs", "BES", wieProdZeile + "\nreturn wieProd;")(fs, BES);
const b = await bankStarten({ weltFertig: wieProd, karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) });
await Promise.all(E.WER.split(",").map(async (w) => { const s = await b.sitzung({ drole: w, breite: 1440, planspiel: false, skala: 1 }), p = s.page;
  for (const FR of ["Was wartet auf mein Ja?", "Was wartet auf mein Ja?"]) { await s.geh("/plan"); await s.geh("/mein_zwilling"); await p.waitForTimeout(6000);
    const seite = await p.evaluate(() => ["zn.vorschlaege", "zn.getan"].map((a) => (document.querySelector(`[data-anker="${a}"] summary`) || {}).innerText || "—").join(" / ").replace(/\s+/g, " "));
    await p.locator('[data-anker="zn.wily"] summary').click({ timeout: 20000 }); await p.locator(".zw-wily-feld input").fill(FR); await p.locator('[data-geste="zn-wily-fragen"]').click(); await p.waitForTimeout(3000);
    await p.getByRole("button", { name: "Fragen", exact: true }).first().click(); await p.waitForTimeout(4500);
    const t = await p.evaluate(() => document.querySelector("main").innerText); console.log(w, "| PAGE:", seite, "\n   WILY:", t.slice(t.lastIndexOf(FR)).split("War das hilfreich")[0].replace(/\s+/g, " ").slice(0, 420)); } }));
await b.zu(); process.exit(0);
