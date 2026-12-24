import fs from "node:fs";
const K = JSON.parse(fs.readFileSync("src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json"));
const c = {}; const z = (r) => { const m = /^(.+?):(\d+)/.exec(r || ""); if (!m) return "?"; c[m[1]] ||= fs.readFileSync(m[1], "utf8").split("\n"); return c[m[1]][m[2] - 1]; };
for (const a of K.ablaeufe) for (const s of a.schritte) { const l = z(s.geste); if (l === undefined || !l.trim() || l === "?") console.log(a.id, s.nr, s.geste, JSON.stringify(l)); }
