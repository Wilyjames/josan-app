// ============================================================
//  AUDIT G4b · 04.11.2026 — AUD-D14-007 (S2). Un projet SANS Baustelle
//  rattachée recevait « Verlängerung 20 Tag(e) gemessen bis 2026-11-26 statt
//  2026-11-06 » : l'écran (ProjekteBereich istRand) prenait TOUT le plan quand
//  l'ensemble des Baustellen était vide. Attendu (nachtrag.js ③, sur les
//  Einsätze DU projet) : aucun candidat sans Einsatz rattaché. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import * as logic from "../../modules/projekte/logic.js";
import { nachtragErkennen } from "../../modules/projekte/nachtrag.js";

const MONTAG = new Date("2026-11-23T00:00:00.000Z").toISOString();
const tagFelder = { ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const leer = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ...tagFelder };
const woche = { tag: "23.11-29.11.26", monday: MONTAG, blocks: [{
  addr: "", rechnr: "", titles: ["AUDIT Fremde Baustelle", "", "", "", "", "", ""],
  days: [leer, leer, leer, { uhrzeit: "07:00-15:00", kunde: "AUDIT Kunde", anr: "A-77", status: "", pnr: "P-77", ...tagFelder }, leer, leer, leer],
  pers: [{ perDay: [...Array(3).fill({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }),
    { funktion: "100 SI", gemeldet: "AUDIT Person", abgerechnet: "", auto: "" },
    ...Array(3).fill({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })] }],
  mat: [],
}] };
const ohneBaustelle = { id: "pj-audit", titel: "AUDIT-G4-Projekt", kunde: "AUDIT Kunde", pnr: "",
  anrs: [], baustellen: [], zeitraum: { von: "2026-11-02", bis: "2026-11-06" } };

describe("AUD-D14-007 · un projet sans Baustelle ne ramasse pas le plan", () => {
  it("projektIstRand : aucun Einsatz rattaché → ni date, ni personne", () => {
    expect(typeof logic.projektIstRand, "la règle vit dans logic.js").toBe("function");
    expect(logic.projektIstRand({ weeks: [woche], projekt: ohneBaustelle })).toEqual({ bisDatum: "", personen: 0 });
  });
  it("et la Verlängerung n'est pas proposée", () => {
    const rand = logic.projektIstRand({ weeks: [woche], projekt: ohneBaustelle });
    const erk = nachtragErkennen({ plan: { stunden: 0, bisDatum: "2026-11-06" }, ist: { stunden: 0, ...rand } });
    expect(erk.funde.filter((f) => f.art === "verlaengerung")).toEqual([]);
  });
  it("le même Einsatz compte dès que le projet porte sa Projekt-Nr", () => {
    const rand = logic.projektIstRand({ weeks: [woche], projekt: { ...ohneBaustelle, pnr: "P-77" } });
    expect(rand.bisDatum).toBe("2026-11-26");
    expect(rand.personen).toBe(1);
  });
});
