import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs"; import { weltUrsachen } from "/home/user/josan-app/scripts/zwilling-loest-1224/welt-ursachen.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad";
const bank = await bankStarten({ karte: S + "/karte-prod.tsv", dist: process.env.DIST, bauen: false, welt: weltUrsachen(), an: ["zwilling:loest_alles_1224"] });
const s = await bank.sitzung({ drole: "lohn", breite: 1440, planspiel: false, skala: 1 }), p = s.page; p.on("console", (m) => /warn|error/.test(m.type()) && console.log("K", m.text().slice(0, 200))); await s.geh("/");
for (let i = 0; i < 9; i++) { await p.waitForTimeout(8000); console.log((i + 1) * 8, await p.evaluate(() => document.querySelector('[data-anker="zwilling.accueil.gewicht"]')?.innerText.replace(/\n+/g, " · ").slice(0, 200))); }
console.log(s.http4.slice(0, 10)); await s.zu(); await bank.zu(); process.exit(0);
