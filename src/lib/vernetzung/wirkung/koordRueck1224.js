// JUMEAU-2 (24.12.2026) — un geste de la Koordination avec son retour : la porte de toujours agit et garde le bild d'avant, Rückgängig le remet
// (modules/koordination/rueckweg1224.js). `raus` : ce que l'ordre garde en plus du bild. Un ordre d'avant ce retour n'offre pas Rückgängig.
import { koordinationRepository } from "../../../modules/koordination/repository.js";
import { wer } from "../wer.js";
import { packen, auspacken, mitBild } from "../../rueckBild1224.js";

export const RUECK = "Rückgängig (Zwilling)";
export const koordGeste = ({ entwurf, liste, tuer, args, id = (e) => e.id, raus = (e) => ({ id: e.id }), zielRecht = false, ...mehr }) => ({
  entwurf, rueckGeht: mitBild,
  ausfuehren: async (e, ctx) => {
    const r = await koordinationRepository[zielRecht ? "mitRueckwegZiel" : "mitRueckweg"]({ liste, id: id(e), tuer, args: args(e, ctx) });
    return { ...raus(e), wieder: packen(r && r.bild) };
  },
  rueckgaengig: async (e, ctx, ergebnis = {}) => {
    await koordinationRepository[zielRecht ? "zielZurueckstellen" : "zurueckstellen"]({ liste, id: id(e), bild: auspacken(ergebnis.wieder), wer: wer(ctx), grund: RUECK });
  },
  ...mehr,
});
