// ============================================================
//  EXT-26 · 28.10.2026 — 3.5.5 (OFFEN-Liste n°1) · « Dashboards
//  zurücksetzen » ATOMAR ODER VOLLSTÄNDIG. Une clé refuse au milieu de la
//  boucle (ici `state:brett`, une écriture qui lève — droit, réseau,
//  collision) : les clés SUIVANTES sont quand même vidées, l'audit et le
//  Verlauf nomment la clé refusée, et le geste finit en erreur qui le dit.
//  Rouge sans le fix (la boucle s'arrêtait : finanzen plein, pas d'audit).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const zustand = vi.hoisted(() => ({ verweigere: null }));
vi.mock("../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: async (k, v, ...rest) => {
    if (k === zustand.verweigere) throw new Error("permission denied (bank)");
    return echt.sSet(k, v, ...rest);
  } };
});

const { MEM, setDemo, sGet, sSet } = await import("../../lib/storage.js");
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");
const { dashboardsZuruecksetzen, dashboardResetAudit } = await import("../../lib/backup.js");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Test Admin", rolle: "Administrator" });
  zustand.verweigere = null;
});

describe("EXT-26 · 3.5.5 · Dashboards-Reset : jusqu'au bout, et il dit ce qui a refusé", () => {
  it("une clé refuse au milieu → les suivantes sont vidées, l'audit et le Verlauf la nomment, le geste échoue en le disant", async () => {
    await sSet("state:brett", [{ id: "b1" }]);
    await sSet("state:finanzen", { rechnungen: [{ nr: "RE-1" }], margeZiel: 20 });
    zustand.verweigere = "state:brett";
    await expect(dashboardsZuruecksetzen({ rolle: "master", wer: "Test Admin", grund: "Bank" }))
      .rejects.toThrow(/unvollständig.*state:brett/);
    zustand.verweigere = null;
    expect((await sGet("state:finanzen", {})).rechnungen).toEqual([]);      // après brett : vidé quand même
    const audit = await dashboardResetAudit();
    expect(audit.at(-1)).toMatchObject({ aktion: "dashboards_zurueckgesetzt", fehlgeschlagen: ["state:brett"] });
    const z = (await verlaufListe("system")).find((e) => e.aktion === "dashboards_zurueckgesetzt");
    expect(z.details.fehlgeschlagen).toEqual(["state:brett"]);
  });

  it("rien ne refuse → comme avant : pas d'erreur, pas de champ `fehlgeschlagen`", async () => {
    const e = await dashboardsZuruecksetzen({ rolle: "master", wer: "Test Admin", grund: "Bank" });
    expect(e.fehlgeschlagen).toBeUndefined();
    expect(e.bereiche).toBeGreaterThan(0);
  });
});
