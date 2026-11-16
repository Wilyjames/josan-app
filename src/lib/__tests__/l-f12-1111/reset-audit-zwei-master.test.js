// ============================================================
//  l-f12 (11.11.2026) — DEUX GESTES D'ADMINISTRATION EN MÊME TEMPS : LE
//  JOURNAL DES REMISES À ZÉRO PERDAIT UNE LIGNE.
//
//  `dashboardsZuruecksetzen` et `adminProtokolleLoeschen` lisaient l'audit
//  (`state:admin_reset_audit`) AVANT leur long travail (photo, ~120 magasins),
//  puis écrivaient `[...auditVorher, eintrag]` à la fin. Une ligne posée entre
//  les deux par un autre onglet / un second Administrator (remise à zéro,
//  effacement des protocoles) était écrasée — et ce journal est justement
//  celui qui « survit » (Q48). L'audit se relit maintenant AU MOMENT d'écrire,
//  dans la file du magasin (`sSeriell`), comme `state:material` juste au-dessus.
//  Le second geste est joué ici par une écriture qui tombe au milieu du premier.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const H = { beim: null, fremd: null, erledigt: false };
vi.mock("../../storage.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    sSet: async (k, v, ...rest) => {
      const r = await echt.sSet(k, v, ...rest);
      if (H.beim && k === H.beim && !H.erledigt) {
        H.erledigt = true;
        const a = await echt.sGet("state:admin_reset_audit", []);
        await echt.sSet("state:admin_reset_audit", [...(Array.isArray(a) ? a : []), H.fremd]);
      }
      return r;
    },
  };
});

const S = await import("../../storage.js");
S.setDemo(true);
const { dashboardsZuruecksetzen, adminProtokolleLoeschen, dashboardResetAudit, ADMIN_RESET_AUDIT_KEY } = await import("../../backup.js");

const ALT = { id: "admin-reset-alt", aktion: "dashboards_zurueckgesetzt", wer: "P-ADMIN-1", grund: "früher", ts: "2026-11-01T08:00:00.000Z" };
const FREMD = { id: "admin-protokolle-fremd", aktion: "protokolle_geloescht", wer: "P-ADMIN-2", grund: "zweiter Tab", ts: "2026-11-11T09:00:00.000Z" };

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  Object.assign(H, { beim: null, fremd: FREMD, erledigt: false });
  await S.sSet(ADMIN_RESET_AUDIT_KEY, [ALT]);
  await S.sSet("state:material", { inventar: [{ id: "i1", name: "P-ARTIKEL" }], audit: [{ id: "a1" }] });
});

describe("le journal des remises à zéro ne perd pas la ligne d'un geste concurrent", () => {
  it("remise à zéro des tableaux : la ligne posée pendant le geste reste, la sienne s'ajoute", async () => {
    H.beim = "state:material";
    await dashboardsZuruecksetzen({ rolle: "master", wer: "P-ADMIN-1", grund: "Bank" });
    const ids = (await dashboardResetAudit()).map((x) => x.id);
    expect(H.erledigt, "le geste concurrent a bien eu lieu").toBe(true);
    expect(ids).toContain("admin-reset-alt");
    expect(ids, "la ligne du second Administrator n'est pas écrasée").toContain("admin-protokolle-fremd");
    expect(ids.filter((i) => String(i).startsWith("admin-reset-")).length, "et celle de ce geste est là").toBe(2);
    expect(ids.length).toBe(3);
  });

  it("effacement des protocoles : même règle", async () => {
    H.beim = "state:material";
    H.fremd = { ...FREMD, id: "admin-reset-fremd", aktion: "dashboards_zurueckgesetzt" };
    await adminProtokolleLoeschen({ rolle: "master", wer: "P-ADMIN-1", grund: "Bank" });
    const ids = (await dashboardResetAudit()).map((x) => x.id);
    expect(H.erledigt).toBe(true);
    expect(ids).toContain("admin-reset-alt");
    expect(ids, "la ligne du second geste n'est pas écrasée").toContain("admin-reset-fremd");
    expect(ids.filter((i) => String(i).startsWith("admin-protokolle-")).length).toBe(1);
    expect(ids.length).toBe(3);
  });

  it("sans concurrence : une ligne de plus, rien d'autre", async () => {
    await dashboardsZuruecksetzen({ rolle: "master", wer: "P-ADMIN-1", grund: "Bank" });
    expect((await dashboardResetAudit()).length).toBe(2);
  });
});
