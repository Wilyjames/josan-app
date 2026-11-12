// ============================================================
//  07.11.2026 · ORDRE DE LE PROPRIÉTAIRE (hotfix prod) — « la modification ne doit
//  pas effacer ce qui avait déjà été envoyé ». Cas Frank (KW46) : plan envoyé
//  16:30Z, confirmé ; à 16:36Z l'Einsatzleitung retire un AUTRE collègue du
//  même Kasten → planStand date tout le Kasten-jour → ses 4 Schichten
//  disparaissaient. Désormais : visibles ; non confirmables jusqu'au renvoi.
// ============================================================
import { describe, it, expect } from "vitest";
import { weltFuerMa, zelleSichtbar, zelleBestaetigbar } from "../planSenden.js";
import { wKey, offeneVon } from "../../bestaetigung/logic.js";

const FRANK = "Frank Muster";
const W = { tag: "09.11-15.11.26", monday: "2026-11-09T00:00:00+01:00",
  blocks: [{ titles: Array(7).fill("Bf. X"),
    days: Array.from({ length: 7 }, () => ({ uhrzeit: "08:00-17:00", stand: { am: "2026-11-06T16:36:09.000Z", von: "Einsatzleiter" } })),
    pers: [{ perDay: Array.from({ length: 7 }, () => ({ gemeldet: FRANK, funktion: "SAS" })) }] }] };
const WA = { [wKey(W.tag, FRANK)]: "2026-11-06T16:30:00.000Z" };

describe("hotfix 07.11 — une Schicht envoyée ne disparaît plus", () => {
  it("Kasten-jour daté APRÈS l'envoi : la Schicht reste visible", () => {
    expect(zelleSichtbar({ week: W, block: W.blocks[0], d: 1, zellName: FRANK, waState: WA, heute: "2026-11-07" })).toBe(true);
    const sicht = weltFuerMa({ weeks: [W] }, FRANK, WA, "2026-11-07").weeks[0];
    expect(sicht.blocks[0].pers[0].perDay.filter((z) => z.gemeldet === FRANK)).toHaveLength(7);
  });
  it("… mais la modification non envoyée n'est pas confirmable", () => {
    expect(zelleBestaetigbar({ week: W, block: W.blocks[0], d: 1, zellName: FRANK, waState: WA, heute: "2026-11-07" })).toBe(false);
    const sicht = weltFuerMa({ weeks: [W] }, FRANK, WA, "2026-11-07").weeks[0];
    expect(offeneVon(sicht, FRANK, new Map())).toEqual([]);
  });
  it("semaine À VENIR jamais envoyée : toujours invisible (Plan senden d'abord)", () => {
    expect(zelleSichtbar({ week: W, block: W.blocks[0], d: 1, zellName: FRANK, waState: {}, heute: "2026-11-07" })).toBe(false);
  });
});
