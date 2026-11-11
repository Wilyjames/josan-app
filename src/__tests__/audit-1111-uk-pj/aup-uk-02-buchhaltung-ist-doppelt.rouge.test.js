// AUDIT 1111 · aup-uk-02 — Buchhaltung additionne le paiement legacy (u.zahlungen)
// ET l'échéance de la clé sœur pour le même mois ; zahlungsStand, lui, écarte
// le legacy dès que la clé sœur tient le mois. buchhaltung.js:81-84.
import { describe, it, expect } from "vitest";
import { unterkunftNaechte } from "../../modules/unterkunft/buchhaltung.js";
import { zahlungsStand } from "../../modules/unterkunft/logic.js";

const u = { id: "h", name: "Haus Test", plaetze: 2, kostenMonat: 900, vertragsBeginn: "2026-10-01",
  belegungen: [], zahlungen: [{ monat: "2026-10", betrag: 900 }] };
const zahlungen = [{ unterkunftId: "h", monat: "2026-10", betragSoll: 900, betragIst: 900 }];

describe("aup-uk-02 · un versement n'est compté qu'une fois", () => {
  it("Ist d'octobre = 900, comme zahlungsStand", () => {
    const zs = zahlungsStand(u, "2026-10", zahlungen, []);
    const ok = zs.zeilen.find((z) => z.monat === "2026-10");
    expect(ok && (ok.bezahlt ?? ok.ist)).toBe(900);
    const r = unterkunftNaechte({ von: "2026-10-01", bis: "2026-10-31", unterkuenfte: [u], vertraege: [], zahlungen });
    expect(r.ist["h|2026-10"]).toBe(900);
  });
});
