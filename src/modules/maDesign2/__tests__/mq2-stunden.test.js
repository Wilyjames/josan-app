// MA-DESIGN-2 · Stunden aus der Rohkonvertierung : keine erfundene Klasse,
// die Quelle jeder Zeile wie die Lohnabrechnung, die geliehene Ansicht liest
// kein Konto, und der alte Schirm bleibt als Rückfall angeschlossen.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zeile, MQ2_MANQUE_STUNDEN } from "../stunden/Stunden.jsx";
import { MQ2 } from "../index.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const klassen = (src) => new Set([...src.matchAll(/\bmx-[a-z0-9-]+/g)].map((m) => m[0]));
const tag = new Date(2026, 10, 2);
const e = (sp, extra = {}) => ({ id: "KW45_0_0_0", date: tag, baustelle: "Kaiserslautern Hbf", funktion: "100", von: "07:00", bis: "16:00", net: 510, wi: 0, block: 0, tag: 0, sp, ...extra });

describe("MA-DESIGN-2 · Stunden", () => {
  it("MA-DESIGN-2b : keine md-Klasse mehr ; jede mx-Klasse stammt aus der Rohkonvertierung oder der Palette", () => {
    const brut = klassen(lies("../stunden/StundenBrut.jsx"));
    const css = klassen(lies("../../../styles/ma-app.js"));
    for (const f of ["../stunden/Stunden.jsx", "../stunden/StundenBrut.jsx", "../Blatt.jsx"]) expect(lies(f)).not.toMatch(/["' ]md-[a-z]/);
    const fremd = [...klassen(lies("../stunden/Stunden.jsx")), ...klassen(lies("../Blatt.jsx"))].filter((k) => !brut.has(k) && !css.has(k));
    expect(fremd).toEqual([]);
  });
  it("die Pastille folgt der Lohnabrechnung : abgerechnet > Ist > Ist fehlt ; künftig = geplant", () => {
    expect(zeile(e({ echt: 540, von: "07:00", bis: "17:10", istZeit: true, abrechnung: { label: "LN" } }), "x").src).toBe("korr");
    expect(zeile(e({ echt: 510, von: "07:00", bis: "16:00", istZeit: true, abrechnung: null }), "x").src).toBe("ist");
    expect(zeile(e({ echt: 510, istZeit: false, abrechnung: null }), "x").src).toBe("plan");
    const g = zeile(e({ echt: 510 }, { geplant: true }), "2026-11-02");
    expect([g.src, g.today]).toEqual(["geplant", true]);
  });
  it("Schalter an, Lücken benannt, alter Schirm als Rückfall in App.jsx", () => {
    expect(MQ2.stunden).toBe(true);
    expect(MQ2_MANQUE_STUNDEN.length).toBeGreaterThan(0);
    const app = lies("../../../legacy/App.jsx");
    expect(app).toContain('{tab==="stunden"&&(MQ2.stunden?<Stunden data={data} name={name} befund={befund} onZuSchicht={zuSchichtImPlan}/>:<MaStunden data={data} name={name} befund={befund} onZuSchicht={zuSchichtImPlan}/>)}');
  });
  it("kein Konto, kein auth.uid() (geliehene Ansicht)", () => {
    for (const f of ["../stunden/Stunden.jsx", "../Blatt.jsx", "../index.js"]) expect(lies(f)).not.toMatch(/auth\.uid|supabase\.auth|getSession\(|getUser\(|useAuth\(|useAccount\(/);
  });
});
