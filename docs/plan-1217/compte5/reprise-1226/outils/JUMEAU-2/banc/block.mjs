import { bankStarten } from "/home/user/josan-app/scripts/planspiel-abnahme-1222/bank.mjs"; import { weltUrsachen } from "/home/user/josan-app/scripts/zwilling-loest-1224/welt-ursachen.mjs";
const S = "/tmp/claude-0/s/419036702540/scratchpad";
const bank = await bankStarten({ karte: S + "/karte-prod.tsv", dist: process.env.DIST, bauen: false, welt: weltUrsachen(), an: ["zwilling:loest_alles_1224"] });
const s = await bank.sitzung({ drole: "chefin", breite: 1440, planspiel: false, skala: 1 }), p = s.page; await s.geh("/"); await p.waitForTimeout(25000);
console.log(await p.evaluate(() => { const o = [], w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const t = w.currentNode.textContent; if (/Beispielhausen Bf/.test(t)) { let e = w.currentNode.parentElement; for (let i = 0; i < 6 && e.innerText.length < 160; i++) e = e.parentElement; o.push(`${e.closest("[data-anker]")?.dataset.anker} | ${e.offsetParent !== null} | ${e.innerText.replace(/\n+/g, " · ").slice(0, 420)}`); } } return [...new Set(o)].join("\n"); }));
await s.zu(); await bank.zu(); process.exit(0);
