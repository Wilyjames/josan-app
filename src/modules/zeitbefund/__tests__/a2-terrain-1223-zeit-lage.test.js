// A2-TERRAIN · 23.12.2026 — INFO-STANDARD, Zeiterfassung : jede Ursache eine Zeile, die Zahl ist ihre Liste. Personen erfunden.
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { zeitLage, zeitLageAn, ZEIT_LAGE_SCHALTER } from "../zeitLage.js";

const z = (id, name, tag, fehlt = [], x = {}) => ({ id, tag, person: { name }, baustelle: "Musterstadt Gbf", plan: { von: "07:00", bis: "15:00" }, fehlt, zukunft: false, klaerung: null, ...x });
const JETZT = new Date(2026, 11, 23, 12, 0);
const LISTE = [z("1", "Alba Testmann", "2026-12-21"), z("2", "Bruno Probe", "2026-12-21", ["ist"]), z("3", "Cleo Muster", "2026-12-21", ["praesenz", "durchfuehrung"]),
  z("4", "Dario Beispiel", "2026-12-22", ["abwesenheitsgrund", "durchfuehrung"]), z("5", "Elif Demo", "2026-12-22", ["ist_entscheidung"], { klaerung: { offen: 1 } }),
  z("6", "Falk Demo", "2026-12-22", ["ist_entscheidung"]), z("7", "Alba Testmann", "2026-12-23", ["praesenz", "durchfuehrung"]), z("8", "Alba Testmann", "2026-12-24", ["praesenz"], { zukunft: true })];
describe("Zeiterfassung : was zuerst zählt", () => {
  afterEach(() => _readFromFuerBank({}));
  it("ausgeliefert AUS", () => { _readFromFuerBank({}); expect(zeitLageAn()).toBe(false); _readFromFuerBank({ [ZEIT_LAGE_SCHALTER]: "an" }); expect(zeitLageAn()).toBe(true); });
  it("jeder Tag in genau einer Ursache ; heute Laufendes und Kommendes fehlt nicht", () => {
    const l = zeitLage(LISTE, { jetzt: JETZT });
    expect(l.faelle.map((f) => [f.id, f.eintraege])).toEqual([["klaerung", ["5"]], ["abwesenheitsgrund", ["4"]], ["ist_entscheidung", ["6"]], ["ist", ["2"]], ["durchfuehrung", ["3"]]]);
    for (const f of l.faelle) { expect(f.anzahl).toBe(f.eintraege.length); for (const k of ["was", "wen", "seit", "warum", "folge", "woher"]) expect(String(f[k]).length).toBeGreaterThan(8); }
    expect(l.satz).toBe("1 von 6 beendeten Personentagen in dieser Ansicht sind vollständig erfasst, bei 5 fehlt noch etwas. 1 läuft heute noch.");
  });
  it("freigeben : dran ist, wer es darf ; ohne Recht verspricht die Zeile nur das Ansehen", () => {
    const f = (darfFreigeben) => zeitLage(LISTE, { jetzt: JETZT, darfFreigeben }).faelle.find((x) => x.id === "ist_entscheidung").tun;
    expect(f(true)).toMatchObject({ text: "Öffnen und Zeiten freigeben", dran: "Lohnbuchhaltung oder LN-Management" });
    expect(f(false)).toMatchObject({ text: "Öffnen und ansehen", dran: "Lohnbuchhaltung oder LN-Management" });
    expect(zeitLage(LISTE, { jetzt: JETZT, darfFreigeben: false }).faelle.find((x) => x.id === "ist").tun.text).toBe("Öffnen und Zeiten eintragen");
  });
  it("nicht gelesen ist nicht « alles gut »", () => { expect(zeitLage(null)).toBe(null); expect(zeitLage([], { jetzt: JETZT }).satz).toContain("Noch keine Schicht"); });
});
