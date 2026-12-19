// V2-MZ · garde B-A1 (relecture compte 2, PRÊTS 23:13 / 23:21) : « si mz/audit104.js passe la sortie brute de mzModell à
// ersterSchirm, même défaut B-A1 → poser datum (jour Berlin de frist) ». Vérifié sur la tête V2-MZ 6d32d6b8d7 : le défaut
// n'existe pas — mzModell pose `datum` sur chaque action (Lot C·B : v.datum, sinon tagVon(frist) = jour BERLIN), et
// ersterSchirm (ausV2) le lit comme échéance. Ce banc le verrouille, y compris à minuit (23:30 UTC = lendemain à Berlin).
import { describe, it, expect } from "vitest";
import { mzModell, kopieVerdikte, KOPIE_JETZT } from "../modell.js";
import { mzErster } from "../audit104.js";
import { tagVon } from "../../../kern/index.js";

const AN = () => true;
const LEER = { schritte: [], auftraege: [] };
const minute = (iso) => Date.parse(iso) / 60000;

describe("B-A1 · la sortie brute de mzModell porte le jour Berlin de son échéance", () => {
  it("chaque action V2 a `datum` = jour Berlin de `frist`, et le premier écran le reprend tel quel", () => {
    for (const p of ["teamleiter", "einsatzleiter", "chefin"]) {
      const m = mzModell({ profile: [p], verdikte: kopieVerdikte(), jetzt: KOPIE_JETZT, heute: "2026-12-14" });
      const alle = [...m.prioritaer, ...m.weitere];
      expect(alle.length, p).toBeGreaterThan(0);
      for (const a of alle) expect(a.datum, `${p} ${a.key}`).toBe(tagVon(a.frist));
      const z = mzErster({ m, daten: LEER, heute: "2026-12-14", gemeinsam: 0 }, AN);
      expect(z.schirm.prioritaer.map((x) => x.frist)).toEqual(alle.slice(0, z.schirm.prioritaer.length).map((a) => a.datum));
    }
  });

  it("minuit : sans `datum` dans le dossier, une échéance à 23:30 UTC est rangée au lendemain BERLIN (pas au jour UTC)", () => {
    const von = minute("2026-12-14T23:30:00Z");
    const vs = kopieVerdikte().map((v) => { const w = { ...v, segment: { ...(v.segment || {}), von } }; delete w.datum; return w; });
    const m = mzModell({ profile: ["einsatzleiter"], verdikte: vs, jetzt: von - 24 * 60, heute: "2026-12-14" });
    const alle = [...m.prioritaer, ...m.weitere];
    expect(alle.length).toBeGreaterThan(0);
    for (const a of alle) { expect(a.frist).toBe(von); expect(a.datum).toBe("2026-12-15"); }
    const z = mzErster({ m, daten: { schritte: [{ aufgabe_id: "s1", titel: "Schritt", frist: "2026-12-15" }], auftraege: [] }, heute: "2026-12-14", gemeinsam: 0 }, AN);
    expect(z.schirm.prioritaer.every((x) => x.frist === "2026-12-15")).toBe(true);
  });
});
