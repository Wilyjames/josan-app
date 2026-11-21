// ============================================================
//  NUIT 21.11 · n°149 — « Wer hat nicht bestätigt » groupait par le NOM
//  (rueck.js:63, namensSchluessel) : deux homonymes = UNE ligne, une seule
//  relance, le numéro (telOf) et le maId (maIdOf, cloche « Bitte bestätigen »)
//  du PREMIER homonyme des Stammdaten pour les deux.
//  Sous ma:homonym_kein_namensrueckfall (AUS, clé existante, NE PAS l'allumer :
//  exception M3) : la ligne est l'homme (maId de la cellule), le numéro et le
//  maId viennent de SA fiche. Sans maId : le nom, comme hier.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { emptyBlock } from "../../lib/woche.js";
import { unbestaetigteZeilen } from "../../modules/bestaetigung/rueck.js";
import { A22_SCHALTER } from "../../modules/bestaetigung/homonymSchluessel.js";

const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function woche(zellen) {
  const b = emptyBlock(); b.titles[0] = "Kaiserslautern Hbf";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-19:00", kunde: "InfraGo" };
  for (const z of zellen) { const r = mkPers(); r.perDay[0] = { funktion: "100 SI", gemeldet: z.name, abgerechnet: "", auto: "", ...(z.maId ? { maId: z.maId } : {}) }; b.pers.push(r); }
  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b] };
}
const SD = { mitarbeiter: [
  { id: "m1", name: "Hans Müller", tel: "+49 111" },
  { id: "m2", name: "Hans Müller", tel: "+49 222" },
] };
const karte = (v) => _readFromFuerBank(v === undefined ? {} : { [A22_SCHALTER]: v });
const leer = new Map();
const zeilen = (w) => unbestaetigteZeilen(w, leer, { jetzt: new Date(2026, 6, 14) });
const lade = async () => { try { return await import("../../modules/bestaetigung/rueckMaId.js"); } catch { return null; } };

beforeEach(() => karte(undefined));

describe("n°149 · clé AN : deux homonymes = deux lignes, deux numéros, deux maId", () => {
  it("le board fait une ligne par homme (maId de la cellule), pas par nom", () => {
    karte("an");
    const z = zeilen(woche([{ name: "Hans Müller", maId: "m1" }, { name: "Hans Müller", maId: "m2" }]));
    expect(z).toHaveLength(2);
    expect(z.map((x) => x.maId).sort()).toEqual(["m1", "m2"]);
    expect(z.every((x) => x.gesamt === 1)).toBe(true);
  });
  it("telOf / maIdOf : le numéro et le maId de SA fiche, pas du premier homonyme", async () => {
    karte("an"); const m = await lade(); expect(m).not.toBeNull();
    expect(m.maVon(SD, "Hans Müller", "m2")).toMatchObject({ id: "m2", tel: "+49 222" });
    expect(m.maVon(SD, "Hans Müller", "m1")).toMatchObject({ id: "m1", tel: "+49 111" });
  });
  it("le Board passe le maId de la ligne à telOf, maIdOf et à la relance groupée", () => {
    const src = readFileSync("src/modules/bestaetigung/components/UnbestaetigtBoard.jsx", "utf8");
    expect(src).toMatch(/const telOf = \(n, id\) => \{ const m = maVon\(sd, n, id\);/);
    expect(src).toMatch(/const maIdOf = \(n, id\) => \{ const m = maVon\(sd, n, id\);/);
    expect((src.match(/telOf\(z\.name, z\.maId\)/g) || []).length).toBe(2);
    expect(src).toMatch(/zuErinnern\.forEach\(\(z\) => \{ const m = maVon\(sd, z\.name, z\.maId\);/);
  });
  it("une cellule sans maId retombe sur le nom (comme hier)", async () => {
    karte("an");
    const z = zeilen(woche([{ name: "Enno Sandmark" }, { name: "enno sandmark" }]));
    expect(z).toHaveLength(1); expect(z[0].gesamt).toBe(2);
    const m = await lade(); expect(m).not.toBeNull();
    expect(m.maVon(SD, "Hans Müller", "")).toMatchObject({ id: "m1" });
  });
});

describe("n°149 · témoin des cartes : tout sauf true = AUS = l'app d'hier (une ligne par nom)", () => {
  for (const v of [undefined, "", "aus", "ein", true, "AN"]) {
    it(`clé = ${JSON.stringify(v)} : une ligne pour les deux homonymes ; telOf/maIdOf par le nom`, async () => {
      karte(v);
      const z = zeilen(woche([{ name: "Hans Müller", maId: "m1" }, { name: "Hans Müller", maId: "m2" }]));
      expect(z).toHaveLength(1); expect(z[0].gesamt).toBe(2);
      const m = await lade();
      if (m) expect(m.maVon(SD, "Hans Müller", "m2")).toMatchObject({ id: "m1" });
    });
  }
});
