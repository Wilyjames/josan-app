// Z4 · 24.12.2026 — wer am 31.12. geht, bekommt sein Konto mit dem letzten Lohn und steht im Januar nicht mehr beim AZK-Entscheid. Erfunden.
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { azkEntscheidUebersicht } from "../azkAuszahlungMonat.js";

const LEUTE = [{ id: "g", name: "Bruno Gegangen", vertrag: "vollzeit_168", eintritt: "2024-01-01", austritt: "2026-12-31" }, { id: "b", name: "Hanna Bleibt", vertrag: "vollzeit_168", eintritt: "2024-01-01" }];
const sd = normSd({ mitarbeiter: LEUTE, loehne: { g: { std: 15 }, b: { std: 15 } }, lnAbgleichAb: "2026-09-01", azkImKontoAb: "2026-12-01" });
const tage = Array.from({ length: 31 }, (_, i) => `2026-12-${String(i + 1).padStart(2, "0")}`).filter((t) => ![0, 6].includes(new Date(t + "T12:00:00Z").getUTCDay()));
const einsaetze = LEUTE.flatMap((m) => tage.map((t) => { const d = new Date(t + "T00:00:00.000Z"), tag = (d.getUTCDay() + 6) % 7, mo = new Date(d); mo.setUTCDate(d.getUTCDate() - tag);
  return { id: m.id + t, name: m.name, maId: m.id, monday: mo.toISOString(), tag, date: d, funktion: "100 SI", von: "07:00", bis: "15:30", net: 480, uhrzeit: "07:00-15:30", baustelle: "Probe", status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; }));
const zeilen = (monat) => azkEntscheidUebersicht({ monat, sd, einsaetze }).map((z) => [z.name, z.vormonatVerfuegbar]);

describe("AZK-Entscheid nach dem Austritt", () => {
  it("Dezember : 23 Tage × 8 = 184 h, 16 h über dem Soll, beide stehen da", () => { expect(azkEntscheidUebersicht({ monat: "2026-12", sd, einsaetze }).map((z) => [z.name, z.aufbau])).toEqual([["Bruno Gegangen", 16], ["Hanna Bleibt", 16]]); });
  it("Januar : nur wer bleibt, mit den 16 h aus dem Konto", () => { expect(zeilen("2027-01")).toEqual([["Hanna Bleibt", 16]]); });
});
