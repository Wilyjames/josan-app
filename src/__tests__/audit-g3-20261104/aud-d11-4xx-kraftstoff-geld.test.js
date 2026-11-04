// ============================================================
//  AUD-D11-401…409 (g3b.json) — Business-Audit 04.11.2026, lot g3.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MEM, setDemo } from "../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../../modules/kraftstoff/repository.js";
import { schichtBereitsFreigegeben, freigabeAbweichungen, belegFehlt, datumDe, monatDe } from "../../modules/kraftstoff/logic.js";
import { zahlEingabeLesen } from "../../lib/zahlEingabe.js";
import { stempelAus, nichtGesendetAus } from "../../lib/nichtGesendet.js";

const lies = (p) => readFileSync(join(__dirname, "../../modules/kraftstoff", p), "utf8");
const A = (id, status, extra = {}) => ({ id, maId: "m06", name: "m06", schichtId: "2026-W45_1_3", status, betragVorschlag: 1.48,
  schichtInfo: { datum: "03.11.26", baustelle: "B" }, createdAt: "2026-11-02T08:00:00Z", ...extra });

describe("AUD-D11-401 · une Schicht, un Tankgeld", () => {
  it("la règle trouve la Freigabe déjà faite pour (Mitarbeiter, Schicht)", () => {
    const paye = A("a1", "angenommen", { betragFreigegeben: 1.48 });
    expect(schichtBereitsFreigegeben([paye, A("a2", "eingereicht")], A("a2", "eingereicht"))).toBe(paye);
    expect(schichtBereitsFreigegeben([paye], A("a3", "eingereicht", { maId: "m07", name: "m07" }))).toBe(null);
    expect(schichtBereitsFreigegeben([A("a1", "abgelehnt")], A("a2", "eingereicht"))).toBe(null);
    expect(schichtBereitsFreigegeben([paye], A("a4", "eingereicht", { schichtId: null }))).toBe(null);
  });

  describe("la porte `annehmen`", () => {
    beforeEach(() => {
      setDemo(true);
      MEM[FUELREQ_KEY] = { anfragen: [A("a1", "angenommen", { betragFreigegeben: 1.48 }), A("a2", "eingereicht")],
        transaktionen: [], belege: [], bewegungen: [], konten: {} };
    });
    it("la seconde Freigabe de la même Schicht est REFUSÉE sans motif", async () => {
      await expect(kraftstoffRepository.annehmen({ anfrageId: "a2", betragFreigegeben: 1.48, notiz: "ok", bearbeiter: "km", rolle: "kraftstoff" }))
        .rejects.toThrow(/bereits Tankgeld freigegeben/);
      expect(MEM[FUELREQ_KEY].anfragen.find((x) => x.id === "a2").status).toBe("eingereicht");
    });
    it("avec motif, elle passe et le motif entre dans la Notiz", async () => {
      await kraftstoffRepository.annehmen({ anfrageId: "a2", betragFreigegeben: 1.48, notiz: "ok", bearbeiter: "km", rolle: "kraftstoff", doppelGrund: "zweite Fahrt am selben Tag" });
      const a2 = MEM[FUELREQ_KEY].anfragen.find((x) => x.id === "a2");
      expect(a2.status).toBe("angenommen");
      expect(a2.bearbeitungNotiz).toMatch(/Zweite Freigabe für dieselbe Schicht: zweite Fahrt am selben Tag/);
    });
  });
  it("le Leitstand l'affiche sur la carte et demande le motif", () => {
    const s = lies("components/LeitstandAnfragen.jsx");
    expect(s).toContain('data-anker="kraftstoff.schicht-schon-freigegeben"');
    expect(s).toMatch(/notiz: notizMitPruefung, doppelGrund,/);
  });
});

describe("AUD-D11-402 · un versement sans Vorschlag compte dans les Abweichungen", () => {
  it("300 € sans Vorschlag → écart +300, marqué « ohne Vorschlag »", () => {
    const l = freigabeAbweichungen([A("x", "angenommen", { betragVorschlag: null, betragFreigegeben: 300 }), A("y", "angenommen", { betragFreigegeben: 10 })]);
    const x = l.find((r) => r.id === "x");
    expect(x.differenz).toBe(300);
    expect(x.ohneVorschlag).toBe(true);
    expect(l.reduce((s, r) => s + r.differenz, 0)).toBeCloseTo(308.52, 2);
  });
});

describe("AUD-D11-404 · pas de relance pour un versement de 0,00 €", () => {
  it("transaction à 0 € : rien ne « fehlt »", () => {
    const jetzt = new Date("2026-11-30T10:00:00+01:00");
    expect(belegFehlt(A("z", "angenommen", { betragFreigegeben: 0, transaktion: { betrag: 0 } }), jetzt)).toBe(false);
    expect(belegFehlt(A("z", "angenommen", { betragFreigegeben: 5, transaktion: { betrag: 5 } }), jetzt)).toBe(true);
    expect(lies("components/LeitstandBelege.jsx")).not.toContain('"FREIGEGEBEN — BELEG FEHLT"');
  });
});

describe("AUD-D11-406 / 407 · la Toleranz se lit à la virgule, et dit quand elle n'est pas partie", () => {
  it("« 7,5 » → 7,5 ; « 1000 », « 0 », « -5 » refusés avec motif", () => {
    const o = { nachkomma: 1, min: 1, max: 500 };
    expect(zahlEingabeLesen("7,5", o).wert).toBe(7.5);
    for (const t of ["1000", "0", "-5"]) expect(zahlEingabeLesen(t, o).wert, t).toBe(null);
  });
  it("Speichern grisé hors bornes ; « nicht gesendet » quand l'écriture reste dans la file", () => {
    for (const f of ["components/KraftstoffEinstellungen.jsx", "components/WegToleranzEinstellung.jsx"]) {
      const s = lies(f);
      expect(s, f).toMatch(/onGueltig=\{setGueltig\}/);
      expect(s, f).toMatch(/\|\| !gueltig\} onClick=\{speichern\}/);
      expect(s, f).toMatch(/nichtGesendet\(FUELREQ_KEY, vorher\)/);
    }
    const K = "state:fuelreq";
    expect(nichtGesendetAus([{ key: K, ts: 5 }], K, stempelAus([], K))).toBe(true);
    expect(nichtGesendetAus([], K, null)).toBe(false);
  });
});

describe("AUD-D11-403 / 405 / 408 / 409 · les textes disent vrai", () => {
  it("Pauschale : des Baustellenkästen, pas des Baustellen", () => {
    expect(lies("components/LeitstandZuordnung.jsx")).toContain('"Baustellenkästen"');
  });
  it("Belegdifferenzen : ouvertes ET soldées au titre", () => {
    expect(lies("components/LeitstandRueckzahlungen.jsx")).toContain('tt("ausgeglichen")');
  });
  it("« Geld ist ausgezahlt » ne se prétend plus", () => {
    expect(lies("components/KraftstoffLeitstand.jsx")).not.toContain("Geld ist ausgezahlt");
  });
  it("dates et mois à l'allemande", () => {
    expect(datumDe("2026-10-28")).toBe("28.10.2026");
    expect(datumDe("04/10/26")).toBe("04.10.26");
    expect(datumDe("26.11.26")).toBe("26.11.26");
    expect(monatDe("2026-09")).toBe("September 2026");
  });
});
