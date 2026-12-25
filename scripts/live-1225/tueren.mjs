// LIVE · 25.12.2026 (ZWILLING-SMART-2) — Gegenprobe zu luecken.mjs, vom Server her : jede Server-Funktion, die schreibt und die die App ruft. Hat sie eine Zeile im Verlauf (selbst, durch SPUREN, oder in der Nähe des Rufs) ? Liest nur den Code.
//   node scripts/live-1225/tueren.mjs [--json x.json]
import fs from "node:fs"; import path from "node:path"; import process from "node:process"; import { fileURLToPath } from "node:url";
import { SPUREN } from "../../src/lib/liveSpur1225.js"; import { dateien } from "../ablaeufe-1216/code-scannen.mjs";
const W = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."), lies = (d) => fs.readFileSync(path.join(W, d), "utf8"), MIG = "supabase/migrations";
const SQL = new Map(); for (const f of fs.readdirSync(path.join(W, MIG)).filter((x) => x.endsWith(".sql")).sort()) for (const m of lies(`${MIG}/${f}`).matchAll(/create\s+(?:or\s+replace\s+)?function\s+(?:public\.)?"?(\w+)"?\s*\([\s\S]*?\bas\s+(\$\w*\$)([\s\S]*?)\2/gi)) SQL.set(m[1], m[3].replace(/--.*$/gm, ""));
const tief = (n, was, seen = new Set()) => { const b = SQL.get(n); if (!b || seen.has(n) || seen.size > 40) return false; seen.add(n); if (was(b)) return true; for (const m of b.matchAll(/public\.(\w+)\s*\(/g)) if (SQL.has(m[1]) && tief(m[1], was, seen)) return true; return false; };
const schreibt = (b) => /\b(insert\s+into|delete\s+from|update\s+(?:only\s+)?(?:public\.)?\w+(?:\s+(?:as\s+)?\w+)?\s+set)\b/i.test(b);
const verlauf = (b) => /verlauf_anhaengen\s*\(/.test(b) || [...b.matchAll(/insert\s+into\s+(?:public\.)?event_log\b[\s\S]{0,1500}?;/gi)].some((m) => /'verlauf'/.test(m[0]));
const LOG = /\b(?:liveZeile|spurDanach|logEreignis|logEreignisse)\s*\(/, aus = new Map();
for (const d of dateien(path.join(W, "src"))) { const z = lies(d).split("\n"); z.forEach((l, i) => { if (/^\s*(\/\/|\*|\/\*)/.test(l)) return; for (const m of l.matchAll(/["'`](\w{5,})["'`]/g)) { const n = m[1]; if (!SQL.has(n) || !/rpc|aufruf|ruf|tor|senden/i.test(z.slice(Math.max(0, i - 2), i + 1).join(" ")) || !tief(n, schreibt)) continue; const x = aus.get(n) || { tuer: n, orte: [], nah: false }; x.orte.push(`${d}:${i + 1}`); x.nah ||= LOG.test(z.slice(Math.max(0, i - 40), i + 60).join("\n")); aus.set(n, x); } }); }
const alle = [...aus.values()].map((x) => ({ ...x, spur: Object.hasOwn(SPUREN, x.tuer) ? "app" : tief(x.tuer, verlauf) ? "server" : x.nah ? "nah" : "" })), n = (s) => alle.filter((x) => x.spur === s).length;
console.log(`Schreibende Server-Funktionen, die die App ruft : ${alle.length} · Zeile vom Server ${n("server")} · von der App nach dem Ja ${n("app")} · logEreignis in der Nähe ${n("nah")} · ohne ${n("")}`);
for (const x of alle.filter((y) => !y.spur)) console.log(`  ${x.tuer}  ${x.orte[0]}`);
const j = process.argv.indexOf("--json"); if (j > 0) fs.writeFileSync(process.argv[j + 1], JSON.stringify(alle, null, 1));
