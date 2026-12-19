import fs from "node:fs"; import { execFileSync } from "node:child_process";
const [prod, out] = process.argv.slice(2);
const files = execFileSync("git", ["diff", "--name-status", prod, "HEAD", "--", "docs/schalter"], { encoding: "utf8" }).trim().split("\n").map((l) => l.split("\t")).filter(([s, f]) => /\.md$/.test(f) && !/(^|\/)lohn/i.test(f));
const anProd = new Set(fs.readFileSync(process.argv[4], "utf8").split("\n").map((l) => l.trim().split(/\s/)[0]).filter(Boolean));
const rows = [];
for (const [st, f] of files) {
  const t = fs.readFileSync(f, "utf8");
  const title = t.split("\n")[0];
  const keyM = /`((?:fix|concept|v2audit|zwilling|planspiel|ma|perf|autopilot|vernetzung|messung|ux|demo|sicht|feature)[:][a-z0-9_]+)`/i.exec(t);
  const slug = f.replace("docs/schalter/", "").replace(/\.md$/, "");
  const toks = [...new Set([...t.matchAll(/[a-z0-9]+[:.][a-z0-9_.]*[a-z0-9]/gi)].map((m) => m[0]))];
  const parSlug = toks.find((k) => k.toLowerCase().replace(/[:_.]/g, "-") === slug);
  const key = parSlug || (keyM ? keyM[1] : "?");
  const emp = ((/\*\*Empfehlung\s*:?\s*\*?\*?\s*:?\s*([^*\n—–.]+)/i.exec(t) || /Empfehlung\s*:\s*\**\s*(an|aus)\b/i.exec(t) || [])[1] || "").trim() || "—";
  const mit = [...new Set([...t.matchAll(/(?:avec|ensemble avec|zusammen mit|mit der Klinke|gemeinsam mit|AVEC|ENSEMBLE)[^\n]{0,160}/g)].flatMap((m) => [...m[0].matchAll(/`((?:fix|concept|v2audit|zwilling|planspiel|ma|perf)[:][a-z0-9_]+)`/g)].map((x) => x[1])).filter((k) => k !== key))];
  const css = /chromium|css|1440|390|1280|visuel|écran|Bildschirm/i.test(t) ? "oui" : "—";
  rows.push({ st, f: f.replace("docs/schalter/", ""), key, emp, mit: mit.join(" "), css, prodAn: anProd.has(key) ? "an" : "" , projekte: /projekte/i.test(key) });
}
fs.writeFileSync(out, JSON.stringify(rows, null, 1));
console.log(rows.length, rows.filter((r) => r.key === "?").length, "sans clé");
const c = {}; rows.forEach((r) => { const e = r.emp.toLowerCase().split(/\s/)[0]; c[e] = (c[e] || 0) + 1; }); console.log(c);
