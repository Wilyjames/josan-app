import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const styles = readFileSync(new URL("../../../styles.js", import.meta.url), "utf8");

const start = app.indexOf('{stornoMat.length>0&&(()=>{');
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
