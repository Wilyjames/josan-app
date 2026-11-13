// 07.11.2026 · MINEURS PAIE — Wartezeit EFZG (§3 Abs. 3) aussi pour le Krank Vollzeit du CHANTIER.
// AUDIT-lohn FIN (07.11) : le Büro l'applique depuis L-B2 (bueroKrankInWartezeit) ; le chantier (krankBezahlt)
// payait le Krank Vollzeit dès le 1er jour. Wortlaut n°179 : « la même règle des deux côtés : c'est le contrat,
// jamais le lieu ». Eintritt 01.10 → le droit naît le 29.10 (Eintritt + 28 jours). MONDE INVENTÉ (MA-1).
import { describe, it, expect } from "vitest";
import { lohnMineureAlleSetzen } from "../../../../lib/lohnMineurs.js";
lohnMineureAlleSetzen(true);   // D1 (13.11) : ces bancs jugent le lot ALLUMÉ (toutes les clés lohn:… sur « an ») ; AUS : mineurs/d1-aus-identique
import { absenzBezahlt, krankInWartezeit } from "../../../../lib/vertrag.js";
import { kategorienLohn } from "../../../../lib/lohn.js";
import { bueroKrankInWartezeit } from "../../buero.js";

const MA = { id: "ma-1", name: "MA-1", vertrag: "vollzeit_168", eintritt: "2026-10-01" };
const SD = { mitarbeiter: [MA], loehne: { "ma-1": { std: 20 } } };
const krank = (datum) => ({ kuerzel: "Krank", datum, stunden: 8 });

describe("Wartezeit EFZG · Krank Vollzeit chantier", () => {
  it("Krank les 20 et 21.10 (Eintritt 01.10) : 0 € — Wartezeit", () => {
    expect(absenzBezahlt(SD, MA, "krank", "2026-10-20")).toBe(false);
    expect(kategorienLohn(SD, MA, [krank("2026-10-20"), krank("2026-10-21")]).betrag).toBe(0);
  });
  it("à cheval : 27–28.10 non payés, 29–30.10 payés = 320 €", () => {
    const r = kategorienLohn(SD, MA, ["2026-10-27", "2026-10-28", "2026-10-29", "2026-10-30"].map(krank));
    expect(r.betrag).toBe(320);
  });
  it("témoins : sans Eintritt lisible, ou hors Wartezeit, le Krank Vollzeit reste payé ; Teilzeit reste non payé", () => {
    expect(absenzBezahlt(SD, { ...MA, eintritt: "" }, "krank", "2026-10-20")).toBe(true);
    expect(absenzBezahlt(SD, MA, "krank", "2026-11-03")).toBe(true);
    expect(absenzBezahlt(SD, { ...MA, vertrag: "teilzeit_80" }, "krank", "2026-11-03")).toBe(false);
    expect(absenzBezahlt(SD, MA, "urlaub", "2026-10-20")).toBe(true);   // la Wartezeit ne vise que le Krank
  });
  it("une seule règle des deux côtés : le Büro et le chantier tracent la même borne", () => {
    for (const d of ["2026-10-01", "2026-10-28", "2026-10-29", "2026-11-15"]) expect(krankInWartezeit(MA, d)).toBe(bueroKrankInWartezeit(MA, d));
  });
});
