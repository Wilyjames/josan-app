// ============================================================
//  r29c-01 (11.11.2026) — DIE ABSAGE NENNT DEN ZEITRAUM, WIE DIE ANKÜNDIGUNG.
//  Wortlaut (72) : eine Schulung ist ein ZEITRAUM von–bis. Ordre §0 bis :
//  « une modification OU UNE ANNULATION le prévient de la même façon ».
//  Gemessen : « Schulung angelegt » sagt « 16.11.2026–20.11.2026 », die
//  Absage und « wieder angesetzt » sagten nur « 16.11.2026 ».
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { schulungAbgesagtNotif, schulungZurueckNotif } from "../../modules/verwaltung/schulungAvis.js";
import { schulungAngekuendigtNotif } from "../../modules/notifications/ereignisse.js";

const WOCHE = { id: "s-r29c-1", mitarbeiterId: "ma-r29c-1", thema: "Muster-Lehrgang", von: "2026-11-16", bis: "2026-11-20" };
const TAG = { ...WOCHE, id: "s-r29c-2", bis: "2026-11-16" };
const bisTeil = (n) => { const i = n.textTeile.findIndex((x) => x && x.t === "bis"); return i < 0 ? null : n.textTeile[i + 1]; };

describe("r29c-01 · Absage und Rückkehr nennen das Ende des Zeitraums", () => {
  it("die Ankündigung nennt beide Tage (Bezug)", () => {
    expect(schulungAngekuendigtNotif(WOCHE).text).toContain("16.11.2026–20.11.2026");
  });
  it("die Absage nennt von UND bis — flach und in Teilen", () => {
    const n = schulungAbgesagtNotif(WOCHE, "Anbieter sagt ab");
    expect(n.text).toContain("16.11.2026–20.11.2026");
    expect(bisTeil(n)).toEqual({ v: "20.11.2026" });
    expect(n.text).toContain("— Anbieter sagt ab");
  });
  it("« wieder angesetzt » nennt von UND bis", () => {
    const n = schulungZurueckNotif(WOCHE, "Termin steht wieder");
    expect(n.text).toContain("16.11.2026–20.11.2026");
    expect(bisTeil(n)).toEqual({ v: "20.11.2026" });
  });
  it("alte Schreibweise (datum + bisDatum) : dasselbe Ende", () => {
    const n = schulungAbgesagtNotif({ id: "s-r29c-3", thema: "Muster-Lehrgang", datum: "2026-11-16", bisDatum: "2026-11-18" }, "");
    expect(n.text).toContain("16.11.2026–18.11.2026");
  });
  it("ein einziger Tag sagt nicht « bis »", () => {
    const n = schulungAbgesagtNotif(TAG, "Anbieter sagt ab");
    expect(bisTeil(n)).toBeNull();
    expect(n.text).toBe("Muster-Lehrgang · 16.11.2026 — Anbieter sagt ab");
  });
});
