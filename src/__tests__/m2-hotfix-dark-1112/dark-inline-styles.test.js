// ============================================================
//  12.11.2026 — M2.reste-partiel · HOTFIX MODE SOMBRE (demande du propriétaire)
//  Les 12 styles EN LIGNE à fond clair de l'audit sombre (reste-non-fait, bus …hlya),
//  plus forts que toute règle [data-theme=dark] de la feuille :
//   App.jsx (chips Σ h/W, ⏱, ★ ; wchip des jours fériés), MonatsAbschluss (3 wchips),
//   LeitstandAnfragen (3 notes #FFF6E9), OfflineLeiste (sicht-hinweis), DispoGruppeProfil (fond de l'avatar).
//  Correction : la couleur en dur devient un jeton de thème (var(--…)), EN REMPLACEMENT (App.jsx garde 22520 lignes).
//   ① CLAIR IDENTIQUE : chaque var(), résolue dans le bloc clair de src/styles.js (ou par son repli),
//     rend exactement la couleur d'avant ;
//   ② SOMBRE LISIBLE : avec un jeton existant, le fond résolu dans [data-theme=dark] est sombre et le
//     texte s'y lit (≥ 4,5:1) ;
//   ③ les 4 jetons neufs (--kf-hinweis-*, --feiertag-*) : définis seulement en sombre (src/styles/dunkel.js,
//     @media screen, hors impression) ; en clair, le repli var(--…, ancienne couleur) rend l'ancienne couleur.
//  ROUGE AVANT : ① et ② (les 12 lignes portent encore C.lineSoft, #FFF6E9, #F6EFDD, #fff).
//  Lecture statique des sources : AUCUN navigateur, AUCUN réseau.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css, C } from "../../styles.js";
import { DUNKEL_CSS } from "../../styles/dunkel.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const iHell = css.indexOf("--st-voll-tx:");
const iDunkel = css.indexOf("[data-theme=dark]{", iHell);
const HELL = css.slice(css.lastIndexOf("--grund:", iHell), iDunkel);
const DUNKEL = css.slice(iDunkel, css.indexOf("@media print", iDunkel)) + "\n" + ((/@media screen\{\[data-theme=dark\]\{([^}]*)\}\}/.exec(DUNKEL_CSS) || [])[1] || "").replace(/;?$/, ";");
const def = (block, name) => { const m = [...block.matchAll(new RegExp("--" + name + "\\s*:\\s*([^;]+);", "g"))]; return m.length ? m[m.length - 1][1].trim() : null; };
const aufloesen = (wert, block) => {
  const m = /^var\(--([a-z0-9-]+)(?:\s*,\s*([^)]+))?\)$/i.exec(String(wert).trim());
  if (!m) return String(wert).trim();
  const d = def(block, m[1]);
  return d != null ? d : (m[2] != null ? m[2].trim() : null);
};
const hex = (c) => { const h = String(c || "").replace("#", ""); const x = h.length === 3 ? h.split("").map((z) => z + z).join("") : h; return /^[0-9a-f]{6}$/i.test(x) ? x.toUpperCase() : null; };
const lum = (c) => { const x = hex(c); const k = [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2]; };
const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

// datei, ce qui identifie la ligne, combien de fois, l'ancien style (clair), le nouveau
const FAELLE = [
  { datei: "src/legacy/App.jsx", vorher: { bg: C.lineSoft, fg: C.green }, neu: 'style={{background:"var(--flaeche-tief)",color:AUSL_C[auslastungStufe(wh)]}}', fgNeu: "var(--st-ok)", n: 1, name: "App Σ h/W (AUSL_C.ok)" },
  { datei: "src/legacy/App.jsx", vorher: { bg: C.lineSoft, fg: C.red }, neu: 'style={{background:"var(--flaeche-tief)",color:"var(--st-gefahr)"}}>⏱', n: 1, name: "App ⏱" },
  { datei: "src/legacy/App.jsx", vorher: { bg: C.lineSoft, fg: C.amber }, neu: 'style={{background:"var(--flaeche-tief)",color:NOTE_C[st]}}', fgNeu: "var(--st-warn)", n: 1, name: "App ★ (NOTE_C.mittel)" },
  { datei: "src/legacy/App.jsx", vorher: { bg: "#F6EFDD", fg: "#6F5926" }, neu: 'className="wchip" style={{background:"var(--feiertag-fl, #F6EFDD)",color:"var(--feiertag-tx, #6F5926)",', n: 1, name: "App jours fériés", neuJeton: true },
  { datei: "src/modules/abschluss/components/MonatsAbschluss.jsx", vorher: { bg: C.lineSoft, fg: C.green }, neu: 'style={{ background: "var(--flaeche-tief)", color: "var(--st-ok)" }}', n: 2, name: "MonatsAbschluss geschlossen/bereit" },
  { datei: "src/modules/abschluss/components/MonatsAbschluss.jsx", vorher: { bg: C.lineSoft, fg: C.amber }, neu: 'style={{ background: "var(--flaeche-tief)", color: "var(--st-warn)" }}', n: 1, name: "MonatsAbschluss offen" },
  { datei: "src/modules/kraftstoff/components/LeitstandAnfragen.jsx", vorher: { bg: "#FFF6E9", fg: "#8A4B00" }, neu: 'style={{ background: "var(--kf-hinweis-fl, #FFF6E9)", color: "var(--kf-hinweis-tx, #8A4B00)" }}', n: 3, name: "LeitstandAnfragen notes", neuJeton: true },
  { datei: "src/components/OfflineLeiste.jsx", vorher: { bg: C.lineSoft, fg: null }, neu: 'style={premium ? undefined : { background: "var(--flaeche-tief)" }}', n: 1, name: "OfflineLeiste sicht-hinweis" },
  { datei: "src/modules/dispoteam/komm/DispoGruppeProfil.jsx", vorher: { bg: "#fff", fg: null }, neu: 'backgroundPosition: "center", backgroundColor: "var(--flaeche)" }}', n: 1, name: "DispoGruppeProfil fond de l'avatar" },
];
const werte = (f) => {
  const all = [...f.neu.matchAll(/(?:background(?:Color)?|color)\s*:\s*"([^"]+)"/g)].map((m) => m[1]);
  const bg = all[0]; const fg = f.fgNeu || (all.length > 1 ? all[1] : null);
  return { bg, fg };
};

describe("hotfix sombre — 12 styles en ligne", () => {
  it("⓪ la feuille a ses deux blocs de thème", () => {
    expect(def(HELL, "flaeche-tief")).toBe(C.lineSoft);
    expect(def(DUNKEL, "flaeche-tief")).toBe("#161C26");
  });

  it("① les 12 lignes portent un jeton à la place de la couleur en dur ; App.jsx garde 22520 lignes", () => {
    let total = 0;
    for (const f of FAELLE) { const n = lies(f.datei).split(f.neu).length - 1; expect(n, f.name).toBe(f.n); total += n; }
    expect(total).toBe(12);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    const app = lies("src/legacy/App.jsx");
    expect(app).toContain('const AUSL_C={ok:"var(--st-ok)",warn:"var(--st-warn)",over:"var(--st-gefahr)"};');
    expect(app).toContain('const NOTE_C={gut:"var(--st-ok)",mittel:"var(--st-warn)",schwach:"var(--st-gefahr)"};');
  });

  it("② CLAIR IDENTIQUE : chaque jeton rend, en clair, exactement la couleur d'avant", () => {
    for (const f of FAELLE) {
      const { bg, fg } = werte(f);
      expect(hex(aufloesen(bg, HELL)), f.name + " fond").toBe(hex(f.vorher.bg));
      if (f.vorher.fg) expect(hex(aufloesen(fg, HELL)), f.name + " texte").toBe(hex(f.vorher.fg));
    }
    // les deux tables de couleurs, valeur par valeur
    for (const [tok, alt] of [["st-ok", C.green], ["st-warn", C.amber], ["st-gefahr", C.red]]) expect(def(HELL, tok)).toBe(alt);
  });

  it("③ SOMBRE LISIBLE : les 12, fond sombre et texte ≥ 4,5:1 (jetons de styles.js et de dunkel.js)", () => {
    for (const f of FAELLE) {
      const { bg, fg } = werte(f);
      const b = aufloesen(bg, DUNKEL);
      expect(lum(b), f.name + " fond sombre " + b).toBeLessThan(0.05);
      if (f.vorher.fg) expect(kontrast(aufloesen(fg, DUNKEL), b), f.name).toBeGreaterThanOrEqual(4.5);
    }
    for (const tok of ["st-ok", "st-warn", "st-gefahr"]) expect(kontrast(def(DUNKEL, tok), def(DUNKEL, "flaeche-tief")), tok).toBeGreaterThanOrEqual(4.5);
  });

  it("④ jetons neufs : définis SEULEMENT en sombre (dunkel.js, hors impression) ; le clair passe par le repli", () => {
    expect(DUNKEL_CSS).toMatch(/@media screen\{\[data-theme=dark\]\{--kf-hinweis-fl:/);
    for (const f of FAELLE.filter((x) => x.neuJeton)) {
      const { bg, fg } = werte(f);
      const tb = /--([a-z0-9-]+)/.exec(bg)[1], tf = /--([a-z0-9-]+)/.exec(fg)[1];
      if (def(HELL, tb) != null) expect(hex(def(HELL, tb)), tb).toBe(hex(f.vorher.bg));
      if (def(HELL, tf) != null) expect(hex(def(HELL, tf)), tf).toBe(hex(f.vorher.fg));
      if (def(DUNKEL, tb) != null && def(DUNKEL, tf) != null) {
        expect(lum(def(DUNKEL, tb)), tb).toBeLessThan(0.05);
        expect(kontrast(def(DUNKEL, tf), def(DUNKEL, tb)), tf).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
