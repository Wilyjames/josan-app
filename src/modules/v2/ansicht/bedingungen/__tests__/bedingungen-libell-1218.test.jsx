// QUELLEN · LOT L4 — concept 10.2, libellé « Bedingungen » : « 107 Std. nach Ursache · Überschneidungen noch offen »,
// geste « Betroffene Schichten » ; total distinct dès qu'il est établi ; rien d'inventé ; clé AUS = octet.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { bedingungenLibell, verschiedeneStunden } from "../modell.js";
import { BedingungenLibell, bedingungenLibellDazu } from "../BedingungenLibell.jsx";
import { V2_BEDINGUNGEN_LIBELL_SCHALTER } from "../schalter.js";

afterEach(() => schalterLeserSetzen(null));
const B = (key, label, stunden, faelle, schichten) => ({ key, label, profil: key, faelle, stunden, einheit: stunden == null ? "Fälle" : "h", ...(schichten ? { schichten } : {}) });
// le cas chiffré du concept : 107 Std. par cause
const KONZEPT = [B("person_regel", "Person in Regel", 59, 6), B("unterkunft", "Unterkunft", 40, 3), B("material", "Material", 8, 1), B("kraftstoff", "Kraftstoff", null, 3), B("fahrt", "Fahrt", null, 0)];

describe("concept 10.2 — ligne Bedingungen", () => {
  it("« 107 Std. nach Ursache · Überschneidungen noch offen », geste « Betroffene Schichten »", () => {
    const l = bedingungenLibell(KONZEPT);
    expect(l.satz).toBe("107 Std. nach Ursache");
    expect(l.zahl).toBe("Überschneidungen noch offen");
    expect(l.aktion).toBe("Betroffene Schichten");
    expect(l.umfang).toBe("außerdem Kraftstoff: 3 Fälle");
    expect(l.ursachen.map((u) => u.key)).toEqual(["person_regel", "unterkunft", "material"]);
  });
  it("total distinct établi (cartes par Schicht) : la mention est remplacée", () => {
    const bed = [B("person_regel", "Person in Regel", 16, 2, { s1: 8, s2: 8 }), B("unterkunft", "Unterkunft", 16, 2, { s2: 8, s3: 8 })];
    const l = bedingungenLibell(bed);
    expect(l.satz).toBe("32 Std. nach Ursache");
    expect(l.zahl).toBe("24 Std. ohne Überschneidung · 8 Std. mehrfach gezählt");
    expect(verschiedeneStunden([{ a: 7.5 }, { a: 7.5, b: 2 }])).toEqual({ stunden: 9.5, schichten: 2 });
  });
  it("rien d'inventé : file pas lue, aucune heure liée, rien bloqué", () => {
    expect(bedingungenLibell(null).zahl).toBe("nicht gelesen");
    expect(bedingungenLibell([{ ...B("x", "X", null, null), ungelesen: true }]).satz).toBe("Bedingungen nicht gelesen");
    expect(bedingungenLibell([B("kraftstoff", "Kraftstoff", null, 2)]).zahl).toBe("nicht gemessen");
    const ruhig = bedingungenLibell([B("fahrt", "Fahrt", null, 0), { key: "system", label: "System", faelle: null, stunden: null, gemessen: false }]);
    expect(ruhig.satz).toBe("Keine Stunden durch Bedingungen blockiert");
    expect(ruhig.zahl).toBe("1 Bedingung nicht gemessen");
    expect(JSON.stringify(bedingungenLibell([]))).not.toMatch(/\b0 Std/);
  });
});

describe("écran et clé", () => {
  it("AUS : rien (la Lage d'hier, à l'octet) ; modèle pur sans paie", async () => {
    const { reinheit } = await import("../../../kern/__tests__/reinheit.js");
    expect(reinheit(path.resolve(__dirname, "../modell.js")).verboten).toEqual([]);
    schalterLeserSetzen(() => ({}));
    expect(bedingungenLibellDazu(KONZEPT)).toBe(null);
  });
  it("AN : la ligne et le geste ; pas encore monté (Leitstand.jsx figé par les gardes V2-RACCORD/V2-TERRAIN/zeit : BESOIN COORD)", () => {
    schalterLeserSetzen(() => ({ [V2_BEDINGUNGEN_LIBELL_SCHALTER]: "an" }));
    const html = r(h(BedingungenLibell, { bed: KONZEPT }));
    expect(html).toContain("107 Std. nach Ursache");
    expect(html).toContain("Überschneidungen noch offen");
    expect(html).toContain("Betroffene Schichten");
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/zwillingRegler/leitstand/Leitstand.jsx"), "utf8");
    expect(src).not.toContain("bedingungenLibellDazu");   // à monter après l'accord de COORD (une ligne complétée)
    for (const f of ["../BedingungenLibell.jsx", "../modell.js"]) {
      const s = fs.readFileSync(path.resolve(__dirname, f), "utf8");
      expect(s).not.toMatch(/<select/);
      expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
    }
  });
  it("fiche de clé avec **Profil** et Rückweg", () => {
    const f = fs.readFileSync(path.resolve(process.cwd(), "docs/schalter/concept-v2-bedingungen-libell-1218.md"), "utf8");
    expect(f).toMatch(/^\*\*Profil\*\* :/m);
    expect(f).toMatch(/Rückweg/);
  });
});
