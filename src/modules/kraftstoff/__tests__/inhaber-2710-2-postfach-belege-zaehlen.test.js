// ============================================================
//  27.10.2026 — ENTSCHEID DES INHABERS (2), Kraftstoff : Tankbelege aus dem
//  Baustellen-Postfach ZÄHLEN in der Bilanz, sobald sie freigegeben sind —
//  wie die Belege aus der App.
//
//  Gemessen vorher : `kostenAusKraftstoff` (Statistik, die Kostenbilanz je
//  Baustelle) erreichte einen Beleg nur über beleg → transaktion → anfrage.
//  Ein Postfach-Beleg hat keine Transaktion : er zählte nirgends, auch mit
//  freigegebener Zuordnung.
//
//  Die Freigabe eines Postfach-Belegs ist seine Zuordnung zur Baustelle
//  (`state:tankbelegzuordnung`) : `belegPruefen` kennt ihn nicht (keine
//  Anfrage). Eine Zuordnung von Hand gilt sofort, ein Vorschlag der Maschine
//  erst nach Freigabe (Wortlaut 34, `istZuordnungFreigegeben`).
// ============================================================
import { describe, it, expect } from "vitest";
import { kostenAusKraftstoff, baustellenMitEchtemKraftstoff } from "../../statistik/sammler.js";

const POSTFACH = { id: "b-pf", transaktionId: null, direkt: true, quelle: "postfach",
  dateiId: "f-1", belegBetrag: 61.4, status: "eingereicht", von: "2026-10-12",
  createdAt: "2026-10-13T07:00:00.000Z" };
const ZIEL = { baustelleKey: "12.10-18.10.26|0", baustelle: "Speyer Dom" };

const positionen = (fuelreq, zuordnung) =>
  kostenAusKraftstoff(fuelreq, { tankbelegZuordnung: zuordnung })
    .filter((p) => p.quelle === "kraftstoff_postfach");

/** Auftrag des Chefs, 24.12.2026 : ohne freigegebene Baustelle ist der Beleg trotzdem bezahlt — EINE vorläufige Position, die auf keiner Baustelle liegt. */
const wartet = (p) => { expect(p).toHaveLength(1); expect(p[0]).toMatchObject({ betrag: 61.4, baustelle: null, vorlaeufig: true, quelleId: "b-pf" }); };

describe("Inhaber 27.10 (2) — Postfach-Tankbelege zählen, sobald freigegeben", () => {
  it("von Hand zugeordnet : eine Kostenposition auf der Baustelle, Betrag und Tag des Belegs", () => {
    const p = positionen({ belege: [POSTFACH] }, { "b-pf": { ...ZIEL } });
    expect(p).toHaveLength(1);
    expect(p[0]).toMatchObject({ kategorie: "kraftstoff", betrag: 61.4, baustelle: "Speyer Dom",
      datum: "2026-10-12", quelleId: "b-pf", vorlaeufig: false });
  });

  it("Vorschlag der Maschine : auf der Baustelle erst nach Freigabe, bis dahin ohne Baustelle", () => {
    const vorschlag = { ...ZIEL, automatisch: true, status: "vorschlag" };
    wartet(positionen({ belege: [POSTFACH] }, { "b-pf": vorschlag }));
    const frei = positionen({ belege: [POSTFACH] }, { "b-pf": { ...vorschlag, status: "freigegeben" } });
    expect(frei).toHaveLength(1); expect(frei[0]).toMatchObject({ baustelle: "Speyer Dom", vorlaeufig: false });
  });

  it("ohne Zuordnung : wartet ohne Baustelle ; ohne Betrag oder im Papierkorb : zählt nicht", () => {
    wartet(positionen({ belege: [POSTFACH] }, {}));
    expect(positionen({ belege: [{ ...POSTFACH, belegBetrag: null }] }, { "b-pf": { ...ZIEL } })).toHaveLength(0);
    expect(positionen({ belege: [{ ...POSTFACH, geloescht: true }] }, { "b-pf": { ...ZIEL } })).toHaveLength(0);
  });

  it("ein App-Beleg wird nicht ein zweites Mal als Postfach-Beleg gezählt", () => {
    const app = { ...POSTFACH, id: "b-app", direkt: false, quelle: undefined, transaktionId: "tx-1" };
    expect(positionen({ belege: [app] }, { "b-app": { ...ZIEL } })).toHaveLength(0);
  });

  it("die Baustelle mit Postfach-Beleg hat echten Kraftstoff : die Schätzung schweigt dort", () => {
    const alle = kostenAusKraftstoff({ belege: [POSTFACH] }, { tankbelegZuordnung: { "b-pf": { ...ZIEL } } });
    expect(baustellenMitEchtemKraftstoff(alle).has("Speyer Dom")).toBe(true);
  });
});
