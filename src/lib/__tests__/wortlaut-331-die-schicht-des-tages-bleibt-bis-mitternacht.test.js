// ============================================================
//  01.10.2026 · Wortlaut 331 — LA SCHICHT DU JOUR RESTE DANS LA MAPPE
//  JUSQU'À MINUIT.
//
//  Constat du redesign 311 (groupe B) : à 17 h, la Mappe du Mitarbeiter
//  disait « aucune Schicht aujourd'hui ». Cause : `schichtenHeute` passait par
//  `nextShifts`, qui part de maintenant moins six heures. Une Schicht de
//  08:00 sortait de la Mappe à 14 h 01, l'homme encore dessus, et il ne
//  pouvait plus ouvrir ni signer le Leistungsnachweis de sa journée.
//
//  Banc d'unité sur un plan inventé ; un banc n'est pas un navigateur.
// ============================================================
import { describe, it, expect } from "vitest";
import { schichtenHeute } from "../sakra-mappe.js";

const leer7 = () => Array.from({ length: 7 }, () => ({}));
function kasten(titel, tage) {
  const titles = Array(7).fill(""), days = leer7(), perDay = leer7();
  for (const [d, uhrzeit] of Object.entries(tage)) {
    titles[d] = titel;
    days[d] = { uhrzeit, kunde: "Musterbahn", anr: "A-1", ln: "", status: "", ap: "" };
    perDay[d] = { gemeldet: "Adel Muster", funktion: "150 SA", abgerechnet: "", maId: "" };
  }
  return { addr: titel, rechnr: "", titles, days, pers: [{ perDay }] };
}
// KW 40/2026 : lundi 28.09. Jeudi 01.10 = index 3, mercredi 30.09 = index 2.
const data = { weeks: [{ tag: "KW40", monday: new Date(2026, 8, 28), blocks: [
  kasten("Musterstadt Tag", { 3: "08:00-16:00" }),
  kasten("Musterstadt Nacht", { 2: "22:00-06:00" }),
] }], stammdaten: { mitarbeiter: [{ id: "ma-adel", name: "Adel Muster" }] } };
const um = (h, m = 0, tag = 1, monat = 9) => new Date(2026, monat, tag, h, m);
const titel = (r) => r.liste.map((e) => e.baustelle);

describe("331 — la Schicht du jour tient jusqu'à minuit", () => {
  it("à 07 h, la Schicht de 08:00 est là", () => {
    expect(titel(schichtenHeute(data, "Adel Muster", um(7)))).toContain("Musterstadt Tag");
  });
  it("à 14 h 01, six heures après le départ, elle est ENCORE là (le défaut)", () => {
    expect(titel(schichtenHeute(data, "Adel Muster", um(14, 1)))).toContain("Musterstadt Tag");
  });
  it("à 17 h et à 23 h 59, après la fin, elle est toujours la Schicht du jour : le LN se signe le soir", () => {
    expect(titel(schichtenHeute(data, "Adel Muster", um(17)))).toContain("Musterstadt Tag");
    expect(titel(schichtenHeute(data, "Adel Muster", um(23, 59)))).toContain("Musterstadt Tag");
  });
  it("le lendemain, elle n'y est plus", () => {
    expect(titel(schichtenHeute(data, "Adel Muster", um(8, 0, 2)))).toEqual([]);
  });
  it("la Schicht de nuit commencée HIER reste tant qu'elle court, puis sort", () => {
    // Mercredi 22:00 → jeudi 06:00 ; lue le jeudi 01.10.
    expect(titel(schichtenHeute(data, "Adel Muster", um(3)))).toEqual(["Musterstadt Nacht", "Musterstadt Tag"]);
    expect(titel(schichtenHeute(data, "Adel Muster", um(6, 30)))).toEqual(["Musterstadt Tag"]);
  });
  it("une Schicht de JOUR d'hier ne revient pas", () => {
    const hier = { weeks: [{ tag: "KW40", monday: new Date(2026, 8, 28), blocks: [kasten("Gestern Tag", { 2: "08:00-16:00" })] }] };
    expect(titel(schichtenHeute(hier, "Adel Muster", um(3)))).toEqual([]);
  });
  it("trois états : sans plan lu, « non mesuré », jamais une liste vide", () => {
    expect(schichtenHeute(null, "Adel Muster", um(9)).gemessen).toBe(false);
    expect(schichtenHeute(data, "", um(9)).gemessen).toBe(false);
  });
});
