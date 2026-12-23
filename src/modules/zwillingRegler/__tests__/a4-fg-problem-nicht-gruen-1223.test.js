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
describe("Fahrgemeinschaft-Zwilling : la voiture du trajet", () => {
  const mit = { ...fg("Bestätigt"), fahrzeugId: "z" }, b2 = (fahrzeuge, f = mit) => fahrgemeinschaftBefund({ weeks: null, fahrgemeinschaften: [f], vorschlaege: [], heute: "2026-12-23", fahrzeuge });
  it("TÜV abgelaufen am Fahrtag → rot, jamais « Alle passen »", () => {
    const x = b2([{ id: "z", kennzeichen: "XX 1", tuevBis: "2026-12-17" }]);
    expect(x.ruhig).toBe(false); expect(x.zeilen[0]).toMatchObject({ klein: "Fahrzeug gesperrt", ton: "rot" }); expect(x.zeilen[0].grund).toMatch(/TÜV abgelaufen/);
    expect(b2([{ id: "z", tuevBis: "2028-01-01", status: "werkstatt" }]).ruhig).toBe(false);
    expect(b2([{ id: "autre", tuevBis: "2028-01-01" }]).zeilen[0].grund).toMatch(/existiert nicht mehr/);
  });
  it("TÜV gültig → calme ; Fuhrpark pas lu → calme, mais dit que le TÜV n'est pas contrôlé ; privé → rien à juger", () => {
    expect(b2([{ id: "z", tuevBis: "2028-01-01" }])).toMatchObject({ ruhig: true, ruhigText: "Alle Fahrgemeinschaften der nächsten 14 Tage passen zum aktuellen Plan" });
    for (const f of [null, []]) { const x = b2(f); expect(x.ruhigText).toMatch(/1 mit Firmenfahrzeug: TÜV hier nicht geprüft/); expect(x.ruhigOffen).toBe(true); }
    expect(b2(null, { ...mit, fahrzeugId: "privat" }).ruhigOffen).toBeUndefined(); expect(b2(undefined).ruhigOffen).toBeUndefined();
  });
});
