import { pipeline, env } from "./npm/b/package/dist/transformers.web.js";
env.allowRemoteModels = false; env.useWasmCache = false; env.allowLocalModels = true; env.localModelPath = "/m/"; env.backends.onnx.wasm.wasmPaths = { mjs: "/ort-wasm-simd-threaded.mjs", wasm: "/ort-wasm-simd-threaded.wasm" }; env.backends.onnx.wasm.numThreads = 1;
let p;
self.onmessage = async ({ data: d }) => {
  try {
    const t = performance.now();
    if (d.lade) { p = await pipeline("automatic-speech-recognition", d.lade, { device: "wasm", dtype: "q8" }); postMessage({ ms: performance.now() - t }); }
    else { const r = await p(d.ton, { language: "german", task: "transcribe", max_new_tokens: Math.min(200, Math.ceil(d.ton.length / 16000 * 7) + 12) }); postMessage({ ms: performance.now() - t, text: r.text }); }
  } catch (e) { postMessage({ fehler: String(e?.stack || e).slice(0, 700) }); }
};
