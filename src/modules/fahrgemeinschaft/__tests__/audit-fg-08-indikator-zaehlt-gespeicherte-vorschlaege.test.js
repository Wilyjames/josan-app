// ============================================================
//  27.10.2026 · audit FG n°8 — L'INDICATEUR DU PLAN NE VOYAIT AUCUN
//  VORSCHLAG STOCKÉ.
//
//  Scénario : l'analyse du 10.08 a stocké un Vorschlag « Anton conduit
//  Bruno » vers Frankfurt West. Le magasin écrit TOUJOURS `status:
//  "Vorschlag"` (repository.js, `_vorschlaege.speichern`). Or l'indicateur de
//  la Schicht (`schichtFgIndikator`) tenait « porte un statut » pour
//  « déjà tranché » (BUGS-947 S132-6) : chaque Vorschlag stocké était donc
//  écarté, et le plan affichait 0 Vorschlag, aucun potentiel.
//
//  Attendu : `schonEntschieden = v.status && v.status !== "Vorschlag" || …`.
// ============================================================
import { describe, it, expect } from "vitest";
import { schichtFgIndikator } from "../indikator.js";

const V = (o = {}) => ({ id: "fgv:2026-08-10:frankfurt-west:ma-a", datum: "2026-08-10",
  baustelle: "Frankfurt West", status: "Vorschlag", kmErsparnis: 40,
  fahrer: { maId: "ma-a", name: "Anton" }, mitfahrer: [{ maId: "ma-b", name: "Bruno" }], ...o });
const lies = (vorschlaege) => schichtFgIndikator({ datumIso: "2026-08-10", baustelle: "Frankfurt West",
  mitarbeiterZahl: 2, autoNamen: ["Anton", "Bruno"], fahrgemeinschaften: [], vorschlaege });

describe("27.10.2026 · n°8 — un Vorschlag stocké reste un potentiel", () => {
  it("`status: \"Vorschlag\"` compte comme Vorschlag ouvert", () => {
    const i = lies([V()]);
    expect(i.vorschlaege).toBe(1);
    expect(i.potenzialKm).toBe(40);
    expect(i.freigesetzt).toBe(1);
  });
  it("un Vorschlag vraiment tranché reste écarté (S132-6)", () => {
    expect(lies([V({ status: "Abgelehnt" })]).vorschlaege).toBe(0);
  });
});
