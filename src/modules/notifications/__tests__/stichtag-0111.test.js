import { describe, it, expect } from "vitest";
import { vorStichtag, zaehltNoch, alsGelesenVorStichtag } from "../stichtag.js";
import { zaehleUngelesen, istOffen } from "../logic.js";
import { istUngelesen } from "../../dispoteam/logic.js";

describe("Inhaber 03.11 : gezählt wird ab dem 01.11.2026 (eine Regel für alle Zähler)", () => {
  it("vorStichtag : Grenze Mitternacht Berlin", () => {
    expect(vorStichtag("2026-10-31T22:59:59Z")).toBe(true);
    expect(vorStichtag("2026-10-31T23:00:00Z")).toBe(false);
    expect(vorStichtag(null)).toBe(false);
    expect(vorStichtag("kein Datum")).toBe(false);
  });
  it("die Glocke zählt alte Einträge nicht mehr, neue schon", () => {
    const list = [
      { id: 1, created_at: "2026-10-20T10:00:00Z", prioritaet: "kritisch" },
      { id: 2, created_at: "2026-10-30T10:00:00Z" },
      { id: 3, created_at: "2026-11-02T10:00:00Z" },
      { id: 4, created_at: "2026-11-02T10:00:00Z", prioritaet: "kritisch", gelesen_am: "x" },
    ];
    const l = alsGelesenVorStichtag(list);
    expect(zaehleUngelesen(l)).toBe(2);
    expect(istOffen(l[0])).toBe(false);
    expect(istOffen(l[3])).toBe(true);
    expect(l[2]).toBe(list[2]);
    expect(l[0].vorStichtag).toBe(true);
    expect(zaehltNoch(list[2])).toBe(true);
  });
  it("Dispo-Team : eine alte ungelesene Nachricht zählt nicht mehr", () => {
    const ich = { email: "b@x.de" };
    const alt = { from: "a@x.de", to: "b@x.de", ts: "2026-10-15T08:00:00Z", readBy: [] };
    const neu = { ...alt, ts: "2026-11-03T08:00:00Z" };
    expect(istUngelesen(alt, ich)).toBe(false);
    expect(istUngelesen(neu, ich)).toBe(istUngelesen({ ...neu }, ich));
  });
});
