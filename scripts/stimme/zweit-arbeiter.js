// Le Worker du second écouteur (FONCTIONS-2, 24.12.2026) : Whisper « small », pour les phrases longues au bureau.
// Il reçoit les fichiers du modèle (gardés sur l'appareil par lib/stimme/lager.js) et le son d'UNE phrase ; il rend le texte.
// Il ne télécharge rien, ne garde rien, n'écrit rien : toute demande de fichier est servie depuis ce qu'il a reçu, sinon refusée.
// Assemblé en un seul fichier avec @huggingface/transformers (Apache-2.0) et onnxruntime-web (MIT) par scripts/stimme/zweit-packen.mjs.
import { env, pipeline } from "@huggingface/transformers";

const ORDNER = "/zweit/", MODELL = "whisper-small";
let dateien = new Map(), hoerer = null;
env.allowRemoteModels = false; env.allowLocalModels = true; env.localModelPath = ORDNER;
env.useBrowserCache = false; env.useFSCache = false; env.useCustomCache = true;
env.customCache = {
  async match(adresse) { const n = String(adresse).split(ORDNER + MODELL + "/")[1]; const b = n ? dateien.get(n) : null; return b ? new Response(b, { headers: { "content-length": String(b.size) } }) : undefined; },
  async put() {},
};
// Rien ne sort : une demande que le cache ne sert pas échoue ici, au lieu de partir sur le réseau.
const echt = self.fetch.bind(self);
self.fetch = (x, ...r) => { const u = String(x && x.url ? x.url : x); if (u.startsWith("blob:") || u.startsWith("data:")) return echt(x, ...r); return Promise.reject(new Error("Kein Netz für das genaue Hören: " + u.slice(0, 120))); };

self.onmessage = async ({ data: x }) => {
  try {
    if (x.art === "laden") {
      dateien = new Map(x.dateien.map((d) => [d.name, x.alles.slice(d.ab, d.ab + d.bytes)]));
      env.backends.onnx.wasm.numThreads = 1; env.backends.onnx.wasm.proxy = false;
      // Le calcul : ses octets viennent de l'appareil ; sa colle (.mjs, 53 Ko) est un fichier servi par nous à côté, jamais un autre site.
      env.useWasmCache = false; env.backends.onnx.wasm.wasmPaths = { mjs: x.kleber, wasm: x.kleber.replace(/\.mjs$/, ".wasm") };
      env.backends.onnx.wasm.wasmBinary = await dateien.get("programm.wasm").arrayBuffer();
      hoerer = await pipeline("automatic-speech-recognition", MODELL, { dtype: "q8", device: "wasm" });
      dateien = new Map(); self.postMessage({ nr: x.nr, bereit: true }); return;
    }
    const r = await hoerer(x.ton, { language: x.sprache || "german", task: "transcribe", ...(x.ton.length > 16000 * 30 ? { chunk_length_s: 30, stride_length_s: 2.5 } : {}) });   // plus de 30 s : par tranches qui se recouvrent
    self.postMessage({ nr: x.nr, text: String((r && r.text) || "").trim() });
  } catch (f) { self.postMessage({ nr: x.nr, fehler: String((f && f.message) || f).slice(0, 300) }); }
};
