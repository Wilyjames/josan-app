// Die Stimme von Wily : Laute hinein, Ton heraus. Rechnet AUF DEM GERÄT (ONNX Runtime Web, MIT) ; nichts geht hinaus.
// Nachrichten : { id, was: "laden", stimme: ArrayBuffer } → { id, bereit: true } ; { id, was: "sprich", ids: [Nummern], regler: [3] } → { id, ton: Float32Array }.
import * as ort from "../ort-1.31.1/ort.wasm.bundle.min.mjs";

ort.env.wasm.wasmPaths = new URL("../ort-1.31.1/", import.meta.url).href;
ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, (self.navigator && self.navigator.hardwareConcurrency) || 1) : 1;
let sitzung = null;

self.onmessage = async (ev) => {
  const { id, was, stimme, ids, regler } = ev.data || {};
  try {
    if (was === "laden") { sitzung = await ort.InferenceSession.create(stimme, { executionProviders: ["wasm"] }); self.postMessage({ id, bereit: true }); return; }
    if (!sitzung) throw new Error("Die Stimme ist noch nicht geladen.");
    const n = ids.length, aus = await sitzung.run({
      input: new ort.Tensor("int64", BigInt64Array.from(ids, (x) => BigInt(x)), [1, n]),
      input_lengths: new ort.Tensor("int64", BigInt64Array.from([BigInt(n)]), [1]),
      scales: new ort.Tensor("float32", Float32Array.from(regler), [3]),
    });
    const ton = aus[Object.keys(aus)[0]].data;
    self.postMessage({ id, ton }, [ton.buffer]);
  } catch (e) { self.postMessage({ id, fehler: String((e && e.message) || e).slice(0, 200) }); }
};
