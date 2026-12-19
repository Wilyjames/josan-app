// C2-SICHT-MA (compte 2, lot interne I26) — la carte TERRAIN de l'app Mitarbeiter (pose m : V2TerrainMa, monté par
// ma-design/MaHeute.jsx), seul écran V2 que l'app MA atteint (scripts/c2-sicht-ma/pruefen.mjs). Monde piégé : chaque
// Schicht porte en plus les collègues, le motif d'absence, la ville, un montant ; les Anträge du collègue disent « Krankheit ».
// Tout est VERT : ce banc fige ce qui est sain aujourd'hui (liste blanche nurEigenes, juge abwesendAm sans motif).
import { describe, it, expect } from "vitest";
import { nurEigenes, maSicht } from "../../modules/v2/ansicht/terrain/maModell.js";
import { ohneAbwesenheit } from "../../modules/v2/ansicht/terrain/maEcht.js";

const FALLE = ["Bruno", "Krankheit", "Dresden", "Köln", "1234", "18.75", "m2"];
const schicht = (id, datum, extra = {}) => ({
  id, datum, uhrzeit: "07:00", baustelle: "Baustelle Eins", status: "geaendert", darfAntworten: true,
  aenderungen: [{ feld: "Uhrzeit", alt: "06:00", neu: "07:00" }, { feld: "Kollegen", alt: "", neu: "Bruno Fremd" }, { feld: "Grund", alt: "", neu: "Krankheit" }],
  kollegen: [{ id: "m2", name: "Bruno Fremd", grund: "Krankheit", wohnort: "Dresden" }], grund: "Krankheit", wohnort: "Köln", stadt: "Köln",
  betrag: 1234.56, stundenlohn: 18.75, ...extra,
});

describe("C2-SICHT-MA · carte terrain du Mitarbeiter (V2TerrainMa)", () => {
  it("nurEigenes : la liste blanche ne garde ni collègue, ni motif, ni ville, ni montant", () => {
    const s = JSON.stringify(nurEigenes(schicht("s1", "2026-12-16")));
    for (const w of FALLE) expect(s).not.toContain(w);
    expect(nurEigenes(schicht("s1", "2026-12-16")).aenderungen).toEqual([{ feld: "Uhrzeit", alt: "06:00", neu: "07:00" }]);
  });

  it("maSicht : les phrases montrées au Mitarbeiter ne portent rien d'un autre", () => {
    const v = maSicht({ schichten: [schicht("s1", "2026-12-16"), schicht("s2", "2026-12-17", { neueVersion: true })], jetztMs: null });
    expect(v.meldungen.length).toBeGreaterThan(0);
    const s = JSON.stringify(v);
    for (const w of FALLE) expect(s).not.toContain(w);
  });

  it("ohneAbwesenheit : l'absence (Krankheit) d'un COLLÈGUE ne retire aucune Schicht de m1 et ne sort jamais", () => {
    const antraege = [{ id: "a2", typ: "krankmeldung", status: "genehmigt", mitarbeiterId: "m2", name: "Bruno Fremd", grund: "Krankheit", von: "2026-12-16", bis: "2026-12-17" }];
    const liste = [{ id: "s1", datum: "2026-12-16" }, { id: "s2", datum: "2026-12-17" }];
    const r = ohneAbwesenheit(liste, { id: "m1", name: "Anna Selbst" }, antraege);
    expect(r).toEqual(liste);
    expect(JSON.stringify(r)).not.toContain("Krank");
  });
});
