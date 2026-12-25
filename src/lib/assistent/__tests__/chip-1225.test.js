// S1 25.12 (COORD, Punkt 3) : ein Vorschlag trägt den Tag, die Person und den Ort, die schon gesagt sind. Erfundene Namen.
import { it, expect } from "vitest"; import { chipFuellen, zeitWort } from "../chipSatz1225.js"; import { SMART_KATALOG } from "../../smart/katalog.js";
it("die Zeit, wie sie gesagt ist", () => {
  for (const [t, soll] of [["wer schafft morgen", "morgen"], ["guten morgen, wer da", ""], ["montag wer?", "am Montag"], ["was ist nächste woche los", "nächste Woche"], ["wer am 3. januar", "am 3. Januar"], ["am 28.12. wer", "am 28.12."], ["im november", "im November"], ["kw 3 wer alles", "in KW 3"], ["heut nacht wer", "heute Nacht"], ["wer kommt", ""], ["übermorgen", "übermorgen"]]) expect([t, zeitWort(t)]).toEqual([t, soll]);
});
it("der Vorschlag trägt, was gesagt ist ; ohne Tag heute", () => {
  expect(chipFuellen("Wer arbeitet an einem bestimmten Tag?", "wer schafft morgen")).toBe("Wer arbeitet morgen?"); expect(chipFuellen("Wer arbeitet an einem bestimmten Tag?", "wer da")).toBe("Wer arbeitet heute?");
  expect(chipFuellen("Ist eine Person an einem Tag frei?", "ben montag", { P: "Beispiel Ben" })).toBe("Ist Beispiel Ben am Montag frei?"); expect(chipFuellen("Was fehlt einer Person, um planbar zu sein?", "", { P: "Max Muster" })).toBe("Was fehlt Max Muster, um planbar zu sein?");
  expect(chipFuellen("Wie steht Soll gegen Ist auf einer Baustelle?", "", { B: "Bahnhof Muster" })).toBe("Wie steht Soll gegen Ist auf Bahnhof Muster?"); expect(chipFuellen("Welche Kosten sind keiner Baustelle zugeordnet?", "", { B: "Bahnhof Muster" })).toBe("Welche Kosten sind keiner Baustelle zugeordnet?");
  expect(chipFuellen("Wer fehlt heute?", "wer weg nächste woche")).toBe("Wer fehlt nächste Woche?");
});
it("kein Satz des Katalogs behält « an einem bestimmten Tag »", () => { for (const e of SMART_KATALOG.filter((k) => k.art === "frage")) expect(chipFuellen(e.satz, "")).not.toMatch(/bestimmten Tag|an einem Tag/); });
