// revue 11.11 (F28) : la règle d'une rangée effacée est appelable telle quelle pour un magasin en tableau.
import { describe, it, expect } from "vitest";
import { zeileNachLoeschung } from "../../lib/schichtSpeicher.js";

describe("zeileNachLoeschung (exportée)", () => {
  it("la rangée effacée part, celles d'en dessous montent, le reste ne bouge pas", () => {
    expect(zeileNachLoeschung("b0:t2:p1", 0, 1)).toEqual({ key: null, art: "weg" });
    expect(zeileNachLoeschung("b0:t2:p3", 0, 1)).toEqual({ key: "b0:t2:p2", art: "verschoben" });
    expect(zeileNachLoeschung("b0:t2:p0", 0, 1)).toEqual({ key: "b0:t2:p0", art: "gleich" });
    expect(zeileNachLoeschung("b1:t2:p3", 0, 1)).toEqual({ key: "b1:t2:p3", art: "gleich" });
    expect(zeileNachLoeschung("b0:t2", 0, 1)).toEqual({ key: "b0:t2", art: "gleich" });
  });
  it("un tableau de retours se renumérote avec elle", () => {
    const warueck = [{ schichtKey: "b0:t0:p0" }, { schichtKey: "b0:t0:p1" }, { schichtKey: "b0:t0:p2" }];
    const neu = warueck.map((r) => ({ ...r, schichtKey: zeileNachLoeschung(r.schichtKey, 0, 1).key })).filter((r) => r.schichtKey);
    expect(neu.map((r) => r.schichtKey)).toEqual(["b0:t0:p0", "b0:t0:p1"]);
  });
});
