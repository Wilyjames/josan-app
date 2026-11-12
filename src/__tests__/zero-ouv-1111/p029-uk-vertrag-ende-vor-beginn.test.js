// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : Unterkunft › Unterkünfte › « + Neue Unterkunft » avec Vertrag von 31.12.2026, bis 01.01.2026 :
// la maison est créée quand même (dates inversées gardées sur la fiche, carte « Vertrag 2026-12-31 → 2026-01-01 »),
// seul le bail est refusé — à verdir par la correction dans src/modules/unterkunft/logic.js (unterkunftFehler, l.1006-1011).
// PARCOURS 029 (Einsatzleiter), 11.11.2026. Données inventées.
import { describe, it, expect, vi, beforeEach } from "vitest";

const kv = new Map();
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt,
    sGet: async (k, d) => (kv.has(k) ? JSON.parse(JSON.stringify(kv.get(k))) : d),
    sSet: async (k, v) => { kv.set(k, JSON.parse(JSON.stringify(v))); return true; },
  };
});

import { unterkunftFehler } from "../../modules/unterkunft/logic.js";

describe("parcours 029 · Unterkunft anlegen : Vertragsende vor Beginn", () => {
  beforeEach(() => kv.clear());
  it("la règle de la fiche refuse un bail qui finit avant de commencer (rien n'est créé)", () => {
    const f = unterkunftFehler({ name: "Haus Test", plaetze: 5, kostenMonat: 1200.5, vertragsBeginn: "2026-12-31", vertragsEnde: "2026-01-01" });
    expect(f).toMatch(/Vertragsende/);
  });
  it("une fiche cohérente reste acceptée", () => {
    expect(unterkunftFehler({ name: "Haus Test", vertragsBeginn: "2026-01-01", vertragsEnde: "2026-12-31" })).toBeNull();
    expect(unterkunftFehler({ name: "Haus Test", vertragsBeginn: "2026-01-01", vertragsEnde: "" })).toBeNull();
  });
  it("le geste complet : la maison n'est PAS posée quand le bail est refusé", async () => {
    const { unterkunftMitVertragAnlegen } = await import("../../modules/unterkunft/anlegenMitVertrag.js");
    let fehler = null;
    try { await unterkunftMitVertragAnlegen({ name: "Haus Test", adresse: "Musterweg 1", plaetze: 5, kostenMonat: "1200", vertragsBeginn: "2026-12-31", vertragsEnde: "2026-01-01" }, "Bank"); }
    catch (e) { fehler = e; }
    const haeuser = (kv.get("state:unterkunft") || {}).unterkuenfte || [];
    expect(fehler).not.toBeNull();
    expect(haeuser).toHaveLength(0);
  });
});
