// V10 : was wieder offen ist, steht oben ; keine Zeile geht verloren, ohne Rückkehr dieselbe Liste.
import { expect, it } from "vitest";
import { obenAuf } from "../wiederOben.js";
const e = (id) => ({ id }), liste = { karten: ["a", "b", "c", "d"].map(e), vorn: ["a", "b"].map(e), rest: 1 }, ding = (x) => [`ding:${x.id}`], ids = (l) => l.map((x) => x.id).join("");
it("die Zeile kommt nach oben, vorn bleibt gleich lang", () => { const r = obenAuf(liste, ["ding:d"], ding); expect(ids(r.karten)).toBe("dabc"); expect(ids(r.vorn)).toBe("da"); expect(r.rest).toBe(1); });
it("schon vorn : nur die Reihenfolge ; mehr als vorn Platz hat : alle zu sehen", () => { expect(ids(obenAuf(liste, ["ding:b"], ding).vorn)).toBe("ba"); expect(ids(obenAuf(liste, ["ding:b", "ding:c", "ding:d"], ding).vorn)).toBe("bcd"); });
it("nichts zurückgekommen, oder nicht in dieser Liste : dasselbe Objekt", () => { expect(obenAuf(liste, [], ding)).toBe(liste); expect(obenAuf(liste, ["ding:z"], ding)).toBe(liste); expect(obenAuf(null, ["ding:a"], ding)).toBeNull(); });
it("« Eilig bei anderen » : dort nach oben, « bei dir » bleibt dasselbe", () => { const mit = { ...liste, andere: ["x", "y"].map(e) }, r = obenAuf(mit, ["ding:y"], ding); expect(ids(r.andere)).toBe("yx"); expect(r.karten).toBe(mit.karten); expect(r.vorn).toBe(mit.vorn); const beide = obenAuf(mit, ["ding:y", "ding:c"], ding); expect(ids(beide.andere)).toBe("yx"); expect(ids(beide.karten)).toBe("cabd"); expect(obenAuf(mit, ["ding:z"], ding)).toBe(mit); });
