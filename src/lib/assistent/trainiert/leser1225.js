// ============================================================
//  WILY LIEST MIT EINEM TRAINIERTEN LESER (MA-1, 25.12.2026, Schlüssel josan:wily_trainiert_1225). Kein Netz, keine bezahlte KI : die Gewichte liegen daneben (gewichte1225.js)
//  und kommen erst mit laden(). Er sagt nur, WAS gemeint ist (Klasse und Sicherheit) ; Namen, Tage und Zahlen kommen aus dem gesagten Satz (marken1225.js) ;
//  Rechte, Karten und « Ja » bleiben hinter ihm (src/modules/assistent/trainiert1225.js). Neu üben : node scripts/wily-trainiert-1225/ueben.mjs
// ============================================================
import { worte, merkmale } from "./merkmale1225.js"; import { marken, auftragSatz, frageZeigen, tafel, EHRLICH, xRuf } from "./marken1225.js"; import { GLEICH } from "./gleich1225.js";
export { tafel };
export const SCHWELLEN = Object.freeze({ gilt: 0.7, abstand: 0.3, knopf: 0.08, frag: 0.25 });
let M = null, S = null; const T = () => S || M;
const ausBase64 = (t) => { const b = atob(t), a = new Int8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i) << 24 >> 24; return a; };
export async function laden() { if (M) return M; const g = await import("./gewichte1225.js"); return (M = auspacken(g.default)); }
/** Nur für Prüfungen und Übungen. */
export const modellSetzen = (m) => { M = m; };
/** FONCTIONS-1 26.12 (josan:wily_satzleser_1226) : ist der Satzleser da (satzleser1226.js), liest er ; null : wieder der Leser von heute. */
export const satzleserSetzen = (s) => { S = s; };
export function auspacken(g) {
  const istMa = (k) => /^(?:ma[-_]|wetter$)/u.test(k), n = g.klassen.map((k) => k[0]);
  const E = ausBase64(g.e); return { dim: g.dim, eimer: E.length / g.dim, E, A: ausBase64(g.a), as: Float32Array.from(g.as), es: g.es, B: Float32Array.from(g.b), id: n, satz: g.klassen.map((k) => k[1] || ""), ma: n.map((_, i) => i).filter((i) => istMa(n[i]) || n[i] === "nix"), buero: n.map((_, i) => i).filter((i) => !istMa(n[i])) };
}
/** Klasse und Sicherheit, die beste zuerst. Zwillinge (gleich1225.js) zählen zusammen, die stärkere steht dafür. */
export function klassen(satz, { drole = null, woerter = null } = {}) {
  if (S) { try { return S.klassen(satz, { drole, woerter }); } catch { S = null; } }
  if (!M) return []; const f = merkmale(worte(satz, woerter), M.eimer); if (!f.length) return []; const { dim, E, A, as, es, B } = M, v = new Float32Array(dim), m = es * f.length ** -0.75;
  for (const x of f) { const o = x * dim; for (let k = 0; k < dim; k++) v[k] += E[o + k]; } for (let k = 0; k < dim; k++) v[k] *= m;
  const K = drole ? M.buero : M.ma, z = new Float32Array(K.length); let max = -1e9, s = 0; K.forEach((c, i) => { let p = 0; const o = c * dim; for (let k = 0; k < dim; k++) p += A[o + k] * v[k]; z[i] = p * as[c] + B[c]; if (z[i] > max) max = z[i]; });
  for (let i = 0; i < z.length; i++) { z[i] = Math.exp(z[i] - max); s += z[i]; }
  const l = K.map((c, i) => ({ id: M.id[c], c, sicher: z[i] / s })).sort((a, b) => b.sicher - a.sicher).slice(0, 10), aus = [];
  for (const x of l) { const y = aus.find((a) => GLEICH.some((g) => g.includes(a.id) && g.includes(x.id))); if (y) y.sicher += x.sicher; else aus.push({ ...x }); } return aus.sort((a, b) => b.sicher - a.sicher);
}
export const gleich = (a, b) => a === b || GLEICH.some((g) => g.includes(a) && g.includes(b));
const frage = (x, m, roh, drole) => { if (!drole) return { satz: frageZeigen(T().satz[x.c], { z: m.z }).replace(/ \([^)]*\)\?$/u, "?"), ...(x.id === "ma-f90" ? { ruf: `⇢ma-f90 ${roh}` } : {}) }; if (x.id === "frei-f7" && /telefon|handy|nummer/iu.test(roh)) return { satz: "Wer hat keine Telefonnummer?" }; return { satz: frageZeigen(T().satz[x.c], m), ruf: `⇢${x.id} ${roh}${m.zKlar ? ` ${m.zKlar}` : ""}` }; };
/** @returns [{ satz, sicher, art, ruf?, id }], höchstens drei. `satz` liest der Mensch ; `ruf` (bei Fragen) liest Wily : die Klasse und der gesagte Satz, damit nichts verloren geht. */
export function trainiert(satz, { drole = null, woerter = null, klar = null, dazu = null, zu = null } = {}) {
  const roh = String(satz == null ? "" : satz).trim(); if (!T() || roh.length < 3 || roh.length > 240) return []; const l = klassen(roh, { drole, woerter }); if (!l.length || l[0].id === "nix") return [];
  const m = marken(roh, woerter, klar), aus = [], c = dazu ? T().id.findIndex((i) => gleich(i, dazu)) : -1;
  // `dazu` (die Gegenprobe) : die Lesart der Regeln steht immer als dritte dabei
  const L = c >= 0 && !l.slice(0, 2).some((x) => gleich(x.id, dazu)) ? [...l.slice(0, 2), { id: T().id[c], c, sicher: Math.max(0.05, (l.find((x) => gleich(x.id, dazu)) || { sicher: 0 }).sicher) }] : l;
  for (const x of L) {
    if (x.id === "nix" || x.sicher < 0.04) continue;
    if (/^[a-z]+-f\d+$/u.test(x.id)) aus.push({ id: x.id, art: "frage", sicher: x.sicher, ...frage(x, m, roh, drole) });
    else if (EHRLICH.test(x.id)) { if (T().satz[x.c]) aus.push({ id: x.id, art: "frage", sicher: x.sicher, satz: frageZeigen(T().satz[x.c], m), ...(drole && x.id.startsWith("w:") ? { ruf: `⇢koo-f7 ${x.id.slice(2)}` } : drole && xRuf(x.id, roh) ? { ruf: xRuf(x.id, roh) } : {}) }); }
    else {
      // COORD 25.12 : die Karte liest den gesagten Satz selbst (« ⇢g:<Karte> … », handelnBuero.js) ; der saubere Satz oder der Titel ist nur, was der Mensch sieht
      /* K7 : `zu` kennt den ganzen Satz (amtZu1225.js), den liest die Karte sicherer als den gesagten */
      const ganz = zu && zu(x.id), s = ganz || auftragSatz(x.id, m), titel = (tafel().get(x.id) || {}).titel || T().satz[x.c], art = s && /\?$/u.test(s) ? "frage" : "auftrag", direkt = art === "auftrag" && /^(?:g:|ma_)/u.test(x.id);
      if (s || (direkt && titel)) aus.push({ id: x.id, art, sicher: x.sicher, satz: s || titel, titel, ...(direkt ? { ruf: `⇢g:${x.id.replace(/^g:/u, "")} ${ganz || roh}` } : {}) });
    }
    if (aus.length === 3) break;
  }
  // Ein gesagter Tag oder Name, der in der Lesart fehlt : sie gilt nie allein (« Silvester frei? » ist nicht « mein nächster freier Tag »)
  const zahlen = (t) => (String(t).match(/\d+/gu) || []).map(Number), fehlt = (x, w) => !!w && !x.ruf && x.id !== "ma_schein_da" && !x.satz.toLowerCase().includes(String(w).toLowerCase().split(" ").pop()); return aus.map((x) => ((fehlt(x, m.z) && !(!drole && x.art === "frage" && /^heute/iu.test(m.z))) || fehlt(x, m.p) || (!x.ruf && x.art === "auftrag" && zahlen(klar || roh).some((n) => !zahlen(x.satz).includes(n))) ? { ...x, verliert: true } : x));
}
