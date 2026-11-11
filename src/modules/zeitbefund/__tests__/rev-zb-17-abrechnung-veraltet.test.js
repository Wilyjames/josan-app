// REVUE zeitbefund (M1.c-zeit, 11.11, axe collisions) — deux Lohn-Manager décomptent la même journée.
// A décompte 420 min ; B, écran encore sans décompte, pose 480 min : la ligne de B devenait la paie, en
// silence, et A ne le savait pas. Désormais l'écran dit quel décompte il voyait (`erwartetAbrechnung` :
// son id, ou null pour « aucun ») ; si un autre est arrivé depuis, la porte refuse et le dit.
// Sans `erwartetAbrechnung` (appelant d'avant) : inchangé. MONDE INVENTÉ.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { MEM, setDemo, setGlobalDemo, sGet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { zeitbefundRepository, ABRECHNUNG_INZWISCHEN } = await import("../repository.js");
const { letzteAbrechnung } = await import("../abrechnung.js");

const FALL = { sid: "S-ABR", tag: "2026-11-10", person: { name: "Testperson Erfunden" },
  ort: { weekTag: "09.11-15.11.26", bi: 0, d: 1, pi: 0 }, kategorie: "schicht_vor_ort_geaendert",
  funktion: "999 Büro", vorschlagMinuten: 450, satzCentProStunde: 1500, rolle: "lohn" };
const aktiv = async () => letzteAbrechnung((Object.values((await sGet("state:zeitbefunde", {})) || {})[0] || {}).korrekturen);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Lohn A (erfunden)", drole: "lohn" }); setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("REV-ZB-17 · décompte posé depuis un écran périmé", () => {
  it("B voyait « aucun décompte », A a décompté entre-temps : refus dit, la paie reste celle de A", async () => {
    await zeitbefundRepository.abrechnungSetzen({ ...FALL, minuten: 480, text: "Schicht länger (erfunden)", akteur: "Lohn A (erfunden)", erwartetAbrechnung: null });
    await expect(zeitbefundRepository.abrechnungSetzen({ ...FALL, minuten: 420, text: "früher Schluss (erfunden)", akteur: "Lohn B (erfunden)", erwartetAbrechnung: null }))
      .rejects.toThrow(ABRECHNUNG_INZWISCHEN);
    expect((await aktiv()).minuten).toBe(480);
  });
  it("témoin : B voyait le décompte de A et le remplace — passe", async () => {
    const a = await zeitbefundRepository.abrechnungSetzen({ ...FALL, minuten: 480, text: "Schicht länger (erfunden)", akteur: "Lohn A (erfunden)", erwartetAbrechnung: null });
    await zeitbefundRepository.abrechnungSetzen({ ...FALL, minuten: 420, text: "früher Schluss (erfunden)", akteur: "Lohn B (erfunden)", erwartetAbrechnung: a.id });
    expect((await aktiv()).minuten).toBe(420);
  });
  it("sans `erwartetAbrechnung` : comportement d'avant", async () => {
    await zeitbefundRepository.abrechnungSetzen({ ...FALL, minuten: 480, text: "Schicht länger (erfunden)", akteur: "Lohn A (erfunden)" });
    await zeitbefundRepository.abrechnungSetzen({ ...FALL, minuten: 420, text: "früher Schluss (erfunden)", akteur: "Lohn B (erfunden)" });
    expect((await aktiv()).minuten).toBe(420);
  });
});
