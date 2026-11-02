// ============================================================
//  R3.5.5 · EXT-27 · P18 (Audit 26.10, 28.10.2026) — DIE CSS-KOMMENTARE
//  BLEIBEN IM DEPOT, NICHT IM PAKET.
//  Gemessen (src/styles.js @ 8b5fefa15, AST) : ≈ 579 KB Kommentare in den
//  CSS-Template-Strings (Audit : 578 147 o) — der Minifier lässt String-
//  Inhalt stehen ; `geteilt-*.js` lädt sie schon auf der Login-Maske. Die Kommentare sind Wortlaut-Belege und
//  bleiben in der Quelle (zeilenneutral) ; nur der BUILD nimmt sie heraus.
//  Per AST : nur VOLLSTÄNDIGE /* … */ innerhalb EINES Template-Teils ; ein
//  offener Kommentar über ein ${…} hinweg bleibt, wie er ist ; JS-Strings,
//  Regex und alles außerhalb von Template-Strings werden nie angefasst.
//  Banc : src/__tests__/r355-css-kommentare-build.test.js
// ============================================================
import { parseAst } from "vite";

const KOMMENTAR = /\/\*[\s\S]*?\*\//g;

function templateTeile(knoten, aus) {
  if (!knoten || typeof knoten !== "object") return aus;
  if (Array.isArray(knoten)) { for (const k of knoten) templateTeile(k, aus); return aus; }
  if (knoten.type === "TemplateElement") aus.push(knoten);
  for (const [k, v] of Object.entries(knoten)) if (k !== "parent" && v && typeof v === "object") templateTeile(v, aus);
  return aus;
}

/** → { code, entfernt } ; `entfernt` = entfernte Zeichen. */
export function cssKommentareEntfernen(code) {
  const teile = templateTeile(parseAst(code), []).sort((a, b) => b.start - a.start);
  let aus = code; let entfernt = 0;
  for (const t of teile) {
    const roh = code.slice(t.start, t.end);
    if (!roh.includes("/*")) continue;
    const neu = roh.replace(KOMMENTAR, "");
    // Ein offenes /* (Kommentar über ${…} hinweg) : der Teil bleibt. Ein übrig gebliebenes */ ist CSS-Text :
    // CSS-Kommentare schachteln nicht, der Browser schließt beim ERSTEN */ — genau wie dieser Ausdruck.
    if (neu.includes("/*")) continue;
    entfernt += roh.length - neu.length;
    aus = aus.slice(0, t.start) + neu + aus.slice(t.end);
  }
  return { code: aus, entfernt };
}

// R3.5.5 · EXT-27 · P18-Zusatz (Koordinator #20 6479380000) — DER LEERRAUM.
// Je Template-Teil, NACH den Kommentaren : jede Folge von Leerraum wird EIN
// Leerzeichen ; neben { } ; fällt es ganz weg. Nie angefasst : "…", '…',
// url(…) ; neben , : + > ~ ( ) bleibt der Leerraum (`a :hover`, calc(1px + 2px)).
// Ein Teil mit offenem Anführungszeichen oder url( bleibt, wie er ist. Die
// Ränder eines Teils (vor/nach ${…}) behalten ihr eines Leerzeichen.
const LEER = /\s/;
const WEG_NEBEN = new Set(["{", "}", ";"]);
export function cssLeerraumTeil(roh) {
  let aus = ""; let i = 0;
  while (i < roh.length) {
    const c = roh[i];
    if (c === '"' || c === "'") {
      let e = i + 1;
      while (e < roh.length && roh[e] !== c && roh[e] !== "\n") e += roh[e] === "\\" ? 2 : 1;
      if (e >= roh.length || roh[e] !== c) return roh;
      aus += roh.slice(i, e + 1); i = e + 1; continue;
    }
    if (/^url\(/i.test(roh.slice(i, i + 4))) {
      const e = roh.indexOf(")", i);
      if (e < 0) return roh;
      aus += roh.slice(i, e + 1); i = e + 1; continue;
    }
    if (LEER.test(c)) {
      let e = i; while (e < roh.length && LEER.test(roh[e])) e++;
      const vor = aus[aus.length - 1]; const nach = roh[e];
      const rand = i === 0 || e >= roh.length;
      if (rand || !(WEG_NEBEN.has(vor) || WEG_NEBEN.has(nach))) aus += " ";
      i = e; continue;
    }
    aus += c; i++;
  }
  return aus;
}

/** → { code, entfernt } : der Leerraum aller Template-Teile (nach `cssKommentareEntfernen`). */
export function cssLeerraumKuerzen(code) {
  const teile = templateTeile(parseAst(code), []).sort((a, b) => b.start - a.start);
  let aus = code; let entfernt = 0;
  for (const t of teile) {
    const roh = code.slice(t.start, t.end);
    if (roh.includes("/*") || roh.includes("\\")) continue;   // ein offener Kommentar, ein Escape : der Teil bleibt
    const neu = cssLeerraumTeil(roh);
    if (neu === roh) continue;
    entfernt += roh.length - neu.length;
    aus = aus.slice(0, t.start) + neu + aus.slice(t.end);
  }
  return { code: aus, entfernt };
}

/** Vite : nur im Build, nur src/styles.js und src/styles/*.js (tablet.js … per ${…} eingefügt). */
export function cssKommentarePlugin() {
  return {
    name: "josan-css-kommentare",
    apply: "build",
    transform(code, id) {
      if (!/\/src\/styles(\.js|\/[^/]+\.js)$/.test(id.split("?")[0].split("\\").join("/"))) return null;
      const k = cssKommentareEntfernen(code);
      const l = cssLeerraumKuerzen(k.code);
      return k.entfernt + l.entfernt ? { code: l.code, map: null } : null;
    },
  };
}
