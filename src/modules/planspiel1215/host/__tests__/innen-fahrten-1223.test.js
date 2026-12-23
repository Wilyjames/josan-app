// C2-ANSCHLUSS-MITTEL — les trajets par véhicule : la règle de l'écran, sans adresse ni Grund (données inventées).
import { describe, it, expect } from "vitest";
import { fahrtenLesen } from "../innenFahrten1223.js";
import { fahrtenJeFahrzeug } from "../../../fuhrpark/logic.js";

const jetzt = [{ id: "m1", name: "Anna Muster" }], rechte = ["fzfahrten"];
const weeks = [{ monday: "2026-12-21", tag: "21.12-27.12.26", blocks: [{ titles: ["Feld A", "Feld A", "", "", "", "", ""], days: Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-15:00" })), pers: [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: "100 Sipo", gemeldet: d < 2 ? "Anna Muster" : "", abgerechnet: "", auto: d === 0 ? "X" : "" })) }] }] }];
const porte = (x = {}) => ({ uebersicht: async () => ({ fahrzeuge: [{ id: "w1", mitarbeiterId: "m1" }, { id: "w2" }], zuordnungen: [] }), rechnen: async () => fahrtenJeFahrzeug,
  leitstand: async () => ({ anfragen: [{ id: "a1", fahrzeugId: "w2", status: "abgeschlossen", name: "Anna Muster", startAdresse: "GEHEIM 1", zielAdresse: "GEHEIM 2", besonderheitGrund: "GEHEIM 3", kmBerechnet: 88, schichtInfo: { datum: "2026-12-22", baustelle: "Feld B" }, createdAt: "2026-12-20T08:00:00Z" }] }), ...x });

describe("fahrtenLesen", () => {
  it("le Wochenplan et les Tankanfragen, par véhicule", async () => {
    const r = await fahrtenLesen({ weeks, mitarbeiter: jetzt }, rechte, porte());
    expect(r).toEqual({ tank: true, wagen: [{ id: "w1", fahrten: [{ tag: "2026-12-21", wer: "Anna Muster", ort: "Feld A", km: null, tank: false }] }, { id: "w2", fahrten: [{ tag: "2026-12-22", wer: "Anna Muster", ort: "Feld B", km: 88, tank: true }] }] });
    expect(JSON.stringify(r)).not.toContain("GEHEIM");
  });
  it("sans l'écran : rien n'est demandé ; une lecture tombée se dit", async () => {
    let n = 0; const zaehl = porte({ uebersicht: async () => { n++; return null; } });
    expect(await fahrtenLesen({ weeks, mitarbeiter: jetzt }, ["fzliste"], zaehl)).toEqual({ zu: true }); expect(n).toBe(0);
    expect(await fahrtenLesen({ weeks, mitarbeiter: jetzt }, rechte, zaehl)).toBeNull(); expect(await fahrtenLesen({ mitarbeiter: jetzt }, rechte, porte())).toBeNull();
    expect((await fahrtenLesen({ weeks, mitarbeiter: jetzt }, rechte, porte({ leitstand: async () => { throw new Error("weg"); } }))).tank).toBe(false);
  });
});
