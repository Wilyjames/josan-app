// rev-mateam (P005-03) — chemin « hôte » (prod) : les antraege de l'hôte + la lecture sonstige de Für dich.
// Les siens seulement (mitarbeiterId), jamais ceux du collègue, jamais un supprimé ; en Nur-Ansicht aucune lecture sonstige.
import { describe, it, expect } from "vitest";
const S = await import("../../lib/storage.js");
S.setDemo(true);
const { teamMaGesendetAusHost, teamMaGesendetLesen } = await import("../../modules/maTeamB1/useTeamMaGesendet.js");
const { sonstigeAntraegeRepository } = await import("../../modules/antraege/repository.js");

const ids = (g) => (g || []).flatMap((x) => x.eintraege.map((k) => k.id));
const HOST = [{ id: "u1", typ: "urlaub", name: "Mia Muster", mitarbeiterId: "m1", status: "eingereicht", erstellt: "2026-11-01T08:00:00Z" }];
const SONST = { antraege: [
  { id: "v1", typ: "vorschuss", name: "Mia Muster", mitarbeiterId: "m1", status: "beantragt", createdAt: "2026-11-05T08:00:00Z" },
  { id: "v2", typ: "vorschuss", name: "Kai Anders", mitarbeiterId: "m2", status: "beantragt", createdAt: "2026-11-06T08:00:00Z" },
  { id: "t1", typ: "tausch", name: "Mia Muster", mitarbeiterId: "m1", status: "kollege", createdAt: "2026-11-03T08:00:00Z" },
  { id: "v3", typ: "vorschuss", name: "Mia Muster", mitarbeiterId: "m1", status: "beantragt", createdAt: "2026-11-07T08:00:00Z", geloescht: true },
] };

describe("rev-mateam P005-03 · Gesendet lit aussi les sonstige Anträge", () => {
  it("hôte + sonstige : Vorschuss et Tausch du MA, du plus récent au plus ancien ; ni le collègue ni le supprimé", () => {
    expect(ids(teamMaGesendetAusHost(HOST, "Mia Muster", "m1", SONST))).toEqual(["v1", "t1", "u1"]);
  });
  it("la carte Vorschuss porte « gesendet am » (createdAt)", () => {
    const k = teamMaGesendetAusHost(HOST, "Mia Muster", "m1", SONST).flatMap((g) => g.eintraege).find((x) => x.id === "v1");
    expect(k).toMatchObject({ titel: "Vorschuss", am: "05.11." });
  });
  it("sans lecture sonstige (encore en cours, Nur-Ansicht) : l'hôte seul, comme avant", () => {
    expect(ids(teamMaGesendetAusHost(HOST, "Mia Muster", "m1", null))).toEqual(["u1"]);
  });
  it("Nur-Ansicht : teamMaGesendetLesen ne lit pas les sonstige (porte M3)", async () => {
    for (const k of Object.keys(S.MEM)) delete S.MEM[k];
    const v = await sonstigeAntraegeRepository.antragStellen({ typ: "vorschuss", mitarbeiterId: "m1", name: "Mia Muster", betrag: 50, grund: "x" });
    expect(ids(await teamMaGesendetLesen("Mia Muster", "m1"))).toContain(v.id);
    expect(ids(await teamMaGesendetLesen("Mia Muster", "m1", { nurLesen: true }))).not.toContain(v.id);
  });
});
