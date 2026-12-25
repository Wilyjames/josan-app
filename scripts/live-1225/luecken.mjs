// LIVE · 25.12.2026 (ZWILLING-SMART-2) — welcher Geste hinterlässt im Verlauf eine lesbare Zeile (wer, was, wo, vorher → nachher), und welcher nicht ? Liest nur den Code.
//   node scripts/live-1225/luecken.mjs            die Zahlen
//   node scripts/live-1225/luecken.mjs --md x.md  die Tafel ; --json x.json die Rohdaten
// Grundlage : dieselben Gesten wie scripts/ablaeufe-1216/code-scannen.mjs (eine Funktion, die schreibt und die ein Bildschirm erreicht). Lohn-Dateien werden wie dort nie geöffnet.
// Spur : der Geste selbst, was er ruft (bis 4 Stufen), oder wer ihn ruft (bis zum Bildschirm) ruft logEreignis ; oder seine Server-Funktion schreibt ins Journal (quelle_key verlauf).
import fs from "node:fs"; import path from "node:path"; import process from "node:process"; import { fileURLToPath } from "node:url";
import { SPUREN } from "../../src/lib/liveSpur1225.js";
import { dateien, funktionen, importe, scannen } from "../ablaeufe-1216/code-scannen.mjs";
const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), lies = (d) => fs.readFileSync(path.join(W, d), "utf8"), arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const LOG = /\b(?:liveZeile|spurDanach|logEreignis|logEreignisse|tabelleAnhaengen|verlaufSchreiben)\s*\(/, liste = dateien(path.join(W, "src")), alle = new Set(liste), Z = new Map(), F = new Map(), I = new Map(), NACH = new Map();
const ohneKommentar = (l) => (/^\s*(\/\/|\*|\/\*)/.test(l) ? "" : l.replace(/(^|\s)\/\/.*$/, "").replace(/\/\*.*?\*\//g, ""));
for (const d of liste) { const t = lies(d), z = t.split("\n"); Z.set(d, z.map(ohneKommentar)); F.set(d, funktionen(z)); const im = importe(d, t, alle); I.set(d, im); for (const x of im) { if (!NACH.has(x)) NACH.set(x, new Set()); NACH.get(x).add(d); } }
const text = (d, f) => Z.get(d).slice(f.von, f.bis + 1).join("\n");
// die Server-Funktionen : der letzte Text jeder Funktion in den Migrationen
const SQL = new Map(); for (const f of fs.readdirSync(path.join(W, "supabase/migrations")).filter((x) => x.endsWith(".sql")).sort()) for (const m of lies(`supabase/migrations/${f}`).matchAll(/create\s+(?:or\s+replace\s+)?function\s+(?:public\.)?(\w+)\s*\([\s\S]*?as\s+(\$\w*\$)([\s\S]*?)\2/gi)) SQL.set(m[1], m[3]);
const srv = (n, tief = 0, seen = new Set()) => { const b = SQL.get(n); if (!b || seen.has(n) || tief > 3) return 0; seen.add(n); let r = 0;
  for (const m of b.matchAll(/insert\s+into\s+(?:public\.)?event_log\b[\s\S]{0,1500}?;/gi)) r = Math.max(r, /'verlauf'/.test(m[0]) ? 2 : 1); if (/verlauf_anhaengen\s*\(/.test(b)) r = 2;
  if (r < 2) for (const m of b.matchAll(/public\.(\w+)\s*\(/g)) if (SQL.has(m[1])) r = Math.max(r, srv(m[1], tief + 1, seen)); return r; };
/** 2 : Zeile im Verlauf ; 1 : nur im Journal des Servers, der Verlauf zeigt sie nicht ; 0 : nichts. Dazu, wo. */
function spur(d, f, tief = 0, seen = new Set()) {
  const k = `${d}#${f.name}@${f.von}`; if (seen.has(k) || tief > 4) return { r: 0 }; seen.add(k); const t = text(d, f); if (LOG.test(t)) return { r: 2, wo: `${d}:${f.von + 1}`, t }; let best = { r: 0 };
  for (const m of t.matchAll(/["'](\w{6,})["']/g)) { if (Object.hasOwn(SPUREN, m[1])) return { r: 2, wo: `liveSpur ${m[1]}`, server: m[1] }; if (!SQL.has(m[1])) continue; const r = srv(m[1]); if (r > best.r) best = { r, wo: `rpc ${m[1]}`, server: m[1] }; } if (best.r === 2) return best;
  const haus = (q) => q.split('/').slice(0, 3).join('/'), eigen = (x) => haus(x) === haus(d) || /^src\/lib\//.test(x);
  const namen = new Set([...t.matchAll(/(?:\.|\b)([A-Za-z_$][\w$]*)\s*\(/g)].map((m) => m[1])); namen.delete(f.name);
  for (const q of [d, ...I.get(d)]) for (const g of F.get(q) || []) if (namen.has(g.name) && !(q === d && g.von === f.von)) { const x = spur(q, g, tief + 1, seen); if (x.r === 2 && !x.server && !eigen(x.wo.replace(/:\d+$/, ''))) x.fremd = true; if (x.r > best.r || (x.r === best.r && best.fremd && !x.fremd)) best = x; if (best.r === 2 && !best.fremd) return best; }
  return best;
}
/** Wer ihn ruft : bis 3 Stufen, bis zum Bildschirm. */
function rufer(d, name, tief = 0, seen = new Set()) {
  if (tief > 2 || seen.has(`${d}#${name}`)) return { r: 0 }; seen.add(`${d}#${name}`); const re = new RegExp(`(?:\\.|\\b)${name.replace(/\$/g, "\\$")}\\s*\\(`);
  for (const q of [d, ...(NACH.get(d) || [])]) for (const f of F.get(q)) { if (f.name === name || f.bis - f.von > 400) continue; const t = text(q, f); if (!re.test(t)) continue; if (LOG.test(t)) return { r: 2, wo: `${q}:${f.von + 1}`, t, rufer: true }; const x = rufer(q, f.name, tief + 1, seen); if (x.r) return x; }
  return { r: 0 };
}
const S = scannen(), aus = S.schritte.map((s) => { const f = F.get(s.datei).find((x) => x.name === s.funktion && `${s.datei}:${x.von + 1}` === s.geste); let x = spur(s.datei, f); if (x.r < 2) { const y = rufer(s.datei, s.funktion); if (y.r > x.r) x = y; }
  const voll = x.t ? { sache: /\bref\s*[:,}]|\bref:/.test(x.t), wandel: /\b(?:vorher|nachher)\s*[:,]/.test(x.t) } : {}; return { modul: s.modul, geste: s.geste, funktion: s.funktion, schirm: s.schirm, profil: s.profil, spur: x.r, wo: x.wo || "", ueberRufer: !!x.rufer, fremd: !!x.fremd, ...voll, lohn: s.lohn }; });
const n = (f) => aus.filter(f).length; console.log(`Gesten ${aus.length} · Zeile im Verlauf ${n((x) => x.spur === 2)} (${n((x) => x.fremd)} nur durch ein anderes Modul, zum Beispiel eine Nachricht) · nur Server-Journal ${n((x) => x.spur === 1)} · keine Spur ${n((x) => x.spur === 0)}`);
const jeModul = {}; for (const x of aus) { const m = (jeModul[x.modul] ||= [0, 0, 0]); m[x.spur] += 1; }
if (arg("--json")) fs.writeFileSync(arg("--json"), JSON.stringify(aus, null, 1));
if (arg("--md")) fs.writeFileSync(arg("--md"), [`| Modul | Gesten | Zeile im Verlauf | nur Server-Journal | keine Spur |`, `|---|---|---|---|---|`, ...Object.entries(jeModul).sort((a, b) => b[1][0] - a[1][0]).map(([m, [k, s, v]]) => `| ${m} | ${k + s + v} | ${v} | ${s} | ${k} |`), "", `| Modul | Geste | Bildschirm | Profil | Spur |`, `|---|---|---|---|---|`, ...aus.filter((x) => x.spur < 2 || x.fremd).sort((a, b) => a.modul.localeCompare(b.modul)).map((x) => `| ${x.modul} | \`${x.funktion}\` (${x.geste}) | ${x.schirm} | ${x.profil} | ${x.fremd ? `nur nebenbei: ${x.wo}` : x.spur ? `nur ${x.wo}` : "keine"} |`)].join("\n") + "\n");
