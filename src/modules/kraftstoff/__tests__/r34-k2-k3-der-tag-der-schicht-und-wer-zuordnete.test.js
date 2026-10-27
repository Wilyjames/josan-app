// ============================================================
//  R3.4 · K2 / K3 (Écran-tester, Baustelle ECRAN-TEST, 27.10.2026).
//
//  K2 — une demande déposée le 27.10.26 pour la Schicht du 03.11.26 se
//  rangeait en KW44 / octobre (le jour du DÉPÔT). Le jour qui compte est
//  celui de la SCHICHT : Bericht (semaine, mois), prévision du mois,
//  positions de la statistique, mois de paie, carte de la Zuordnung.
//  Une Besonderheit (sans Schicht) garde le jour du dépôt.
//
//  K3 — la Zuordnung que personne n'a faite à la main ne se dit pas
//  « manuell zugeordnet » : ni la proposition de la machine (pas encore
//  libérée → Vorschlag), ni le dépôt du Beleg qui reprend tel quel les
//  Baustellen de la demande (→ « automatisch zugeordnet », compte comme
//  avant). « manuell » reste le geste humain.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { anfrageZeitpunkt, berichtAggregat, anfragenImZeitraum, genehmigteDesMonats, tankbelegeLeitstand,
  periodenKey } from "../logic.js";
import { kostenAusKraftstoff } from "../../statistik/sammler.js";

// Semaine du lundi 02.11.26 au dimanche 08.11.26, mardi = index 1 → 03.11.26.
const SCHICHT = "02.11-08.11.26_0_1_0";
const A = { id: "a1", maId: "ma-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 30,
  schichtId: SCHICHT, schichtInfo: { baustelle: "ECRAN-TEST", datum: "03.11.26" },
  createdAt: "2026-10-27T15:10:00.000Z", beleg: { id: "b1", createdAt: "2026-10-27T15:20:00.000Z" } };
const BES = { id: "a2", maId: "ma-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 12, besonderheit: true,
  schichtId: null, createdAt: "2026-10-27T15:10:00.000Z" };

describe("K2 — le jour d'une demande est celui de sa Schicht", () => {
  it("lu dans l'id de la Schicht, dans `schichtInfo.datum`, et sinon le dépôt", () => {
    expect(anfrageZeitpunkt(A)).toBe("2026-11-03T12:00:00");
    expect(anfrageZeitpunkt({ ...A, schichtId: "S1" })).toBe("2026-11-03T12:00:00");                 // repli : schichtInfo.datum
    expect(anfrageZeitpunkt({ ...A, schichtId: "S1", schichtInfo: { datum: "2026-11-03" } })).toBe("2026-11-03T12:00:00");
    expect(anfrageZeitpunkt({ ...A, schichtId: "29.12-04.01.27_0_4_0" })).toBe("2027-01-02T12:00:00"); // semaine à cheval sur l'an
    expect(anfrageZeitpunkt(BES)).toBe(BES.createdAt);
  });
  it("Bericht : KW45 / novembre, plus KW44 / octobre", () => {
    expect(berichtAggregat([A], "woche").zeilen.map((z) => z.key)).toEqual([periodenKey("2026-11-03T12:00:00", "woche")]);
    expect(periodenKey("2026-11-03T12:00:00", "woche")).toBe("2026-W45");
    expect(berichtAggregat([A], "monat").zeilen.map((z) => z.key)).toEqual(["2026-11"]);
    expect(anfragenImZeitraum([A], "woche", "2026-W45").map((a) => a.id)).toEqual(["a1"]);
    expect(anfragenImZeitraum([A], "woche", "2026-W44")).toEqual([]);
  });
  it("prévision du mois : la demande compte en novembre, pas en octobre", () => {
    expect(genehmigteDesMonats([A], "2026-11").map((a) => a.id)).toEqual(["a1"]);
    expect(genehmigteDesMonats([A], "2026-10")).toEqual([]);
    expect(genehmigteDesMonats([BES], "2026-10").map((a) => a.id)).toEqual(["a2"]);
  });
  it("statistique : la position du Vorschuss est datée du 03.11.26", () => {
    const pos = kostenAusKraftstoff({ anfragen: [A, BES], transaktionen: [], belege: [] });
    expect(pos.find((p) => p.quelleId === "a1").datum).toBe("2026-11-03");
    expect(pos.find((p) => p.quelleId === "a2").datum).toBe("2026-10-27");
  });
  it("la carte de la Zuordnung porte le jour de la Schicht", () => {
    expect(tankbelegeLeitstand({ anfragen: [A] })[0].datum).toBe("2026-11-03T12:00:00");
  });
  it("mois de paie : `monatDerAnfrage` lit aussi l'id de la Schicht (un `datum` d'écran non allemand)", () => {
    const src = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    expect(src).toMatch(/monatAus\(a && a\.schichtInfo && a\.schichtInfo\.datum\) \|\| monatAus\(anfrageZeitpunkt\(a\)\)/);
  });
});

describe("K3 — « manuell zugeordnet » seulement après un geste humain", () => {
  const K = [{ key: "02.11-08.11.26|0", title: "ECRAN-TEST" }];
  it("la proposition de la machine (pas libérée) n'est pas manuell : c'est un Vorschlag", () => {
    const z = { b1: { baustelleKey: "02.11-08.11.26|0", baustelle: "ECRAN-TEST", automatisch: true, status: "vorschlag", von: "Kraftstoff" } };
    const [t] = tankbelegeLeitstand({ anfragen: [A], zuordnung: z, kaesten: K });
    expect(t.status).toBe("auto");
    expect(t.automatisch).toBe(false);
  });
  it("le dépôt qui reprend les Baustellen de la demande : automatisch zugeordnet", () => {
    const z = { b1: { ziele: [{ baustelleKey: "02.11-08.11.26|0", baustelle: "ECRAN-TEST" }], modus: "automatisch", von: "Anna Muster" } };
    const [t] = tankbelegeLeitstand({ anfragen: [A], zuordnung: z, kaesten: K });
    expect(t.status).toBe("manuell");    // compte, comme avant
    expect(t.automatisch).toBe(true);    // et se dit automatique
  });
  it("le geste humain reste manuell", () => {
    const z = { b1: { baustelleKey: "02.11-08.11.26|0", baustelle: "ECRAN-TEST", von: "LN-Management", modus: "manuell" } };
    const [t] = tankbelegeLeitstand({ anfragen: [A], zuordnung: z, kaesten: K });
    expect([t.status, t.automatisch]).toEqual(["manuell", false]);
  });
  it("l'écran : une étiquette « automatisch zugeordnet » ; le dépôt du Beleg écrit `modus` d'après le choix", () => {
    const ui = readFileSync(new URL("../components/LeitstandZuordnung.jsx", import.meta.url), "utf8");
    expect(ui).toMatch(/automatisch: \{ farbe: "blau", ic: "🔗", label: "automatisch zugeordnet" \}/);
    expect(ui).toMatch(/\(t\.automatisch && STATUS_META\.automatisch\)/);
    const src = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    expect(src).toMatch(/\? "automatisch" : "manuell";/);
    expect(src).toMatch(/zuordnungAendern\(beleg\.id, \(\) => \(\{ ziele, note, modus, von: antragsteller, ts: jetzt \}\)\)/);
  });
});

describe("S3 — la position carburant porte d'où vient son chantier (une seule source)", () => {
  it("Schicht ou Zuordnung libérée → `zuordnung: automatisch` ; Besondere Fahrt → null (pauschal)", () => {
    const pos = kostenAusKraftstoff({ anfragen: [A, BES], transaktionen: [], belege: [] });
    expect(pos.find((p) => p.quelleId === "a1")).toMatchObject({ baustelle: "ECRAN-TEST", zuordnung: "automatisch" });
    expect(pos.find((p) => p.quelleId === "a2")).toMatchObject({ baustelle: null, zuordnung: null });
  });
});
