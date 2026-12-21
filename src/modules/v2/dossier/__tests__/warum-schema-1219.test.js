// V2 · C2-MODELL (compte 2, 19.12.2026) — concept 5.2 : le schéma « Pourquoi ? », testé au niveau du MOTEUR seulement
// (dossier/warumSchema.js sur le graphe daté de dossier/graph.js). L'écran ansicht/warum appartient au compte 1 : non importé.
// Données fictives, aucune écriture, aucun réseau.
import { describe, it, expect } from "vitest";
import { beziehung, knoten } from "../beziehung.js";
import { graphBauen } from "../graph.js";
import { schichtSegment } from "../../kern/zeit.js";
import { warumSchema, abhaengig, quelleDerAussage, pfadStart, pfadOeffnen, pfadZurueck } from "../warumSchema.js";

const NACHT = schichtSegment("2026-12-20", "18:00", "06:00");
const O = (art, id) => ({ art, id });
const b = (von, nach, typ, pruefung = "geprueft", o = {}) => beziehung({ von, nach, typ, segment: { von: NACHT.von - 7 * 1440, bis: null }, quelle: `quelle:${typ}`, version: "3", pruefung, ...o });
const R = [
  b(O("vertrag", "V1"), O("los", "L1"), "enthaelt"),
  b(O("los", "L1"), O("bedarf", "B1"), "fordert"),
  b(O("bedarf", "B1"), O("einsatz", "E1"), "datiert"),
  b(O("einsatz", "E1"), O("schicht", "S1"), "abend"),
  b(O("einsatz", "E1"), O("schicht", "S2"), "folgend"),
  b(O("schicht", "S1"), O("person", "P1"), "besetzt", "geprueft", { merkmale: { grund: "krank" } }),
  b(O("schicht", "S1"), O("dokument", "D1"), "zugang", "offen"),
  b(O("schicht", "S1"), O("fahrt", "F1"), "anfahrt"),
  b(O("fahrt", "F1"), O("fahrzeug", "FZ1"), "faehrt"),
  b(O("schicht", "S2"), O("fahrt", "F2"), "anfahrt"),
  b(O("fahrt", "F2"), O("fahrzeug", "FZ1"), "faehrt"),
  b(O("person", "P1"), O("bett", "BT1"), "schlaeft", "unbekannt"),
  b(O("schicht", "S1"), O("ausfuehrung", "A1"), "ausgefuehrt"),
  b(O("ausfuehrung", "A1"), O("ln", "LN1"), "belegt"),
];
const G = graphBauen(R);
const S1 = knoten("schicht", "S1");

describe("concept 5.2 · le schéma autour de la vacation du soir", () => {
  const w = warumSchema(G, S1);
  it("en amont : engagement, besoin daté, lot, contrat", () => {
    expect(w.herkunft.map((h) => h.knoten)).toEqual(["einsatz:E1", "bedarf:B1", "los:L1", "vertrag:V1"]);
  });
  it("un clic sur la vacation : conditions vérifiées, ouvertes et inconnues", () => {
    expect(w.listen).toEqual({ geprueft: ["funktionen", "fahrt"], offen: ["zugang"], unbekannt: ["material", "bett"] });
    expect(w.bedingungen.find((x) => x.id === "material").text).toBe("Material rechtzeitig: nicht gelesen");
  });
  it("la réserve partagée : le véhicule sert aussi la vacation suivante", () => {
    expect(w.geteilt).toEqual([{ ressource: "fahrzeug:FZ1", auch: ["schicht:S2"] }]);
  });
  it("la suite : exécution et LN reliées, validation, bilan, facture, encaissement « nicht gemessen »", () => {
    expect(w.folge.map((k) => k.map((x) => x.text))).toEqual([
      ["Ausführung", "Leistungsnachweis", "Freigabe: nicht gemessen", "Menge in der Bilanz: nicht gemessen"],
      ["Rechnung: nicht gemessen", "Zahlungseingang: nicht gemessen"],
    ]);
  });
  it("le motif d'une absence ne sort jamais (merkmale non recopiés)", () => expect(JSON.stringify(w)).not.toMatch(/krank/));
});

describe("concept 5.2 · un clic sur le véhicule et la source de chaque conclusion", () => {
  it("le véhicule : tous les trajets et vacations qui en dépendent", () => {
    const a = abhaengig(G, "fahrzeug:FZ1");
    expect([a.fahrten, a.posten]).toEqual([["fahrt:F1", "fahrt:F2"], ["schicht:S1", "schicht:S2"]]);
  });
  it("on remonte jusqu'à la source : relation, quelle, version", () => {
    const zugang = warumSchema(G, S1).bedingungen.find((x) => x.id === "zugang");
    const q = quelleDerAussage(G, zugang.quellen[0].beziehung);
    expect(q).toMatchObject({ quelle: "quelle:zugang", version: "3", pruefung: "offen", von: "schicht:S1", nach: "dokument:D1" });
  });
});

describe("concept 5.2 · le point de départ demeure sélectionné au retour", () => {
  it("vacation → véhicule → trajet suivant, puis deux retours : la vacation du soir est sélectionnée", () => {
    let p = pfadStart(S1);
    p = pfadOeffnen(p, "fahrzeug:FZ1");
    p = pfadOeffnen(p, "fahrt:F2");
    expect(p.ausgewaehlt).toBe("fahrt:F2");
    p = pfadZurueck(pfadZurueck(p));
    expect([p.ausgewaehlt, p.start]).toEqual([S1, S1]);
    expect(pfadZurueck(p).ausgewaehlt).toBe(S1);
  });
});
