// ============================================================
//  I175 C2-GRAPH-UK-ID (compte 2, 19.12.2026) — reprise de la partie D-2 de relecture-delta-n-1219 (C2-CORRIGE-DELTA-N, 7db8f52805),
//  portée à la main sur la tête f6a860c6f8, derrière la clé fix:v2_graph_uk_id_1219 (AUS).
//   · D-2 (majeur) graph.js : un nœud Unterkunft était identifié par son NOM seul (`uk:${name}`) → deux maisons de même
//     nom (ou toutes celles sans nom : reel.js les appelle « Unterkunft ») ne faisaient qu'UN nœud, relié aux deux
//     Baustellen, avec la Fahrt de la première. Clé AN : identité = id de l'Unterkunft (reel.js `startpunkte[].id`).
//   · « Même sortie » : clé AN sans homonyme, et clé AUS dans TOUS les cas, graphDaten / graphLayout rendent EXACTEMENT ce que
//     rendait graph.js de 2e03e0c140 (= graph.js de la tête f6a860c6f8 ; référence figée _graph-alt-2e03e0c140.js).
//   · La clé est lue par schalterKarte (schalterLeserSetzen) : absente, "aus", "AN", true → AUS.
//  Données INVENTÉES. À lancer seul, sous le surveillant de paie, --maxWorkers=1, en TZ=UTC puis TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { graphDaten, graphLayout } from "../graph.js";
import { V2_GRAPH_UK_ID_SCHALTER, v2GraphUkIdAn } from "../schalter.js";
import { graphDaten as graphDatenAlt, graphLayout as graphLayoutAlt } from "./_graph-alt-2e03e0c140.js";

const AN = { ukNachId: true };
afterEach(() => schalterLeserSetzen(null));

const ort = (name, startpunkte, extra = {}) => ({
  id: name, ort: name, adresse: `${name}straße 1, 04109 Leipzig`, adresseStatus: "vollstaendig", zustand: "bereit",
  schichten: [{ id: `e-${name}`, zeit: "Mo 22:00–06:00", tag: "2026-12-14", zustand: "bereit", funktionen: ["SIPO"], personen: [] }],
  personen: [], fahrzeuge: null, fahrzeugeText: "Fahrzeug: nicht freigegeben", startpunkte, startText: null, folge: "keine offene Schicht diese Woche",
  ...extra,
});
const karte = (orte) => ({ gelesen: true, von: "2026-12-14", bis: "2026-12-20", orte, ohneAdresse: [], tage: ["2026-12-14"], funktionen: ["SIPO"], gps: false });

describe("D-2 · concept 10.3 · Karte und Abhängigkeiten : une Unterkunft = un nœud, jamais fusionnée par son nom", () => {
  // reel.js karteEcht : `name: txt(u.name) || "Unterkunft"` — deux maisons sans nom arrivent toutes deux en « Unterkunft ».
  const K = karte([
    ort("Nord", [{ name: "Unterkunft", id: "U7", adresse: "Am Bahnhof 2", fahrt: "12 km laut Unterkunft" }]),
    ort("Süd", [{ name: "Unterkunft", id: "U9", adresse: "Hauptstraße 9", fahrt: "nicht berechenbar: keine Entfernung bei der Unterkunft erfasst" }]),
  ]);
  it("deux Unterkünfte → deux nœuds ; Süd n'est pas relié à la maison de Nord ni à ses 12 km", () => {
    const d = graphDaten(K, AN);
    const uk = d.knoten.filter((n) => n.art === "unterkunft");
    expect(uk.length).toBe(2);
    expect(uk.map((n) => n.orte)).toEqual([["Nord"], ["Süd"]]);
    const vonSued = d.kanten.filter((e) => e.nach === "ort:Süd" && e.art === "start").map((e) => d.knoten.find((n) => n.id === e.von));
    expect(vonSued.map((n) => n.fahrt)).toEqual(["nicht berechenbar: keine Entfernung bei der Unterkunft erfasst"]);
    expect(uk.every((n) => n.name === "Unterkunft")).toBe(true);   // le libellé reste le nom
  });
  it("deux maisons RÉELLES de même nom (« Monteurzimmer ») sur deux chantiers → deux nœuds", () => {
    const d = graphDaten(karte([
      ort("Ost", [{ name: "Monteurzimmer", id: "M1", adresse: "A-Weg 1", fahrt: "5 km laut Unterkunft" }]),
      ort("West", [{ name: "Monteurzimmer", id: "M2", adresse: "B-Weg 2", fahrt: "40 km laut Unterkunft" }]),
    ]), AN);
    expect(d.knoten.filter((n) => n.art === "unterkunft").map((n) => n.id)).toEqual(["uk:Monteurzimmer#M1", "uk:Monteurzimmer#M2"]);
  });
  it("sans id (entrée d'avant) : deux maisons homonymes d'un MÊME lieu restent deux nœuds", () => {
    const d = graphDaten(karte([ort("Nord", [{ name: "Unterkunft", adresse: "A", fahrt: "1 km laut Unterkunft" }, { name: "Unterkunft", adresse: "B", fahrt: "2 km laut Unterkunft" }])]), AN);
    expect(d.knoten.filter((n) => n.art === "unterkunft").map((n) => n.fahrt)).toEqual(["1 km laut Unterkunft", "2 km laut Unterkunft"]);
  });
  it("la même maison (même id) vue par deux lieux reste UN nœud", () => {
    const d = graphDaten(karte([ort("Nord", [{ name: "Haus", id: "H1", fahrt: "3 km laut Unterkunft" }]), ort("Süd", [{ name: "Haus", id: "H1", fahrt: "3 km laut Unterkunft" }])]), AN);
    const uk = d.knoten.filter((n) => n.art === "unterkunft");
    expect(uk.map((n) => [n.id, n.orte])).toEqual([["uk:Haus", ["Nord", "Süd"]]]);
  });
  it("MÊME SORTIE sans homonyme : graphDaten et graphLayout = graph.js de 2e03e0c140 (référence figée)", () => {
    const faelle = [
      karte([
        ort("Nord", [{ name: "Haus Nord", id: "H1", adresse: "X", fahrt: "12,5 km laut Unterkunft" }], { personen: ["MA-01", "MA-02"], fahrzeuge: ["L-AB 1"], fahrzeugeText: null, zustand: "zu_bestaetigen" }),
        ort("Süd", [], { personen: ["MA-01"], fahrzeuge: [], fahrzeugeText: null }),
        ort("Ost", null, { startText: "Unterkünfte nicht gelesen", personen: ["MA-03"] }),
        ort("West", [{ name: "Unterkunft", id: "H4", fahrt: "nicht berechenbar: Adresse der Baustelle fehlt" }, { name: "Haus West", id: "H5", fahrt: "7 km laut Unterkunft" }]),
      ]),
      karte([ort("Allein", [{ name: "Pension", adresse: "Y", fahrt: "1 km laut Unterkunft" }])]),   // sans id : comme hier
      karte([]),
      { gelesen: false },
      { gelesen: true, verweigert: true, orte: [] },
    ];
    for (const k of faelle) {
      expect(graphDaten(k, AN)).toEqual(graphDatenAlt(k));
      if (k.gelesen && !k.verweigert) expect(graphLayout(graphDaten(k, AN))).toEqual(graphLayoutAlt(graphDatenAlt(k)));
    }
  });
});


describe("D-2 · clé fix:v2_graph_uk_id_1219 : AUS par défaut, AUS = le graphe d'hier à l'octet", () => {
  const HOMONYM = karte([
    ort("Nord", [{ name: "Unterkunft", id: "U7", adresse: "Am Bahnhof 2", fahrt: "12 km laut Unterkunft" }], { personen: ["MA-01"] }),
    ort("Süd", [{ name: "Unterkunft", id: "U9", adresse: "Hauptstraße 9", fahrt: "nicht berechenbar: keine Entfernung bei der Unterkunft erfasst" }]),
    ort("West", [{ name: "Monteurzimmer", id: "M1", fahrt: "5 km laut Unterkunft" }, { name: "Monteurzimmer", id: "M2", fahrt: "40 km laut Unterkunft" }]),
  ]);
  it("lecteur strict : seule « an » allume (absente, aus, AN, true, carte illisible → AUS)", () => {
    expect(v2GraphUkIdAn()).toBe(false);
    for (const v of ["aus", "AN", true, 1, ""]) { schalterLeserSetzen(() => ({ [V2_GRAPH_UK_ID_SCHALTER]: v })); expect(v2GraphUkIdAn(), String(v)).toBe(false); }
    schalterLeserSetzen(() => { throw new Error("carte illisible"); }); expect(v2GraphUkIdAn()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_GRAPH_UK_ID_SCHALTER]: "an" })); expect(v2GraphUkIdAn()).toBe(true);
  });
  it("AUS (clé absente, défaut de graphDaten) AVEC homonymes : sortie et dessin = graph.js d'hier, à l'octet", () => {
    expect(JSON.stringify(graphDaten(HOMONYM))).toBe(JSON.stringify(graphDatenAlt(HOMONYM)));
    expect(JSON.stringify(graphLayout(graphDaten(HOMONYM)))).toBe(JSON.stringify(graphLayoutAlt(graphDatenAlt(HOMONYM))));
    schalterLeserSetzen(() => ({ [V2_GRAPH_UK_ID_SCHALTER]: "aus" }));
    expect(JSON.stringify(graphDaten(HOMONYM))).toBe(JSON.stringify(graphDatenAlt(HOMONYM)));
  });
  it("AN par la carte (sans option) : homonymes séparés ; Süd ne reçoit pas les 12 km de Nord", () => {
    schalterLeserSetzen(() => ({ [V2_GRAPH_UK_ID_SCHALTER]: "an" }));
    const d = graphDaten(HOMONYM);
    expect(d.knoten.filter((n) => n.art === "unterkunft").map((n) => [n.id, n.orte])).toEqual([
      ["uk:Unterkunft#U7", ["Nord"]], ["uk:Unterkunft#U9", ["Süd"]], ["uk:Monteurzimmer#M1", ["West"]], ["uk:Monteurzimmer#M2", ["West"]]]);
    const vonSued = d.kanten.filter((e) => e.nach === "ort:Süd" && e.art === "start").map((e) => d.knoten.find((n) => n.id === e.von).fahrt);
    expect(vonSued).toEqual(["nicht berechenbar: keine Entfernung bei der Unterkunft erfasst"]);
  });
});
