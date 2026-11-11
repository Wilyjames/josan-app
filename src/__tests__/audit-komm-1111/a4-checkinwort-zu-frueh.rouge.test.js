// AUDIT-1111 komm A4 (MINEURE) — antraege/logic.js checkinWort : toute avance (minuten <= 0)
// est dite « pünktlich », même la stufe « zu_frueh » ; ce mot part dans la cloche
// « Dein Check-in wurde korrigiert » (antraege/repository.js ~1732). Le MA lit « pünktlich »
// pour un check-in que la Dispo vient de juger « zu früh ». Cas inventés. ROUGE sur 32i @c15b37dde7.
import { describe, it, expect } from "vitest";
import { checkinWort } from "../../modules/antraege/logic.js";

describe("AUDIT komm A4 — checkinWort ne dit pas « pünktlich » pour « zu früh »", () => {
  it("témoin : +5′ en retard", () => expect(checkinWort(5, "ok")).toBe("+5′"));
  it("75 min trop tôt, stufe zu_frueh", () => expect(checkinWort(-75, "zu_frueh")).not.toBe("pünktlich"));
});
