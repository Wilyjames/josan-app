// 25.12.2026 (COORD) — jeder Euro steht auf einer Baustelle oder in einer genannten Zeile (Gemeinkosten, nicht zugeordnet), nie zweimal, nie nirgends. Gewürfelt mit festem Samen ; alles erfunden.
import { describe, it, expect } from "vitest";
import { rentabilitaetGesamt, mitFirmenKosten, ohneBaustelleVon } from "../firmenkosten.js";
import { positionenDerPeriode, KOSTEN_WIRKUNG, EIGEN_KATEGORIEN } from "../logic.js";

const wuerfel = (s) => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }, cent = (x) => Math.round(x * 100), p2 = (n) => String(n).padStart(2, "0");
const BAU = ["Nord", "Süd", "West"], QUELLEN = ["fuhrpark_kosten", "fuhrpark_versicherung", "fuhrpark_ereignis", "unterkunft", "material_ausgabe", "material_miete", "kraftstoff_anfrage", "finanzen", null];
function welt(samen) {
  const r = wuerfel(samen), aus = (l) => l[Math.floor(r() * l.length)], leer = r() < 0.12, tag = (m) => `2026-${p2(m)}-${p2(1 + Math.floor(r() * 28))}`;
  const einsaetze = leer ? [] : Array.from({ length: 1 + Math.floor(r() * 25) }, (_, i) => ({ id: i + 1, name: aus(["Probe Eins", "Probe Zwei"]), maId: null, auto: r() < 0.5 ? "x" : "", baustelle: aus(BAU), wi: Math.floor(i / 7), tag: i % 7, date: new Date(`${tag(aus([9, 10, 11]))}T12:00:00`), net: r() < 0.1 ? 0 : 480, wirk: { zaehlt: r() < 0.9, lohn: true, fuel: true } }));
  const alleKosten = Array.from({ length: 1 + Math.floor(r() * 14) }, (_, i) => { const t = tag(aus([9, 10, 10, 10, 11])), zeitraum = r() < 0.25;
    return { id: `k${i}`, quelle: aus(QUELLEN), kategorie: aus([...EIGEN_KATEGORIEN, "kraftstoff", "unterkunft", "kfz"]), bezeichnung: "Probe", betrag: Math.round((r() * 900 - (r() < 0.2 ? 900 : 0)) * 100) / 100, datum: t,
      ...(r() < 0.4 ? { baustelle: aus([...BAU, "Ost", "nord"]) } : {}), ...(r() < 0.1 ? { zielAnr: "gibt-es-nicht" } : {}), ...(r() < 0.35 ? { wirkung: aus(KOSTEN_WIRKUNG) } : {}), ...(r() < 0.3 ? { fahrzeugId: "f1" } : {}),
      ...(r() < 0.12 ? { verteilungsregel: "aufteilen", aufteilung: [{ baustelle: "Nord", prozent: 60 }, { baustelle: "Ost", prozent: aus([20, 40, 0]) }] } : {}), ...(zeitraum ? { von: `${t.slice(0, 8)}01`, bis: tag(12) } : {}) }; });
  const zuordnungen = Object.fromEntries(alleKosten.filter(() => r() < 0.25).map((k) => [k.id, { status: aus(["bestaetigt", "abgelehnt", "manuell"]), baustelle: aus([...BAU, ""]) }]));
  const erloes = Object.fromEntries(einsaetze.filter(() => r() < 0.4).map((e) => [e.id, Math.round(r() * 50000) / 100]));
  return { geld: { all: einsaetze, lohnBy: {}, fuelBy: {}, erloes, lohnTeileBy: {} }, st: { alleKosten, zuordnungen, einstellungen: null, fahrzeugPlan: { fahrzeuge: [{ id: "f1", kennzeichen: "MU-ST 1", mitarbeiterId: "a" }], zuordnungen: r() < 0.5 ? [{ fahrzeugId: "f1", mitarbeiterId: "a", von: "2026-10-01", bis: null }] : [], anfragen: [], mitarbeiter: [{ id: "a", name: "Probe Eins" }] } } };
}
const rechne = (w, periode, anker) => { const res = rentabilitaetGesamt({ ...w, periode, anker }); return mitFirmenKosten(res, ohneBaustelleVon(res)); };

describe("jeder Euro einmal", () => {
  it("die Summe der Firma ist die Summe der Posten, im Monat und im Jahr", () => {
    const falsch = [];
    for (let s = 1; s <= 3000; s++) for (const [periode, anker] of [["monat", "2026-10-15"], ["jahr", "2026-10-15"]]) {
      const w = welt(s), soll = positionenDerPeriode(w.st.alleKosten, periode, anker).reduce((a, k) => a + cent(k.betrag), 0), S = rechne(w, periode, anker).summe;
      // Fahrzeugkosten mit Zeitraum : erst nach Baustellen, dann nach Monaten geteilt ; der Cent der Rundung steht im Nachbarmonat, über alle Monate geht es auf (nächster Versuch)
      const luft = w.st.alleKosten.some((k) => k.von && k.fahrzeugId) ? 3 : 0;
      if (Math.abs(cent(S.kosten) - soll) > luft) falsch.push([s, periode, cent(S.kosten), soll]);
    }
    expect(falsch.slice(0, 12), `${falsch.length} falsch`).toEqual([]);
  });
  it("die zwölf Monate zusammen sind das Jahr, auf den Cent", () => {
    for (let s = 1; s <= 300; s++) { const w = welt(s), monate = Array.from({ length: 12 }, (_, m) => cent(rechne(w, "monat", `2026-${p2(m + 1)}-15`).summe.kosten)).reduce((a, b) => a + b, 0); expect(monate, `Samen ${s}`).toBe(cent(rechne(w, "jahr", "2026-10-15").summe.kosten)); }
  });
  it("mehr Geld zurück als ausgegeben, und keine Baustelle an dem Tag : es zählt trotzdem", () => {
    const w = { geld: { all: [], lohnBy: {}, fuelBy: {}, erloes: {}, lohnTeileBy: {} }, st: { alleKosten: [{ id: "a", kategorie: "frei", betrag: -90, datum: "2026-10-05", wirkung: "pauschal_tage" }], zuordnungen: {} } }, S = rechne(w, "monat", "2026-10-15").summe;
    expect(S.kosten).toBe(-90); expect(S.seaue).toEqual([{ schluessel: "#ohneBaustelle:offen", art: "offen", betrag: -90 }]);
  });
});
