// =============================================================================
//  scripts/stimme/sprecher-packen.mjs <dossier de la voix> <dossier dist d'onnxruntime-web 1.31.1>        (SRV2, 24.12.2026)
//  Prépare UNE FOIS la voix d'homme de Wily que l'app sert elle-même sous /stimme/ et garde sur l'appareil. Aucun serveur tiers à l'exécution.
//
//  LA VOIX (Piper « Thorsten » medium, données CC0) : 63 Mo. Ses poids voyagent en nombres de 16 bits, puis redeviennent des nombres de 32 bits sur l'appareil :
//    29 Mo à charger au lieu de 58 (compressés), le même calcul, un écart de son de −45 dB, bien plus faible que le hasard que la voix met elle-même.
//  LE CALCUL (onnxruntime-web 1.31.1, MIT) : la forme « wasm » en un fichier, plus notre Worker (scripts/stimme/sprecher-arbeiter.js) à sa suite.
//  LE RESTE comme vosk-packen.mjs : morceaux de 4 Mio, empreinte dans le nom et dans la liste.
//  Écrit public/stimme/<version>/ et src/lib/stimme/sprecher-liste.js. Rejouable : mêmes entrées, mêmes octets.
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import process from "node:process";
import { createHash } from "node:crypto";

const [, , STIMME, ORT] = process.argv, VERSION = "thorsten-de-1", NAME = "de_DE-thorsten-medium.onnx", ZIEL = path.join("public", "stimme", VERSION), TEIL = 4 * 1024 * 1024;
const sha = (b) => createHash("sha256").update(b).digest("hex");
const ERWARTET = { [NAME]: "fd270eb3d1ebf91d763f8a0f949b1b1bebdfefaea18c3aaf8577dd34536e064f" };
const b = fs.readFileSync(path.join(STIMME, NAME)), kopf = JSON.parse(fs.readFileSync(path.join(STIMME, NAME + ".json"), "utf8"));
if (sha(b) !== ERWARTET[NAME]) throw new Error("Eine andere Stimme als die geprüfte");

// --- les poids : où sont-ils dans le fichier (ONNX = protobuf ; graph 7, initializer 5, data_type 2 = 1 (float), raw_data 9) ---
const zahl = (p) => { let r = 0, m = 1; for (;;) { const x = b[p++]; r += (x & 127) * m; if (!(x & 128)) return [r, p]; m *= 128; } };
function* felder(a, e) { let p = a; while (p < e) { let t, v; [t, p] = zahl(p); const f = Math.floor(t / 8), w = t % 8; if (w === 0) { [v, p] = zahl(p); yield { f, v }; } else { let l = w === 5 ? 4 : 8; if (w === 2) [l, p] = zahl(p); yield { f, a: p, e: p + l }; p += l; } } }
const stellen = [], graph = [...felder(0, b.length)].find((x) => x.f === 7);
for (const x of felder(graph.a, graph.e)) if (x.f === 5) { let art = 0, roh = null; for (const y of felder(x.a, x.e)) { if (y.f === 2) art = y.v; if (y.f === 9) roh = y; } if (art === 1 && roh && roh.e - roh.a >= 1024) stellen.push(roh); }
const F = new Float32Array(1), U = new Uint32Array(F.buffer);
function halb(v) {   // 32 → 16 bits, au plus proche, à égalité le pair
  F[0] = v; const x = U[0], s = (x >>> 16) & 0x8000, m = x & 0x7fffffff; if (m >= 0x47800000) throw new Error("Gewicht zu groß"); if (m < 0x33000001) return s;
  const klein = m < 0x38800000, basis = klein ? (m & 0x7fffff) | 0x800000 : m - 0x38000000, weg = klein ? 126 - (m >>> 23) : 13, rest = basis & ((1 << weg) - 1), mitte = 1 << (weg - 1);
  let r = basis >>> weg; if (rest > mitte || (rest === mitte && r & 1)) r++; return s | r;
}
const plan = [], stuecke = []; let p = 0;
for (const { a, e } of stellen) { const o = Buffer.alloc((e - a) / 2); for (let i = a; i < e; i += 4) o.writeUInt16LE(halb(b.readFloatLE(i)), (i - a) / 2); stuecke.push(b.subarray(p, a), o); plan.push(a - p, e - a); p = e; }
stuecke.push(b.subarray(p)); plan.push(b.length - p, 0);

// --- le programme : la forme « wasm » d'onnxruntime-web finit par « export{x as InferenceSession, …} » ; ce sont ces noms que notre Worker prend ---
let prog = fs.readFileSync(path.join(ORT, "ort.wasm.bundle.min.mjs"), "utf8").replace(/\r\n/g, "\n").replace(/\n\/\/# sourceMappingURL=.*\s*$/, "\n");
const aus = [...prog.matchAll(/export\s*\{([^}]*)\};?/g)]; if (aus.length !== 1) throw new Error("export steht " + aus.length + " mal");
const namen = Object.fromEntries(aus[0][1].split(",").map((x) => x.trim().split(/\s+as\s+/)).map(([i, n]) => [n || i, i]));
for (const n of ["InferenceSession", "Tensor", "env"]) if (!namen[n]) throw new Error(n + " fehlt");
prog = prog.replace(aus[0][0], "") + `\n;const ORT_TEILE=[${namen.InferenceSession},${namen.Tensor},${namen.env}];{const[InferenceSession,Tensor,env]=ORT_TEILE;\n${fs.readFileSync("scripts/stimme/sprecher-arbeiter.js", "utf8").replace(/\r\n/g, "\n")}}\n`;
if (/new Function\(|\beval\(/.test(prog)) throw new Error("Das Programm fabriziert Code");

fs.rmSync(ZIEL, { recursive: true, force: true }); fs.mkdirSync(ZIEL, { recursive: true });
const legen = (name, endung, x) => { const h = sha(x), datei = `${name}-${h.slice(0, 12)}.${endung}`; fs.writeFileSync(path.join(ZIEL, datei), x); return { datei, bytes: x.length, sha: h }; };
const packen = []; let ab = 0;
const dateien = [["programm", fs.readFileSync(path.join(ORT, "ort-wasm-simd-threaded.wasm"))], ["stimme", Buffer.concat(stuecke)]].map(([name, roh]) => { const gz = zlib.gzipSync(roh, { level: 9 }); gz[9] = 3; packen.push(gz); const e = { name, ab, gz: gz.length, roh: roh.length }; ab += gz.length; return e; });
const alles = Buffer.concat(packen), teile = []; for (let i = 0; i * TEIL < alles.length; i++) teile.push(legen(`teil-${String(i).padStart(2, "0")}`, "bin", alles.subarray(i * TEIL, (i + 1) * TEIL)));
const motor = legen("motor", "js", Buffer.from(prog, "utf8"));
fs.writeFileSync(path.join(ZIEL, "LIZENZ.txt"), `Stimme von Wily auf dem Gerät
Stimme: Piper « Thorsten » (de_DE, medium), Daten von Thorsten Müller, CC0 (https://github.com/thorstenMueller/Thorsten-Voice)
Programm: onnxruntime-web 1.31.1, Copyright Microsoft Corporation, MIT License (https://github.com/microsoft/onnxruntime)

MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
`);
const { noise_scale, length_scale, noise_w } = kopf.inference;
fs.writeFileSync(path.join("src", "lib", "stimme", "sprecher-liste.js"), `// Écrit par scripts/stimme/sprecher-packen.mjs : ne pas changer à la main.
export const LISTE = Object.freeze(${JSON.stringify({ version: VERSION, basis: `/stimme/${VERSION}/`, teilGroesse: TEIL, takt: kopf.audio.sample_rate, reglages: [noise_scale, length_scale, noise_w], gross: b.length, motor, teile, dateien }, null, 1)});
/** Octets tels quels, octets de poids, en alternance (voir sprecher-arbeiter.js). */
export const PLAN = Object.freeze(${JSON.stringify(plan)});
/** Un son (alphabet phonétique) → ses numéros dans la voix. */
export const LAUTE = Object.freeze(${JSON.stringify(kopf.phoneme_id_map)});
`);
console.log(`${teile.length} Teile, ${alles.length} Bytes, Programm ${prog.length}, ${stellen.length} Gewichtsstücke`);
