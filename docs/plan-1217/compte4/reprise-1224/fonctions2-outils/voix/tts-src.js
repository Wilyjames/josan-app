import * as ort from "onnxruntime-web/wasm";
ort.env.wasm.wasmPaths = "/ort/"; ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
self.onmessage = async () => { try {
  const t0 = performance.now(); const j = await (await fetch("/wily-ids.json")).json(); const b = await (await fetch("/thorsten-medium.onnx")).arrayBuffer(); const t1 = performance.now();
  const s = await ort.InferenceSession.create(b, { executionProviders: ["wasm"] }); const t2 = performance.now(); const zeiten = [];
  for (let k = 0; k < 3; k++) { const ids = j.ids[0]; const ta = performance.now();
    const r = await s.run({ input: new ort.Tensor("int64", BigInt64Array.from(ids.map(BigInt)), [1, ids.length]), input_lengths: new ort.Tensor("int64", BigInt64Array.from([BigInt(ids.length)]), [1]), scales: new ort.Tensor("float32", Float32Array.from(j.cfg), [3]) });
    const a = r[Object.keys(r)[0]]; zeiten.push({ ms: Math.round(performance.now() - ta), sekundenTon: +(a.data.length / j.sr).toFixed(1) }); }
  self.postMessage({ holenMs: Math.round(t1 - t0), sitzungMs: Math.round(t2 - t1), zeiten, faeden: ort.env.wasm.numThreads });
} catch (e) { self.postMessage({ fehler: String(e && e.message || e).slice(0, 300) }); } };
