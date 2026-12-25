// Der Arbeiter des neuen Ohrs (josan:stimme_ohr_1225, FONCTIONS-2, 25.12.2026) : FastConformer CTC (NVIDIA, CC-BY-4.0), 8 Bit, gerechnet mit onnxruntime-web (MIT).
// Er bekommt die Dateien vom Gerät (lib/stimme/lager.js) und den Ton eines Satzes ; er gibt Text zurück. Er lädt nichts, behält nichts, schreibt nichts.
// Zusammengebaut von scripts/stimme/ohr-packen.mjs mit src/lib/stimme/ohrMel1225.js und ohrSuche1225.js.
import * as ort from "onnxruntime-web/wasm";
import { melWerte } from "../../src/lib/stimme/ohrMel1225.js";
import { modellBauen, stueckeLesen, verstehen } from "../../src/lib/stimme/ohrSuche1225.js";

const V = 1025, LEER = 1024; let sitzung = null, stuecke = null, woerter = null, haus = null, letzt = { zeichen: null, erg: null };
const echt = self.fetch.bind(self);
self.fetch = (x, ...r) => { const u = String(x && x.url ? x.url : x); if (u.startsWith("blob:") || u.startsWith("data:")) return echt(x, ...r); return Promise.reject(new Error("Kein Netz für das Ohr: " + u.slice(0, 120))); };

/** Was ohne Haus zu hören ist (nur, um zu merken, ob sich etwas geändert hat), und wie lange nach dem letzten Laut schon Stille ist. */
function roh(lp, T) { let v = -1, z = "", letzter = -1; for (let t = 0; t < T; t++) { const o = t * V; let b = 1; for (let k = 2; k < V; k++) if (lp[o + k] > lp[o + b]) b = k; if (b !== LEER && stuecke[b] && stuecke[b].text) { letzter = t; if (b !== v) z += b + ","; } v = b; } return { zeichen: z, stille: (T - 1 - letzter) * 0.08, leer: letzter < 0 }; }

self.onmessage = async ({ data: x }) => {
  try {
    if (x.art === "laden") {
      const d = new Map(x.dateien.map((f) => [f.name, x.alles.slice(f.ab, f.ab + f.bytes)]));
      ort.env.wasm.numThreads = 1; ort.env.wasm.proxy = false; ort.env.wasm.wasmBinary = await d.get("programm.wasm").arrayBuffer();
      stuecke = stueckeLesen((await d.get("stuecke.txt").text()).split("\n")); woerter = (await d.get("woerter.txt").text()).split("\n");
      sitzung = await ort.InferenceSession.create(new Uint8Array(await d.get("modell.onnx").arrayBuffer()), { executionProviders: ["wasm"], enableCpuMemArena: false, enableMemPattern: false });
      haus = modellBauen(x.haus ? x.haus.saetze : [], woerter, new Map(x.haus ? x.haus.klassen : [])); self.postMessage({ nr: x.nr, bereit: true }); return;
    }
    if (x.art === "haus") { haus = modellBauen(x.haus.saetze, woerter, new Map(x.haus.klassen)); letzt = { zeichen: null, erg: null }; self.postMessage({ nr: x.nr }); return; }
    const t0 = performance.now(), { werte, T } = melWerte(x.ton), o = await sitzung.run({ audio_signal: new ort.Tensor("float32", werte, [1, 80, T]), length: new ort.Tensor("int64", BigInt64Array.from([BigInt(T)]), [1]) });
    const lp = Float32Array.from(o.logprobs.data), n = o.logprobs.dims[1]; o.logprobs.dispose(); const r = roh(lp, n), t1 = performance.now();
    let erg; if (r.leer) erg = { text: "", haus: false, anteil: 0, wege: [] }; else if (letzt.zeichen === r.zeichen && !x.genau) erg = letzt.erg; else { const v = verstehen(lp, stuecke, haus); erg = { ...v, ende: !!v.text && haus.zu(v.text) }; }
    letzt = { zeichen: r.zeichen, erg }; self.postMessage({ nr: x.nr, ...erg, stille: r.stille, ms: [Math.round(t1 - t0), Math.round(performance.now() - t1)] });
  } catch (f) { self.postMessage({ nr: x.nr, fehler: String((f && f.message) || f).slice(0, 300) }); }
};
