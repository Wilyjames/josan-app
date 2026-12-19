// Stage 3 : clé -> ligne lue -> symbole englobant -> consommateurs (imports, lazy) -> écran view==="X" (App.jsx) ou garde directe.
// Paie : fichiers lohn*/gehalt*, src/modules/lohn/**, AbwesenheitenView.jsx, woche.js, vertretungQuelle.js, lohnPruefung.js jamais lus.
import fs from "node:fs"; import path from "node:path";
const W = process.argv[2]; const S = path.dirname(new URL(import.meta.url).pathname);
const st1 = JSON.parse(fs.readFileSync(path.join(S, "stage1.json"), "utf8"));
const LOHN_PFAD = /(^|\/)(lohn[^/]*|AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js)$|(^|\/)src\/modules\/lohn(\/|$)/;
function walk(d, out = []) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); const r = path.relative(W, p); if (LOHN_PFAD.test(r) || /lohn|gehalt/i.test(r)) continue; if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") walk(p, out); } else if (/\.(js|jsx|mjs)$/.test(e.name) && !/\.test\./.test(e.name)) out.push(r); } return out; }
import { createRequire } from "node:module"; const require = createRequire("/home/user/josan-app/package.json"); const { parse } = require("@babel/parser");
const blank = (m) => " ".repeat(m.length);
const ohneKommentar = (l) => /^\s*(\/\/|\*|\/\*)/.test(l) ? blank(l) : l.replace(/\{\/\*.*?\*\/\}/g, blank).replace(/\/\*.*?\*\//g, blank).replace(/(?<=^|[^:"'`\\])\/\/(?![^"'`]*["'`]\s*[,;)\]}+]).*$/, blank);
const RAW = new Map();
const FILES = new Map(walk(path.join(W, "src")).map((r) => { const txt = fs.readFileSync(path.join(W, r), "utf8"); const raw = txt.split("\n"); RAW.set(r, raw);
  let ast = null; try { ast = parse(txt, { sourceType: "module", plugins: ["jsx"], errorRecovery: true }); } catch {}
  if (!ast) return [r, raw.map(ohneKommentar)];
  const a = txt.split(""); for (const c of ast.comments || []) for (let k = c.start; k < c.end; k++) if (a[k] !== "\n") a[k] = " ";
  return [r, a.join("").split("\n")]; }));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const APP = "src/legacy/App.jsx"; const ROLES = "src/lib/roles.js";
const MAX_EP = 12;

// régions view==="X" d'App.jsx (AST) : [{a, b, views}]
const REGIONEN = []; const SHELLS = {};
{ const ast = parse(RAW.get(APP).join("\n"), { sourceType: "module", plugins: ["jsx"], errorRecovery: true });
  const viewsIn = (n, acc) => { if (!n || typeof n !== "object") return acc; if (n.type === "BinaryExpression" && /^===?$/.test(n.operator) && n.left?.type === "Identifier" && n.left.name === "view" && n.right?.type === "StringLiteral") acc.push(n.right.value); else if (n.type === "LogicalExpression") { viewsIn(n.left, acc); viewsIn(n.right, acc); } else if (n.type === "CallExpression" && n.callee?.type === "MemberExpression" && n.callee.property?.name === "includes" && n.callee.object?.type === "ArrayExpression" && n.arguments[0]?.type === "Identifier" && n.arguments[0].name === "view") { for (const el of n.callee.object.elements) if (el?.type === "StringLiteral") acc.push(el.value); acc.push("__liste__"); } else if (n.type === "UnaryExpression") { /* !view : pas une garde */ } return acc; };
  const walkN = (n) => { if (!n || typeof n !== "object") return; if (Array.isArray(n)) { n.forEach(walkN); return; }
    if (n.type === "LogicalExpression" && n.operator === "&&") { const v = viewsIn(n.left, []); if (v.length) REGIONEN.push({ s: n.right.start, e: n.right.end, a: n.right.loc.start.line - 1, b: n.right.loc.end.line - 1, views: [...new Set(v)], beleg: n.left.loc.start.line }); }
    if (n.type === "ConditionalExpression") { const v = viewsIn(n.test, []); if (v.length) REGIONEN.push({ s: n.consequent.start, e: n.consequent.end, a: n.consequent.loc.start.line - 1, b: n.consequent.loc.end.line - 1, views: [...new Set(v)], beleg: n.test.loc.start.line }); }
    if (n.type === "FunctionDeclaration" && n.id && ["MA", "Dispo", "App"].includes(n.id.name)) SHELLS[n.id.name] = [n.loc.start.line - 1, n.loc.end.line - 1];
    for (const k in n) if (k !== "loc" && k !== "start" && k !== "end" && n[k] && typeof n[k] === "object") walkN(n[k]); };
  walkN(ast.program); }
const LS = []; { let o = 0; for (const l of RAW.get(APP)) { LS.push(o); o += l.length + 1; } }
// conditions englobantes (AST, par fichier) : && (droite), ?: (branches), if (…) return …; (reste du bloc)
const CONDS = new Map(); const LSF = new Map();
function conds(f) { if (CONDS.has(f)) return CONDS.get(f); const src = RAW.get(f).join("\n"); const ls = []; { let o = 0; for (const l of RAW.get(f)) { ls.push(o); o += l.length + 1; } } LSF.set(f, ls);
  const out = []; let ast; try { ast = parse(src, { sourceType: "module", plugins: ["jsx"], errorRecovery: true }); } catch { CONDS.set(f, null); return null; }
  const txt = (n) => src.slice(n.start, n.end).replace(/\s+/g, " ");
  const w = (n) => { if (!n || typeof n !== "object") return; if (Array.isArray(n)) { n.forEach(w); return; }
    if (n.type === "LogicalExpression" && n.operator === "&&") out.push({ s: n.right.start, e: n.right.end, test: txt(n.left), z: n.left.loc.start.line });
    if (n.type === "ConditionalExpression") { out.push({ s: n.consequent.start, e: n.consequent.end, test: txt(n.test), z: n.test.loc.start.line }); out.push({ s: n.alternate.start, e: n.alternate.end, test: "!(" + txt(n.test) + ")", z: n.test.loc.start.line }); }
    if (n.type === "IfStatement") { out.push({ s: n.consequent.start, e: n.consequent.end, test: txt(n.test), z: n.test.loc.start.line }); if (n.alternate) out.push({ s: n.alternate.start, e: n.alternate.end, test: "!(" + txt(n.test) + ")", z: n.test.loc.start.line }); }
    if (n.type === "BlockStatement") n.body.forEach((st, k) => { if (st.type === "IfStatement" && !st.alternate && (st.consequent.type === "ReturnStatement" || (st.consequent.type === "BlockStatement" && st.consequent.body.some((x) => x.type === "ReturnStatement")))) { const rest = n.body.slice(k + 1); if (rest.length) out.push({ s: rest[0].start, e: n.end, test: "!(" + txt(st.test) + ")", z: st.test.loc.start.line }); } });
    for (const k in n) if (k !== "loc" && k !== "start" && k !== "end" && k !== "extra" && n[k] && typeof n[k] === "object") w(n[k]); };
  w(ast.program); CONDS.set(f, out); return out; }
const PW = /\b(drole|droles|rolle|rollen|recht\w*|darf\w*|istAdmin|admin\w*|leitung|istLeitung|hatRecht|rechtOderStandard|nurSelbst|istProfil|profil\w*|chefin|master)\b/i;
function profilTests(f, i, cols) { const c = conds(f); if (!c) return []; const ls = LSF.get(f); const res = [];
  for (const col of cols) for (const r of c) { const off = ls[i] + col; if (r.s <= off && off < r.e && PW.test(r.test.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g, '""'))) res.push(r); }
  return res; }
const regionVon = (off) => { let best = null; for (const r of REGIONEN) if (r.s <= off && off < r.e && (!best || r.e - r.s < best.e - best.s)) best = r; return best; };

// ---------- DISPO_ALLOW (lu comme texte)
const RL = FILES.get(ROLES);
const STATS_BASE = JSON.parse(RL.find((l) => l.startsWith("export const STATS_BASE=")).match(/=(\[.*?\])/)[1].replace(/LAGE_ANSICHT/, '"lage"'));
const allowStart = RL.findIndex((l) => l.startsWith("export const DISPO_ALLOW="));
const PROFILE = {};
{ const txt = RL.slice(allowStart, allowStart + 400).join("\n");
  for (const m of txt.matchAll(/^ (\w+):\[([^\]]*)\]/gm)) {
    const ex = [...m[2].matchAll(/v!=="(\w+)"/g)].map((x) => x[1]);
    const v = new Set([...m[2].matchAll(/"(\w+)"/g)].map((x) => x[1]).filter((x) => !m[2].includes(`v!=="${x}"`)));
    if (m[2].includes("...STATS_BASE")) for (const s of STATS_BASE) if (!ex.includes(s)) v.add(s);
    PROFILE[m[1]] = { views: [...v], line: allowStart + 1 + txt.slice(0, m.index).split("\n").length - 1 };
  } }

// ---------- gardes directes
const GARDE = [
  [/\bdrole\s*===?\s*["'](\w+)["']/g, (m) => ({ garde: "drole", wert: [m[1]] })],
  [/\[((?:\s*["']\w+["']\s*,?)+)\]\.includes\(\s*\(?(?:drole|rolle)\b/g, (m) => ({ garde: "liste", wert: [...m[1].matchAll(/["'](\w+)["']/g)].map((x) => x[1]) })],
  [/\bistAdmin\(/g, () => ({ garde: "istAdmin", wert: [] })],
  [/\bnurSelbst\b/g, () => ({ garde: "nurSelbst", wert: [] })],
  [/\bdarfSchreiben\(\s*["'](\w+)["']/g, (m) => ({ garde: "darfSchreiben", wert: [m[1]] })],
  [/\b(?:rechtOderStandard|hatRecht)\(\s*["']([\w.]+)["']/g, (m) => ({ garde: "recht", wert: [m[1]] })],
  [/\bprofileMitAnsicht\(\s*["'](\w+)["']/g, (m) => ({ garde: "ansicht", wert: [m[1]] })],
];
const garden = (f, i) => { const l = FILES.get(f)[i]; const out = []; for (const [re, mk] of GARDE) for (const m of l.matchAll(re)) out.push({ art: "garde", ...mk(m), beleg: `${f}:${i + 1}`, motiv: m[0] }); return out; };

// ---------- déclarations de premier niveau, exports
const DECL = /^(export\s+)?(?:default\s+)?(?:async\s+)?(?:function\s*\*?\s*(\w+)|(?:const|let|var|class)\s+(\w+))/;
const TOP = new Map(); const DEFNAME = new Map(); const EXPORTED = new Map();
for (const [f, L] of FILES) { const top = []; const ex = new Set();
  L.forEach((l, i) => { const m = l.match(DECL); if (m) { const n = m[2] || m[3]; top.push({ i, n }); if (m[1]) ex.add(n); if (/^export\s+default/.test(l)) DEFNAME.set(f, n); }
    const d = l.match(/^export\s+default\s+(\w+)\s*;?\s*$/); if (d) { DEFNAME.set(f, d[1]); ex.add(d[1]); }
    for (const b of l.matchAll(/^export\s*\{([^}]*)\}/g)) for (const x of b[1].split(",")) { const p = x.trim().split(/\s+as\s+/); if (p[0]) ex.add(p[0]); } });
  TOP.set(f, top); EXPORTED.set(f, ex); }
function umfassend(f, i) { const top = TOP.get(f); let best = null; for (const t of top) { if (t.i <= i) best = t; else break; } return best ? best.n : null; }

// ---------- imports (statiques et faul/lazy)
const resolve = (f, spec) => { let r = path.normalize(path.join(path.dirname(f), spec)); if (!/\.(js|jsx|mjs)$/.test(r)) r = [r + ".js", r + ".jsx", r + "/index.js", r + "/index.jsx"].find((x) => FILES.has(x)) || r; return r; };
const IMPORTERS = new Map(); // ziel -> [{file, sym, local}]
const addImp = (ziel, e) => { const a = IMPORTERS.get(ziel) || []; a.push(e); IMPORTERS.set(ziel, a); };
for (const [f, L] of FILES) { const t = L.join("\n");
  for (const m of t.matchAll(/import\s+(?:(\w+)\s*,?\s*)?(?:\{([^}]*)\})?\s*from\s*["'](\.[^"']+)["']/g)) { const z = resolve(f, m[3]);
    if (m[1]) addImp(z, { file: f, sym: "default", local: m[1] });
    for (const x of (m[2] || "").split(",")) { const p = x.trim().split(/\s+as\s+/); if (p[0]) addImp(z, { file: f, sym: p[0], local: p[p.length - 1] }); } }
  for (const m of t.matchAll(/import\s*\*\s*as\s+(\w+)\s*from\s*["'](\.[^"']+)["']/g)) addImp(resolve(f, m[2]), { file: f, sym: "*", local: m[1] });
  for (const m of t.matchAll(/export\s*\{([^}]*)\}\s*from\s*["'](\.[^"']+)["']/g)) for (const x of m[1].split(",")) { const p = x.trim().split(/\s+as\s+/); if (p[0]) addImp(resolve(f, m[2]), { file: f, sym: p[0], local: p[p.length - 1], reexport: true }); }
  for (const m of t.matchAll(/export\s*\*\s*from\s*["'](\.[^"']+)["']/g)) addImp(resolve(f, m[1]), { file: f, sym: "**", local: null, reexport: true });
  for (const m of t.matchAll(/(?:const\s+|let\s+|,\s*)(\w+)\s*=\s*\w+\(\s*\(\)\s*=>\s*import\(\s*["'](\.[^"']+)["']\s*\)(?:\s*\.then\(\s*\(?(\w+)\)?\s*=>\s*\(\s*\{\s*default\s*:\s*\3\.(\w+))?/g)) addImp(resolve(f, m[2]), { file: f, sym: m[4] || "default", local: m[1] });
}

// ---------- parcours
function nutzungen(f, local, ausser) { const L = FILES.get(f); const re = new RegExp(`(?:(?<=\\.\\.\\.)|(?<![\\w$.]))${esc(local)}\\b`); const z = []; L.forEach((l, i) => { if (i !== ausser && !/^\s*import\b/.test(l) && re.test(l)) z.push(i); }); return z; }
function vonZeile(f, i, ctx, re) {               // une ligne de lecture/usage -> endpoints
  const g = garden(f, i); if (g.length) return g;
  const l = FILES.get(f)[i];
  { const cols = re ? [...l.matchAll(new RegExp(re.source, "g"))].map((m) => m.index) : [0]; const pt = profilTests(f, i, cols.length ? cols : [0]);
    if (pt.length) return [{ art: "garde_dyn", test: pt[0].test.slice(0, 160), beleg: `${f}:${pt[0].z}` }]; }
  if (f === APP) { const cols = re ? [...l.matchAll(new RegExp(re.source, "g"))].map((m) => m.index) : [0];
    const rs = cols.map((c) => regionVon(LS[i] + c));
    if (rs.length && rs.every(Boolean)) { const vs = [...new Set(rs.flatMap((r) => r.views))]; const r = rs[0]; return vs.length === 1 && rs.every((x) => x.views.length === 1) ? [{ art: "view", view: vs[0], beleg: `${f}:${r.beleg}`, motiv: `view==="${vs[0]}"` }] : [{ art: "mehrere_views", views: vs, beleg: `${f}:${i + 1}` }]; }
    if (rs.some(Boolean)) return [{ art: "mehrere_views", beleg: `${f}:${i + 1}` }];
    if (SHELLS.MA && SHELLS.MA[0] <= i && i <= SHELLS.MA[1]) return [{ art: "ma", beleg: `${f}:${i + 1}` }];
    if (SHELLS.Dispo && SHELLS.Dispo[0] <= i && i <= SHELLS.Dispo[1]) return [{ art: "dispo", beleg: `${f}:${i + 1}` }];
    if (SHELLS.App && SHELLS.App[0] <= i && i <= SHELLS.App[1]) return [{ art: "app_wurzel", beleg: `${f}:${i + 1}` }]; }
  const s = umfassend(f, i);
  if (!s) return [{ art: "oben_ohne_symbol", beleg: `${f}:${i + 1}` }];
  return vonSymbol(f, s, ctx);
}
function vonSymbol(f, s, ctx) { if (process.env.TRACE) console.error("SYM", f, s);
  const id = f + "#" + s; if (ctx.seen.has(id)) return []; ctx.seen.add(id);
  if (ctx.seen.size > 200) return [{ art: "zu_breit", beleg: f }];
  const out = []; const defI = (TOP.get(f).find((t) => t.n === s) || {}).i; const T = () => ctx.treffer.set(id, true);
  // usages internes
  const reS = new RegExp(`(?:(?<=\\.\\.\\.)|(?<![\\w$.]))${esc(s)}\\b`); for (const i of nutzungen(f, s, defI)) { const u = umfassend(f, i); if (u === s) continue; T(); out.push(...vonZeile(f, i, ctx, reS)); }
  // importateurs
  const ex = EXPORTED.get(f).has(s); const isDef = DEFNAME.get(f) === s;
  if (ex || isDef) for (const im of IMPORTERS.get(f) || []) {
    if (im.reexport) { if (im.sym === s || im.sym === "**" || (im.sym === "default" && isDef)) { T(); const r = vonSymbol(im.file, im.sym === "**" ? s : im.local, ctx); out.push(...r.filter((e) => e.art !== "kein_konsument")); } continue; }
    if (im.sym === "*") { const re = new RegExp(`(?:(?<=\\.\\.\\.)|(?<![\\w$.]))${esc(im.local)}\\.${esc(s)}\\b`); FILES.get(im.file).forEach((l, i) => { if (re.test(l)) { T(); out.push(...vonZeile(im.file, i, ctx, re)); } }); continue; }
    if (!(im.sym === s || (im.sym === "default" && isDef))) continue;
    const reL = new RegExp(`(?:(?<=\\.\\.\\.)|(?<![\\w$.]))${esc(im.local)}\\b`); for (const i of nutzungen(im.file, im.local, -1)) { const zl = FILES.get(im.file)[i]; if (/=\s*\w+\(\s*\(\)\s*=>\s*import\(/.test(zl) && !new RegExp(`<${esc(im.local)}\\b`).test(zl)) continue; T(); out.push(...vonZeile(im.file, i, ctx, reL)); } }
  if (!out.length && !ctx.treffer.get(id)) out.push({ art: /^[A-Z]/.test(s) && /\.jsx$/.test(f) ? "komponente_nie_montiert" : "kein_konsument", beleg: `${f}:${(defI ?? 0) + 1} (${s})` });
  return out;
}
if (process.env.DBG) { const [f, s] = process.env.DBG.split("#"); console.log("DEF", DEFNAME.get(f), "EXP", EXPORTED.get(f).has(s), "IMP", JSON.stringify((IMPORTERS.get(f) || []).slice(0, 6))); console.log(JSON.stringify(vonSymbol(f, s, { seen: new Set(), treffer: new Map() }).slice(0, 8))); process.exit(0); }
const out = []; if (process.env.TRACE) { const r = st1.find((x) => x.key === process.env.TRACE); const ctx = { seen: new Set(), treffer: new Map() }; for (const b of r.leser) { const k = b.lastIndexOf(":"); vonZeile(b.slice(0, k), +b.slice(k + 1) - 1, ctx); } process.exit(0); }
for (const r of st1) {
  if (r.status !== "?") { out.push(r); continue; }
  const ctx = { seen: new Set(), treffer: new Map() }; let ep = [];
  const reK = new RegExp("[\"'`]" + esc(r.key) + "[\"'`]"); for (const b of r.leser) { const k = b.lastIndexOf(":"); ep.push(...vonZeile(b.slice(0, k), +b.slice(k + 1) - 1, ctx, reK)); }
  const uniq = new Map(); for (const e of ep) { const id = e.art === "view" ? "view:" + e.view : e.art === "ma" ? "ma" : e.art === "dispo" ? "dispo" : e.art === "garde" ? `garde:${e.garde}:${e.wert.join(",")}` : e.art + ":" + e.beleg; if (!uniq.has(id)) uniq.set(id, e); }
  ep = [...uniq.values()];
  const NEUTRAL0 = 1; const GUT = (e) => e.art === "view" || e.art === "garde" || e.art === "ma" || e.art === "dispo"; const NEUTRAL = (e) => e.art === "kein_konsument" || e.art === "oben_ohne_symbol";
  const gut = ep.filter(GUT); const rest = ep.filter((e) => !GUT(e) && !NEUTRAL(e));
  const dyn = ep.some((e) => e.art === "garde_dyn"); const klasse = gut.length === 1 && !rest.length ? "A" : (gut.length && gut.length <= MAX_EP) || dyn ? "B" : "C";
  out.push({ ...r, status: klasse, endpunkte: ep });
}
fs.writeFileSync(path.join(S, "stage5.json"), JSON.stringify({ PROFILE, STATS_BASE, out }, null, 1));
const c = {}; for (const r of out) c[r.status] = (c[r.status] || 0) + 1; console.log(c);
const arten = {}; for (const r of out) for (const e of r.endpunkte || []) arten[e.art] = (arten[e.art] || 0) + 1; console.log(arten);
