// K7 · 24.12.2026 — fix:glocke_eigene_kopie_1224 : beim Zusammenlegen bleibt die Kopie stehen, die die Person sieht. Erfundene Daten.
import { describe, it, expect, beforeEach, vi } from "vitest";
const S = vi.hoisted(() => ({ an: new Set() }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => S.an.has(k) }));
vi.mock("../../../data/backendFlag.js", async (o) => ({ ...(await o()), schalterAn: (k) => S.an.has(k) }));
import { faecherZusammenfassen, glockeSicht } from "../repository.js";
import { glockeNoetig } from "../glockeNoetig.js";
import { einmalFalten } from "../../../lib/zwilling/signalEinmal.js";
const FIX = "fix:glocke_eigene_kopie_1224", NOETIG = "glocke:noetig_1208", ADMIN = { art: "dispo", drole: "master" }, GF = { art: "dispo", drole: "chefin" };
const k = (r, o = {}) => ({ id: "v:x1:" + r, an: "dispo:" + r, typ: "arbeitsunfall", prioritaet: "kritisch", titel: "Muster", text: "x", created_at: "2026-12-24T10:00:00Z", gelesen_am: null, bestaetigt_am: null, ...o });
const sieht = (l, who = ADMIN) => glockeNoetig(faecherZusammenfassen(l, glockeSicht(who)), who).map((n) => n.id);
beforeEach(() => { S.an = new Set([FIX, NOETIG]); });
describe("die eigene Kopie bleibt", () => {
  const L = [k("qm"), k("master"), k("fuhrpark")];
  it("AN : in jeder Reihenfolge sieht der Administrator die Meldung genau einmal", () => {
    for (const l of [L, [L[1], L[0], L[2]], [L[0], L[2], L[1]]]) expect(sieht(l)).toEqual(["v:x1:master"]);
  });
  it("AUS : wie gestern, sie fehlt, wenn eine andere Kopie vorn liegt", () => { S.an.delete(FIX); expect(glockeSicht(ADMIN)).toBe(null); expect(sieht(L)).toEqual([]); });
  it("ohne glocke:noetig_1208 : die Faltung von gestern", () => { S.an.delete(NOETIG); expect(glockeSicht(ADMIN)).toBe(null); expect(faecherZusammenfassen(L, glockeSicht(ADMIN)).map((n) => n.id)).toEqual(["v:x1:qm"]); });
  it("eine erledigte eigene Kopie bleibt erledigt, eine offene fremde holt sie nicht zurück", () => { expect(faecherZusammenfassen([k("qm"), k("master", { gelesen_am: "x", bestaetigt_am: "x" })], glockeSicht(ADMIN)).map((n) => [n.id, !!n.bestaetigt_am])).toEqual([["v:x1:master", true]]); });
  it("ohne eigene Kopie bleibt es ausgeblendet ; andere Profile : nichts", () => { expect(sieht([k("qm"), k("fuhrpark")])).toEqual([]); expect(glockeSicht({ art: "dispo", drole: "fuhrpark" })).toBe(null); expect(glockeSicht({ art: "ma", id: "m1" })).toBe(null); });
  it("dieselbe Regel beim Signal (netz:signal_einmal_1204), auch für die Geschäftsführung", () => {
    const f = (an, tage, o) => ({ ...k("x"), id: `fz-tuev:fz-1:2027-01-31:${tage}:${an}`, an, typ: "fz_tuev", prioritaet: "wichtig", ...o });
    for (const [who, r] of [[ADMIN, "dispo:master"], [GF, "dispo:chefin"]]) {
      const l = [f("dispo", 7, { created_at: "2026-12-24T12:00:00Z" }), f(r, 30)];
      expect(glockeNoetig(einmalFalten(l), who)).toEqual([]);
      const mit = glockeNoetig(einmalFalten(l, glockeSicht(who)), who); expect(mit.map((n) => n.an)).toEqual([r]); expect(mit[0].signalEinmal.ids).toHaveLength(2);
    }
  });
});
