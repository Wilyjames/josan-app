/* global env, InferenceSession, Tensor */
// Le Worker de la voix de Wily (SRV2, 24.12.2026) : ajouté par scripts/stimme/sprecher-packen.mjs derrière onnxruntime-web, dans le même fichier.
// Il reçoit des numéros de sons, il rend du son. Il ne télécharge rien, ne garde rien, n'écrit rien.
let sitzung = null, takt = 22050;
const auspacken = async (alles, d) => { const b = await new Response(alles.slice(d.ab, d.ab + d.gz).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); if (b.byteLength !== d.roh) throw new Error("Die Stimme auf diesem Gerät ist beschädigt."); return b; };
/** Les poids voyagent en nombres de 16 bits (moitié moins à charger) ; ici chacun redevient le nombre de 32 bits que le modèle attend, à sa place. */
function weiten(kurz, plan, gross) {
  const TAFEL = new Float32Array(65536); for (let h = 0; h < 65536; h++) { const e = (h >> 10) & 31, m = h & 1023; TAFEL[h] = (h & 0x8000 ? -1 : 1) * (e === 0 ? m * 2 ** -24 : (1 + m / 1024) * 2 ** (e - 15)); }
  const aus = new Uint8Array(gross), wert = new Float32Array(1), byte = new Uint8Array(wert.buffer); let q = 0, z = 0;
  for (let i = 0; i < plan.length; i += 2) {   // [octets tels quels, octets de poids à écrire] …
    aus.set(kurz.subarray(q, q + plan[i]), z); q += plan[i]; z += plan[i];
    if (z % 4 === 0) { const f = new Float32Array(aus.buffer, z, plan[i + 1] / 4); for (let k = 0; k < f.length; k++, q += 2) f[k] = TAFEL[kurz[q] | (kurz[q + 1] << 8)]; z += plan[i + 1]; }
    else for (const ende = z + plan[i + 1]; z < ende; z += 4, q += 2) { wert[0] = TAFEL[kurz[q] | (kurz[q + 1] << 8)]; aus[z] = byte[0]; aus[z + 1] = byte[1]; aus[z + 2] = byte[2]; aus[z + 3] = byte[3]; }
  }
  if (z !== gross || q !== kurz.length) throw new Error("Die Stimme auf diesem Gerät ist beschädigt."); return aus;
}
self.onmessage = async ({ data: x }) => {
  try {
    if (x.art === "laden") {
      const d = Object.fromEntries(x.dateien.map((y) => [y.name, y])); takt = x.takt;
      env.wasm.numThreads = 1; env.wasm.proxy = false; env.logLevel = "error"; env.wasm.wasmBinary = await auspacken(x.alles, d.programm);
      let modell = weiten(new Uint8Array(await auspacken(x.alles, d.stimme)), x.plan, x.gross);
      sitzung = await InferenceSession.create(modell, { executionProviders: ["wasm"], graphOptimizationLevel: "all", enableCpuMemArena: false, enableMemPattern: false }); modell = null; env.wasm.wasmBinary = undefined;
      self.postMessage({ nr: x.nr, bereit: true }); return;
    }
    const n = x.ids.length, e = { input: new Tensor("int64", BigInt64Array.from(x.ids, BigInt), [1, n]), input_lengths: new Tensor("int64", BigInt64Array.of(BigInt(n)), [1]), scales: new Tensor("float32", Float32Array.from(x.reglages), [3]) };
    const r = await sitzung.run(e), ton = Float32Array.from(r[sitzung.outputNames[0]].data); self.postMessage({ nr: x.nr, ton, takt }, [ton.buffer]);
  } catch (f) { self.postMessage({ nr: x.nr, fehler: String(f?.message || f) }); }
};
