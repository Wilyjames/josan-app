import { pipeline, env } from "@huggingface/transformers"; import fs from "node:fs";
const [, , modell, dtype = "q8", SF = "saetze.txt", WD = "wav", TAG = "a"] = process.argv; env.cacheDir = "./hf";
const wav = (f) => { const b = fs.readFileSync(f); const i = b.indexOf("data") + 8; const s = new Int16Array(b.buffer, b.byteOffset + i, (b.length - i) >> 1); return Float32Array.from(s, (x) => x / 32768); };
const t0 = Date.now(); const asr = await pipeline("automatic-speech-recognition", modell, { dtype }); const lade = (Date.now() - t0) / 1000;
const S = fs.readFileSync(SF, "utf8").split("\n").map((x) => x.trim()).filter(Boolean); const P = []; const t = Date.now();
for (const art of ["s", "n"]) for (let i = 0; i < S.length; i++) { const r = await asr(wav(`${WD}/${art}${String(i).padStart(2, "0")}.wav`), { language: "german", task: "transcribe" }); P.push([art, S[i], r.text.trim()]); }
const name = modell.split("/").pop() + "-" + dtype + "-" + TAG; fs.writeFileSync(`roh-${name}.json`, JSON.stringify({ name, sek: (Date.now() - t) / 1000 / P.length, lade, P }));
console.log(name, "chargé en", lade.toFixed(1), "s");
