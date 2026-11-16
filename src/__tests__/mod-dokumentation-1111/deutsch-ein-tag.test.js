// ============================================================
//  mod-dokumentation 10 (11.11.2026) — « IN 1 TAGEN », « SEIT 1 TAGEN »,
//  « 1 TAGE ÜBERFÄLLIG ».
//
//  Les phrases des Auffälligkeiten écrivaient le pluriel en dur. Le jour où
//  il reste UN jour avant le TÜV (ou un jour de retard), la pièce — un PDF
//  d'entreprise, archivé sous un numéro — portait une faute d'allemand. Le
//  Bautagebuch et le LN-Buch passent déjà par `anzahlText` ; les autres
//  livres passent maintenant par `tagen` (datif : « 1 Tag », « 3 Tagen »).
// ============================================================
import { describe, it, expect } from "vitest";
import { fahrzeugakte } from "../../modules/dokumentation/buecher/fuhrpark.js";
import { belegungsbuch } from "../../modules/dokumentation/buecher/unterkunft.js";
import { tankbuch } from "../../modules/dokumentation/buecher/kraftstoff.js";
import { tagen } from "../../modules/dokumentation/buecher/_gemeinsam.js";

const SEP = { art: "monat", von: "2026-09-01", bis: "2026-09-30" };
const JETZT = new Date(2026, 8, 25, 12);   // Stichtag 25.09.2026
const akte = (fz) => fahrzeugakte({ fuhrpark: { fahrzeuge: [{ id: "f1", kennzeichen: "KL-JS 100", typ: "bus", status: "aktiv", ...fz }] }, verlauf: [] }, { spanne: SEP, jetzt: JETZT }).buch;
const texte = (buch) => buch.auffaelligkeiten.map((a) => a.text).join(" | ");

describe("Les livres comptent les jours en allemand", () => {
  it("`tagen` : 1 Tag, 0 Tagen, 2 Tagen", () => {
    expect([tagen(1), tagen(0), tagen(2), tagen(30)]).toEqual(["1 Tag", "0 Tagen", "2 Tagen", "30 Tagen"]);
  });

  it("TÜV demain : « fällig in 1 Tag » (règle ET ligne Termine) ; dans 3 jours : « in 3 Tagen »", () => {
    const morgen = akte({ tuevBis: "2026-09-26" });
    expect(texte(morgen)).toContain("TÜV fällig in 1 Tag (Schwelle 30).");
    expect(JSON.stringify(morgen.objekte)).toContain("fällig in 1 Tag");
    expect(JSON.stringify(morgen)).not.toContain("1 Tagen");
    expect(texte(akte({ tuevBis: "2026-09-28" }))).toContain("TÜV fällig in 3 Tagen (Schwelle 30).");
  });

  it("TÜV et ADAC échus hier : « seit 1 Tag abgelaufen »", () => {
    const t = texte(akte({ tuevBis: "2026-09-24", adacBis: "2026-09-24" }));
    expect(t).toContain("TÜV seit 1 Tag abgelaufen");
    expect(t).toContain("ADAC seit 1 Tag abgelaufen.");
  });

  it("ADAC demain : « fällig in 1 Tag »", () => {
    expect(texte(akte({ adacBis: "2026-09-26" }))).toContain("ADAC fällig in 1 Tag (Schwelle 30).");
  });

  it("Unterkunft : une Zahlung échue hier est « 1 Tag überfällig », échue il y a 5 jours « 5 Tage überfällig »", () => {
    const buch = (faelligAm) => belegungsbuch({ unterkunft: { unterkuenfte: [{ id: "u1", name: "Haus Muster", plaetze: 4, belegungen: [] }] },
      zahlungen: [{ id: "z1", unterkunftId: "u1", faelligAm, betragSoll: 500, monat: "2026-09" }], verlauf: [] }, { spanne: SEP, jetzt: JETZT }).buch;
    expect(texte(buch("2026-09-24"))).toContain(", 1 Tag überfällig.");
    expect(texte(buch("2026-09-20"))).toContain(", 5 Tage überfällig.");
  });

  it("Tankbuch, seuils réglés à 0 : « kein Beleg nach 1 Tag », « Seit 1 Tag ohne Entscheidung »", () => {
    const { buch } = tankbuch({ verlauf: [], fuelreq: {
      anfragen: [{ id: "a1", ts: "2026-09-24T08:00:00", maName: "Mia Muster", status: "genehmigt", betrag: 60 },
        { id: "a2", ts: "2026-09-24T09:00:00", maName: "Ben Beispiel", status: "eingereicht", betrag: 40 }],
      transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 60, gesendetAm: "2026-09-24T10:00:00" }],
    } }, { spanne: SEP, jetzt: JETZT, schwellen: { tankbelegTage: 0, anfrageTage: 0 } });
    expect(texte(buch)).toContain("kein Beleg nach 1 Tag (Schwelle 0).");
    expect(texte(buch)).toContain("Seit 1 Tag ohne Entscheidung (Schwelle 0).");
  });
});
