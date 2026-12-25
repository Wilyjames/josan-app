// ============================================================
//  WILY · DER TRAINIERTE LESER : WAS ER VON EINEM SATZ SIEHT (MA-1, 25.12.2026). Dieselbe Datei beim Üben (scripts/wily-trainiert-1225) und in der App :
//  sonst liest das Modell in der App etwas anderes, als es gelernt hat. PUR. Namen, Orte, Zahlen und Tage werden zu Marken : das Modell sieht nie, WER gemeint ist.
//  Hier etwas ändern heißt : das Modell neu üben (npm-frei : node scripts/wily-trainiert-1225/ueben.mjs).
// ============================================================
export const EIMER = 24576;
export const platt = (t) => String(t == null ? "" : t).toLowerCase().normalize("NFC").replace(/ä/g, "a").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ß/g, "ss").replace(/[éèê]/g, "e").replace(/[áàâå]/g, "a").replace(/[óò]/g, "o").replace(/[łŁ]/g, "l").replace(/[śş]/g, "s").replace(/[çć]/g, "c").replace(/[ıí]/g, "i").replace(/ğ/g, "g");
const TAGE = /^(?:montags?|dienstags?|mittwochs?|donnerstags?|freitags?|samstags?|sonnabends?|sonntags?|mo|di|mi|do|fr|sa|so|mondag|midweken|sunndag|samschdag|sundag|zischdig|dunnerschdag)$/, MONATE = /^(?:januar|janner|februar|feber|marz|april|mai|juni|juli|august|september|oktober|november|dezember|jan|feb|okt|nov|dez)$/;
const ZAHL = /^(?:ein|zwei|zwo|drei|vier|funf|sechs|sieben|acht|neun|zehn|elf|zwolf|dreizehn|vierzehn|funfzehn|sechzehn|siebzehn|achtzehn|neunzehn|\S*(?:zwanzig|dreissig|vierzig|funfzig|sechzig|siebzig|achtzig|neunzig|hundert|tausend))$/;
const ORDNUNG = /^(?:ersten|zweiten|dritten|vierten|funften|sechsten|siebten|achten|neunten|zehnten|elften|zwolften|\S+(?:zehnten|zigsten))$/;
/** Die Namen des Hauses als Verzeichnis Wort → Marke. `woerter` : woerterDerWelt (personen, baustellen, kunden, haeuser, fahrzeuge). */
const ART = { personen: "qp", baustellen: "qo", kunden: "qk", haeuser: "qh", fahrzeuge: "qf" }, KEIN_NAME = new Set("bahnhof hbf bf bu gbf strecke kunde haus wohnung pension hotel bus kombi kasten kastenwagen kleinwagen auto wagen ubung test neu alt nord sud ost west tunnel gleis bau gmbh ag kg und der die das am im bei von eins zwei drei vier max lang kurz klein gross frei jung".split(" "));
const NAMEN = new WeakMap();
export function namenKarte(woerter) {
  if (!woerter || typeof woerter !== "object") return null; if (NAMEN.has(woerter)) return NAMEN.get(woerter); const m = new Map();
  for (const [k, marke] of Object.entries(ART)) for (const n of Array.isArray(woerter[k]) ? woerter[k] : []) for (const w of platt(n && typeof n === "object" ? n.name || n.kennzeichen : n).match(/[a-z]{3,}/g) || []) if ((!KEIN_NAME.has(w) || (w === "max" && marke === "qp")) && !m.has(w)) m.set(w, marke);
  NAMEN.set(woerter, m); return m;
}
/** Der Satz als Wörter, mit Marken. Zwei gleiche Marken nebeneinander sind eine (« Dario Beispiel »). */
export function worte(text, woerter = null) {
  const namen = namenKarte(woerter), aus = [];
  const t = platt(text).replace(/\b\d{1,2}[:.]\d{2}\s*(?:uhr)?\b(?![.\d])/g, " quu ").replace(/\b\d{1,2}\.\s?\d{1,2}\.(?:\s?\d{2,4})?/g, " qdd ").replace(/\ba-\d+\b/g, " qaa ").replace(/\b[a-z]{1,3}[- ][a-z]{1,2} \d{2,4}\b/g, " qf ");
  for (let w of t.match(/[a-z]+|\d+|€|\?/g) || []) {
    if (w === "€") w = "euro"; else if (/^\d/.test(w)) w = "qn"; else if (w === "ein" || w === "?") { /* bleibt */ } else if (ORDNUNG.test(w)) w = "qdd"; else if (ZAHL.test(w)) w = "qn"; else if (TAGE.test(w) && w.length > 2) w = "qt"; else if (MONATE.test(w)) w = "qmm";
    else if (namen) { const n = namen.get(w) || (w.length > 4 && w.endsWith("s") ? namen.get(w.slice(0, -1)) : null); if (n) w = n; }
    if (w[0] === "q" && aus.at(-1) === w) continue; aus.push(w);
  }
  return aus.slice(0, 48);
}
const streuIn = (s, eimer) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; return (h >>> 0) % eimer; };
/** Dieselben Laute : « isch/ist », « tsch/dsch », « wat/was » fallen nah zusammen. */
const laut = (w) => w.replace(/sch/g, "s").replace(/ck|gg/g, "k").replace(/[pb]f/g, "f").replace(/dt|th/g, "t").replace(/d/g, "t").replace(/b/g, "p").replace(/g/g, "k").replace(/v/g, "f").replace(/z/g, "s").replace(/ie|ih/g, "i").replace(/ei|ey|ai/g, "e").replace(/oa|ao/g, "a").replace(/([a-z])\1+/g, "$1").replace(/(?:en|er|e|a|n)$/, "");
/** @returns Int32Array der Eimer (ohne Doppelte). `eimer` : so viele, wie die Gewichte haben. */
export function merkmale(ws, eimer = EIMER) {
  const s = new Set(), W = ws.length, streu = (x) => streuIn(x, eimer);
  for (let i = 0; i < W; i++) {
    const w = ws[i]; s.add(streu(`w ${w}`)); if (i + 1 < W) s.add(streu(`b ${w} ${ws[i + 1]}`)); if (i + 2 < W) s.add(streu(`s ${w} ${ws[i + 2]}`));
    if (i === 0) s.add(streu(`a ${w}`)); if (w[0] === "q" && w.length <= 3) continue;
    if (w.length > 3) { s.add(streu(`l ${laut(w)}`)); s.add(streu(`5 ${w.slice(0, 5)}`)); const r = `<${w}>`; for (let n = 3; n <= 5; n++) for (let k = 0; k + n <= r.length; k++) s.add(streu(`c ${r.slice(k, k + n)}`)); }
  }
  return Int32Array.from(s);
}
