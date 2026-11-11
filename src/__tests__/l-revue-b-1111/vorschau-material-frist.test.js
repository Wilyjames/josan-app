// l-revue-b (11.11.2026) · revue de src/lib/vorschau/material.js — UNE RÜCKGABE
// « ÜBERFÄLLIG » PORTAIT UNE FRIST DANS LE FUTUR. Sorti depuis plus de 7 jours,
// Baustelle encore au plan jusqu'au 20.11 : motif « alter », mais `frist` = la
// fin du plan (20.11). Le Kompass affichait « überfällig » avec une échéance à
// venir, et le rang de retard (entscheidungen.js) ne comptait rien.
// La Frist suit maintenant le MOTIF retenu ; elle n'est jamais dans le futur.
import { describe, it, expect } from "vitest";
import { materialRueckgabeQuelle } from "../../lib/vorschau/material.js";
import { offeneRueckgaben } from "../../modules/material/logic.js";

const JETZT = new Date("2026-11-11T09:00:00+01:00");
const INV = [{ id: "a1", name: "Absperrbake", bestand: 10 }];
const AUS = [{ artikelId: "a1", typ: "ausgabe", baustelle: "Musterstadt Hbf", menge: 2, ts: "2026-10-20T08:00:00.000Z" }];

describe("Vorschau Material · la Frist suit le motif", () => {
  it("la Frist d'une Rückgabe qui monte n'est jamais dans le futur", () => {
    // on prend ce que le radar rend VRAIMENT, et on lui donne une fin de plan future
    const roh = offeneRueckgaben(INV, AUS, [], JETZT, []);
    expect(roh[0].grund).toBe("alter");
    const r = materialRueckgabeQuelle({ inventar: INV, bewegungen: AUS, weeks: [], jetzt: JETZT,
      _radar: () => [{ ...roh[0], ende: "2026-11-20T22:59:59.999Z" }] });
    expect(r).toHaveLength(1);
    expect(r[0].stand).toBe("alter");
    expect(r[0].frist === "" || r[0].frist <= "2026-11-11").toBe(true);
  });
  it("motif « einsatz » : la fin de l'Einsatz ; motif « entfallen » : sa Frist propre, au jour de Berlin (23:00Z = le 09.11), pas la fin du plan", () => {
    const basis = { artikelId: "a1", name: "Absperrbake", baustelle: "X", menge: 2, inPruefung: 0, ueberfaellig: true };
    const r = materialRueckgabeQuelle({ inventar: INV, bewegungen: AUS, jetzt: JETZT, _radar: () => [
      { ...basis, grund: "einsatz", ende: "2026-11-05T22:59:59.999Z", entfallenFrist: null },
      { ...basis, baustelle: "Y", grund: "entfallen", ende: "2026-11-20T22:59:59.999Z", entfallenFrist: "2026-11-08T23:00:00.000Z" },
      { ...basis, baustelle: "Z", grund: "beides", ende: "2026-11-03T22:59:59.999Z", entfallenFrist: null },
    ] });
    expect(r.map((x) => [x.stand, x.frist])).toEqual([["einsatz", "2026-11-05"], ["entfallen", "2026-11-09"], ["beides", "2026-11-03"]]);
  });
});
