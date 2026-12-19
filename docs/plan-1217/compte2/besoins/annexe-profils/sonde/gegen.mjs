import fs from "node:fs"; import cp from "node:child_process"; import path from "node:path";
const { out } = JSON.parse(fs.readFileSync("stage4.json", "utf8"));
const LOHN = /lohn|gehalt|AbwesenheitenView|(^|\/)woche\.js$|vertretungQuelle|lohnPruefung|\.gen\.js$/i;
const FILES = new Map();
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); const r = p.replace(/^wt\//, ""); if (LOHN.test(r)) continue; if (e.isDirectory()) { if (e.name !== "__tests__") walk(p); } else if (/\.(js|jsx|mjs)$/.test(e.name) && !/\.test\./.test(e.name)) FILES.set(r, fs.readFileSync(p, "utf8").split("\n").map((l) => /^\s*(\/\/|\*|\/\*|\{\/\*)/.test(l) ? "" : l.replace(/\/\/ .*$/, ""))); } })("wt/src");
const res = {};
for (const r of out.filter((x) => x.status === "A")) {
  const tr = cp.spawnSync("node", ["sonde4.mjs", "wt"], { env: { ...process.env, TRACE: r.key }, encoding: "utf8" }).stderr.split("\n").filter((l) => l.startsWith("SYM ")).map((l) => l.split(" "));
  const besucht = new Set(tr.map((x) => x[1])); const fremd = new Set();
  for (const [, f, s] of tr) { const re = new RegExp(`(?<![\\w$])${s}\\b`);
    for (const [g, L] of FILES) if (!besucht.has(g) && L.some((l) => re.test(l))) fremd.add(`${g}(${s})`); }
  const gen = r.leser.some((l) => l.includes(".gen.js"));
  res[r.key] = { fremd: [...fremd], gen, besucht: [...besucht] };
  console.log(r.key, gen ? "GEN" : "", fremd.size ? "FREMD " + [...fremd].slice(0, 3).join(" ") : "OK");
}
fs.writeFileSync("gegen.json", JSON.stringify(res, null, 1));
