import { describe, it, expect } from "vitest";
import { modell } from "../baustelle.js";
import { opt, vertragPruefen, obj, bed, gesten, ohneQuelle, HEUTE } from "./_welt.js";
const M = modell(opt({ ziel: "nord" }));
describe("UNE Baustelle, jour par jour", () => {
  it("ses Schichten, ses preuves et son matériel à leur jour ; équipe, lit, véhicule sur la semaine", () => {
    vertragPruefen(M); expect(M.titel).toBe("Gleis Nord");
    const art = (a) => M.objekte.filter((o) => o.art === a);
    expect(art("schicht")).toHaveLength(4); expect(art("beleg")).toHaveLength(2); expect(art("material")).toHaveLength(2); expect(art("person")).toHaveLength(2); expect(art("bett")).toHaveLength(1); expect(art("fahrzeug")).toHaveLength(1); expect(art("dokument")).toHaveLength(1);
    expect(M.antwort).toMatch(/^Nein: Doppelt eingeteilt: Bert Beispiel/);
  });
  it("le matériel non livré bloque sa ligne, pas les autres", () => {
    expect(obj(M, "material:0-3-0")).toMatchObject({ zustand: "offen", titel: "Warnleuchte, 12 Stück", grund: "Stand: nicht geliefert.", verantwortlich: "Material", frist: "17.12.2026" }); expect(gesten(obj(M, "material:0-3-0"))).toEqual(["material"]);
    expect(gesten(obj(M, "material:0-2-0"))).toEqual([]);
  });
  it("le lit s'arrête avant la dernière Schicht : on le dit, et la geste est de prolonger", () => {
    const b = obj(M, "bett:m1:2026-12-13"); expect(b).toMatchObject({ zustand: "offen", grund: "Kein Bett am 17.12.2026.", frist: "17.12.2026" }); expect(gesten(b)).toEqual(["bett"]);
  });
  it("Tagesberichte : comptés, jamais le statut du jour", () => { const d = obj(M, "tagesbericht:2026-12-14"); expect(bed(d, "eingetragen").name).toBe("Eingetragen: 1 von 2"); expect(d.zustand).toBe("offen"); });
  it("sans ziel : le tri des Baustellen ; sans Schicht : la phrase vraie", () => {
    expect(modell(opt()).ausgang.domaene).toBe("berichte"); expect(modell(opt({ ziel: "nord", kw: "2027-W05" })).leer).toBe("Keine Schicht in der KW 5.");
  });
  it("lectures tombées : lit et véhicule non lus ne deviennent pas « rien »", () => {
    ohneQuelle(modell, ["unterkunft", "fahrzeuge", "tagesberichte", "bestaetigungen"], { ziel: "nord" });
    void HEUTE;
  });
});
