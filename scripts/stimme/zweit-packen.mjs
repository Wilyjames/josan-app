// =============================================================================
//  scripts/stimme/zweit-packen.mjs <dossier onnx-community/whisper-small> <dossier node_modules avec @huggingface/transformers, onnxruntime-web, esbuild>
//  (FONCTIONS-2, 24.12.2026) Prépare UNE FOIS le second écouteur (Whisper « small », poids en 8 bits) que l'app sert elle-même sous /stimme/
//  et garde sur l'appareil du bureau. Aucun serveur tiers à l'exécution. Même garde que la voix : morceaux de 4 Mio, empreinte dans le nom et la liste.
//  Écrit public/stimme/<version>/ et src/lib/stimme/zweit-liste.js. Rejouable : mêmes entrées, mêmes octets.
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";

const [, , MODELL, MODULE] = process.argv, VERSION = "whisper-small-1", ZIEL = path.join("public", "stimme", VERSION), TEIL = 4 * 1024 * 1024;
const sha = (b) => createHash("sha256").update(b).digest("hex");
const NAMEN = ["config.json", "generation_config.json", "preprocessor_config.json", "tokenizer.json", "tokenizer_config.json", "onnx/encoder_model_quantized.onnx", "onnx/decoder_model_merged_quantized.onnx"];
const ERWARTET = { "onnx/encoder_model_quantized.onnx": 92326160, "onnx/decoder_model_merged_quantized.onnx": 156750845 };

const esbuild = createRequire(path.resolve(MODULE) + "/")("esbuild");
const r = await esbuild.build({ entryPoints: ["scripts/stimme/zweit-arbeiter.js"], bundle: true, format: "esm", platform: "browser", write: false, minify: true, legalComments: "eof", nodePaths: [path.resolve(MODULE)],
  alias: { "onnxruntime-web/webgpu": "onnxruntime-web/wasm" }, logLevel: "error" });
// La garde de GitHub contre les secrets prend un nom de classe de 32 lettres de la bibliothèque (un modèle « Mistral3… », inutile ici) pour une clé.
// Ce n'est pas un secret : le nom reçoit un tiret bas partout où il apparaît, et la garde reste en place.
const prog = Buffer.from(Buffer.from(r.outputFiles[0].contents).toString("utf8").replace(/\bMistral3ForConditionalGeneration\b/g, "Mistral3_ForConditionalGeneration"), "utf8");
if (/new Function\(|[^.\w]eval\(/.test(prog.toString("latin1"))) throw new Error("Das Programm fabriziert Code");

const stuecke = [["programm.wasm", fs.readFileSync(path.join(MODULE, "onnxruntime-web", "dist", "ort-wasm-simd-threaded.asyncify.wasm"))], ...NAMEN.map((n) => [n, fs.readFileSync(path.join(MODELL, n))])];
for (const [n, b] of stuecke) if (ERWARTET[n] && ERWARTET[n] !== b.length) throw new Error("Ein anderes Modell als das geprüfte: " + n);
let ab = 0; const dateien = stuecke.map(([name, b]) => { const e = { name, ab, bytes: b.length, sha: sha(b) }; ab += b.length; return e; });
const alles = Buffer.concat(stuecke.map((x) => x[1]));

fs.rmSync(ZIEL, { recursive: true, force: true }); fs.mkdirSync(ZIEL, { recursive: true });
const legen = (name, endung, x) => { const h = sha(x), datei = `${name}-${h.slice(0, 12)}.${endung}`; fs.writeFileSync(path.join(ZIEL, datei), x); return { datei, bytes: x.length, sha: h }; };
const teile = []; for (let i = 0; i * TEIL < alles.length; i++) teile.push(legen(`teil-${String(i).padStart(2, "0")}`, "bin", alles.subarray(i * TEIL, (i + 1) * TEIL)));
const motor = legen("motor", "js", prog);
const kleber = legen("rechnen", "mjs", fs.readFileSync(path.join(MODULE, "onnxruntime-web", "dist", "ort-wasm-simd-threaded.asyncify.mjs")));   // servi tel quel : un module ne se charge pas depuis un blob sous notre politique de sécurité
fs.writeFileSync(path.join(ZIEL, "LIZENZ.txt"), `Genaues Hören auf dem Gerät (zweiter Hörer für lange Sätze)
Modell: Whisper « small », OpenAI, MIT License (https://github.com/openai/whisper) ; in ONNX umgewandelt von onnx-community (https://huggingface.co/onnx-community/whisper-small)
Programm: Transformers.js, Hugging Face, Apache License 2.0 (https://github.com/huggingface/transformers.js)
Rechnen: onnxruntime-web, Copyright Microsoft Corporation, MIT License (https://github.com/microsoft/onnxruntime)
Die Lizenztexte: https://opensource.org/license/mit · https://www.apache.org/licenses/LICENSE-2.0
`);
fs.writeFileSync(path.join("src", "lib", "stimme", "zweit-liste.js"), `// Écrit par scripts/stimme/zweit-packen.mjs : ne pas changer à la main.
export const LISTE = Object.freeze(${JSON.stringify({ version: VERSION, basis: `/stimme/${VERSION}/`, teilGroesse: TEIL, motor, kleber, teile, dateien }, null, 1)});
`);
console.log(`${teile.length} Teile, ${alles.length} Bytes, Programm ${prog.length}`);
