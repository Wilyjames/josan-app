import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
// 10.09.2026 : l'arbre de travail Windows porte des CRLF (core.autocrlf) ; le
// bloc mobile se cherche sur des `\n` nus, on normalise avant de lire.
const styles = readFileSync(new URL("../../../styles.js", import.meta.url), "utf8").replace(/\r\n/g, "\n");

// 12.11.2026 (A.u-app3, material-4) : la cascade lit TOUTES les semaines (`stornoMatAlle`), l'onglet Woche la sienne.
const start = app.indexOf('{stornoMatAlle.length>0&&(()=>{');
const end = app.indexOf("{matVorschau&&", start);
const warning = start >= 0 && end > start ? app.slice(start, end) : "";

describe("Material · Bestand & Radar · avertissement mobile", () => {
  it("rend chaque position annulée avec une structure dédiée", () => {
    expect(warning).toContain('className="warn-gross mat-storno-warn"');
    expect(warning).toContain('className="mat-storno-row"');
    expect(warning).toContain('className="b mat-storno-name"');
    expect(warning).toContain('className="mono mat-storno-menge"');
    expect(warning).toContain('className="fns mat-storno-meta"');
    expect(warning).not.toContain('className="drow" style={{background:"transparent",padding:"2px 0"}}');
  });

  it("ne comprime plus le chantier en colonne de caractères sur téléphone", () => {
    expect(styles).toMatch(/\.mat-storno-row\{[^}]*display:grid[^}]*grid-template-columns:minmax\(140px,1fr\)/);
    const mobile = styles.match(/@media\(max-width:620px\)\{\n {2}\.mat-storno-warn[\s\S]*?\n\}/)?.[0] || "";
    expect(mobile).toContain(".mat-storno-row{grid-template-columns:minmax(0,1fr) max-content");
    expect(mobile).toContain(".mat-storno-meta{grid-column:1/-1");
    expect(mobile).toContain(".mat-storno-row>.linkbtn{grid-column:2;min-height:44px");
  });
});
