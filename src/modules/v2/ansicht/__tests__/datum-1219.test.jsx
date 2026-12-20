// ============================================================
//  fix:v2_r2_datum_1219 (19.12.2026) — dates TT.MM.JJJJ à l'écran (Lage voll, Wochenplan réel, bande des sources).
//  ① AUS (absente, « aus », « AN », true, carte illisible) : datumDe rend la valeur ELLE-MÊME (texte, null, nombre, objet).
//  ② AN : toutes les dates ISO d'un texte → TT.MM.JJJJ ; le reste du texte inchangé ; non-texte inchangé.
//  ③ les trois écrans appellent datumDe au rendu (sources), et seulement là : le modèle ne change pas.
//  La preuve à l'écran est le banc recette/__tests__/css-verdict-r2-1219-chromium (format 0 avec la clé AN). UTC et Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2_DATUM, datumAn, datumDe } from "../datum1219.js";

const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");

describe("① AUS : la valeur elle-même", () => {
  const obj = { a: 1 };
  for (const [n, wert] of [["absente", undefined], ["aus", "aus"], ["AN", "AN"], ["true", true]]) {
    it(n, () => {
      karte(wert === undefined ? {} : { [V2_DATUM]: wert });
      expect(datumAn()).toBe(false);
      for (const x of ["2026-12-14 – 2026-12-20", "Stand: 2026-12-18", "", null, undefined, 7, obj]) expect(datumDe(x)).toBe(x);
    });
  }
  it("carte illisible", () => { schalterLeserSetzen(() => { throw new Error("kaputt"); }); expect(datumDe("2026-12-18")).toBe("2026-12-18"); });
});

describe("② AN", () => {
  it("toutes les dates ISO deviennent TT.MM.JJJJ, le reste ne bouge pas", () => {
    karte({ [V2_DATUM]: "an" });
    expect(datumDe("2026-12-14 – 2026-12-20")).toBe("14.12.2026 – 20.12.2026");
    expect(datumDe(" · 2026-12-14 – 2026-12-20")).toBe(" · 14.12.2026 – 20.12.2026");
    expect(datumDe("2026-12-18")).toBe("18.12.2026");
    expect(datumDe("nicht gelesen")).toBe("nicht gelesen");
    expect(datumDe("Mo 14.12., 22–6 Uhr")).toBe("Mo 14.12., 22–6 Uhr");
    expect(datumDe(null)).toBe(null);
    expect(datumDe(12026121)).toBe(12026121);
  });
});

describe("③ les écrans appellent datumDe au rendu", () => {
  it("V2LageVoll : Stand, Fenster, Stand Experte", () => {
    const s = lies("src/modules/v2/ansicht/lage/V2LageVoll.jsx");
    // fusion prod → essai (SELBST 19.12) : Stand et Stand Experte gardent aussi la clé de l'essai fix:lage_voll_datum_1219 — « {clé ? anzeigeDatum(x) : datumDe(x)} »
    expect(s).toMatch(/\{(?:schalterAn\("fix:lage_voll_datum_1219"\) \? anzeigeDatum\(q\.stand\) : )?datumDe\(q\.stand\)\}/); expect(s).toContain("{datumDe(ex.fenster)}"); expect(s).toMatch(/\{(?:schalterAn\("fix:lage_voll_datum_1219"\) \? anzeigeDatum\(ex\.stand\) : )?datumDe\(ex\.stand\)\}/);
  });
  it("EchtAnsicht : titre du Wochenplan réel", () => { expect(lies("src/modules/v2/anschluss/EchtAnsicht.jsx")).toContain("datumDe(`${d.von} – ${d.bis}`)"); });
  it("QuellenBand : von – bis", () => { expect(lies("src/modules/v2/anschluss/QuellenBand.jsx")).toContain("datumDe(` · ${q.von} – ${q.bis}`)"); });
  it("le modèle n'appelle pas datumDe", () => { expect(lies("src/modules/v2/ansicht/lage/modell.js")).not.toMatch(/datumDe|datum1219/); });
});
