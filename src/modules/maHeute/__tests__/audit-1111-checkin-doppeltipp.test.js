// ============================================================
//  11.11.2026 · audit maHeute.
//  H3 — DOUBLE TAP SUR « 📍 Ich bin vor Ort » : deux gestes partaient (deux checkinBuchen, deux
//       statusMelden, deux toasts). Le magasin rend bien la présence déjà écrite, mais seulement
//       une fois la PREMIÈRE écriture posée ; ici le second tap ne part plus tant que le premier court.
// ============================================================
import { describe, it, expect, vi } from "vitest";

const { checkinAusfuehren } = await import("../checkin.js");

const ME = { id: "ma-1", name: "Erika Muster" };
const SCHICHT = { ref: "KW46:0:1:ma-1", startIso: "2026-11-10T06:00:00.000Z", baustelle: "BS-014" };

describe("H3 · un double tap ne pointe qu'une fois", () => {
  it("deux taps coup sur coup : UN checkinBuchen, UN statut, UN toast ; le second rend « unterwegs »", async () => {
    let fertig; const warten = new Promise((r) => { fertig = r; });
    const sa = { checkinBuchen: vi.fn(async () => { await warten; return {}; }) };
    const statusMelden = vi.fn(async () => ({ ok: true }));
    const toast = vi.fn();
    const a = checkinAusfuehren({ sa, me: ME, schicht: SCHICHT, toast, statusMelden });
    const b = checkinAusfuehren({ sa, me: ME, schicht: SCHICHT, toast, statusMelden });
    fertig();
    expect(await b).toEqual({ ok: false, grund: "unterwegs" });
    expect(await a).toEqual({ ok: true, status: true });
    expect(sa.checkinBuchen).toHaveBeenCalledTimes(1);
    expect(statusMelden).toHaveBeenCalledTimes(1);
    expect(toast).toHaveBeenCalledTimes(1);
  });
  it("le verrou se rend : après le premier geste (réussi OU en échec), un nouveau tap repart", async () => {
    const sa = { checkinBuchen: vi.fn().mockRejectedValueOnce(new Error("Netz weg")).mockResolvedValue({}) };
    const statusMelden = vi.fn(async () => ({ ok: true }));
    const toast = vi.fn();
    expect(await checkinAusfuehren({ sa, me: ME, schicht: SCHICHT, toast, statusMelden })).toEqual({ ok: false, grund: "checkin" });
    expect(await checkinAusfuehren({ sa, me: ME, schicht: SCHICHT, toast, statusMelden })).toEqual({ ok: true, status: true });
    expect(sa.checkinBuchen).toHaveBeenCalledTimes(2);
  });
  it("deux Schichten différentes ne se bloquent pas ; les gardes d'avant tiennent", async () => {
    const sa = { checkinBuchen: vi.fn(async () => ({})) };
    const statusMelden = vi.fn(async () => ({ ok: true }));
    const [x, y] = await Promise.all([checkinAusfuehren({ sa, me: ME, schicht: SCHICHT, statusMelden }), checkinAusfuehren({ sa, me: ME, schicht: { ...SCHICHT, ref: "KW46:1:1:ma-1" }, statusMelden })]);
    expect([x.ok, y.ok]).toEqual([true, true]);
    expect(await checkinAusfuehren({ sa, me: ME, schicht: SCHICHT, nurLesen: true })).toEqual({ ok: false, grund: "nurLesen" });
    expect(await checkinAusfuehren({ sa, me: ME, schicht: SCHICHT, tagFehler: "nur heute" })).toEqual({ ok: false, grund: "tag" });
    expect(sa.checkinBuchen).toHaveBeenCalledTimes(2);
  });
});
