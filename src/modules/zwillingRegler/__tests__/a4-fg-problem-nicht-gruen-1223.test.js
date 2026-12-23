// A4 (23.12.2026) : un covoiturage au statut « Problem » dans les 14 jours → jamais « Alle Fahrgemeinschaften passen ».
import { describe, it, expect } from "vitest";
import { fahrgemeinschaftBefund } from "../verhalten/fahrgemeinschaftZwilling.js";
const fg = (status, datum = "2026-12-23") => ({ id: "f1", datum, baustelle: "Übungsbau", status, fahrer: { maId: "a", name: "Anna Übung" }, mitfahrer: [] });
const b = (l) => fahrgemeinschaftBefund({ weeks: null, fahrgemeinschaften: l, vorschlaege: [], heute: "2026-12-23" });
describe("Fahrgemeinschaft-Zwilling : problème ouvert", () => {
  it("Problem → une ligne orange et un titre vrai", () => {
    const x = b([fg("Problem")]);
    expect(x.ruhig).toBe(false);
    expect(x.titel).toBe("1 Fahrgemeinschaft hat ein offenes Problem");
    expect(x.zeilen).toHaveLength(1);
    expect(x.zeilen[0]).toMatchObject({ klein: "Problem offen", ton: "orange", wer: "Übungsbau", was: "Fahrer Anna Übung" });
  });
  it("Bestätigt, ou Problem hors de la fenêtre → calme comme avant", () => {
    expect(b([fg("Bestätigt")]).ruhig).toBe(true);
    expect(b([fg("Problem", "2026-12-01")]).ruhig).toBe(true);
  });
});
