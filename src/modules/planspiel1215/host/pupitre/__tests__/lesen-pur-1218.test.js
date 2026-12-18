// ============================================================
//  PUPITRE · lesenPur.js (fenêtre P, LOT D-2) — la lecture pure du Stopp pour les autres écrans : rien lu → « nicht
//  gelesen » (jamais « läuft ») ; clé serveur AUS → rien n'est stoppé ; Lohn jamais ; le motif n'est jamais rendu.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { stoppStand, bereichGestoppt, stoppWort, STOPP_DOMAENEN } from "../lesenPur.js";

describe("lesenPur", () => {
  it("réponse absente, refus, forme inconnue → non lue, « nicht gelesen »", () => {
    for (const a of [null, undefined, {}, { fehler: "x" }, [], { an: "ja" }]) {
      const s = stoppStand(a);
      expect(s.gelesen).toBe(false);
      expect(bereichGestoppt(s, "plan")).toBe(null);
      expect(stoppWort(s, "plan")).toBe("nicht gelesen");
    }
  });
  it("clé serveur AN : les Bereiche stoppés, triés, avec « seit » ; inconnus et lohn ignorés ; motif absent", () => {
    const s = stoppStand({ an: true, darf: true, gestoppt: { res: { seit: "2026-12-18T17:00:00Z", grund: "privat" }, plan: { seit: "2026-12-18T16:00:00Z" }, lohn: {}, xyz: {} } });
    expect(s.gestoppt).toEqual(["plan", "res"]);
    expect(s.seit).toEqual({ plan: "2026-12-18T16:00:00Z", res: "2026-12-18T17:00:00Z" });
    expect(JSON.stringify(s)).not.toContain("privat");
    expect(stoppWort(s, "plan")).toBe("gestoppt");
    expect(stoppWort(s, "terrain")).toBe("läuft");
    expect(bereichGestoppt(s, "lohn")).toBe(false);
    expect(Object.isFrozen(s) && Object.isFrozen(s.gestoppt)).toBe(true);
  });
  it("clé serveur AUS : une ligne restée en table ne stoppe rien (AUS = identique)", () => {
    const s = stoppStand({ an: false, gestoppt: { plan: { seit: "2026-12-18T16:00:00Z" } } });
    expect(s.gelesen).toBe(true); expect(s.gestoppt).toEqual([]);
    expect(stoppWort(s, "plan")).toBe("läuft");
  });
  it("les 10 codes de la migration 20261218450000 ; aucun import, aucun appel réseau", () => {
    expect(STOPP_DOMAENEN).toHaveLength(10);
    expect(STOPP_DOMAENEN).not.toContain("lohn");
    const src = fs.readFileSync(path.resolve(__dirname, "../lesenPur.js"), "utf8");
    expect(src).not.toMatch(/^import /m);
    expect(src).not.toMatch(/\.rpc\(|fetch\(|supabase\./);
  });
});
