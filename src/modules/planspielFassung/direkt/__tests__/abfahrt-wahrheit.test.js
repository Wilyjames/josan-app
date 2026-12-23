// C4-ABNAHME-2 · Contrat direct, ligne 45 : « Accord ≠ faisabilité ». Ce que dit le VRAI moteur de l'app (gesamtPruefen)
// quand toute l'équipe est là mais qu'un lit, un véhicule ou un trajet manque. Monde inventé (kriseWelt), aucune base.
// La page du Planspiel doit dire la même chose : départ fermé.
import { describe, it, expect } from "vitest";
import { gesamtPruefen, variante } from "../../../v2/szenario/gesamt.js";
import { kriseWelt } from "../../../v2/ansicht/kriseWelt.js";

const TAG = 1440;
// Une seule équipe (chantier C), deux personnes présentes, un véhicule libre, deux lits : tout est réuni.
const allesGut = () => variante(kriseWelt(), { ohneEngagements: ["A", "B"],
  aendern: (w) => { w.betten.unterkuenfte[0].plaetze = 2; w.betten.unterkuenfte[0].belegungen.push({ id: "b2", maId: "S2", name: "S2", von: "2026-12-15", bis: "2026-12-15", bett: "B2" }); } });
const c = (welt) => gesamtPruefen(welt).jeEngagement.find((e) => e.engagementId === "C");
const mitWeg = (fahrzeiten) => { const w = allesGut(); const e = w.engagements[0];
  w.modell = { anfahrten: [{ engagementId: "C", wer: "R-C", von: "Haus C", frei: e.segment.von - TAG }], fahrzeiten }; return w; };

describe("équipe confirmée : le moteur de l'app ferme quand même le départ", () => {
  it("témoin : personnes, véhicule et lits réunis → bereit", () => {
    const e = c(allesGut());
    expect(e.domaene.personal.zustand).toBe("bereit");
    expect(e.zustand, JSON.stringify(e.domaene)).toBe("bereit");
  });
  // Le moteur ne dit JAMAIS « nicht_moeglich » pour un lit (betten.js : une recherche reste possible). Fermer le départ sur
  // « nicht_moeglich » seulement laisserait donc partir une équipe sans lit : la seule règle juste est « autre que bereit ».
  it("lit manquant → « zu bestätigen », donc pas bereit, et le lit est nommé", () => {
    const w = allesGut(); w.betten.unterkuenfte[0].plaetze = 1; w.betten.unterkuenfte[0].belegungen.pop();
    const e = c(w);
    expect(e.domaene.personal.zustand).toBe("bereit");
    expect(e.zustand).toBe("zu_bestaetigen");
    expect(e.offen).toEqual(["bett"]);
    expect(e.domaene.bett.personenNaechte.fehlt).toBe(1);
    expect(e.luecken.map((l) => l.domaene)).toEqual(["bett"]);
    expect(e.domaene.bett.gruende.map((g) => g.code)).toContain("BETT_FEHLT");
  });
  it.each(["werkstatt", "stillgelegt"])("véhicule « %s » → pas bereit, et le véhicule est nommé", (status) => {
    const w = allesGut(); for (const f of w.fahrzeug.fahrzeuge) f.eigenschaften.status = status;
    const e = c(w);
    expect(e.domaene.personal.zustand).toBe("bereit");
    expect(e.zustand).toBe("nicht_moeglich");
    expect(e.blockiert).toEqual(["fahrzeug"]);
  });
  it("trajet inconnu, donné au moteur → « zu bestätigen » ou pire, et le trajet est nommé", () => {
    const e = c(mitWeg(null));
    expect(e.domaene.anfahrt).toBeTruthy();
    expect(e.domaene.anfahrt.zustand).not.toBe("bereit");
    expect(e.zustand).not.toBe("bereit");
  });
  it("⚠ constat : sans `modell.anfahrten`, le moteur ne dit rien du trajet (bereit, aucun domaine anfahrt)", () => {
    const e = c(allesGut());
    expect(e.domaene.anfahrt).toBeUndefined();
    expect(e.zustand).toBe("bereit");
  });
});
