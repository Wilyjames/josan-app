import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs"; import { weltUrsachen } from "/home/user/josan-app/scripts/zwilling-loest-1224/welt-ursachen.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad";
const bank = await bankStarten({ karte: S + "/karte-prod.tsv", dist: process.env.DIST, bauen: false, welt: weltUrsachen(), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224", "zwilling:dossier_1225"] });
const s = await bank.sitzung({ drole: "lohn", breite: 1440, planspiel: false, skala: 1 }), p = s.page; await s.geh("/mein_zwilling"); await s.ruhig(8000); await p.screenshot({ path: S + "/sechs/lohn-seite.png", fullPage: true });
console.log(await p.evaluate(() => [...document.querySelectorAll(".zn-zeile")].map((z) => [z.offsetParent !== null, z.innerText.replace(/\n/g, " · "), z.closest("[data-anker]")?.dataset.anker].join(" | ")).join("\n"))); await s.zu(); await bank.zu(); process.exit(0);
