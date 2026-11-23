// ============================================================
//  NUIT 23.11 · n°606 · d3-09 — LA CRÉATION D'UN AUSHANG SANS TRACE LISIBLE.
//  `anschlaegeRepository.erstellen` écrit bien sa ligne « anschlag_erstellt », mais elle
//  ne dit pas CE QUI a été publié (`nachher` vide) ni si une Lesebestätigung va être
//  demandée. Les sœurs (`aendern`, `loeschen`) portent leur avant/après.
//  Correctif sous read_from["anschlaege:erstellt_spur_1123"] = "an" (AUS par défaut).
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";

const S = await import("../../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../../../lib/verlauf.js");
const { anschlaegeRepository } = await import("../../../modules/anschlaege/repository.js");
const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");

const SCHALTER = "anschlaege:erstellt_spur_1123";
const VON = "Test Projektleitung";
const ROLLE = "projektmanager";
const GESTE = {
  titel: "Testaushang Betriebsversammlung", text: "Testtext für die Versammlung am Freitag.",
  zielgruppe: "alle", gueltigBis: "2099-12-04", dateiName: null, dateiId: null, von: VON, vonRolle: ROLLE,
};
const spur = async () => ((await verlaufListe("anschlaege")) || []).filter((e) => e.aktion === "anschlag_erstellt");

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; setVerlaufAkteur({ name: VON, rolle: ROLLE }); });
afterEach(() => schalterLeserSetzen(null));

describe("d3-09 · la ligne de publication dit ce qui a été publié", () => {
  it("AN : `nachher` = le titre, et la Lesebestätigung demandée est dite", async () => {
    schalterLeserSetzen(() => ({ [SCHALTER]: "an" }));
    const r = await anschlaegeRepository.erstellen(GESTE);
    const l = await spur();
    expect(l).toHaveLength(1);
    expect(l[0].ref).toBe(r.anschlag.id);
    expect(l[0].nachher).toBe(r.anschlag.titel);
    expect(l[0].details).toMatchObject({ zielgruppe: "alle", gueltigBis: "2099-12-04", lesebestaetigungFaellig: true });
  });
  it("AN : un Aushang déjà échu ne réclame pas de Lesebestätigung", async () => {
    schalterLeserSetzen(() => ({ [SCHALTER]: "an" }));
    await anschlaegeRepository.erstellen({ ...GESTE, gueltigBis: "2020-01-01" });
    const [l] = await spur();
    expect(l.details.lesebestaetigungFaellig).toBe(false);
  });
  it("AUS (défaut) : la ligne d'avant, sans `nachher` ni le champ neuf", async () => {
    await anschlaegeRepository.erstellen(GESTE);
    const [l] = await spur();
    expect(l.nachher == null).toBe(true);
    expect(l.details).not.toHaveProperty("lesebestaetigungFaellig");
  });
});
