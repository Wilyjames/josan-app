// MOD-KOORDINATION 11.11.2026 · 08 — zwei Berichte derselben Abteilung mit
// demselben `datum` (früh und abends): die Sortierung hatte keinen zweiten
// Schlüssel, die Speicher-Reihenfolge entschied — die Kachel « letzter Bericht »
// zeigte den ÄLTEREN.
import { describe, it, expect } from "vitest";
import { letzteBerichte, berichteVon, berichteEingang } from "../logic.js";

describe("mod-koordination 08 — der « letzte » Bericht eines Tages ist der zuletzt eingegangene", () => {
  const frueh = { id: "frueh", abteilung: "lohn", titel: "früh (erfunden)", periode: "tag", datum: "2026-11-10", createdAt: "2026-11-10T07:00:00.000Z" };
  const spaet = { id: "spaet", abteilung: "lohn", titel: "spät (erfunden)", periode: "tag", datum: "2026-11-10", createdAt: "2026-11-10T17:00:00.000Z" };
  it("zwei Tagesberichte desselben Tages: die Kachel zeigt den späteren, in beiden Speicher-Reihenfolgen", () => {
    expect(letzteBerichte([frueh, spaet]).get("lohn").id).toBe("spaet");
    expect(letzteBerichte([spaet, frueh]).get("lohn").id).toBe("spaet");
    expect(berichteVon([frueh, spaet]).map((b) => b.id)).toEqual(["spaet", "frueh"]);
  });
  it("der Eingang (Sortierung Datum) ebenso; ein anderer Tag schlägt weiterhin die Uhrzeit", () => {
    expect(berichteEingang([frueh, spaet], { sortierung: "datum" }).map((b) => b.id)).toEqual(["spaet", "frueh"]);
    const gestern = { ...spaet, id: "gestern", datum: "2026-11-09", createdAt: "2026-11-10T18:00:00.000Z" };
    expect(berichteVon([gestern, frueh]).map((b) => b.id)).toEqual(["frueh", "gestern"]);
  });
});
