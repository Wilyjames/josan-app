// ============================================================
//  APP-AUDIT MAT (28.11.2026) — la perte nachträglich rend l'id QUE LE SERVEUR A ÉCRIT.
//  La porte material_verlust_nachtraeglich (418401) donne à l'entrée son propre id
//  ('vn-…') ; le client rendait l'id qu'il avait tiré lui-même. Ce faux id part dans
//  la ligne du Verlauf (ref) et dans la décision sur la déclaration du MA
//  (VerlustMelden.jsx → verlustMaEntscheiden({ verlustId })) : la trace pointe vers
//  une entrée qui n'existe pas. Vrai client (storage.js + materialRepository) sur
//  PGlite, toutes les migrations, sous RLS. Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { werkbank, START } from "../audit-1111/_material-ma.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__appAuditMatVn || (globalThis.__appAuditMatVn = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));
const { G } = globalThis.__appAuditMatVn || (globalThis.__appAuditMatVn = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);

beforeAll(async () => { await W.aufbauen(START()); await W.schalter("material:verlust_nachtraeglich", "an"); }, 300000);
afterAll(async () => { await W.abbauen(); });

describe("APP-AUDIT MAT · Verlust nachträglich par la porte", () => {
  it("l'id rendu est celui de l'entrée écrite au serveur", async () => {
    const M = await W.mona();
    const g = await W.geste(() => M.M.verlustFeststellen({ artikelId: "art-kabel", baustelle: "Alte Baustelle", menge: 3,
      grund: "beim Inventar nicht gefunden", wer: "Mona Lager", rolle: "material" }));
    expect(g.fehler).toBeNull();
    const vn = g.s.verlusteNachtraeglich || [];
    expect(vn).toHaveLength(1);
    expect(g.s.inventar.find((a) => a.id === "art-kabel").bestand).toBe(47);
    expect(g.wert.weg).toBe("nachtraeglich");
    expect(g.wert.eintrag.id, "l'id rendu au geste (Verlauf, verlustId)").toBe(vn[0].id);
  }, 300000);
});
