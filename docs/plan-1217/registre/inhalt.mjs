// REGISTRE « rien n'est oublié » (ordre du Chef, 23.12.2026) : partie 1, le CONTENU.
// Une branche peut ne pas être dans la production par son sha et y être quand même par son contenu (repris, réuni autrement), ou l'inverse.
// Ici : pour chaque commit de décembre absent de la production, quelle part de ses lignes de code existe aujourd'hui dans la production ?
// Usage : node inhalt.mjs <sha prod> <depuis AAAA-MM-JJ> <sortie.json> [sha de la prochaine tête]
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import readline from "node:readline";
const REPO = process.env.REPO || process.cwd();
const [PROD, SEIT, AUS, TETE] = process.argv.slice(2);
const git = (...a) => execFileSync("git", ["-C", REPO, ...a], { encoding: "utf8", maxBuffer: 1 << 30 });
const PFADE = ["src", "supabase/migrations", "supabase/functions", "workers", "scripts/pose", "public/sw.js", "index.html", "vite.config.js"];
const istTest = (f) => /__tests__|\.test\.|(^|\/)test\//.test(f) || /\.(json|md|txt|snap|tsv)$/.test(f) || /\.gen\.js$/.test(f);
const norm = (l) => l.replace(/\s+/g, " ").trim();
const zaehlt = (l) => l.length >= 12 && !/^(\/\/|\*|\/\*|--|#|<!--)/.test(l) && !/^[\s{}()[\];,]*$/.test(l) && !/^import .* from /.test(l);
// 1. toutes les lignes de code d'un état
function zeilen(sha) {
  const set = new Set();
  const dateien = git("ls-tree", "-r", "--name-only", sha, ...PFADE).split("\n").filter((f) => f && !istTest(f) && /\.(js|jsx|mjs|ts|tsx|css|sql|html)$/.test(f));
  return new Promise((ok) => {
    const p = spawn("git", ["-C", REPO, "cat-file", "--batch"], { stdio: ["pipe", "pipe", "ignore"] });
    let rest = Buffer.alloc(0), n = 0;
    p.stdout.on("data", (d) => {
      rest = Buffer.concat([rest, d]);
      for (;;) {
        const i = rest.indexOf(10); if (i < 0) break;
        const kopf = rest.subarray(0, i).toString(); const m = /^(\S+) blob (\d+)$/.exec(kopf);
        if (!m) { rest = rest.subarray(i + 1); n += 1; if (n === dateien.length) p.stdin.end(); continue; }
        const len = Number(m[2]); if (rest.length < i + 1 + len + 1) break;
        for (const l of rest.subarray(i + 1, i + 1 + len).toString("utf8").split("\n")) { const x = norm(l); if (x.length >= 12) set.add(x); }
        rest = rest.subarray(i + 1 + len + 1); n += 1;
      }
    });
    p.on("close", () => ok({ set, dateien: dateien.length }));
    (async () => { for (const f of dateien) if (!p.stdin.write(`${sha}:${f}\n`)) await new Promise((r) => p.stdin.once("drain", r)); p.stdin.end(); })();
  });
}
const prod = await zeilen(PROD); const tete = TETE ? await zeilen(TETE) : null;
console.error(`production : ${prod.dateien} fichiers, ${prod.set.size} lignes`);
// 2. les commits absents, lignes ajoutées
const commits = new Map();
await new Promise((ok) => {
  const p = spawn("git", ["-C", REPO, "log", "-p", "-U0", "--no-merges", "--no-renames", "--no-ext-diff", `--since=${SEIT}`, "--remotes=origin", "--format=%x01%H|%ct|%an|%s", "--not", PROD, "--", ...PFADE], { stdio: ["ignore", "pipe", "ignore"] });
  const rl = readline.createInterface({ input: p.stdout, crlfDelay: Infinity });
  let c = null, f = null, test = false;
  rl.on("line", (l) => {
    if (l.charCodeAt(0) === 1) { const [h, t, an, ...s] = l.slice(1).split("|"); c = { h, t: Number(t), an, s: s.join("|"), n: 0, da: 0, daT: 0, fehlt: [], dateien: new Set() }; commits.set(h, c); return; }
    if (!c) return;
    if (l.startsWith("+++ ")) { f = l.slice(6); test = istTest(f); return; }
    if (test || l[0] !== "+") return;
    const x = norm(l.slice(1)); if (!zaehlt(x)) return;
    c.n += 1; if (prod.set.has(x)) c.da += 1; else { c.dateien.add(f); if (c.fehlt.length < 4) c.fehlt.push(x.slice(0, 160)); }
    if (tete && tete.set.has(x)) c.daT += 1;
  });
  rl.on("close", ok);
});
const out = [...commits.values()].map((c) => ({ ...c, dateien: [...c.dateien].slice(0, 12), nDateien: c.dateien.size }));
fs.writeFileSync(AUS, JSON.stringify(out));
const mit = out.filter((c) => c.n > 0);
console.error(`commits lus ${out.length}, avec du code ${mit.length} ; entièrement en production ${mit.filter((c) => c.da === c.n).length} ; plus de 90 % ${mit.filter((c) => c.da / c.n >= 0.9).length} ; moins de 50 % ${mit.filter((c) => c.da / c.n < 0.5).length}`);
