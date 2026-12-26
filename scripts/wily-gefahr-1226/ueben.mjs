// Übt das Ohr für Gefahr (src/modules/assistent/voll1224/gefahrOhr1226.js). node scripts/wily-gefahr-1226/ueben.mjs [--probe] : --probe übt auf 4/5 und misst am letzten Fünftel, ohne zu schreiben.
import { readFileSync, writeFileSync, readdirSync } from "node:fs"; import { join } from "node:path";
import { gehoertRichten } from "../../src/lib/assistent/gehoert1225.js"; import { merkmale, EIMER } from "../../src/modules/assistent/voll1224/gefahrOhr1226.js";
const W = new URL("../../", import.meta.url).pathname, lies = (p) => readFileSync(join(W, p), "utf8").split("\n").map((x) => x.trim()).filter((x) => x && !x.startsWith("#"));
const NAMEN = lies("scripts/wily-gefahr-1226/namen.txt"), H = "scripts/wily-gefahr-1226/", daten = [];
const dazu = (l, y, g) => { for (const s of l) daten.push({ s, y, g }); };
dazu(lies(`${H}gefahr.txt`), 1, 3); dazu(lies(`${H}harmlos.txt`), 0, 3);
for (const z of lies(`${H}fest.txt`)) dazu([z.slice(2)], +z[0], 10);   // Sätze, die ein Prüfstand festhält : « 1|… » ist Gefahr, « 0|… » ist Alltag
{ const L = JSON.parse(readFileSync(join(W, "scripts/wily-lernsaetze-1225/notfall-ma3.json"), "utf8")); for (const l of Object.values(L.unfall)) dazu(l, 1, 1); for (const l of Object.values(L.kein_unfall)) dazu(l, 0, 2); }
// Alle Aufträge und Fragen, die Wily kennt : keine Gefahr. Was selbst nach Notfall klingt, bleibt draußen.
const HEISS = /unfall|verletz|blut|notruf|112|gestürzt|gefallen|umgekippt|brennt|feuer|rauch|qualm|gasgeruch|stromschlag|oberleitung|beinahe|achtung|gefahr|hilfe|kippt|rutsch|gesperrt/iu;
const viele = []; for (const d of ["src/__tests__/wily-1224/redeweisen1225", "src/__tests__/wily-1224/redeweisen1225/serie2"]) for (const f of readdirSync(join(W, d)).filter((x) => x.endsWith(".tsv"))) for (const z of lies(join(d, f))) { const [k, , s] = z.split("\t"); if (s && !/^(?:[^\t]*(?:problem|unfall|beinahe|notfall|gefahr|panne|anliegen))/iu.test(k) && !HEISS.test(s)) viele.push(s); }
// Fragen und Bitten aus dem Übungsheft des großen Lesers : jede dritte im Büro, jede in der App der Mitarbeiter. « darf ich den sprinter fahren » ist keine Gefahr.
{ let n = 0; for (const z of lies("scripts/wily-trainiert-1225/saetze.tsv")) { const [k, , s] = z.split("\t"), ma = /^ma/u.test(k); if (!s || /problem|unfall|beinahe|notfall|gefahr|panne|anliegen|nix/iu.test(k) || HEISS.test(s)) continue; n += 1; if (ma || n % 4 === 0) viele.push(s); } }
dazu(viele, 0, 0.3);
const zufall = (() => { let a = 7; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();
const mischen = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(zufall() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
mischen(daten); for (const d of daten) { d.f = merkmale(d.s, NAMEN); const n = gehoertRichten(d.s, { namen: NAMEN, draussen: true }); if (n !== d.s) d.f2 = merkmale(n, NAMEN); }   // geschrieben und so, wie Wily ihn nach der Mundart liest
function ueben(l, runden = 12) {
  const w = new Float64Array(EIMER), g2 = new Float64Array(EIMER).fill(1e-6); let b = -1, gb = 1e-6; const P = l.reduce((a, d) => a + (d.y ? d.g : 0), 0), N = l.reduce((a, d) => a + (d.y ? 0 : d.g), 0);
  for (let r = 0; r < runden; r++) for (const d of mischen(l.flatMap((x) => (x.f2 ? [{ ...x, g: x.g * 0.6 }, { ...x, f: x.f2, g: x.g * 0.6 }] : [x])))) {
    const n = 1 / Math.sqrt(d.f.length); let z = b; for (const x of d.f) z += w[x] * n; const p = 1 / (1 + Math.exp(-z)), e = (p - d.y) * d.g * (d.y ? Math.min(3, N / P) : 1);
    for (const x of d.f) { const g = e * n + 2e-4 * w[x]; g2[x] += g * g; w[x] -= 0.35 * g / Math.sqrt(g2[x]); } gb += e * e; b -= 0.35 * e / Math.sqrt(gb);
  } return { w, b };
}
const zahl = (m, d) => { const f = d.f2 || d.f; let z = m.b; for (const x of f) z += m.w[x] / Math.sqrt(f.length); return 1 / (1 + Math.exp(-z)); };
if (process.argv.includes("--probe")) {
  const k = 5, alle = []; for (let i = 0; i < k; i++) { const m = ueben(daten.filter((d, j) => j % k !== i && (d.g !== 3 || !process.env.HALB || j % 2))); daten.forEach((d, j) => { if (j % k === i) alle.push({ ...d, p: zahl(m, d) }); }); }
  if (process.env.REGEL) { const { gefahrLage } = await import("../../src/modules/assistent/voll1224/gefahrLage1226.js"), { notfallStufe } = await import("../../src/modules/assistent/notfall1225.js"); for (const d of alle) if (d.g !== 1 && (notfallStufe(d.s) || gefahrLage(d.s))) d.p = d.g === 3 ? 1 : d.p; }
  const G = alle.filter((d) => d.y && d.g === 3), H3 = alle.filter((d) => !d.y && d.g === 3), V = alle.filter((d) => d.g === 0.3), A = alle.filter((d) => !d.y && d.g === 2);
  for (const t of [0.3, 0.4, 0.5, 0.6, 0.7, 0.8]) console.log(t, "verpasst", G.filter((d) => d.p < t).length, "/", G.length, "· zu viel", H3.filter((d) => d.p >= t).length, "/", H3.length, "· Aufträge", V.filter((d) => d.p >= t).length, "/", V.length, "· Alltag", A.filter((d) => d.p >= t).length, "/", A.length);
  if (process.argv.includes("--zeig")) { for (const d of G.filter((x) => x.p < 0.5)) console.log("VERPASST", d.p.toFixed(2), d.s); for (const d of H3.filter((x) => x.p >= 0.5)) console.log("ZUVIEL", d.p.toFixed(2), d.s); }
} else {
  const m = ueben(daten), max = m.w.reduce((a, x) => Math.max(a, Math.abs(x)), 0), s = max / 127, q = Int8Array.from(m.w, (x) => Math.round(x / s));
  writeFileSync(join(W, "src/modules/assistent/voll1224/gefahrOhrGewichte1226.js"), `// Geübt mit scripts/wily-gefahr-1226/ueben.mjs (${daten.length} erfundene Sätze). Nicht von Hand ändern.\nexport default { s: ${+s.toPrecision(6)}, b: ${+m.b.toPrecision(6)}, w: "${Buffer.from(q.buffer).toString("base64")}" };\n`); console.log("geübt", daten.length);
}
