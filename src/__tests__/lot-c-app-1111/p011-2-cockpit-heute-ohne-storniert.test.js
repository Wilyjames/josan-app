// P011-2 / P071-1 (MAJEUR) — le Cockpit comptait une Schicht stornierte (ou Ausfall, ou « Kein … »)
// dans « Einsätze heute / Heute im Einsatz », alors que la Lage dit « niemand ».
import { describe, it, expect } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { geplanteSchicht } from "../../lib/woche.js";
import { istKeinName } from "../../lib/dispo/wocheErsetzenPlan.js";

const z = zeile("const heute=E.filter(e=>e.tag===tag");
const heute = (E, tag) => ausfuehren(`${z}\nreturn heute;`, { E, tag, geplanteSchicht, istKeinName });
// `wirk.zaehlt` : ce que woche.js pose sur une Schicht (faux pour Storniert / Ausfall, vrai pour une Schicht tenue)
const e = (name, status, tag = 2, von = "08:00") => ({ name, status, tag, von, wirk: { zaehlt: !/Storniert|Ausfall/.test(status) } });

describe("LOT C · P011-2 / P071-1 — « Einsätze heute » du Cockpit", () => {
  it("une Schicht « Storniert » ou « Ausfallschicht » ne compte pas", () => {
    expect(heute([e("Testperson Eins", "Storniert")], 2)).toEqual([]);
    expect(heute([e("Testperson Eins", "Ausfallschicht")], 2)).toEqual([]);
  });
  it("une remarque de la Dispo (« Kein Bestellung ») n'est pas une personne", () => {
    expect(heute([e("Kein Bestellung", "Erfolgreich")], 2)).toEqual([]);
  });
  it("les Schichten planifiées du jour restent, triées par heure ; les autres jours non", () => {
    const E = [e("Testperson Zwei", "Erfolgreich", 2, "14:00"), e("Testperson Eins", "Erfolgreich", 2, "06:00"), e("Testperson Drei", "Erfolgreich", 3)];
    expect(heute(E, 2).map((x) => x.name)).toEqual(["Testperson Eins", "Testperson Zwei"]);
  });
});
