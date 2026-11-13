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
//   ⑤ (Zusatz, Koordinator #20 6479380000, 28.10.2026) der Leerraum : der
//     erzeugte CSS-Text nach Kommentaren UND Leerraum ist (a) Zeichen für
//     Zeichen der ohne Kommentare, wenn man allen Leerraum außerhalb von
//     Anführungszeichen streicht (nur Leerraum weg), (b) für lightningcss
//     dieselben Regeln in derselben Reihenfolge (minifiziert gleich) ;
//     geschützt : Strings, url(…), Leerraum neben , : + > ~ ( ) (nach Komma : lightningcss
//     hält in color-mix(… var() …) den Leerraum als Token — darum bleibt er).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import os from "node:os";
import { pathToFileURL } from "node:url";
import { cssKommentareEntfernen, cssLeerraumKuerzen, cssLeerraumTeil } from "../../scripts/lib/css-kommentare.mjs";
import { transform } from "lightningcss";
import { Buffer } from "node:buffer";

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


// 28.10.2026 (EXT-27) : die ausgewertete Kopie liegt NICHT mehr in src/ (parallel laufende Bänke, die src/ durchsuchen —
// gate-sweep —, fanden sie und lasen sie nach dem Löschen : ENOENT). Sie liegt im System-Temp ; ihre relativen
// Importe zeigen absolut auf die Originale.
function tmpKopie(pfad, code, marke) {
  const dir = path.dirname(pfad);
  const abs = code.replace(/(from\s+|import\()(["'])\.\/([^"']+)\2/g, (_, a, q, rel) => a + q + pathToFileURL(path.join(dir, rel)).href + q);
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "r355-css-")), path.basename(pfad).replace(/\.js$/, marke + ".js"));
  fs.writeFileSync(tmp, abs);
  return tmp;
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
      const tmp = tmpKopie(pfad, code, ".r355");
      try { return { entfernt, original: await import(pfad), ohne: await import(pathToFileURL(tmp).href + "?t=" + Date.now()) }; } finally { fs.rmSync(path.dirname(tmp), { recursive: true, force: true }); }
    };
    const st = await lade("src/styles.js");
    expect(st.entfernt).toBeGreaterThan(500_000);
    expect(st.ohne.css.length).toBeLessThan(st.original.css.length - 500_000);
    // gleich bis auf Kommentare (CSS-Semantik) ; übrig nur, was src/styles/*.js per ${…} beisteuert (unten einzeln)
    expect(cssOhneKommentare(st.ohne.css)).toBe(cssOhneKommentare(st.original.css));
    for (const k of Object.keys(st.original)) if (k !== "css") expect(JSON.stringify(st.ohne[k]), k).toBe(JSON.stringify(st.original[k]));
    // r363.6 · FEHLER 119 (31.10.2026) : eine Datei aus src/styles/ darf eine andere aus src/styles/ einbinden
    // (qualitaet.js ← ma-start.js, wochenplan.js ; Urteil K1-PRÜFER-R23 #43 6543071447 Punkt 3, GRÜN). Der Build
    // entfernt die Kommentare JEDER dieser Dateien (Filter des Plugins, ④) — also auch die der eingebundenen.
    // `lade` bindet die Geschwister im ORIGINAL ein : damit misst es nur die EIGENEN Kommentare einer Datei (rest).
    // `wieImBuild` bindet sie ohne Kommentare ein, wie der Build : DER Text muss gleich dem Original ohne alle
    // Kommentare sein. Kein Geschwister zählt doppelt in rest.
    const wieImBuild = async (f) => {
      const dir = path.join(process.cwd(), "src/styles");
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "r355-css-"));
      try {
        // 05.11.2026 · refonte (K3) : src/styles/refonte/ est un SOUS-DOSSIER branché par
        // qualitaet.js (« ./refonte/index.js ») ; le build en retire aussi les commentaires.
        // La copie descend donc dans les sous-dossiers, au même chemin relatif. Banc rouge
        // depuis 8a8b22ce2 (point d'accroche de la refonte), noté dans la passation à K3.
        const copier = (von, nach) => {
          for (const e of fs.readdirSync(von, { withFileTypes: true })) {
            if (e.isDirectory()) { fs.mkdirSync(path.join(nach, e.name)); copier(path.join(von, e.name), path.join(nach, e.name)); continue; }
            if (!/^[^.]+\.js$/.test(e.name)) continue;
            const { code } = cssKommentareEntfernen(fs.readFileSync(path.join(von, e.name), "utf8"));
            fs.writeFileSync(path.join(nach, e.name), code.replace(/(from\s+|import\()(["'])(\.\.\/[^"']+)\2/g, (_, a, q, rel) => a + q + pathToFileURL(path.join(von, rel)).href + q));
          }
        };
        copier(dir, tmp);
        return await import(pathToFileURL(path.join(tmp, f)).href + "?t=" + Date.now());
      } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
    };
    let rest = 0;
    // 05.11.2026 · refonte (K3) : les fichiers du sous-dossier src/styles/refonte/ comptent aussi
    // leurs propres commentaires (le build les retire comme les autres).
    const dateien = fs.readdirSync(path.join(process.cwd(), "src/styles"), { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? fs.readdirSync(path.join(process.cwd(), "src/styles", e.name)).filter((x) => /^[^.]+\.js$/.test(x)).map((x) => e.name + "/" + x)
        : (/^[^.]+\.js$/.test(e.name) ? [e.name] : []));
    for (const f of dateien) {
      const t = await lade("src/styles/" + f);
      const b = await wieImBuild(f);
      for (const [k, v] of Object.entries(t.original)) {
        if (typeof v === "string") { expect(b[k], f + "#" + k).toBe(cssOhneKommentare(v)); rest += v.length - t.ohne[k].length; }
        else expect(JSON.stringify(b[k]), f + "#" + k).toBe(JSON.stringify(v));
      }
    }
    expect(st.ohne.css.length - cssOhneKommentare(st.ohne.css).length).toBeLessThanOrEqual(rest);
  }, 60000);

  it("④ vite.config.js : Plugin für den Build, nur styles.js", () => {
    const V = fs.readFileSync(path.join(process.cwd(), "vite.config.js"), "utf8");
    expect(V).toMatch(/import \{ cssKommentarePlugin \} from '\.\/scripts\/lib\/css-kommentare\.mjs'/);
    expect(V).toMatch(/plugins: \[(?:bancOhneProd\(\), )?react\(\), cssKommentarePlugin\(\)\]/);
    const SRC = fs.readFileSync(path.join(process.cwd(), "scripts/lib/css-kommentare.mjs"), "utf8");
    expect(SRC).toMatch(/apply: "build"/);
    expect(SRC).toContain("\\/src\\/styles(\\.js|\\/[^/]+\\.js)$");
  });

  it("⑤ Leerraum : nur Leerraum weg, dieselben Regeln (lightningcss), Strings / url / Kombinatoren geschützt", async () => {
    expect(cssLeerraumTeil(".a {\n  color : red ;\n}\n\n.b ,\n .c{top:0}")).toBe(".a{color : red;}.b , .c{top:0}");
    expect(cssLeerraumTeil('a :hover{content:"  x  ";width:calc(1px + 2px)} .d > .e{background:url(a b.png)}')).toBe('a :hover{content:"  x  ";width:calc(1px + 2px)}.d > .e{background:url(a b.png)}');
    expect(cssLeerraumTeil(" .a { } ")).toBe(" .a{} ");
    expect(cssLeerraumTeil('.a{content:"offen}')).toBe('.a{content:"offen}');
    const ohneLeer = (s) => { let aus = ""; let q = null; for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { aus += c; if (c === "\\") { aus += s[++i] || ""; } else if (c === q) q = null; continue; } if (c === '"' || c === "'") { q = c; aus += c; continue; } if (!/\s/.test(c)) aus += c; } return aus; };
    const pfad = path.join(process.cwd(), "src/styles.js");
    const k = cssKommentareEntfernen(fs.readFileSync(pfad, "utf8"));
    const l = cssLeerraumKuerzen(k.code);
    expect(l.entfernt).toBeGreaterThan(15_000);   // gemessen 20 390 : styles.js ist schon dicht (34 KB Leerraum in allen Template-Teilen)
    const tmp = tmpKopie(pfad, l.code, ".r355l");
    let neu; try { neu = await import(pathToFileURL(tmp).href + "?t=" + Date.now()); } finally { fs.rmSync(path.dirname(tmp), { recursive: true, force: true }); }
    const original = await import(pfad);
    for (const key of Object.keys(original)) if (key !== "css") expect(JSON.stringify(neu[key]), key).toBe(JSON.stringify(original[key]));
    // src/styles/*.js gehen per ${…} ungekürzt (dort nur Kommentare) ein : verglichen wird styles.js mit seinen Einschüben, beide ohne Kommentare
    const ref = cssOhneKommentare(original.css); const gekuerzt = cssOhneKommentare(neu.css);
    expect(gekuerzt.length).toBeLessThan(ref.length - 15_000);
    expect(ohneLeer(gekuerzt)).toBe(ohneLeer(ref));
    const min = (c) => transform({ filename: "s.css", code: Buffer.from(c), minify: true, errorRecovery: true }).code.toString();
    const ma = min(gekuerzt), mb = min(ref);
    if (ma !== mb) { let i = 0; while (ma[i] === mb[i]) i++; console.log("DIFF", JSON.stringify(mb.slice(i - 120, i + 80)), "\n NEU", JSON.stringify(ma.slice(i - 120, i + 80))); }
    expect(ma === mb).toBe(true);
    console.log(`P18 Leerraum : ${l.entfernt} Zeichen weniger in styles.js (nach ${k.entfernt} Kommentarzeichen)`);
  }, 120000);
});
