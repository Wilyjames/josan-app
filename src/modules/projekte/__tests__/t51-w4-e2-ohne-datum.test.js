// T51 W4 · E2 (sans date) — DÉFINITIF (propriétaire, 12.11 ; trackerParam : ohneDatumZaehltValidiert = false) :
// un LN sans date de paiement NE COMPTE PAS, même validé au LN-Management. Il reste « RE offen ».
import { describe, it, expect } from "vitest";
import { losAlarmZentrale, handlungsbedarf } from "../alarmZentrale.js";
import { LN_STATUS } from "../tracker.js";
import { bau, zeile, pos, HEUTE } from "./_t51w4.js";

describe("T51 W4 · E2 sans date de paiement", () => {
  it("validé sans date → pas compté, RE offen ; payé → compté ; sans facture → pas compté", () => {
    const { projekt, ctx } = bau({ positionen: [pos("01")], lns: [{ mengen: { "01": 30 }, unbezahlt: true }, { mengen: { "01": 20 } }, { mengen: { "01": 7 }, rechnungNr: null }] });
    const lz = losAlarmZentrale(projekt.lose[0], projekt, ctx);
    expect(zeile(lz, "01").bezahlt).toBe(20);
    expect(lz.ln[0].status).toBe(LN_STATUS.RE_OFFEN);
    expect(handlungsbedarf(lz, ctx, HEUTE).rechnung.zeile1).toBe("Rechnung R-1 (LN 1)");
  });
});
