// SPDX-License-Identifier: GPL-3.0-or-later
// Startet espeak-ng (GPL-3.0-or-later, unverändert, siehe QUELLE.txt) in einem eigenen Worker.
// Die App spricht mit ihm nur über Nachrichten : { id, texte: [Satzteil, …], stimme } → { id, laute: [IPA, …] } oder { id, fehler }.
import ESpeakNg from "./espeak-ng.js";

const WASM = new URL("./espeak-ng.wasm", import.meta.url).href;
let modul = null;
const programm = () => (modul = modul || WebAssembly.compileStreaming(fetch(WASM)).catch((e) => { modul = null; throw e; }));

self.onmessage = async (ev) => {
  const { id, texte, stimme } = ev.data || {};
  try {
    const m = await programm(), laute = [];
    for (const text of Array.isArray(texte) ? texte : []) {
      // Ein Lauf des Programms je Satzteil, wie auf der Befehlszeile : « espeak-ng --phonout aus -q --ipa -v de <Text> ».
      const lauf = await ESpeakNg({
        arguments: ["--phonout", "aus", "-q", "--ipa", "-v", String(stimme || "de"), String(text)],
        instantiateWasm: (imp, fertig) => { WebAssembly.instantiate(m, imp).then((inst) => fertig(inst, m)); return {}; },
        print: () => {}, printErr: () => {},
      });
      laute.push(String(lauf.FS.readFile("aus", { encoding: "utf8" })).replace(/\s+/g, " ").trim());
    }
    self.postMessage({ id, laute });
  } catch (e) { self.postMessage({ id, fehler: String((e && e.message) || e).slice(0, 200) }); }
};
