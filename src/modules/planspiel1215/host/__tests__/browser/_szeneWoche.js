// ============================================================
//  PLANSPIEL · 19.12.2026 (COORD2 12:28Z) — LA SCÈNE DE BANC SANS woche.js. Greffon vite (enforce "pre", posé AVANT paieHorsScene
//  d'I163i/I170c) pour les bancs navigateur du Planspiel sous le surveillant de paie.
//  Sous la wache, src/lib/woche.js (paie) est remplacé par un module neutre : weekEinsaetze et geplanteSchicht y lèvent « appel de
//  paie », le Leitstand de la scène (?bau=1) ne rend plus aucune Schicht, donc 0 Baustelle (relevé PLANSPIEL 12:20Z : innen-browser
//  2/9, baustellen-browser 4/8, « expected 0 to be 23 »).
//  Ici, la scène livre ses semaines DÉJÀ DÉBALLÉES : chaque semaine inventée de browser/planspiel.jsx porte `__einsaetze` (la liste
//  des Schichten qu'elle a elle-même construites). Le module de banc qui prend la place de woche.js ne fait que RENDRE cette liste :
//    · weekEinsaetze(week)  → week.__einsaetze (sinon [])   ;   · geplanteSchicht(e) → e.__geplant !== false ;
//    · tout autre nom importé de woche.js (relevé par paieNamenVorab chez les APPELANTS) : l'attrape — appelée, elle lève.
//  woche.js n'est jamais résolu, lu ni chargé : la décision se prend à resolveId sur le CHEMIN (calcul de chaînes, aucun accès
//  disque). Hors de la scène (semaine sans __einsaetze) : [] — aucune Schicht inventée par le banc. Le vrai build n'est pas touché.
// ============================================================
import path from "node:path";
import process from "node:process";
import { paieZaehler } from "../../../../../__tests__/c2-vsk-1219/_paieHorsScene.js";

const WOCHE = "src/lib/woche.js";
const V = "\0szene-woche";
const posix = (p) => String(p || "").split("\\").join("/");
const SZENE = {
  weekEinsaetze: "(w) => (w && Array.isArray(w.__einsaetze) ? w.__einsaetze : [])",
  geplanteSchicht: "(e) => !!e && e.__geplant !== false",
};

function ziel(src, von) {
  if (!src || src.startsWith("\0") || !von || von.startsWith("\0")) return false;
  const s = posix(src).split("?")[0];
  let abs;
  if (s.startsWith(".")) abs = path.resolve(path.dirname(von), s);
  else if (s.startsWith("/")) abs = s;
  else if (s.startsWith("src/")) abs = path.resolve(process.cwd(), s);
  else return false;
  const rel = posix(path.relative(process.cwd(), abs));
  return rel === WOCHE || rel === WOCHE.slice(0, -3);
}

export const szeneZaehler = { ersetzt: 0 };
export const szeneWoche = {
  name: "szene-woche",
  enforce: "pre",
  resolveId(src, von) { if (!ziel(src, von)) return null; szeneZaehler.ersetzt++; return V; },
  load(id) {
    if (id !== V) return null;
    const namen = new Set([...(paieZaehler.namen.get(WOCHE) || []), ...Object.keys(SZENE)]);
    const z = ['const __A = (n) => { const f = function () { throw new Error("banc : appel de paie (src/lib/woche.js · " + n + ")"); }; f.toString = () => ""; f[Symbol.iterator] = function* () {}; return f; };'];
    for (const n of [...namen].sort()) {
      const w = SZENE[n] || `__A(${JSON.stringify(n)})`;
      z.push(n === "default" ? `export default ${w};` : `export const ${n} = ${w};`);
    }
    return { code: z.join("\n"), moduleType: "js" };
  },
};
export const szeneWocheText = () => `[szene-woche] woche.js remplacé ${szeneZaehler.ersetzt} fois (semaines déballées par la scène)`;
