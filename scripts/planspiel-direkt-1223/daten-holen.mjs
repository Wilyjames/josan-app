// S2-HANDELN · 23.12.2026 — UNE LECTURE DE LA PAGE, DEPUIS LE MONDE INVENTÉ : l'app entière montée, la ville ouverte, et les trois blocs que l'app lui envoie, gardés dans un fichier.
// Les épreuves de `seite/abnahme` le prennent tel quel (PS_APP_DATEN). BANK_WELT=naechste : place vide lundi prochain, équipe qui finit tard dimanche. Aucun vrai nom, rien ne part.
//   BANK_TMP=<d> [BANK_WELT=naechste] node scripts/planspiel-direkt-1223/daten-holen.mjs --karte <CLES.tsv> --aus <daten.json> [--rolle chefin]
import fs from "node:fs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs");
const AN = ["planspiel:fassung_1223", "planspiel:fassung_einstellen_1223", "planspiel:fassung_alle_profile_1223", "planspiel:rechte_1223"], K = '[data-geste="planspiel-reiter-planspiel"]';
const bank = await bankStarten({ karte: arg("karte"), an: AN, dist: arg("dist") });
const s = await bank.sitzung({ drole: arg("rolle", "chefin"), breite: 1440, planspiel: false }), p = s.page;
await p.context().addInitScript(() => { if (/\/direkt(\.html)?$/.test(location.pathname)) { window.LESUNG = {}; addEventListener("message", (e) => { const m = e.data; if (m && m.art === "stand") for (const k of ["d1", "d2", "d3"]) if (m[k]) window.LESUNG[k] = typeof m[k] === "string" ? m[k] : JSON.stringify(m[k]); }); } });
await p.waitForSelector("nav", { timeout: 90000 }); await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(6000); await p.click(K);
const t0 = Date.now(); let L = null, still = 0, war = "";   // ganz : la semaine y est, plus rien « en cours de lecture » (`wird`), et rien ne change pendant 8 s
const ganz = (l) => { if (!(l && l.d1 && l.d2 && l.d3 && /"kern":\{"heute"/.test(l.d3)) || JSON.parse(l.d2).wird) return false; const k = [l.d1, l.d2, l.d3].map((x) => x.length).join(); if (k !== war) { war = k; still = Date.now(); } return Date.now() - still > 8000; };
while (Date.now() - t0 < 300000 && !ganz(L)) { await new Promise((r) => setTimeout(r, 1000)); for (const f of p.frames()) if (/\/direkt(\.html)?(\?|$)/.test(f.url())) L = await f.evaluate(() => window.LESUNG).catch(() => L); }
if (!L || !L.d1 || !L.d2 || !L.d3) { console.log("ROT  keine ganze Lesung", L && Object.keys(L)); process.exit(1); }
fs.writeFileSync(arg("aus"), JSON.stringify(L)); const k = JSON.parse(L.d3).kern, n = k.naechste;
console.log(`OK   Lesung ${Math.round(JSON.stringify(L).length / 1024)} KB · Woche ${k.wk} · nächste ${n ? n.montag + ": " + (n.kern ? n.schichten + " Schichten" : n.grund) : "nicht geliefert"}`); await bank.zu(); process.exit(0);
