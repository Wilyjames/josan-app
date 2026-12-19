// Stage 1 : fiche -> clé -> fichiers lecteurs (hors tests, hors paie)
import fs from "node:fs"; import path from "node:path";
const W = process.argv[2]; const S = path.dirname(new URL(import.meta.url).pathname);
const P = await import(path.join(W, "scripts/c2-fichen/pruefen.mjs"));
const offen = JSON.parse(fs.readFileSync(path.join(W, "scripts/c2-fichen/offen-pose-n.json"), "utf8")).fiches;
const exclues = new Set(fs.readFileSync(path.join(S, "exclues.txt"), "utf8").split("\n").filter(Boolean));
const VERBOT = /lohn|gehalt|projekt|abwesen/i;
const LOHN_PFAD = /(^|\/)(lohn[^/]*|AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js)$|(^|\/)src\/modules\/lohn(\/|$)/;
function walk(d, out = []) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); const r = path.relative(W, p); if (LOHN_PFAD.test(r) || /lohn|gehalt/i.test(r)) continue; if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") walk(p, out); } else if (/\.(js|jsx|mjs)$/.test(e.name) && !/\.test\./.test(e.name)) out.push(r); } return out; }
const files = walk(path.join(W, "src")).map((r) => ({ r, s: fs.readFileSync(path.join(W, r), "utf8") }));
const { schluessel } = await P.codeLesen(W);
const slug = (k) => `${k.replace(/[:._]/g, "-")}.md`;
const nachSlug = new Map([...schluessel].map((k) => [slug(k), k]));
const res = [];
for (const [fiche, m] of Object.entries(offen)) {
  if (!m.includes("Profil")) continue;
  if (exclues.has(fiche) || VERBOT.test(fiche) || P.LOHN_FICHE.test(fiche)) { res.push({ fiche, status: "exclue" }); continue; }
  const t = fs.readFileSync(path.join(W, "docs/schalter", fiche), "utf8");
  const keys = nachSlug.has(fiche) ? [nachSlug.get(fiche)] : P.kopfSchluessel(t);
  if (keys.some((k) => VERBOT.test(k))) { res.push({ fiche, keys, status: "exclue" }); continue; }
  const key = keys[0];
  if (!key) { res.push({ fiche, keys, status: "C", grund: "keine Schlüssel" }); continue; }
  const re = new RegExp(`["'\`]${key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["'\`]`);
  const leser = []; const kommentar = [];
  for (const f of files) { const L = f.s.split("\n"); L.forEach((l, i) => { const code = /^\s*(\/\/|\*|\/\*|\{\/\*)/.test(l) ? "" : l.replace(/\/\/(?![^"'`]*["'`]\s*[,;)\]}]).*$/, "").replace(/\/\*.*?\*\//g, ""); if (re.test(code)) leser.push(`${f.r}:${i + 1}`); else if (re.test(l)) kommentar.push(`${f.r}:${i + 1}`); }); }
  res.push({ fiche, keys, key, leser, kommentar, status: leser.length ? "?" : "C", grund: leser.length ? undefined : (kommentar.length ? "Schlüssel nur in Kommentaren" : "Schlüssel nirgends gelesen") });
}
fs.writeFileSync(path.join(S, "stage1.json"), JSON.stringify(res, null, 1));
const c = {}; for (const r of res) c[r.status] = (c[r.status] || 0) + 1; console.log(c);
const nf = {}; for (const r of res.filter((r) => r.leser)) { const n = new Set(r.leser.map((x) => x.split(":")[0])).size; nf[n] = (nf[n] || 0) + 1; } console.log("files per key", nf);
