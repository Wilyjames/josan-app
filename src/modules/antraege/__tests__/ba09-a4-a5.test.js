// A4 / A5 (audit komm M2, docs/AUDIT-1111/komm.md, m2/audit-komm-1111) — repris par M1.ba-09 (élargissement M1 22:40Z).
// A4 : checkinWort disait « pünktlich » pour un check-in jugé « zu früh » (ce mot part dans la cloche de correction).
// A5 : la frise d'un Antrag « entfallen » montrait une demande encore en attente (toutes les étapes « offen »).
import { describe, it, expect } from "vitest";
import { checkinWort } from "../logic.js";
import { antragTimeline } from "../timeline.js";

describe("A4 checkinWort", () => {
  it("témoins", () => { expect(checkinWort(5, "ok")).toBe("5 Min. zu spät"); expect(checkinWort(0, "puenktlich")).toBe("pünktlich"); expect(checkinWort(0, "unbekannt")).toBe("ohne Startzeit"); });
  it("zu früh : le dit, avec l'avance", () => expect(checkinWort(-75, "zu_frueh")).toBe("1 Std. 15 Min. zu früh"));
  it("anderer Tag : ne fait pas croire à un retard", () => expect(checkinWort(600, "andere_schicht")).toBe("anderer Tag"));
});
describe("A5 antragTimeline entfallen", () => {
  it("témoin abgelehnt", () => expect(antragTimeline({ status: "abgelehnt", typ: "vorschuss" }).some((s) => s.zustand === "aktuell")).toBe(true));
  it("entfallen : une étape « Entfallen » aktuell, la suite entfällt, rien d'« offen »", () => {
    const t = antragTimeline({ status: "entfallen", typ: "vorschuss" });
    expect(t.find((s) => s.schritt === "entfallen")).toMatchObject({ zustand: "aktuell", wort: "Entfallen" });
    expect(t.some((s) => s.zustand === "offen")).toBe(false);
    expect(t.find((s) => s.schritt === "beantragt").zustand).toBe("erledigt");
  });
});
