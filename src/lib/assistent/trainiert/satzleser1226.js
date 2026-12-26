// ============================================================
//  WILY · DER SATZLESER (FONCTIONS-1, 26.12.2026, Schlüssel josan:wily_satzleser_1226). Ein kleiner Leser aus drei Schichten : er sieht den ganzen Satz, nicht nur seine Wörter.
//  Er kommt nach dem Start, leise, von uns selbst (/stimme/satzleser-1/, rund 9 MB), einmal, und bleibt auf dem Gerät. Bis dahin, und auf Geräten ohne schnelles
//  WebAssembly (alte iPhones), liest der Leser von heute (gewichte1225.js). Er gibt dasselbe zurück : Klasse und Sicherheit. Kein Wort verlässt das Gerät.
//  Ursprung : multilingual-e5-small (MIT), siehe public/stimme/satzleser-1/LIZENZ.txt ; die Dateien packt scripts/wily-satzleser-1226/packen.mjs.
// ============================================================
import { lagerBauen } from "../../stimme/lager.js"; import { platt, namenKarte } from "./merkmale1225.js"; import { GLEICH } from "./gleich1225.js";
import { stueckeKarte, stuecke } from "./satzStuecke1226.js"; import { LISTE } from "./satzleser-liste1226.js";

export const LAGER = "josan-wily-satzleser", SATZLESER_SCHALTER = "josan:wily_satzleser_1226";
const WORTE = { beschaedigt: "Ein Teil des Lesers kam nicht richtig an.", speicher: "Dieses Gerät hat zu wenig Speicher.", browser: "Dieser Browser kann den Satzleser nicht." };
/** Ein winziges Programm mit einem SIMD-Befehl : nimmt der Browser es an, ist er schnell genug (iPhone ab iOS 16.4). */
const SIMD = Uint8Array.of(0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11);
export function grund(welt = globalThis) {
  try { if (typeof welt.WebAssembly !== "object" || !welt.WebAssembly.validate(SIMD) || !welt.caches || !welt.crypto?.subtle) return "browser"; } catch { return "browser"; }
  return welt.navigator?.deviceMemory && welt.navigator.deviceMemory < 2 ? "speicher" : null;
}
const istMa = (k) => /^(?:ma[-_]|wetter$)/u.test(k);
/** Die Namen des Hauses werden zu Namen, die er vom Üben kennt : er sieht nie, WER gemeint ist. */
const STATT = { qp: "Dario", qo: "Testdorf", qk: "Kunde Eins", qh: "Pension Probe" };
export function ohneNamen(satz, woerter) {
  const K = namenKarte(woerter); if (!K || !K.size) return String(satz); let vor = null, ende = 0, aus = ""; const s = String(satz);
  for (const t of s.matchAll(/\p{L}{3,}/gu)) { const w = platt(t[0]), m = K.get(w) || (w.length > 4 && w.endsWith("s") ? K.get(w.slice(0, -1)) : null), da = s.slice(ende, t.index); if (!m || !STATT[m]) { aus += da + t[0]; vor = null; } else if (vor === m && /^\s+$/u.test(da)) { /* « Dario Beispiel » ist ein Name */ } else { aus += da + STATT[m]; vor = m; } ende = t.index + t[0].length; }
  return aus + s.slice(ende);
}
/** @param kopf { klassen: [[id, Titel]], p, s } ; @param wasm Programm ; @param gewichte Bytes. Gibt den fertigen Leser. */
/** So vorsichtig, dass er sich öfter sicher ist als der Leser von heute und dabei seltener irrt (gemessen an 4753 bekannten Sätzen, 26.12.). */
export const WAERME = 1.3;
export async function satzleserBauen({ kopf, wasm, gewichte, waerme = WAERME }, welt = globalThis) {
  const x = (await welt.WebAssembly.instantiate(wasm, {})).instance.exports, q = x.platz(gewichte.length); if (!q) throw new Error("Speicher"); new Uint8Array(x.memory.buffer, q, gewichte.length).set(gewichte);
  if (x.lade(q) !== gewichte.length) throw new Error("Gewichte"); const ein = x.platz(256), K = stueckeKarte(kopf), id = kopf.klassen.map((k) => k[0]), C = id.length, alle = id.map((_, i) => i), nr = new Map(id.map((k, i) => [k, i]));
  const ma = alle.filter((i) => istMa(id[i]) || id[i] === "nix"), buero = alle.filter((i) => !istMa(id[i])), zu = alle.map((i) => [...new Set(GLEICH.filter((g) => g.includes(id[i])).flat().map((k) => nr.get(k)).filter((j) => j !== undefined && j !== i))]);
  /** Wie klassen() in leser1225.js : die beste zuerst, Zwillinge zählen zusammen. */
  function klassen(satz, { drole = null, woerter = null } = {}) {
    const st = stuecke(ohneNamen(satz, woerter), K); new Int32Array(x.memory.buffer, ein, st.length).set(st); const z = new Float32Array(x.memory.buffer, x.lies(ein, st.length), C), H = drole ? buero : ma;
    let max = -1e9, sum = 0; for (const c of H) if (z[c] > max) max = z[c]; const l = H.map((c) => { const e = Math.exp((z[c] - max) / waerme); sum += e; return { id: id[c], c, sicher: e }; }).sort((a, b) => b.sicher - a.sicher).slice(0, 10), aus = [];
    for (const y of l) { y.sicher /= sum; const t = aus.find((a) => zu[a.c].includes(y.c)); if (t) t.sicher += y.sicher; else aus.push(y); } return aus.sort((a, b) => b.sicher - a.sicher);
  }
  return { klassen, id, satz: kopf.klassen.map((k) => k[1] || "") };
}
export function satzlager(welt = globalThis, L = LISTE) {
  if (!L.motor) return { stand: async () => ({ kann: false, grund: "browser", da: false }), holen: async () => { throw new Error("leer"); } };
  const { stand, laden, lies } = lagerBauen({ welt, name: LAGER, L, grund: () => grund(welt), worte: WORTE });
  /** Holt, was fehlt, und gibt den fertigen Leser. */
  async function holen({ sanft = null } = {}) {
    await laden({ sanft }); const B = []; for (const t of L.teile) B.push(new Uint8Array(await (await lies(t)).arrayBuffer()));
    const g = new Uint8Array(B.slice(1).reduce((n, b) => n + b.length, 0)); let o = 0; for (const b of B.slice(1)) { g.set(b, o); o += b.length; }
    return satzleserBauen({ wasm: await (await lies(L.motor)).arrayBuffer(), kopf: JSON.parse(new TextDecoder().decode(B[0])), gewichte: g }, welt);
  }
  return { stand, holen };
}
