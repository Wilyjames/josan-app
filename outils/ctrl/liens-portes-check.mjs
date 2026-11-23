import { execFileSync } from "node:child_process";
const [, , sha] = process.argv;
const repo = "/home/user/josan-app";
const mod = await import(process.env.FMT);
const text = execFileSync("git", ["-C", repo, "show", `${sha}:docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json`], { encoding: "utf8", maxBuffer: 1 << 28 });
const r = mod.registreAusText(text);
let mauvais = 0, total = 0, portesMal = 0;
for (const [p, v] of Object.entries(r.portes || {})) {
  const ids = (v && (v.liens || v.fakten)) || [];
  const arr = Array.isArray(ids) ? ids : [];
  const bad = arr.filter((id) => typeof id === "string" && !id.startsWith(p + ">"));
  total += arr.length; mauvais += bad.length; if (bad.length) portesMal++;
}
console.log(sha, "portes", Object.keys(r.portes || {}).length, "liens vus", total, "mal attribués", mauvais, "portes touchées", portesMal);
