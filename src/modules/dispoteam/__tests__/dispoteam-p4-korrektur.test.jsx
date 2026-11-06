// ============================================================
//  06.11.2026 · DISPO-TEAM — CORRECTIONS DE LA RELECTURE P4 (côté client, SSR).
//  M4 : le statut part au serveur par dispo_status_setzen, jamais tout l'annuaire.
//  Mineurs : voir chaque bloc. Noms et adresses INVENTÉS.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { statusSpeichern, statusBauen } from "../modern.js";

const P = {
  "tom.leiter@example.test": { email: "tom.leiter@example.test", name: "Tom Leiter", drole: "teamleiter", id: "k-tom" },
  "eva.einsatz@example.test": { email: "eva.einsatz@example.test", name: "Eva Einsatz", drole: "einsatzleiter", id: "k-eva" },
};
const TOM = { email: "tom.leiter@example.test", kontoId: "k-tom", name: "Tom Leiter" };

describe("M4 · statut côté serveur", () => {
  it("mode serveur : un seul appel dispo_status_setzen avec MON statut ; l'annuaire n'est jamais réécrit", async () => {
    const schreiben = vi.fn(), rpc = vi.fn(async () => ({}));
    const s = statusBauen({ text: "Auf Baustelle", emoji: "🏗️", dauer: "aendern" });
    await statusSpeichern({ dispoProfiles: P, ich: TOM, fuer: TOM, status: s, schreiben, rpc });
    expect(schreiben).not.toHaveBeenCalled();
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc.mock.calls[0]).toEqual(["dispo_status_setzen", { p_text: "Auf Baustelle", p_emoji: "🏗️", p_bis: null }]);
  });
  it("mode serveur : effacer = texte vide ; pour un autre : refus AVANT tout appel", async () => {
    const rpc = vi.fn(async () => null);
    await statusSpeichern({ dispoProfiles: P, ich: TOM, fuer: TOM, status: null, schreiben: vi.fn(), rpc });
    expect(rpc.mock.calls[0]).toEqual(["dispo_status_setzen", { p_text: "", p_emoji: "", p_bis: null }]);
    expect(() => statusSpeichern({ dispoProfiles: P, ich: TOM, fuer: { email: "eva.einsatz@example.test" }, status: statusBauen({ text: "x" }), schreiben: vi.fn(), rpc })).toThrow(/eigene/);
    expect(rpc).toHaveBeenCalledTimes(1);
  });
});
