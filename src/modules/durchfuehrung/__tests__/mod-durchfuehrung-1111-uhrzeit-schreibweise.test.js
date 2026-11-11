// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE « durchfuehrung » (MOD-DF-1111) — ① UNE HEURE EST UNE HEURE.
//  Le Kasten garde « 7:00-15:00 » tel quel (`splitUhrzeit` ne complète pas le
//  zéro) ; la Präsenz-Kontrolle range l'Ist en « 07:00 » (`normierteIstZeit`).
//  Les deux comparaisons d'heures du domaine se faisaient à l'octet : la journée
//  ne pouvait plus être « wie geplant », et la carte passait à « Abweichung
//  gemeldet » pour un écart de ±0:00.
//  Mondes inventés, aucune personne réelle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { splitUhrzeit } from "../../../lib/format.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { schichtDifferenz, zeitAnders } from "../differenz.js";
import { kontrollStatus } from "../kontrolle.js";
import { normierteIstZeit } from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Testleitung Eins", rolle: "einsatzleiter" });
});

describe("① « 7:00 » et « 07:00 » sont la même heure", () => {
  // Les deux écritures telles que la maison les produit vraiment.
  const [planVon, planBis] = splitUhrzeit("7:00-15:00");
  const istVon = normierteIstZeit("7:00"), istBis = normierteIstZeit("15:00");

  it("le monde du banc est bien celui du défaut : deux écritures, une heure", () => {
    expect(planVon).toBe("07:00"); expect("7:00-15:00".split("-")[0]).toBe("7:00");   // 32b : depuis l-f12 F12e (lib/format.js, en prod 32a @3ec56f5625) splitUhrzeit complète le zéro ; le Kasten GARDE « 7:00 » brut (ce que comparent les cas suivants)
    expect(istVon).toBe("07:00");
  });

  it("schichtDifferenz : la personne arrivée à l'heure reste « wie geplant »", () => {
    const d = schichtDifferenz({
      plan: { von: planVon, bis: planBis, personen: [{ name: "Erfundener Eins" }] },
      ist: { von: planVon, bis: planBis,
        personen: [{ name: "Erfundener Eins", von: istVon, bis: istBis }] } });
    expect(d.unterschiede).toEqual([]);
    expect(d.wieGeplant).toBe(true);
  });

  it("schichtDifferenz : l'horaire de la Schicht aussi (« 07.00 » → « 07:00 » face à « 7:00 »)", () => {
    const d = schichtDifferenz({
      plan: { von: "7:00", bis: "15:00", personen: [{ name: "Erfundener Eins" }] },
      ist: { von: "07:00", bis: "15:00", personen: [{ name: "Erfundener Eins" }] } });
    expect(d.wieGeplant).toBe(true);
  });

  it("un vrai écart reste un écart, avec ses minutes", () => {
    const d = schichtDifferenz({
      plan: { von: "7:00", bis: "15:00", personen: [{ name: "Erfundener Eins" }] },
      ist: { personen: [{ name: "Erfundener Eins", von: "07:00", bis: "15:40" }] } });
    expect(d.wieGeplant).toBe(false);
    expect(d.unterschiede[0]).toMatchObject({ art: "zeit_person", minuten: 40 });
  });

  it("kontrollStatus : pas d'« Abweichung gemeldet » pour ±0:00", () => {
    const g = { personen: [{ anwesend: "anwesend",
      geplant: { von: planVon, bis: planBis }, real: { von: istVon, bis: istBis } }] };
    expect(kontrollStatus(g)).toBe("vom SAKRA gemeldet");
  });

  it("kontrollStatus : 40 minutes de plus restent une Abweichung", () => {
    const g = { personen: [{ anwesend: "anwesend",
      geplant: { von: "7:00", bis: "15:00" }, real: { von: "07:00", bis: "15:40" } }] };
    expect(kontrollStatus(g)).toBe("Abweichung gemeldet");
  });

  it("zeitAnders : une heure illisible se compare comme avant, à l'octet", () => {
    expect(zeitAnders("7:00", "07:00")).toBe(false);
    expect(zeitAnders("07.30", "7:30")).toBe(false);
    expect(zeitAnders("07:00", "07:01")).toBe(true);
    expect(zeitAnders("abc", "abc")).toBe(false);
    expect(zeitAnders("abc", "07:00")).toBe(true);
    expect(zeitAnders("07:00", null)).toBe(true);
    // Une plage n'est pas une heure : « 07:00–15:00 » ne vaut pas « 07:00 ».
    expect(zeitAnders("07:00–15:00", "07:00")).toBe(true);
    expect(zeitAnders("07:00xyz", "07:00")).toBe(true);
    expect(zeitAnders(" 7:00 ", "07:00")).toBe(false);
  });
});
