// R3.3 — Tausch: Anna (Zeile 0) und Carl (Zeile 1) arbeiten am selben Tag auf
// derselben Baustelle. Carls Antrag wurde mit „Für diese Schicht läuft schon ein
// Antrag“ abgelehnt, und bei Genehmigung von Annas Antrag fiel Carls weg.
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { sonstigeAntraegeRepository: repo, SCHICHT_HAT_SCHON_ANTRAG } = await import("../repository.js");

const TAG = "17.08-23.08.26";
const zeile = (pi) => ({ weekTag: TAG, block: 0, tag: 2, pi, label: "Mi" });
const stellen = (wer, name, ref) => repo.antragStellen({ mitarbeiterId: wer, name,
  typ: "tausch", zielMitarbeiterId: "bodo", grund: "Arzttermin", schichtRef: ref });

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("R3.3 ein Tausch je Zeile, nicht je Kasten", () => {
  it("zwei Kollegen im selben Kasten am selben Tag dürfen beide tauschen wollen", async () => {
    await stellen("anna", "Anna Muster", zeile(0));
    await expect(stellen("carl", "Carl Dritt", zeile(1))).resolves.toBeTruthy();
  });

  it("dieselbe Zeile bleibt gesperrt (auch gegen eine alte Referenz ohne Zeile)", async () => {
    await stellen("anna", "Anna Muster", zeile(0));
    await expect(stellen("anna2", "Anna Muster", zeile(0))).rejects.toThrow(SCHICHT_HAT_SCHON_ANTRAG);
    const ohneZeile = { ...zeile(0) }; delete ohneZeile.pi; expect("pi" in ohneZeile).toBe(false);   // même référence sans la ligne (eslint no-unused-vars levé, 11.11.2026)
    await expect(stellen("x", "Xaver", ohneZeile)).rejects.toThrow(SCHICHT_HAT_SCHON_ANTRAG);
  });

  it("die Genehmigung von Annas Tausch lässt Carls Antrag offen", async () => {
    const a = await stellen("anna", "Anna Muster", zeile(0));
    const c = await stellen("carl", "Carl Dritt", zeile(1));
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: "bodo", antwort: "ja" });
    await repo.antragBearbeiten({ id: a.id, status: "genehmigt", bearbeitetVon: "Eva Einsatz", darfEntscheiden: true });
    const C = (await repo.uebersicht()).antraege.find((x) => x.id === c.id);
    expect(C.status).not.toBe("entfallen");
  });
});
