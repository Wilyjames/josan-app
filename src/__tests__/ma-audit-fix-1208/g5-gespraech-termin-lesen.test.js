// ============================================================
//  ma-audit-fix-1208 · G5 — LE GESPRÄCHSTERMIN DU MITARBEITER (abwesenheit/gespraechTermin.js).
//   · un « Termin bestätigen » refusé (PT409 : le décideur l'a déplacé) ne vidait PAS la lecture gardée une minute :
//     la ligne se relisait… dans la mémoire, gardait l'ancienne version, et le second essai retombait en PT409 ;
//   · une lecture refusée rendait [] — exactement comme « aucun Termin » — et ce [] restait gardé une minute.
//  Attendu : le refus vide la mémoire ; « illisible » se distingue (liste marquée) et n'est pas gardé.
//  ROUGE sur c7856fce90, VERT après correctif. Client simulé, données inventées.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import * as G from "../../modules/abwesenheit/gespraechTermin.js";

const T = { id: "gt-1", antrag_id: "a1", version: 1, beginn: "2026-12-15T09:00:00Z" };
function client({ lesen = () => ({ data: [T], error: null }), bestaetigen = () => ({ data: null, error: null }) } = {}) {
  const rpc = vi.fn(async (fn) => (fn.startsWith("gespraech_termine_lesen") ? lesen() : bestaetigen()));
  return { rpc };
}
beforeEach(() => { G.gespraechTermineVergessen(); G._bancGespraechClientSetzen(null); });

describe("G5 — refus et relecture", () => {
  it("PT409 sur « bestätigen » : la relecture suivante va au serveur (pas la minute gardée)", async () => {
    const c = client({ bestaetigen: () => ({ data: null, error: { code: "PT409", message: "veraltet" } }) });
    G._bancGespraechClientSetzen(c);
    await G.gespraechTermine2Lesen({ client: c, jetzt: 1000 });
    const r = await G.gespraechTerminBestaetigen(T, { client: c });
    expect(r).toMatchObject({ ok: false, code: "PT409" });
    await G.gespraechTermine2Lesen({ client: c, jetzt: 2000 });
    expect(c.rpc.mock.calls.filter(([fn]) => fn === "gespraech_termine_lesen_2")).toHaveLength(2);
  });
  it("lecture refusée : « illisible » se distingue de « aucun Termin », et la suivante réessaie", async () => {
    let n = 0;
    const c = client({ lesen: () => (n++ === 0 ? { data: null, error: { code: "42501" } } : { data: [], error: null }) });
    const l1 = await G.gespraechTermine2Lesen({ client: c, jetzt: 1000 });
    expect(l1).toEqual([]); expect(l1.unlesbar).toBe(true);
    await Promise.resolve();
    const l2 = await G.gespraechTermine2Lesen({ client: c, jetzt: 1500 });
    expect(c.rpc).toHaveBeenCalledTimes(2);
    expect(l2.unlesbar).not.toBe(true);   // vraiment vide
  });
  it("même chose pour la lecture simple (gespraech_termine_lesen)", async () => {
    const c = client({ lesen: () => { throw new Error("offline"); } });
    const l = await G.gespraechTermineLesen({ client: c, jetzt: 1000 });
    expect(l.unlesbar).toBe(true);
    await Promise.resolve();
    await G.gespraechTermineLesen({ client: c, jetzt: 1200 });
    expect(c.rpc).toHaveBeenCalledTimes(2);
  });
});
