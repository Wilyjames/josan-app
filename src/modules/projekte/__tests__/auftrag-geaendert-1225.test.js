// AUFTRAG GEÄNDERT (JUMEAU-3, 25.12.2026) : wer es erfährt, mit welchen Worten, und dass nie ein Betrag dabei steht.
import { describe, expect, it } from "vitest";
import { auftragGeaendertGlocken, auftragGeaendertIds } from "../auftragGeaendert1225.js";
import { einordnung, WEITERE } from "../../signale1216/signalStandard.js";

const nt = (x = {}) => ({ id: "n1", projektId: "p1", nr: "N-001", typ: "zeitraum", betreff: "Zwei Tage länger", betrag: 1234.5, status: "genehmigt", verlauf: [{ von: "eingereicht", nach: "genehmigt", ts: "2026-12-25T10:00:00Z" }], ...x });
const P = [{ id: "p1", titel: "Muster-Projekt" }];

describe("Auftrag geändert", () => {
  it("ruft Einsatzleitung, Fahrgemeinschaft und Unterkunft, jede mit ihrem Schirm", async () => {
    const g = await auftragGeaendertGlocken(nt(), [nt()], P);
    expect(g.map((x) => [x.an, x.ziel.view])).toEqual([["dispo:einsatzleiter", "plan"], ["dispo:fahrgemeinschaft", "fahrgemeinschaft"], ["dispo:unterkunft", "unterkunft"]]);
    expect(g[0]).toMatchObject({ typ: "auftrag_geaendert", titel: "Auftrag geändert: Muster-Projekt", text: "Der Zeitraum ist anders. Nachtrag N-001 ist genehmigt. Bitte den Wochenplan prüfen." });
    expect(g.map((x) => x.id)).toEqual(auftragGeaendertIds("n1"));
  });
  it("nie ein Betrag", async () => { expect(JSON.stringify(await auftragGeaendertGlocken(nt(), [nt()], P))).not.toMatch(/1234|€/); });
  it("ohne Genehmigung, ohne Projekt : keine Glocke", async () => {
    for (const x of [nt({ status: "abgelehnt" }), nt({ projektId: "" }), null]) expect(await auftragGeaendertGlocken(x, [x], P)).toEqual([]);
  });
  it("ein freier Nachtrag sagt seinen Betreff ; ein Projekt ohne Titel bekommt keine Kennung", async () => {
    const n = nt({ typ: "frei" }), g = await auftragGeaendertGlocken(n, [n], []);
    expect(g[2].text).toMatch(/^Zwei Tage länger\. /); expect(g[2].titel).toBe("Auftrag geändert: ein Projekt");
  });
  it("die Sorte hat ihren Namen", () => { expect(WEITERE.auftrag_geaendert.name).toBe("Auftrag geändert"); expect(einordnung("auftrag_geaendert").klasse).toBe("person"); });
});
