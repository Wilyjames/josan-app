// tri lecture seule : une ligne par commit (= fonction) hors prod. git seul.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
const REPO = "/home/user/josan-app";
const PROD = "86cba9abef", T39 = "origin/a/train39b-1113";
const codeArtig = (t) => !/^\{\/\*/.test(t) && /[=;{}()<>]|:\s*[^\s]/.test(t) && !/^[A-ZÀ-Üa-zà-ü«»'’,.\s-]{25,}$/.test(t) && (t.match(/[A-Za-zÀ-ü]+ [a-zà-ü]+ [a-zà-ü]+ [a-zà-ü]+ [a-zà-ü]+/) == null || /[=;{}()]/.test(t.slice(0, 30)));
const git = (a) => { try { return execFileSync("git", a, { cwd: REPO, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }); } catch { return null; } };
const TRAINS = (git(["for-each-ref", "--format=%(refname)", "refs/remotes/origin/a/", "refs/remotes/origin/coord/", "refs/remotes/origin/v2-socle"]) || "").split("\n").filter((r) => /train|v2-socle/.test(r));
const STOP = new Set(); for (const t of TRAINS) for (const c of (git(["rev-list", "--first-parent", "-n", "3000", t]) || "").split("\n")) if (c) STOP.add(c);
const eigene = (tip) => { const r = []; let c = tip; for (let i = 0; i < 2000 && c; i++) { if (STOP.has(c) || git(["merge-base", "--is-ancestor", c, PROD]) !== null) break; const ps = (git(["rev-list", "--parents", "-n", "1", c]) || "").trim().split(" ").slice(1); if (ps.length === 1) r.push(c); else for (const q of ps.slice(1)) r.push(...seite(q)); c = ps[0]; } return [...new Set(r.reverse())]; };
const HEADS = TRAINS.map((t) => (git(["rev-parse", t]) || "").trim()).filter(Boolean);
const seite = (q) => { if (STOP.has(q)) return []; const aus = []; for (const h of HEADS) { const mb = (git(["merge-base", q, h]) || "").trim(); if (mb && mb !== q) aus.push("^" + mb); } return (git(["rev-list", "--no-merges", q, "^" + PROD, ...aus]) || "").split("\n").filter(Boolean).reverse(); };
const migNamen = (git(["ls-tree", "--name-only", PROD, "supabase/migrations/"]) || "").split("\n").filter(Boolean);
const [liste, sortie] = process.argv.slice(2);
const branches = execFileSync("cat", [liste], { encoding: "utf8" }).split("\n").filter(Boolean);
const istApp = (f) => /^(src|supabase|scripts)\//.test(f) && !/(__tests__|\.test\.|\.spec\.|\/tests?\/|\.json$|\.md$|\.txt$|\.snap$|ANKER|manifest)/.test(f);
const code = (l) => { const t = l.trim(); return t.length > 20 && !/^(\/\/|\/\*|\*|--|#)/.test(t); };
const cache = new Map();
const datei = (rev, f) => { const k = rev + ":" + f; if (!cache.has(k)) { const s = git(["show", `${rev}:${f}`]); cache.set(k, s == null ? null : s.split("\n").map((x) => x.trim())); } return cache.get(k); };
const tipLines = new Map();
const bigr = (x) => { const m = new Map(); const t = x.replace(/\s+/g, " "); for (let i = 0; i < t.length - 1; i++) { const k = t.slice(i, i + 2); m.set(k, (m.get(k) || 0) + 1); } return m; };
const dice = (a, b) => { let n = 0, sa = 0, sb = 0; for (const v of a.values()) sa += v; for (const v of b.values()) sb += v; for (const [k, v] of a) n += Math.min(v, b.get(k) || 0); return (2 * n) / (sa + sb || 1); };
const bcache = new Map(); const bigrDatei = (key, lines) => { if (!bcache.has(key)) bcache.set(key, lines.filter((l) => l.length > 20).map((l) => [l.length, bigr(l), l])); return bcache.get(key); };
const aehnlich = (key, lines, x, weg) => { const r = aehnlichZeile(key, lines, x, weg); return r > 0; };
const aehnlichZeile = (key, lines, x, weg) => { if (lines.length > 6000) return false; const bx = bigr(x); for (const [len, b, roh] of bigrDatei(key, lines)) { if (weg && weg.has(roh)) continue; if (Math.abs(len - x.length) > x.length * 0.4) continue; if (dice(bx, b) >= 0.8) { const tx = new Set(x.split(/\W+/)); const nurAdd = roh.split(/\W+/).every((w) => tx.has(w)) && x.length > roh.length * 1.1; if (!nurAdd) return lines.indexOf(roh) + 1; } } return 0; };
const namen = /\b([A-ZÄÖÜ][a-zäöüß]+ [A-ZÄÖÜ][a-zäöüß]{2,})\b/g;
const sauber = (s) => s.replace(/\d[\d.]*,\d{2} ?€|\d+ ?€/g, "[…€]");
const out = [];
for (const b of branches) {
  const tip = (git(["rev-parse", `origin/${b}`]) || "").trim();
  if (!tip) { out.push({ b, fehlt: true }); continue; }
  const commits = eigene(tip);
  const zeilen = [];
  for (const c of commits) {
    const msg = sauber((git(["log", "-1", "--format=%s", c]) || "").trim());
    const files = (git(["diff-tree", "--no-commit-id", "--name-only", "-r", c]) || "").split("\n").filter(Boolean);
    const app = files.filter(istApp);
    if (!app.length) { zeilen.push({ c, msg, art: "rien", files }); continue; }
    const diff = git(["show", "--format=", "--unified=0", c, "--", ...app]) || "";
    const plus = {}, minus = {}; let cur = null, curM = null;
    for (const l of diff.split("\n")) {
      if (l.startsWith("--- ")) { curM = l === "--- /dev/null" ? null : l.slice(6); continue; }
      if (l.startsWith("-") && curM) { (minus[curM] = minus[curM] || new Set()).add(l.slice(1).trim()); continue; }
      if (l.startsWith("+++ ")) { if (l === "+++ /dev/null") { cur = null; continue; } cur = l.slice(6); plus[cur] = plus[cur] || []; continue; }
      if (l.startsWith("+") && cur && code(l.slice(1))) plus[cur].push(l.slice(1).trim());
    }
    let tot = 0, inP = 0, inR = 0, in39 = 0; let beleg39 = null; const fehlt = {}; let beleg = null; const mig = [];
    for (const [f, ls] of Object.entries(plus)) {
      if (f.startsWith("supabase/migrations/")) mig.push(f.split("/").pop());
      const tipF = datei(tip, f); if (!tipF) continue;
      const tset = new Set(tipF);
      const live = ls.filter((x) => tset.has(x)); if (!live.length) continue;
      let p = datei(PROD, f); const p39 = datei(T39, f);
      if (!p && f.startsWith("supabase/migrations/")) { const suf = f.split("/").pop().replace(/^\d+_/, ""); const alt = migNamen.filter((m) => m.endsWith("_" + suf)); if (alt.length) p = alt.flatMap((m) => datei(PROD, m) || []); }
      const ps = new Set(p || []), ps39 = new Set(p39 || []);
      for (const x of live) {
        tot++;
        if (ps.has(x)) { inP++; if (!beleg && codeArtig(x)) beleg = `${f}:${p.indexOf(x) + 1}`; } else if (p && aehnlich(PROD + f, p, x, minus[f])) { inR++; if (!beleg) beleg = `${f}:${aehnlichZeile(PROD + f, p, x, minus[f])} (réécrit)`; } else fehlt[f] = (fehlt[f] || 0) + 1;
        if (ps39.has(x)) { in39++; if (!beleg39 && codeArtig(x)) beleg39 = `${f}:${p39.indexOf(x) + 1}`; } else if (p39 && !ps.has(x) && aehnlich(T39 + f, p39, x, minus[f])) { in39++; if (!beleg39) beleg39 = `${f} (réécrit)`; } else if (ps.has(x)) in39++;
      }
    }
    if (!tot) { zeilen.push({ c, msg, art: "ersetzt", files: app }); continue; }
    const art = inP / tot >= 0.9 ? "DEJA" : (inP + inR) / tot >= 0.9 ? "DEJA_R" : "REPRIS";
    zeilen.push({ c, msg, art, files: app, tot, inP, inR, in39, beleg39, fehlt, beleg, mig });
  }
  out.push({ b, tip: tip.slice(0, 10), datum: (git(["log", "-1", "--format=%cs", tip]) || "").trim(), zeilen });
}
writeFileSync(sortie, JSON.stringify(out, null, 1));
