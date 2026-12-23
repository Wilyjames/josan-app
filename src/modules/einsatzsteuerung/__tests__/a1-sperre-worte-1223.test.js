// A1, 23.12.2026 — ohne Sperre kein « nicht planbar », kein « darf nicht » auf den Schirmen der Einsatzplanung. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import * as F from "../../../data/backendFlag.js";
import { darfEingeplantWerden, sperrText } from "../logic.js";
import { kandidatenBefund } from "../../../lib/planungsAssistent.js";
import { zurueckText, ohnePlanGrund } from "../planSenden.js";
import { warnTitel } from "../karteGruende1223.js";
import { FOLGE } from "../../../lib/entscheidungKlar.js";

const SD = { mitarbeiter: [{ id: "ma-1", name: "Anna Muster", funktionen: ["100 SI"] }] };
const typen = (an) => [{ id: "t", name: "Prüfungsschein SiPo", kategorie: "schein", pflicht: false, voraussetzungFuerFunktionen: an ? ["100"] : [] }];
const maDokumente = [{ id: "d", mitarbeiterId: "ma-1", typId: "t", ablaufAm: "2026-12-10", pruefung: { status: "geprueft" } }];
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-21T09:00:00Z") }); F._readFromFuerBank({ "plansperre.je_funktion": "ein" }); });
afterEach(() => { vi.useRealTimers(); F._readFromFuerBank({}); });
const tuer = (an) => darfEingeplantWerden(SD.mitarbeiter[0], { datum: new Date("2026-12-24T12:00:00"), funktion: "100 SI", name: "Anna Muster" },
  { stammdaten: SD, maDokumente, dokumentTypen: typen(an), maFunktionen: {}, antraege: [], schulungen: [], qualis: [{ maId: "ma-1", name: "SiPo", ablauf: "2026-12-10" }] });

describe("die Worte hängen an der Sperre", () => {
  it("« nicht planbar als » steht nur mit eingeschalteter Sperre", () => {
    expect(tuer(false).erlaubt).toBe(true);
    expect(sperrText(tuer(false).gruende)).toBe("");
    expect(tuer(true).erlaubt).toBe(false);
    expect(sperrText(tuer(true).gruende)).toMatch(/Prüfungsschein SiPo \(abgelaufen.*nicht planbar als/);
  });
  it("der Assistent zeigt ohne Sperre niemanden unter ⛔", () => {
    const week = { tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [] };
    const b = kandidatenBefund(week, 3, { sd: SD, qualis: [{ maId: "ma-1", name: "SiPo", ablauf: "2026-12-10" }], abs: new Map(), darf: () => tuer(false) }, { funktion: "100 SI" });
    expect((b.gesperrt && b.gesperrt.personen) || []).toEqual([]);
    expect(b.kandidaten).toContain("Anna Muster");
  });
  it("Karte : ohne Sperre eine Erinnerung zum Erneuern", () => {
    const g = (gesperrt) => [{ art: "nachweis", name: "Anna Muster", text: "SiPo abgelaufen", gesperrt }];
    expect(warnTitel(g(false))).toContain("nicht gesperrt; der Nachweis muss erneuert werden");
    expect(warnTitel(g(false))).not.toContain("darf");
  });
  it("Senden : ein fehlender Nachweis heißt nicht « abgelaufen »", () => {
    const n = (...f) => ({ grund: "", treffer: f.map((fehlt, i) => ({ name: "Anna Muster", datum: `2026-12-2${4 + i}`, scheine: ["SiPo"], fehlt })) });
    expect(zurueckText(n(true))).toBe("Zurückgehalten: Anna Muster (24.12. · SiPo fehlt)");
    expect(zurueckText(n(false))).toContain("SiPo abgelaufen");
    expect(ohnePlanGrund(["Anna Muster"], n(true))).toBe("Anna Muster — Nachweis fehlt");
    expect(ohnePlanGrund(["Anna Muster"], n(true, false))).toBe("Anna Muster — Nachweis fehlt oder abgelaufen");
  });
  it("Entscheidungen : ein Nachweis sagt « gesperrt » nur zusammen mit der Sperre ; Führerschein und TÜV bleiben", () => {
    for (const k of ["nachweis_laeuft_ab", "pflicht_vor_einsatz"]) { expect(FOLGE[k]).not.toContain("darf"); expect(FOLGE[k]).toContain("nur mit eingeschalteter Sperre"); }
    expect(FOLGE.fuehrerschein_laeuft_ab).toContain("darf die Person nicht fahren");
  });
});
