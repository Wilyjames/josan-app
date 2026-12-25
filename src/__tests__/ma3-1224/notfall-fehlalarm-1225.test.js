// MA-3, 25.12.2026 (Ordre von COORD) : kein 112 für « zu Fuß gekommen », und kein Verletzter ohne 112. Erfundene Sätze.
import { describe, it, expect } from "vitest"; import { readFileSync } from "node:fs";
import { notfallLesen, notfallVerdacht } from "../../modules/assistent/notfall1225.js"; import { nachbarnZeigen } from "../../modules/assistent/kiFluss.js";
const L = JSON.parse(readFileSync("scripts/wily-lernsaetze-1225/notfall-ma3.json", "utf8")), namen = ["Arvid", "Linus", "Sergej"];
describe("112 : nur für Menschen, aber für jeden", () => {
  for (const [s, l] of Object.entries(L.kein_unfall)) it(`${l.length} Sätze des Alltags (${s}) : kein 112`, () => expect(l.filter((x) => notfallLesen(x, { namen }).stufe)).toEqual([]));
  for (const [s, l] of Object.entries(L.unfall)) it(`${l.length} Unfälle (${s}) : 112, in der Sprache der Person`, () => expect(l.filter((x) => { const n = notfallLesen(x, { namen }); return n.stufe !== 2 || n.sprache !== s; })).toEqual([]));
  it("die harmlose Wendung nimmt dem Rest nichts", () => { for (const x of ["ich bin zu fuß gekommen, da liegt einer am boden und bewegt sich nicht", "der arm vom bagger ist gebrochen und hat arvid am kopf getroffen", "je suis au feu rouge, un collegue saigne"]) expect(notfallLesen(x, { namen }).stufe, x).toBe(2); });
  it("niemand verstand den Satz, aber es geht um einen Körper : Wily fragt nach Verletzten", async () => {
    expect(notfallVerdacht("mein knie macht seit eben ganz komische sachen")).toBe("de"); expect(notfallVerdacht("mon genou est bizarre depuis ce matin")).toBe("fr"); expect(notfallVerdacht("wo steht der bagger")).toBe(null); expect(notfallVerdacht("bla blub")).toBe(null);
    const f = await nachbarnZeigen({ q: "mein knie macht seit eben ganz komische sachen", w0: {}, kontext: { drole: null }, sprache: "de" }); expect(f.saetze[0].text).toContain("112"); expect(f.vorschlaege.map((x) => x.text)).toEqual(["Ja, verletzt", "Nein, nur ein Problem"]);
  });
});
