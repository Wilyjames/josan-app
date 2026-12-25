// WILY · DIE KONTROLLSÄTZE (MA-1, 25.12.2026) : node scripts/wily-trainiert-1225/kontrolle.mjs [gewichte.js] [--fehler datei]
// Ein Fünftel der Redeweisen von S5 (md5("w95" + Satz) durch 5 ohne Rest) steht nie in saetze.tsv ; hier wird der Leser allein daran gemessen : richtig als erste, richtig unter den ersten drei.
import fs from "node:fs"; import path from "node:path"; import { createHash } from "node:crypto"; import { fileURLToPath, pathToFileURL } from "node:url";
import * as leser from "../../src/lib/assistent/trainiert/leser1225.js";
import { NAMEN } from "./namen.mjs";
const hier = path.dirname(fileURLToPath(import.meta.url)), W = path.join(hier, "../../src/__tests__/wily-1224/redeweisen1225");
const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim(), geprueft = (s) => BigInt("0x" + createHash("md5").update("w95" + s).digest("hex")) % 5n === 0n;
const klasseVon = new Map(); for (const z of fs.readFileSync(path.join(hier, "saetze.tsv"), "utf8").trim().split("\n")) { const [k, q, s] = z.split("\t"); if (q === "s5") klasseVon.set(norm(s), k); }
const A = new Map(), P = []; for (const f of fs.readdirSync(W).filter((x) => x.endsWith(".tsv"))) for (const z of fs.readFileSync(path.join(W, f), "utf8").trim().split("\n")) { const [a, , s] = z.split("\t"); if (!s) continue; const n = `${f} ${a}`; if (geprueft(s)) P.push({ n, s, f }); else if (klasseVon.has(norm(s))) { if (!A.has(n)) A.set(n, new Set()); A.get(n).add(klasseVon.get(norm(s))); } }
const arg = process.argv.slice(2), g = (await import(pathToFileURL(path.resolve(arg[0] && !arg[0].startsWith("--") ? arg[0] : path.join(hier, "../../src/lib/assistent/trainiert/gewichte1225.js"))).href)).default;
leser.modellSetzen(leser.auspacken(g)); const eins = (l, z) => l.some((x) => [...z].some((k) => leser.gleich(k, x.id)));
let a = 0, b = 0, sicher = 0, falsch = 0, ohne = 0, ma = [0, 0, 0]; const F = [];
for (const { n, s, f } of P) { const z = A.get(n); if (!z) { ohne++; continue; } const m = f.startsWith("MA-"), k = leser.klassen(s, { drole: m ? null : "chef", woerter: NAMEN }), o = eins(k.slice(0, 1), z), d = eins(k.slice(0, 3), z); a += o; b += d; if (m) { ma[0]++; ma[1] += o; ma[2] += d; } if (k[0] && k[0].sicher >= 0.8) { sicher++; falsch += !o; } if (!o) F.push(`${n}\t${d ? "drei" : "-"}\t${s}\t${k.slice(0, 3).map((x) => `${x.id} ${x.sicher.toFixed(2)}`).join(" | ")}`); }
const n = P.length - ohne, pr = (x, y) => `${x}/${y} = ${(100 * x / y).toFixed(1)} %`;
console.log(`${P.length} Kontrollsätze, ${ohne} ohne gelernte Klasse\nals erste ${pr(a, n)} ; unter den ersten drei ${pr(b, n)}\nMitarbeiter-App : ${pr(ma[1], ma[0])} ; ${pr(ma[2], ma[0])}\nsicher (ab 0,8) ${sicher}, davon falsch ${falsch}`);
if (arg.includes("--fehler")) fs.writeFileSync(arg[arg.indexOf("--fehler") + 1], F.join("\n") + "\n");
