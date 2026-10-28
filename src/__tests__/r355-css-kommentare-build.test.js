// ============================================================
//  R3.5.5 · EXT-27 · P18 (Audit 26.10, 28.10.2026) — DIE CSS-KOMMENTARE GEHEN
//  NICHT MEHR MIT AUFS TELEFON.
//  Gemessen (src/styles.js @ 8b5fefa15, AST) : ≈ 579 KB Kommentare in den
//  CSS-Template-Strings (Audit : 578 147 o) — der Minifier lässt String-Inhalt
//  stehen ; `geteilt-*.js` lädt schon auf der Login-Maske. styles.js selbst bleibt (zeilenneutral, die
//  Kommentare sind Wortlaut-Belege) ; der BUILD entfernt sie.
//   ① vollständige /* … */ in Template-Strings fallen weg, sonst nichts :
//     JS-Strings wie "image/*" und Regex bleiben unberührt ;
//   ② ein Kommentar über ein ${…} hinweg : der Teil bleibt unverändert ;
//   ③ an src/styles.js selbst : der ausgewertete `css`-String ist danach
//     GLEICH dem Original ohne seine Kommentare (CSS-bewusst gezählt, Strings
//     in Anführungszeichen geschützt) — und um > 500 KB kürzer ;
//   ④ vite.config.js hängt das Plugin für den Build an styles.js.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { cssKommentareEntfernen } from "../../scripts/lib/css-kommentare.mjs";

/** CSS-bewusst : Kommentare außerhalb von "…"/'…' entfernen. */
function cssOhneKommentare(s) {
  let aus = ""; let i = 0; let q = null;
  while (i < s.length) {
    const c = s[i];
    if (q) { aus += c; if (c === "\\") { aus += s[i + 1] || ""; i += 2; continue; } if (c === q || c === "\n") q = null; i++; continue; }
    if (c === '"' || c === "'") { q = c; aus += c; i++; continue; }
    if (c === "/" && s[i + 1] === "*") { const e = s.indexOf("*/", i + 2); i = e < 0 ? s.length : e + 2; continue; }
    aus += c; i++;
  }
  return aus;
}

describe("R3.5.5 · P18 : CSS-Kommentare beim Build entfernt", () => {
  it("① nur in Template-Strings ; JS-Strings und Regex bleiben", () => {
    const ein = 'const a = "image/*"; const r = /a\\/*b/; export const css = `.x{color:red}/* weg */.y{top:0}`; const t = `kein ${a} /* weg2 */ ende`;';
    const { code, entfernt } = cssKommentareEntfernen(ein);
    expect(code).toContain('"image/*"');
    expect(code).toContain("/a\\/*b/");
    expect(code).toContain("`.x{color:red}.y{top:0}`");
    expect(code).toContain("`kein ${a}  ende`");
    expect(entfernt).toBe("/* weg */".length + "/* weg2 */".length);
  });

  it("② über ${…} hinweg : unverändert", () => {
    const ein = "export const css = `.a{} /* offen ${x} zu */ .b{}`;";
    expect(cssKommentareEntfernen(ein).code).toBe(ein);
  });

  it("③ src/styles.js und src/styles/*.js : derselbe CSS ohne Kommentare, > 500 KB kürzer", async () => {
    const lade = async (rel) => {
      const pfad = path.join(process.cwd(), rel);
      const { code, entfernt } = cssKommentareEntfernen(fs.readFileSync(pfad, "utf8"));
      const tmp = pfad.replace(/\.js$/, ".r355.tmp.js");
      fs.writeFileSync(tmp, code);
      try { return { entfernt, original: await import(pfad), ohne: await import(tmp + "?t=" + Date.now()) }; } finally { fs.unlinkSync(tmp); }
    };
    const st = await lade("src/styles.js");
    expect(st.entfernt).toBeGreaterThan(500_000);
    expect(st.ohne.css.length).toBeLessThan(st.original.css.length - 500_000);
    // gleich bis auf Kommentare (CSS-Semantik) ; übrig nur, was src/styles/*.js per ${…} beisteuert (unten einzeln)
    expect(cssOhneKommentare(st.ohne.css)).toBe(cssOhneKommentare(st.original.css));
    for (const k of Object.keys(st.original)) if (k !== "css") expect(JSON.stringify(st.ohne[k]), k).toBe(JSON.stringify(st.original[k]));
    let rest = 0;
    for (const f of fs.readdirSync(path.join(process.cwd(), "src/styles")).filter((x) => /^[^.]+\.js$/.test(x))) {
      const t = await lade("src/styles/" + f);
      for (const [k, v] of Object.entries(t.original)) {
        if (typeof v === "string") { expect(t.ohne[k], f + "#" + k).toBe(cssOhneKommentare(v)); rest += v.length - cssOhneKommentare(v).length; }
        else expect(JSON.stringify(t.ohne[k]), f + "#" + k).toBe(JSON.stringify(v));
      }
    }
    expect(st.ohne.css.length - cssOhneKommentare(st.ohne.css).length).toBeLessThanOrEqual(rest);
  }, 60000);

  it("④ vite.config.js : Plugin für den Build, nur styles.js", () => {
    const V = fs.readFileSync(path.join(process.cwd(), "vite.config.js"), "utf8");
    expect(V).toMatch(/import \{ cssKommentarePlugin \} from '\.\/scripts\/lib\/css-kommentare\.mjs'/);
    expect(V).toMatch(/plugins: \[react\(\), cssKommentarePlugin\(\)\]/);
    const SRC = fs.readFileSync(path.join(process.cwd(), "scripts/lib/css-kommentare.mjs"), "utf8");
    expect(SRC).toMatch(/apply: "build"/);
    expect(SRC).toContain("\\/src\\/styles(\\.js|\\/[^/]+\\.js)$");
  });
});
