import { describe, it, expect, vi } from "vitest";
import { stufeSetzen, autopilotLesen } from "../lesen.js";
import { montieren, laden } from "../teil.js";
import { piedFuer, PIEDS } from "../../../innenPied1221.js";

const K7 = (x) => x === "planspiel:ville_autopilot_1222";
describe("K7 · le branchement", () => {
  it("clé AUS : aucun pied ; AN : au-dessus dans ap.*, dessous ailleurs", () => {
    expect(piedFuer("ap.netz", { an: () => false })).toBe(null); expect(montieren({}, { an: () => false })).toBe(null); expect(montieren({ profil: "chefin" }, { an: K7 }).laden).toBe(laden);
    expect(PIEDS.some((p) => p.rang === -2)).toBe(true); expect(piedFuer("ap.netz", { an: K7 }).oben).toBe(true); expect(piedFuer("org.haende", { an: K7 }).oben).toBeUndefined(); expect(piedFuer("bau.x", { an: K7 })).toBe(null);
  });
  it("avec le moteur au même lieu : les deux, l'autopilote d'abord", async () => {
    const f = piedFuer("org.haende", { an: (x) => K7(x) || x === "planspiel:plan_konzept_1222" }); expect(f.oben).toBeUndefined(); expect(typeof (await f.pied.laden())).toBe("function"); expect(f.pied.dazu({ profil: "chefin" }).dazuJe.length).toBe(2);
  });
});
describe("K7 · lire et écrire", () => {
  it("hors Leitung : rien n'est demandé ; une lecture qui tombe vaut null", async () => {
    const leser = { faelle: vi.fn(async () => { throw new Error("x"); }), regler: vi.fn(async () => ({ verlauf: [] })) };
    expect(await autopilotLesen({ profil: "einsatzleiter", leitung: false, leser })).toEqual({ faelle: null, regler: null, seite: null, seit: null }); expect(leser.faelle).not.toHaveBeenCalled();
    expect(await autopilotLesen({ profil: "chefin", leitung: true, leser })).toEqual({ faelle: null, regler: { verlauf: [] }, seite: null, seit: null });
  });
  it("le geste existant : droit d'abord, raison transmise", async () => {
    const autonomieSetzen = vi.fn(async () => ({ vorher: 2, stufe: 3 }));
    expect((await stufeSetzen({ id: "k", stufe: 3, grund: "g" }, { profil: "chefin", darf: false, porten: { autonomieSetzen } })).ok).toBe(false); expect(autonomieSetzen).not.toHaveBeenCalled();
    expect(await stufeSetzen({ id: "k", stufe: 3, grund: "g" }, { profil: "chefin", darf: true, porten: { autonomieSetzen } })).toEqual({ ok: true, vorher: 2 }); expect(autonomieSetzen).toHaveBeenCalledWith({ id: "k", stufe: 3, grund: "g" });
  });
});
