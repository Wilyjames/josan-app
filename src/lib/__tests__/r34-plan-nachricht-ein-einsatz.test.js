// R34 (27.10.2026) · Die Wochenplan-Nachricht an den Mitarbeiter (WhatsApp)
// schrieb „Deine Woche im Überblick: 1 Einsätze“. Eine Schicht → „1 Einsatz“,
// zwei → „2 Einsätze“. Kasten-Form wie im Test agenten-axe-r08 (Demo-Woche).
import { describe, it, expect } from "vitest";
import { planNachricht } from "../planNachricht.js";
import { weekEinsaetze } from "../woche.js";
import { leereZelle } from "../../modules/einsatzsteuerung/logic.js";

const MA = "Jürgen O’Brien";
const SD = { mitarbeiter: [{ id: "m1", name: MA }] };
const jour = (offen) => (offen
  ? { uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" }
  : { uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" });
const kasten = (tage) => ({
  addr: "", rechnr: "",
  titles: Array(7).fill(null).map((_, d) => (tage.includes(d) ? "Mühlheim Süd" : "")),
  days: Array(7).fill(null).map((_, d) => jour(tage.includes(d))),
  pers: [{ perDay: Array(7).fill(null).map((_, d) => (tage.includes(d)
    ? { ...leereZelle(), funktion: "Sakra", gemeldet: MA, maId: "m1" } : leereZelle())) }],
});
const woche = (tage) => ({ tag: "31.08-06.09.26", monday: "2026-08-31T00:00:00.000Z", blocks: [kasten(tage)] });

describe("R34 · Einzahl/Mehrzahl in der Planmeldung", () => {
  it("eine Schicht → „1 Einsatz“", () => {
    const w = woche([0]);
    expect(weekEinsaetze(w).length).toBe(1);
    const msg = planNachricht(MA, w, weekEinsaetze(w), 0, {}, SD);
    expect(msg).toMatch(/Überblick:\* 1 Einsatz · /);
    expect(msg).not.toContain("1 Einsätze");
    expect(msg).toContain(`*Mitarbeiter:* ${MA}`);
    expect(msg).toContain("Mühlheim Süd");
  });
  it("zwei Schichten → „2 Einsätze“", () => {
    const w = woche([0, 1]);
    const msg = planNachricht(MA, w, weekEinsaetze(w), 0, {}, SD);
    expect(msg).toMatch(/Überblick:\* 2 Einsätze · /);
  });
});
