// ============================================================
//  BUGS-947 / L10 · S126-4 — SANS AUJOURD'HUI, AUCUN JOUR N'EST « A VENIR ».
//
//  `meineAngaben` filtrait ses jours declares par `tag >= iso`, ou `iso`
//  vient de `isoVon(heute)`. Pour un `heute` illisible, `isoVon` rend "" — et
//  `"2026-01-05" >= ""` est VRAI pour toute chaine. La liste « mes jours
//  declares » repartait donc depuis le debut des temps : l'homme voyait ses
//  journees de janvier annoncees comme des journees a venir, dans le seul
//  ecran qui lui soit personnel.
//
//  C'est le motif tenu partout ailleurs dans ce fichier : ce qu'on ne sait
//  plus n'autorise rien. Sans repere de date, on ne dit rien.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { meineAngaben } from "../../../modules/einsatzsteuerung/logic.js";

const MA = { id: "m1", name: "Max Beispiel" };
const KONTEXT = {
  stammdaten: { mitarbeiter: [MA] },
  verfuegbarkeit: {
    m1: {
      "2026-01-05": "plus",   // largement passe
      "2026-02-10": "nein",
      "2026-12-24": "plus",   // largement a venir
    },
  },
};

const tage = (heute) => meineAngaben(KONTEXT, MA, { heute }).verfuegbarTage.map((x) => x.tag);

describe("S126-4 · un `heute` illisible ne fait pas revenir le passe", () => {
  it("ne liste RIEN quand la date du jour est illisible", () => {
    for (const heute of ["", "heute", "05.01.2026", new Date("pas une date"), {}, NaN]) {
      expect(tage(heute)).toEqual([]);
    }
  });

  it("liste encore ce qui vient quand la date du jour est lisible", () => {
    expect(tage("2026-06-01")).toEqual(["2026-12-24"]);
    expect(tage(new Date(2026, 0, 1, 12))).toEqual(["2026-01-05", "2026-02-10", "2026-12-24"]);
  });
});
