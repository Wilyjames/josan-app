// ============================================================
//  R3.3 · Etappe 2 · Befund 5 (27.10.2026) — die PDF-Serie aus dem Verlauf
//  (LohnBereich › Verlauf › « PDF (Vorlage) ») war nicht derselbe Stundenzettel
//  wie der Schirm Nachweis/AZK:
//   · ohne `befund` druckte sie die PROPOSITION statt des Dekompte des
//     Lohn-Managers (Klausel 222: « le décompte commande la paie, le
//     Nachweis… ») — nachweisReihe kannte den Parameter gar nicht;
//   · ohne `azkKorrekturen` fehlten die manuellen AZK-Korrekturen (Ordre
//     22.10, 23 h) im Saldo, den der Schirm zeigt.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisReihe } from "../nachweis.js";
import { befundKarte } from "../../zeitbefund/leser.js";

const NAME = "P-R33-SERIE";
const SD = normSd({ mitarbeiter: [{ id: "m1", name: NAME, personalnr: "P-2", vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 20 } }, zuschlaege: { regeln: [], feiertage: [] } });
const MONTAG = new Date("2026-11-02T00:00:00.000Z").toISOString();
const EINSAETZE = [{ id: "e-0", name: NAME, monday: MONTAG, tag: 0, funktion: "225 ARB W", von: "06:00", bis: "14:30",
  net: 480, baustelle: "Speyer Bf", wirk: statusWirkung(""), uhrzeit: "06:00-14:30", date: new Date(Date.UTC(2026, 10, 2)) }];

describe("R3.3 E2 · die Nachweis-Serie ist der Schirm", () => {
  it("nachweisReihe reicht den Befund (Dekompte) an jede Seite weiter", () => {
    let benutzt = 0;
    const echt = befundKarte({ ist: {} });
    const spion = new Proxy(echt, { get(t, k) { benutzt += 1; return t[k]; } });
    const s = nachweisReihe({ name: NAME, sd: SD, einsaetze: EINSAETZE, maId: "m1", monate: ["2026-11"], befund: spion });
    expect(s.length).toBe(1);
    expect(benutzt).toBeGreaterThan(0);
  });

  it("die AZK-Korrektur des Monats steht im Saldo der Seite", () => {
    const s = nachweisReihe({ name: NAME, sd: SD, einsaetze: EINSAETZE, maId: "m1", monate: ["2026-11"],
      azkKorrekturen: [{ id: "k1", maId: "m1", monat: "2026-11", stunden: 5, bereich: "baustelle", grund: "Übertrag" }] });
    expect(s[0].azk.korrektur).toBe(5);
  });

  it("der Verlauf-Export lädt die Korrekturen und gibt Befund und Korrekturen dieses Mannes", () => {
    const lb = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");
    expect(lb).toContain("const [antraege, verwaltung, merk, buero, bkonfig, azkAlle] = await Promise.all([");
    expect(lb).toContain("bueroRepository.konfigListe(), sGet(AZK_KORREKTUR_KEY, []),");
    const i = lb.indexOf("const ns = nachweisReihe({");
    const zeile = lb.slice(i, lb.indexOf("\n", i));
    expect(zeile).toContain("befund,");
    expect(zeile).toContain("azkKorrekturen: (Array.isArray(azkAlle) ? azkAlle : []).filter((k) => k && String(k.maId) === String(ma.id))");
  });
});
