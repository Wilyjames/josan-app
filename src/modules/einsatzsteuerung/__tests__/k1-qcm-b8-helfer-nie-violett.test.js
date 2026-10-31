// ============================================================
//  K1-QCM-B · 30.10.2026 — QCM B8 und B8.c (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md,
//  #43 6527934779).
//   B8  : « quand on planifie quelqu'un comme Helfer … aucun nom ne doit sortir violet ».
//         Wer als Helfer eingeplant wird, hat die Funktion Helfer : in einer Helfer-Zeile
//         wird kein Name markiert (kein `passt:false`, keine violette Zelle). Die anderen
//         Funktionen markieren weiter (Wortlaut 552). Keine Fiche wird beschrieben.
//   B8.c: « Non » — eine Schicht OHNE Funktion bleibt im Nachweis ohne Code ; sie wird
//         nicht auf 200 HELFER umgebucht.
//  Fixtures erfunden, keine Personendaten.
// ============================================================
import { describe, it, expect } from "vitest";
import { namenEintraege } from "../namen.js";
import { fremdEingeplant } from "../namenKern.js";
import { nachweisMonat } from "../../lohn/nachweis.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";

const SD = {
  mitarbeiter: [
    { id: "Q-1", name: "Sipo Erste", funktionen: ["100 SI"] },
    { id: "Q-2", name: "Ohne Funktion" },
    { id: "Q-3", name: "Helfer Dritte", funktionen: ["200 HELFER"] },
    { id: "Q-4", name: "Paar Vierte", funktionen: ["300 SAS / 250 BAE"] },
  ],
};
const par = (l, n) => l.find((e) => e.name === n);

describe("B8 · eine Helfer-Zeile markiert niemanden", () => {
  for (const zeile of ["200 HELFER", "200 ARB", "HELFER"]) {
    it(`Zeile « ${zeile} » : kein Name ist « nicht für diese Funktion »`, () => {
      const l = namenEintraege(SD, { funktion: zeile });
      expect(l.length).toBe(4);
      expect(l.filter((e) => e.passt === false).map((e) => e.name)).toEqual([]);
      for (const e of l) expect(fremdEingeplant(l, e.wert)).toBe(false);
    });
  }
  it("Gegenprobe : eine SI-Zeile markiert weiter, wer SI nicht hat (Wortlaut 552)", () => {
    const l = namenEintraege(SD, { funktion: "100 SI" });
    expect(par(l, "Sipo Erste").passt).toBe(true);
    expect(par(l, "Helfer Dritte").passt).toBe(false);
    expect(par(l, "Ohne Funktion").hinweisGrund).toBe("nicht_eingeordnet");
  });
  it("ohne Funktion der Zeile bleibt die Liste unmarkiert wie bisher", () => {
    expect(namenEintraege(SD).some((e) => "passt" in e)).toBe(false);
  });
  it("die Fiche wird nicht beschrieben (nur gelesen)", () => {
    namenEintraege(SD, { funktion: "200 HELFER" });
    expect(SD.mitarbeiter[1].funktionen).toBe(undefined);
    expect(SD.mitarbeiter[0].funktionen).toEqual(["100 SI"]);
  });
});

describe("B8.c · eine Schicht ohne Funktion bleibt im Nachweis ohne Code", () => {
  const NAME = "P-QCMB-B8C";
  const sd = normSd({ mitarbeiter: [{ id: "m-b8c", name: NAME, vertrag: "vollzeit_168" }],
    loehne: { "m-b8c": { std: 20 } }, zuschlaege: { regeln: [], feiertage: [] } });
  const E = [{ id: "b8c-0", name: NAME, monday: new Date("2026-11-02T00:00:00.000Z").toISOString(), tag: 1,
    funktion: "", von: "06:00", bis: "14:00", net: 480, baustelle: "B", wirk: statusWirkung(""),
    uhrzeit: "06:00-14:00", date: new Date(Date.UTC(2026, 10, 3)) }];
  it("kein Code 200, die Stunden stehen unter « ohne Funktion »", () => {
    const n = nachweisMonat({ monat: "2026-11", name: NAME, sd, einsaetze: E, ist: {} });
    const z = n.zeilen.find((x) => x.art === "einsatz");
    expect(z.code || null).toBe(null);
    expect(n.zaehler.funktionen["200"] || 0).toBe(0);
    expect(n.zaehler.ohneFunktion).toBe(8);
  });
});
