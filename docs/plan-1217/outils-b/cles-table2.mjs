import fs from "node:fs";
const S = "/tmp/claude-0/s/686013793860/scratchpad";
const rows = JSON.parse(fs.readFileSync(`${S}/cles-table.json`, "utf8"));
const cap = fs.readFileSync(`${S}/bus/CLES-APRES-POSE-N.md`, "utf8").split("\n");
let sec = "";
const coord = new Map();
const KEY = /[a-z0-9]+:[a-z0-9_]+[a-z0-9]/g;
for (const l of cap) {
  if (l.startsWith("## ")) { sec = l.slice(3).split("(")[0].trim(); continue; }
  for (const m of l.matchAll(KEY)) {
    const k = m[0]; const after = l.slice(m.index + k.length, m.index + k.length + 14);
    const aus = /^Restent AUS/i.test(l.trim()) || /^\s*reste\s+aus/i.test(after) || /Projekte/i.test(k) || /^- Déjà/i.test(l.trim());
    if (!coord.has(k)) coord.set(k, { sec, aus, l: l.trim().slice(0, 200), deja: /^- Déjà/.test(l.trim()) });
  }
}
for (const r of rows) {
  const c = coord.get(r.key);
  if (/projekte/i.test(r.key)) r.st = "RESTE AUS (Projekte : le Chef)";
  else if (/concept:v2_ecran_vergleich_1217|concept:v2_ecran_stadt_1217|concept:v2_events_factures_1219|concept:v2_fristen_fragil_1219/.test(r.key)) r.st = "RESTE AUS (COORD)";
  else if (c && c.aus) r.st = "RESTE AUS (COORD)";
  else if (c) r.st = `ALLUMER (COORD · ${c.sec})`;
  else if (/^aus/i.test(r.emp)) r.st = "RESTE AUS (fiche)";
  else if (/^an/i.test(r.emp)) r.st = "ALLUMER (fiche : Empfehlung an) — à confirmer";
  else r.st = "À TRANCHER (ni fiche ni COORD)";
  r.coordL = c ? c.l : "";
}
rows.sort((a, b) => a.st.localeCompare(b.st) || a.key.localeCompare(b.key));
const c = {}; rows.forEach((o) => (c[o.st.split(" (")[0] + " " + (o.st.match(/\(([^·)]*)/) || ["", ""])[1].trim()] = (c[o.st.split(" (")[0] + " " + (o.st.match(/\(([^·)]*)/) || ["", ""])[1].trim()] || 0) + 1)); console.log(c);
// clés COORD sans fiche dans l'essai (déjà en prod ou sans fiche neuve)
const sansFiche = [...coord.keys()].filter((k) => !rows.find((r) => r.key === k));
fs.writeFileSync(`${S}/cles-table2.json`, JSON.stringify({ rows, sansFiche: sansFiche.map((k) => ({ k, ...coord.get(k) })) }, null, 1));
console.log("COORD sans fiche neuve :", sansFiche.length);
