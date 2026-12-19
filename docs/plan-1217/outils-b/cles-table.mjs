import fs from "node:fs";
const S = "/tmp/claude-0/s/686013793860/scratchpad";
const rows = JSON.parse(fs.readFileSync(`${S}/cles.json`, "utf8"));
const bus = fs.readdirSync(`${S}/bus`).map((n) => [n, fs.readFileSync(`${S}/bus/${n}`, "utf8").split("\n")]);
const AUS_IMPOSE = /projekte|lohn|concept:v2_ecran_vergleich_1217|concept:v2_ecran_stadt_1217|concept:v2_events_factures_1219|concept:v2_fristen_fragil_1219/;
const out = [];
for (const r of rows.filter((x) => !x.prodAn && x.key !== "?")) {
  const t = fs.readFileSync(`docs/schalter/${r.f}`, "utf8");
  const cssL = (t.split("\n").find((l) => /chromium|\bcss\b|1440|\b390\b|1280|largeur|Breite/i.test(l)) || "").replace(/\|/g, "/").trim().slice(0, 140);
  const hits = [];
  for (const [n, ls] of bus) for (const l of ls) if (l.includes(r.key)) { const v = /(ALLUMER|VERT|ROUGE|reste(nt)? AUS|bleibt aus|AUS\b|ENSEMBLE|à allumer|allumer)/i.exec(l); hits.push(`${n.replace(/\.(md|txt)$/, "")}${v ? `:${v[1]}` : ""}`); }
  const bh = [...new Set(hits)];
  const empAn = /^an/i.test(r.emp), empAus = /^aus/i.test(r.emp);
  const busAus = bh.some((h) => /AUS|ROUGE/i.test(h)), busAn = bh.some((h) => /ALLUMER|VERT|allumer/i.test(h));
  let st = "À TRANCHER";
  if (AUS_IMPOSE.test(r.key)) st = "RESTE AUS (imposé)";
  else if (empAus) st = "RESTE AUS (fiche)";
  else if (busAus && !busAn && !empAn) st = "RESTE AUS (bus)";
  else if (empAn || busAn) st = "ALLUMER";
  out.push({ ...r, cssL, bh: bh.join(", "), st });
}
out.sort((a, b) => a.st.localeCompare(b.st) || a.key.localeCompare(b.key));
const c = {}; out.forEach((o) => (c[o.st] = (c[o.st] || 0) + 1)); console.log(out.length, c);
fs.writeFileSync(`${S}/cles-table.json`, JSON.stringify(out, null, 1));
