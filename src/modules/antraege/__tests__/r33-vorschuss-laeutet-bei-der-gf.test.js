// R3.3 · F3 (Inhaber via Koordinator, 27.10.2026) — Ein neuer Vorschuss läutete
// bei Verwaltung und Lohn, nie bei der Geschäftsführung, die ihn mit Lohn
// entscheidet. Fällt der Antrag weg, wird auch ihre Glocke zurückgezogen.
import { describe, it, expect, beforeEach, vi } from "vitest";

const GESENDET = [], ZURUECK = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; },
    zurueckziehen: async (id) => { ZURUECK.push(id); } } };
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");

beforeEach(() => { setDemo(true); GESENDET.length = 0; ZURUECK.length = 0; for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("R3.3 F3 Vorschuss-Glocke für die Geschäftsführung", () => {
  it("dispo:chefin bekommt die Glocke, neben Lohn und Verwaltung", async () => {
    const v = await repo.antragStellen({ mitarbeiterId: "anna", name: "Anna Muster", typ: "vorschuss", betrag: 200, grund: "Umzug" });
    const an = GESENDET.filter((n) => String(n.id || "").startsWith("antrag:" + v.id)).map((n) => n.an).sort();
    expect(an).toEqual(["dispo:chefin", "dispo:lohn", "dispo:verwaltung"]);
  });
  it("ein Tausch läutet nicht bei der Geschäftsführung", async () => {
    await repo.antragStellen({ mitarbeiterId: "anna", name: "Anna Muster", typ: "tausch", zielMitarbeiterId: "bodo",
      grund: "Arzt", schichtRef: { weekTag: "KW", block: 0, tag: 1, pi: 0 } });
    expect(GESENDET.map((n) => n.an)).not.toContain("dispo:chefin");
  });
  it("fällt der Vorschuss weg, verschwindet auch die GF-Glocke", async () => {
    const v = await repo.antragStellen({ mitarbeiterId: "anna", name: "Anna Muster", typ: "vorschuss", betrag: 200, grund: "Umzug" });
    await repo.mitarbeiterEntfernt("anna", "Vera Klein");
    expect(ZURUECK).toContain("antrag:" + v.id + ":gf");
  });
});
