import { readFileSync, writeFileSync } from "node:fs";
const S = process.argv[2];
const sans0 = readFileSync(`${S}/sans.txt`, "utf8").trim().split("\n").map((l) => l.trim().split(/\s+/)).map(([n, t]) => ({ tor: t, fautes: +n })); const desseinP = new Set(JSON.parse(readFileSync(`${S}/portes.json`, "utf8")).portes.filter((p) => p.dessein).map((p) => p.tor)); const sans = sans0.filter((g) => !desseinP.has(g.tor)); writeFileSync(`${S}/dessein.json`, JSON.stringify(sans0.filter((g) => desseinP.has(g.tor))));
const old = readFileSync(`${S}/old-assign.txt`, "utf8").trim().split("\n").map((l) => l.split(" "));
const P = JSON.parse(readFileSync(`${S}/portes.json`, "utf8")).portes; const pm = new Map(P.map((p) => [p.tor, p]));
const repoDom = new Map(), domLot = new Map();
for (const [lot, tor, dom] of old) { repoDom.set(tor.split(".")[0], dom); domLot.set(dom, lot); }
const rf = new Map(readFileSync(`${S}/repo-file.txt`, "utf8").trim().split("\n").map((l) => l.split(" ")));
const dom = (tor) => { const r = tor.split(".")[0]; if (repoDom.has(r)) return repoDom.get(r); const f = rf.get(r) || ""; const m = f.match(/src\/modules\/([^/]+)\//); return m ? m[1] : r.replace(/Repository$/, ""); };
const doms = new Map();
for (const g of sans) { const d = dom(g.tor); const p = pm.get(g.tor) || {}; g.groupe = p.groupe || "hors-registre"; g.cause = p.cause || ""; g.dom = d; const e = doms.get(d) || { dom: d, portes: [], f: 0 }; e.portes.push(g); e.f += g.fautes; doms.set(d, e); }
const lots = { CET: 0, S1: 0, S2: 0, S3: 0 };
const fixe = [...doms.values()].filter((d) => ["CET", "S1", "S2", "S3"].includes(domLot.get(d.dom)));
const libre = [...doms.values()].filter((d) => !["CET", "S1", "S2", "S3"].includes(domLot.get(d.dom))).sort((a, b) => b.f - a.f);
for (const d of fixe) { d.lot = domLot.get(d.dom); lots[d.lot] += d.f; }
for (const d of libre) { const l = Object.keys(lots).sort((a, b) => lots[a] - lots[b])[0]; d.lot = l; d.neu = domLot.get(d.dom) || "neuf"; lots[l] += d.f; }
const out = [...doms.values()].sort((a, b) => a.lot.localeCompare(b.lot) || b.f - a.f);
writeFileSync(`${S}/partage.json`, JSON.stringify(out, null, 1));
for (const l of Object.keys(lots)) { const ds = out.filter((d) => d.lot === l); console.log(l, "portes", ds.reduce((n, d) => n + d.portes.length, 0), "fautes", lots[l], "domaines", ds.map((d) => `${d.dom}${d.neu ? "*" : ""}(${d.portes.length})`).join(" ")); }
