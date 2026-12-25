
/* global ESpeakNG */
// SPDX-License-Identifier: GPL-3.0-or-later
// 25.12.2026 — der Start von espeak-ng AUS DEM LAGER DES GERÄTS (src/lib/stimme/lauteLager.js) : dieselbe Arbeit wie espeak-worker.js, ohne Netz.
// espeak-ng.js steht unverändert über dieser Zeile. Erste Nachricht : { programm: Blob } (espeak-ng.wasm) ; dann { id, texte, stimme } → { id, laute } oder { id, fehler }.
let bereit = null;
self.onmessage = async (ev) => {
  const { id, texte, stimme, programm } = ev.data || {};
  if (programm) { bereit = programm.arrayBuffer().then((b) => WebAssembly.compile(b)); bereit.catch(() => {}); return; }
  try {
    const m = await bereit, laute = [];
    if (!m) throw new Error("ohne Programm");
    for (const text of Array.isArray(texte) ? texte : []) {
      const lauf = await ESpeakNG({
        arguments: ["--phonout", "aus", "-q", "--ipa", "-v", String(stimme || "de"), String(text)], locateFile: (f) => f,
        instantiateWasm: (imp, fertig) => { WebAssembly.instantiate(m, imp).then((inst) => fertig(inst, m)); return {}; },
        print: () => {}, printErr: () => {},
      });
      laute.push(String(lauf.FS.readFile("aus", { encoding: "utf8" })).replace(/\s+/g, " ").trim());
    }
    self.postMessage({ id, laute });
  } catch (e) { self.postMessage({ id, fehler: String((e && e.message) || e).slice(0, 200) }); }
};
