import { describe, it, expect } from "vitest";
import { ohneFolgen } from "../planWirkung/ohneFolgen.js";

const leer = { stunden: [], arbzg: { neu: [], behoben: [] }, abdeckung: [], lv: { gelesen: true, zeilen: [] } };
const P = [{ id: "p1" }];
const f = (mehr) => ohneFolgen({ stand: {}, w: leer, projekte: P, nichtGelesen: false, ...mehr });

describe("Wirkung ohne Folgen : eine Zeile, nur wenn alles gelesen ist", () => {
  it("nichts betroffen, Projekte gelesen : eine Zeile", () => { expect(f()).toBe(true); });
  it("Projekte nicht gelesen (Zeichen, null oder leere Liste) : nie « keine Folgen »", () => {
    expect(f({ nichtGelesen: true })).toBe(false);
    expect(f({ projekte: null })).toBe(false);
    expect(f({ projekte: [] })).toBe(false);
  });
  it("eine Folge oder eine Rücknahme : das ganze Band", () => {
    expect(f({ stand: { rueckgaengig: true } })).toBe(false);
    expect(f({ w: { ...leer, stunden: [{}] } })).toBe(false);
    expect(f({ w: { ...leer, abdeckung: [{}] } })).toBe(false);
    expect(f({ w: { ...leer, arbzg: { neu: [{}], behoben: [] } } })).toBe(false);
    expect(f({ w: { ...leer, lv: { gelesen: true, zeilen: [{}] } } })).toBe(false);
  });
});
