// ============================================================
//  11.11.2026 — trois fautes mineures de la Fahrgemeinschaft :
//   P069-05 : « + Neue Fahrt » acceptait l'heure de départ « 25:99 », « 7:75 », « morgen früh » → « Abfahrt: Uhrzeit HH:MM » ;
//   P099-07 : « 1 Platz/Plätze frei » → « 1 Platz frei » / « 2 Plätze frei » ;
//   PR-dispo-c-04 : double clic « Speichern » (Fahrt bearbeiten) et « ↩ aussteigen » : un geste à la fois (einmal).
//  ROUGE avant, VERT après.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fahrtFehler } from "../../modules/fahrgemeinschaft/logic.js";
import { einmalSperre } from "../../modules/fahrgemeinschaft/fgTueren1111.js";

const src = readFileSync(new URL("../../modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx", import.meta.url), "utf8");
const basis = { datum: "2026-11-11", baustelle: "Bank A", fahrerName: "A" };

describe("P069-05 — l'heure de départ doit être une heure", () => {
  it("refusées : 25:99, 7:75, morgen früh", () => {
    for (const z of ["25:99", "7:75", "morgen früh", "24:00"]) expect(fahrtFehler({ ...basis, abfahrtZeit: z })).toBe("Abfahrt: Uhrzeit HH:MM");
  });
  it("permises : vide, 06:30, 7:05, 23:59", () => {
    for (const z of ["", "06:30", "7:05", "23:59", undefined]) expect(fahrtFehler({ ...basis, abfahrtZeit: z })).toBeNull();
  });
});

describe("P099-07 — singulier / pluriel", () => {
  it("la carte dit « Platz frei » pour 1, « Plätze frei » sinon", () => {
    expect(src).toContain('{freiePlaetze(f)} {tt(freiePlaetze(f) === 1 ? "Platz frei" : "Plätze frei")}</span>');
    expect(src).not.toContain("Platz/Plätze frei");
  });
});

describe("PR-dispo-c-04 — un geste à la fois", () => {
  it("Speichern et aussteigen passent par la serrure einmal", () => {
    expect(src).toContain('onClick={() => einmal("speichern:" + f.id, () => fahrtSpeichern(f))}');
    expect(src).toContain('onClick={() => einmal("aussteigen:" + f.id + ":" + (m.maId || m.name), async () => {');
  });
  it("la serrure : le second appel pendant le premier n'écrit pas", async () => {
    const einmal = einmalSperre(); let n = 0; let los;
    const warten = new Promise((r) => { los = r; });
    const a = einmal("speichern:x", async () => { n += 1; await warten; });
    const b = einmal("speichern:x", async () => { n += 1; });
    los(); await a; await b;
    expect(n).toBe(1);
  });
});
