// R3.3 — Austritt: ein genehmigter (auch teilweise abgezogener) Vorschuss fiel
// mit allen offenen Anträgen auf „entfallen“ und verschwand aus Lohn › Abzüge;
// die letzte Abrechnung zog nichts mehr ab.
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");

const ANNA = "p-r33-anna";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

async function genehmigterVorschuss(betrag) {
  const v = await repo.antragStellen({ mitarbeiterId: ANNA, name: "Anna Muster",
    typ: "vorschuss", betrag, grund: "Umzug" });
  await repo.antragBearbeiten({ id: v.id, status: "genehmigt", bearbeitetVon: "Lena Lohn", darfEntscheiden: true });
  return v;
}

describe("R3.3 Austritt und Vorschuss", () => {
  it("ein genehmigter Vorschuss (150,50 €) bleibt genehmigt", async () => {
    const g = await genehmigterVorschuss(150.5);
    const zu = await repo.mitarbeiterEntfernt(ANNA, "Vera Klein");
    expect(zu.map((x) => x.id)).not.toContain(g.id);
    const A = (await repo.uebersicht()).antraege;
    expect(A.find((x) => x.id === g.id)).toMatchObject({ status: "genehmigt", betrag: 150.5 });
  });

  it("der Rest eines teilweise abgezogenen Vorschusses (600 € − 200 €) bleibt abziehbar", async () => {
    const g = await genehmigterVorschuss(600);
    const r1 = await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "Lena Lohn", betrag: 200, aenderungsGrund: "Rate" });
    const m1 = (await repo.uebersicht()).antraege.find((y) => y.id === g.id).abzugMonat;
    expect(r1).toBeTruthy();
    const [jj, mm] = m1.split("-").map(Number);
    const m2 = mm === 12 ? `${jj + 1}-01` : `${jj}-${String(mm + 1).padStart(2, "0")}`;
    await repo.mitarbeiterEntfernt(ANNA, "Vera Klein");
    const x = (await repo.uebersicht()).antraege.find((y) => y.id === g.id);
    expect(x.status).toBe("genehmigt");
    await repo.vorschussAbziehen({ id: g.id, abgezogenVon: "Lena Lohn", monat: m2, betrag: 400 });
    const y = (await repo.uebersicht()).antraege.find((z) => z.id === g.id);
    expect(y.status).toBe("abgezogen");
  });
});
