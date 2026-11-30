// ============================================================
//  AUDIT A2 (30.11.2026) · soupçon 6a — la date de la cloche « Fahrzeug zugeordnet »
//  (fuhrpark/repository.js#meldeZuordnung) et la période de la Zuordnung dans l'Akte
//  (fahrzeugAkte.js#akteChronik) se lisaient au jour UTC et en ISO brut
//  (`String(von).slice(0, 10)`). La maison écrit le jour de BERLIN en JJ.MM.AAAA (lib/dates.js).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const Z = vi.hoisted(() => ({ gesendet: [] }));
vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { Z.gesendet.push(n); return n; }, sendeAlle: async (l) => { Z.gesendet.push(...l); return l; },
    raeumeAuf: async () => ({ entfernt: 0, ids: [] }), zurueckziehenAlle: async () => ({ entfernt: 0 }), meldungenVomTyp: async () => [] } };
});
import { MEM, setDemo } from "../../lib/storage.js";
import { fuhrparkRepository } from "../../modules/fuhrpark/repository.js";
import { akteChronik } from "../../modules/fuhrpark/fahrzeugAkte.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); Z.gesendet = []; });

describe("Fuhrpark · la Zuordnung dit le jour de Berlin, en JJ.MM.AAAA", () => {
  it("Akte : une Zuordnung posée à 00:30 à Berlin (23:30 UTC la veille) se lit au 30.11, pas au 29.11", () => {
    const c = akteChronik({ fahrzeugId: "f1", zuordnungen: [
      { id: "z1", fahrzeugId: "f1", mitarbeiterName: "MA", von: "2026-11-29T23:30:00.000Z", bis: null },
      { id: "z2", fahrzeugId: "f1", mitarbeiterName: "MA", von: "2026-12-01T00:00:00.000Z", bis: "2026-12-31T00:00:00.000Z" }] });
    const t = Object.fromEntries(c.filter((x) => x.typ === "zuordnung").map((x) => [x.id, x.text]));
    expect(t["z:z1"]).toContain("30.11.2026 → offen");
    expect(t["z:z2"]).toContain("01.12.2026 → 31.12.2026");
  });

  it("cloche « Fahrzeug zugeordnet » d'une période : « (01.12.2026 – 31.12.2026) », jamais l'ISO", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "XX-Z 1", typ: "auto", tuevBis: "2027-10-01" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-z1", { nummer: "B-1", klassen: "B", gueltigBis: "2030-01-01" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "ma-z1", mitarbeiterName: "MA", von: "2026-12-01", bis: "2026-12-31" });
    const n = Z.gesendet.find((x) => x.typ === "fahrzeug_zugeordnet");
    expect(n, "la cloche part").toBeTruthy();
    expect(n.text).toContain("(01.12.2026 – 31.12.2026)");
    expect(n.text).not.toMatch(/\d{4}-\d{2}-\d{2}/);
  });
});
