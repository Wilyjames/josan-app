// =============================================================================
//  scripts/stimme/ohr-packen.mjs <model.int8.onnx> <tokens.txt> <woerter.json (Liste, z. B. aus Vosk)> <node_modules mit onnxruntime-web, esbuild>
//  (FONCTIONS-2, 25.12.2026) Bereitet das neue Ohr EINMAL vor : NVIDIA FastConformer « stt_de_fastconformer_hybrid_large_pc », CTC, 8 Bit. Die App liefert es selbst unter /stimme/ und behält es auf dem Gerät.
//  Wie zweit-packen.mjs : Teile von 4 MiB, Fingerabdruck im Namen und in der Liste. Gleiche Eingaben, gleiche Bytes. Schreibt public/stimme/<version>/ und src/lib/stimme/ohr-liste1225.js.
// =============================================================================
import fs from "node:fs"; import path from "node:path"; import process from "node:process"; import { createHash } from "node:crypto"; import { createRequire } from "node:module";
const [, , MODELL, STUECKE, WOERTER, MODULE] = process.argv, VERSION = "ohr-de-1", ZIEL = path.join("public", "stimme", VERSION), TEIL = 4 * 1024 * 1024, ORT = path.join(MODULE, "onnxruntime-web", "dist"), sha = (b) => createHash("sha256").update(b).digest("hex");
const esbuild = createRequire(path.resolve(MODULE) + "/")("esbuild");
const r = await esbuild.build({ entryPoints: ["scripts/stimme/ohr-arbeiter.js"], bundle: true, format: "esm", platform: "browser", write: false, minify: true, legalComments: "eof", nodePaths: [path.resolve(MODULE)], logLevel: "error" }), prog = Buffer.from(r.outputFiles[0].contents);
if (/new Function\(|[^.\w]eval\(/.test(prog.toString("latin1"))) throw new Error("Das Programm baut Code");
const modell = fs.readFileSync(MODELL); if (modell.length !== 131652945) throw new Error("Ein anderes Modell als das geprüfte");
const stuecke = fs.readFileSync(STUECKE, "utf8").split("\n").filter(Boolean).map((l) => l.slice(0, l.lastIndexOf(" "))), woerter = JSON.parse(fs.readFileSync(WOERTER, "utf8")).filter((w) => /^[a-zäöüß]+$/.test(w)).sort((a, b) => (a < b ? -1 : 1));
if (stuecke.length !== 1025) throw new Error("Stücke: " + stuecke.length);
let ab = 0; const l = [["programm.wasm", fs.readFileSync(path.join(ORT, "ort-wasm-simd-threaded.wasm"))], ["stuecke.txt", Buffer.from(stuecke.join("\n"))], ["woerter.txt", Buffer.from(woerter.join("\n"))], ["modell.onnx", modell]], dateien = l.map(([name, b]) => { const e = { name, ab, bytes: b.length, sha: sha(b) }; ab += b.length; return e; }), alles = Buffer.concat(l.map((x) => x[1]));
fs.rmSync(ZIEL, { recursive: true, force: true }); fs.mkdirSync(ZIEL, { recursive: true });
const legen = (name, endung, x) => { const h = sha(x), datei = `${name}-${h.slice(0, 12)}.${endung}`; fs.writeFileSync(path.join(ZIEL, datei), x); return { datei, bytes: x.length, sha: h }; }, teile = []; for (let i = 0; i * TEIL < alles.length; i++) teile.push(legen(`teil-${String(i).padStart(2, "0")}`, "bin", alles.subarray(i * TEIL, (i + 1) * TEIL)));
const motor = legen("motor", "js", prog);
fs.writeFileSync(path.join(ZIEL, "LIZENZ.txt"), `Hören auf dem Gerät (Deutsch)
Modell: NVIDIA « stt_de_fastconformer_hybrid_large_pc », Copyright NVIDIA Corporation, Creative Commons Attribution 4.0 International (https://huggingface.co/nvidia/stt_de_fastconformer_hybrid_large_pc) ; geändert: nur der CTC-Zweig, in ONNX umgewandelt und auf 8 Bit verkleinert vom Projekt sherpa-onnx (https://github.com/k2-fsa/sherpa-onnx)
Rechnen: onnxruntime-web, Copyright Microsoft Corporation, MIT License (https://github.com/microsoft/onnxruntime)
Wörterliste: aus dem kleinen deutschen Modell von Vosk, Alpha Cephei, Apache License 2.0 (https://alphacephei.com/vosk/models)
Die Lizenztexte: https://creativecommons.org/licenses/by/4.0/legalcode · https://opensource.org/license/mit · https://www.apache.org/licenses/LICENSE-2.0
`);
fs.writeFileSync(path.join("src", "lib", "stimme", "ohr-liste1225.js"), `// Geschrieben von scripts/stimme/ohr-packen.mjs : nicht von Hand ändern.
export const LISTE = Object.freeze(${JSON.stringify({ version: VERSION, basis: `/stimme/${VERSION}/`, teilGroesse: TEIL, motor, teile, dateien }, null, 1)});
`);
console.log(`${teile.length} Teile, ${alles.length} Bytes, Programm ${prog.length}`);
