// ============================================================
//  DER NAME, NUR ÄHNLICH GEHÖRT (FONCTIONS-2, 26.12.2026 ; Schlüssel `josan:ohr_leser_1226`, aus = alles wie heute).
//  Der Server kennt die Namen des Plans nicht und schreibt nach dem Klang : « Eine Zandmark ist krank bis Freitag ». Bisher suchte Wily dann den nächsten fertigen Satz (« Enno Sandmark ist krank ») und verlor das Ende.
//  Hier bleibt der gehörte Satz, und nur die Stellen, die wie ein Name oder ein Wort dieses Hauses klingen, werden ersetzt (gemeint, ohrSuche1225.js). Wily setzt den Namen nie still ein : er steht als Frage zum Antippen.
//  Kein Name verlässt das Gerät. PUR.
// ============================================================
import { gemeint, klangVon, klangWeit, modellBauen } from "./ohrSuche1225.js";

export const NAH = Object.freeze({ VERTRAUT: 0.7, STATT: 0.75, JE_WORT: 6, KLANG: 0.4, BLIND: 0.3, ECHT: 0.15, GLEICH: 0.08 });
/** haus : ohrHaus(namen) ; worte : die Wörter, die dieses Gerät kennt (Set) oder null. */
export function namenModell(haus, worte = null) {
  const klassen = new Map(haus.klassen); const m = modellBauen(haus.saetze, worte ? [...worte].sort() : [], klassen); return { klassen, m, blind: !worte, kennt: (w) => m.kennt(w) || (!!worte && worte.has(w)) };
}
const namenVon = (klassen) => (t) => t.split(" ").filter((x) => klassen.has(x)).join(" ");
/** Wie weit klingt der Name `n` (Wörter) von der ähnlichsten Stelle in `w` ? 9 : gar nicht. Lauter echte Wörter (« noch », « frei ») sind kein verhörter Name, außer sie klingen fast gleich. */
function abstand(n, w, { klassen, kennt, blind }, G) {
  const k = (l) => l.map(klangVon).join(""), kn = k(n), grenze = blind ? G.BLIND : G.KLANG; let best = 9;
  for (let i = 0; i < w.length; i++) for (let j = i + 1; j <= Math.min(w.length, i + 4); j++) { const f = w.slice(i, j), kf = k(f), g = Math.max(kn.length, kf.length), d = klangWeit(kn, kf, grenze * g) / g; if (d < best && d <= (f.every((x) => kennt(x) && !klassen.has(x)) ? G.ECHT : grenze)) best = d; }
  return best;
}
/** Die Namen eines Satzes, jeder als Wortfolge. */
const laeufe = (t, klassen) => { const aus = []; let l = []; for (const x of [...t.split(" "), ""]) { if (klassen.has(x)) l.push(x); else if (l.length) { aus.push(l); l = []; } } return aus; };
/** satz : klein, ohne Satzzeichen → der gemeinte Satz mit einem Namen dieses Hauses ; dazu ein zweiter, wenn ein anderer Name fast gleich klingt (Mario, Dario). Sonst nichts. */
export function namenNah(satz, modell, G = NAH) {
  const { klassen, m } = modell, w = satz.split(" ").filter(Boolean); if (w.length < 3 || w.length > 16) return [];
  const stimmt = (t) => { const l = laeufe(t, klassen); return l.length > 0 && l.every((n) => abstand(n, w, modell, G) < 9); }, a = gemeint([{ text: satz, laut: 0 }], m).find((x) => stimmt(x.text));
  if (!a || a.punkte < -G.JE_WORT * a.text.split(" ").length || m.vertraut(a.text) < G.VERTRAUT) return [];
  for (const [n, ...mehr] of laeufe(a.text, klassen)) { if (mehr.length) continue; const d = abstand([n], w, modell, G); if (!d) continue; let b = null, bd = d + G.GLEICH; for (const [x, art] of klassen) if (x !== n && art === klassen.get(n)) { const y = abstand([x], w, modell, G); if (y < bd) { b = x; bd = y; } } if (b) return [a.text, a.text.split(" ").map((x) => (x === n ? b : x)).join(" ")]; }
  return [a.text];
}
/** u : das Urteil beider Ohren (fernSatz1225.js) → dasselbe, oder die Frage mit dem richtigen Namen vorn. text : wie der Server ihn schrieb ; klein : derselbe, klein und ohne Satzzeichen. */
export function namenFragen(u, { text, klein, modell, unsicher }) {
  if (u.vomGeraet || u.art === "leer" || (u.art === "gut" && !(unsicher && u.server))) return u;
  const l = namenNah(klein, modell), a = l[0]; if (!a || a === klein) return u;
  //  Statt eines fertigen Satzes nur, was hier fast so gesagt wird ; stand der Name schon richtig da, ist nichts zu fragen.
  if (u.art === "frage") { if (modell.m.vertraut(a) < NAH.STATT) return u; const zwei = l[1] || u.meinst.find((x) => x !== a) || text; return { ...u, meinst: [a, zwei], gehoert: zwei === text, schlecht: u.schlecht === true }; }
  if (u.art === "gut") { const n = namenVon(modell.klassen); if (n(a) === n(klein)) return u; }
  return { art: "frage", meinst: l[1] ? l : [a, text], gehoert: !l[1], schlecht: u.art === "schlecht" };
}
