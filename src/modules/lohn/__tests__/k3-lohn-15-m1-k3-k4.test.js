// ============================================================
//  30.10.2026 · AUDIT 15-M1 (Logik), 15-K3, 15-K4 — die kleinen Befunde des
//  Lohn-Monatsendes (Zusatz des Leitstands zu 15-H1).
//
//  M1 : eine Kollision beim Freigeben lädt die Freigabe-Liste neu (der Text
//       kommt von K1) — in der Einzel- und der Sammel-Freigabe verdrahtet.
//  K3 : `lib/huelle.js#inAppHuelle` erkennt die App-Hülle (Capacitor). Die
//       Verdrahtung am Drucken-Knopf (NachweisTab.jsx:280) folgt nach 15-M4,
//       das dieselbe Zeile nimmt (Abstimmung #36).
//  K4 : die Nachtschicht vom letzten Tag auf den 1. zählt ganz zum Startmonat —
//       die Grenze ist jetzt eine Bank, und der Nachweis sagt es.
//
//  Vor dem Fix ROT (die Module fehlen, die Verdrahtung fehlt).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { queryClient } from "../../../data/queryClient.js";
import { LOHN_FREIGABE_QK } from "../repository.js";
import { freigabeFehler } from "../sammelfreigabe.js";
import { inAppHuelle } from "../../../lib/huelle.js";
import { berechneLohnMonat } from "../logic.js";
import { statusWirkung } from "../../../lib/lohn.js";
import { dayDate } from "../../../lib/dates.js";
import { SD, MA_A } from "./e2b-welt.js";
import { schichtUeberMonatsende, monatsendeSchichten, NACHTSCHICHT_MONATSENDE_TEXT } from "../monatsgrenze.js";

const quelle = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

afterEach(() => vi.restoreAllMocks());

describe("15-M1 · Kollision beim Freigeben : die Liste wird neu geladen", () => {
  it("eine Kollision (CAS) lädt LOHN_FREIGABE_QK neu und meldet sich", () => {
    const spy = vi.spyOn(queryClient, "invalidateQueries");
    const e = new Error("Kollision (veraltet): state:lohnfreigabe"); e.kollision = true;
    expect(freigabeFehler(e)).toBe(true);
    expect(spy).toHaveBeenCalledWith({ queryKey: LOHN_FREIGABE_QK });
  });
  it("ein anderer Refus lädt nichts neu", () => {
    const spy = vi.spyOn(queryClient, "invalidateQueries");
    expect(freigabeFehler(new Error("Der Lohn ist bereits freigegeben"))).toBe(false);
    expect(freigabeFehler(null)).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });
  it("verdrahtet : Freigabe, Rücknahme und Sammel-Freigabe rufen es im catch", () => {
    const lb = quelle("../components/LohnBereich.jsx").split("\n")
      .filter((z) => z.includes('tt("Freigabe fehlgeschlagen")'));
    expect(lb.length).toBe(2);
    for (const z of lb) expect(z).toContain("freigabeFehler(e);");
    expect(quelle("../components/SammelFreigabeKnopf.jsx")).toContain("freigabeFehler(e);");
  });
});

describe("15-K3 · « Drucken » nur, wo es druckt", () => {
  it("in der Hülle (Capacitor, nativ) : ja ; im Browser oder ohne window : nein", () => {
    expect(inAppHuelle({ Capacitor: { isNativePlatform: () => true } })).toBe(true);
    expect(inAppHuelle({ Capacitor: { isNativePlatform: () => false } })).toBe(false);
    expect(inAppHuelle({ print() {} })).toBe(false);
    expect(inAppHuelle(null)).toBe(false);
    expect(inAppHuelle({ get Capacitor() { throw new Error("x"); } })).toBe(false);
  });
});

describe("15-K4 · die Nachtschicht über das Monatsende", () => {
  const schicht = (monday, tag, von, bis, net) => ({ id: `k4-${monday}-${tag}-${von}`, name: MA_A.name, funktion: "100 SI",
    monday, tag, date: dayDate(monday, tag), von, bis, net, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") });
  // Mittwoch 30.09.2026, 22:00 → Donnerstag 01.10.2026, 06:00
  const NACHT = schicht("2026-09-28", 2, "22:00", "06:00", 480);
  const zeile = (monat, einsaetze) => berechneLohnMonat({ einsaetze, sd: SD, konfig: {}, monat })
    .rows.find((r) => r.name === MA_A.name) || null;

  it("die ganze Schicht zählt zum Startmonat September, nichts davon zum Oktober", () => {
    const sept = zeile("2026-09", [NACHT]);
    expect(sept, "September trägt die Schicht").toBeTruthy();
    expect(sept.netMin).toBe(480);
    const okt = zeile("2026-10", [NACHT]);
    expect(okt ? okt.netMin : 0, "Oktober trägt nichts davon").toBe(0);
  });

  it("erkannt wird nur die Schicht am letzten Tag, die über Mitternacht geht", () => {
    expect(schichtUeberMonatsende(NACHT)).toBe(true);
    expect(schichtUeberMonatsende(schicht("2026-09-28", 1, "22:00", "06:00", 480)), "29.09 → 30.09").toBe(false);
    expect(schichtUeberMonatsende(schicht("2026-09-28", 2, "06:00", "14:00", 480)), "Tagschicht am 30.09").toBe(false);
    expect(monatsendeSchichten([NACHT], "2026-09", MA_A.name)).toHaveLength(1);
    expect(monatsendeSchichten([NACHT], "2026-10", MA_A.name)).toHaveLength(0);
    expect(monatsendeSchichten([NACHT], "2026-09", "Jemand anderes")).toHaveLength(0);
  });

  it("der Nachweis sagt die Regel, wenn der Monat eine solche Schicht hat", () => {
    expect(NACHTSCHICHT_MONATSENDE_TEXT).toMatch(/Monat ihres Beginns/);
    const z = quelle("../components/NachweisTab.jsx");
    expect(z).toContain("monatsendeSchichten(einsaetze, monat, ma.name).length > 0");
    expect(z).toContain("tt(NACHTSCHICHT_MONATSENDE_TEXT)");
  });
});
