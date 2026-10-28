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

/** Vite : nur im Build, nur src/styles.js und src/styles/*.js (tablet.js … per ${…} eingefügt). */
export function cssKommentarePlugin() {
  return {
    name: "josan-css-kommentare",
    apply: "build",
    transform(code, id) {
      if (!/\/src\/styles(\.js|\/[^/]+\.js)$/.test(id.split("?")[0].split("\\").join("/"))) return null;
      const { code: neu, entfernt } = cssKommentareEntfernen(code);
      return entfernt ? { code: neu, map: null } : null;
    },
  };
}
