// lit le --json de bank.mjs : une ligne par phrase, avec les profils ; « L » = vue pendant une lecture lente, « H » = plus rien ne répond, « P » = panne dès le départ, « Q » = panne après l'ouverture, « n » = aussi quand tout est lu
import fs from "node:fs";
const d = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), nur = process.argv[3], z = new Map();
for (const [rolle, seiten] of Object.entries(d)) for (const [s, m] of Object.entries(seiten)) { if (nur && s !== nur) continue;
  const k = (x) => [s, x.wo || "", x.roh, x.anker].join("|"), normal = new Set(((m.normal || {}).schluss || []).map(k));
  const dazu = (x, art) => { const kk = k(x), e = z.get(kk) || { s, ...x, art: new Set(), rollen: new Set(), n: normal.has(kk) }; e.art.add(art); e.rollen.add(rolle.slice(0, 4)); z.set(kk, e); };
  for (const x of (m.lent || {}).frueh || []) if (x.offen > 0) dazu(x, "L"); for (const [n, w] of [["haengt", "H"], ["panne", "P"], ["panne2", "Q"]]) for (const x of (m[n] || {}).schluss || []) dazu(x, w);
  for (const [n, x] of Object.entries(m)) if (!nur || nur === s) console.log(`# ${rolle} ${s} ${n} ${x.sek || "?"}s ${x.pfad || ""} [${(x.reiter || []).join(", ")}] ${(x.fehler || []).join(" ; ")}`); }
for (const e of z.values()) console.log(`${e.s} ${[...e.art].join("")}${e.n ? "n" : ""} ${[...e.rollen].join(",")} {${e.wo || ""}} «${e.roh.slice(0, 90)}» | ${e.block.slice(0, 80)} | ${e.anker}`);
