// T38 R9-c (12.11, A.chef-uniques porte le patch de M2.fautes-serveur) — Wochenbilanz,
// bloc « OHNE RE », bouton ⑦ « RE setzen ✓ » : sous db:pflichten = "ein", un jour sans
// LN est grisé et dit pourquoi (reOhneLnGrund) ; AUS = le bouton d'aujourd'hui.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const APP = fs.readFileSync(path.resolve(__dirname, "../../legacy/App.jsx"), "utf8");

describe("T38 R9-c · RE setzen ✓ regarde le LN", () => {
  it("① App.jsx importe reOhneLnGrund depuis modules/ln/rechnungLnPflicht.js", () => {
    expect(APP).toMatch(/import \{ reOhneLnGrund \} from "\.\.\/modules\/ln\/rechnungLnPflicht\.js";/);
  });
  it("② le bouton ⑦ est grisé par reOhneLnGrund(b) et en donne le motif", () => {
    const i = APP.indexOf("{/* BOUTON ⑦ */}");
    expect(i).toBeGreaterThan(0);
    const knopf = APP.slice(i, APP.indexOf("</button>", i));
    expect(knopf).toContain('onClick={()=>setFlag(b,"re",true)}');
    expect(knopf).toMatch(/disabled=\{nurLesen\|\|!!reOhneLnGrund\(b\)\}/);
    expect(knopf).toMatch(/reOhneLnGrund\(b\)\?tt\(reOhneLnGrund\(b\)\):undefined/);
  });
});
