import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs";
import { weltFaelle } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/welt-faelle.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad", E = process.env;
const b = await bankStarten({ karte: S + "/karte-prod.tsv", dist: E.DIST, bauen: false, welt: weltFaelle({}) });
const s = await b.sitzung({ drole: E.WER || "chefin", breite: 1440, planspiel: false, skala: 1 }); const p = s.page;
const m = []; p.on("console", (c) => { const t = c.text(); if (/zwilling|worker|Worker|berechn|motor/i.test(t)) m.push(c.type() + ": " + t.replace(/\s+/g, " ").slice(0, 400)); });
p.on("worker", (w) => { m.push("worker né: " + w.url().slice(-80)); w.on("close", () => m.push("worker fermé")); });
p.on("requestfailed", (r) => m.push("requête ratée: " + r.url().slice(-120) + " " + (r.failure() || {}).errorText));
await s.geh("/plan"); await s.geh("/mein_zwilling"); for (let i = 0; i < 22; i++) { await p.waitForTimeout(2000); const z = await p.evaluate(() => (document.querySelector("main") || document.body).innerText.split(/\n+/).filter((x) => /nicht gelesen|Berechnete|wird gelesen|lädt|Wird geladen|rechnet/i.test(x)).join(" | ")); console.log((i + 1) * 2 + " s:", z.slice(0, 260)); }
const t = await p.evaluate(() => (document.querySelector("main") || document.body).innerText.split(/\n+/).filter((x) => /nicht gelesen|Berechnete/i.test(x)).join(" | "));
console.log("écran:", t.slice(0, 400)); for (const x of [...new Set(m)].slice(0, 40)) console.log(x);
console.log("4xx:", s.http4.slice(0, 12).join(" || ").slice(0, 1500));
await s.zu(); await b.zu(); process.exit(0);
