// ABNAHME-2, 24.12.2026 : Monat mit « Trotzdem schließen » zu, die Frage Krank / Schicht noch offen. Die Zeile muss sagen, was zu tun ist. ALLES ERFUNDEN
import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import KrankAmTag from "../components/KrankAmTag.jsx";
import { krankMonatZu } from "../krankMonatZu1224.js";

const OFFEN = { antwort: "", istGilt: false, unbezahlt: false, beide: true, urteil: { weg: false, wartet: false, offen: true }, rest: 0, folgetag: false };
const zeigen = (frageStand, monatZu, fragt = false) => renderToStaticMarkup(<KrankAmTag z={{ name: "A" }} frageStand={frageStand} fragt={fragt} setze={() => {}} zeileText={() => ""} monatZu={monatZu} />);
const onMonat = vi.fn();

describe("Krank und Schicht im geschlossenen Monat", () => {
  it("wer den Monat öffnen darf, liest was zu tun ist und kommt mit einem Knopf hin", () => {
    const zu = krankMonatZu("2026-11", { drole: "chefin", onMonat }), h = zeigen(OFFEN, zu);
    expect(h).toContain("Zum Klären den Monat wieder öffnen, dann hier antworten."); expect(h).toContain("November 2026"); expect(h).toContain("Zum Monatsabschluss");
    zu.oeffnen(); expect(onMonat).toHaveBeenCalledWith("2026-11");
  });
  it("wer es nicht darf, liest wer es kann, ohne Knopf", () => {
    const h = zeigen(OFFEN, krankMonatZu("2026-11", { drole: "einsatzleiter", onMonat }));
    expect(h).toContain("Das können: "); expect(h).toContain("Geschäftsführung"); expect(h).not.toContain("<button");
  });
  it("das Recht kommt aus der Rechte-Liste, nicht aus dem Namen des Profils", () => {
    expect(krankMonatZu("2026-11", { drole: "einsatzleiter", schreibRechte: { abschluss: ["master", "einsatzleiter"] }, onMonat }).oeffnen).toBeTypeOf("function");
    expect(krankMonatZu("2026-11", { drole: "chefin", schreibRechte: { abschluss: ["master"] }, onMonat }).oeffnen).toBeNull();
  });
  it("auch « krank gegangen » ohne freigegebene Ist-Zeit wartet noch", () => expect(zeigen({ ...OFFEN, antwort: "frueher_weg", urteil: { weg: true, wartet: true, offen: false } }, krankMonatZu("2026-11", { drole: "lohn", onMonat }))).toContain("Zum Monatsabschluss"));
  it("offener Monat oder schon geklärt : kein Wort davon", () => {
    expect(zeigen(OFFEN, null)).not.toContain("abgeschlossen."); expect(zeigen(OFFEN, null, true)).toContain("Hat gearbeitet");
    expect(zeigen({ ...OFFEN, antwort: "gearbeitet", urteil: { weg: true, wartet: false, offen: false } }, krankMonatZu("2026-11", { drole: "chefin", onMonat }))).not.toContain("Monatsabschluss");
  });
});
