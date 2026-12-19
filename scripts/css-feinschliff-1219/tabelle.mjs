// K-CSS : tableau Markdown des relevés befund-<phase>-<profil>.json (nombre de constats par défaut, par écran × largeur).
import fs from "node:fs";
const phase = process.argv[2] || "vorher"; const D = "docs/c3/css-1219";
const zeilen = ["| profil · écran · largeur | D1 | D2 | D3 | D4 | D5 | D6 | D7 | D8 | D9 |", "|---|---|---|---|---|---|---|---|---|---|"];
for (const pr of ["admin", "dispo", "ma"]) {
  const f = `${D}/befund-${phase}-${pr}.json`; if (!fs.existsSync(f)) continue;
  for (const [k, v] of Object.entries(JSON.parse(fs.readFileSync(f, "utf8")))) zeilen.push(typeof v === "string" ? `| ${k} | ${v} |||||||||` : `| ${k} | ${["d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8", "d9"].map((d) => v[d].length).join(" | ")} |`);
}
console.log(zeilen.join("\n"));
