// Ce que « Entscheidungen » ne dit jamais à qui ne tient pas le dossier du personnel : le nom d'un examen, un salaire, un motif privé.
import { describe, expect, it } from "vitest";
import { textOhne, dossiersOhne, LESEN, ohneMedizin, schlank, WORT } from "../privat.js";
import { entscheidungen } from "../modell.js";
import { GESUNDHEIT_REPLI } from "../../../verwaltung/medizinSicht.js";
import { ALLE_PROFILE } from "../../../../lib/roles.js";

const fall = (was, x = {}) => ({ id: "p", sorte: "Pflicht vor dem Einsatz", titel: `Musterort: ${was} fehlt`, was: "Der Nachweis liegt nicht vor.", ursache: `${was} ist nicht hinterlegt.`, fristIso: "2026-12-24T07:00", person: "Person A", personen: [{ name: "Person A", nachweis: was }, { name: "Person B", nachweis: "Attest vom Hausarzt" }], optionen: [], ...x });
const text = (profil, ...f) => JSON.stringify(ohneMedizin({ faelle: f, nichtGelesen: [] }, profil));
describe("kein Name einer Untersuchung", () => {
  it("dieselbe Liste wie die Verwaltung", () => expect([...LESEN].sort()).toEqual([...GESUNDHEIT_REPLI].sort()));
  it("jedes andere Profil liest « Pflichtnachweis », im Titel, in der Ursache, in den Personen und auf der Karte", () => {
    for (const p of ALLE_PROFILE.filter((x) => !LESEN.includes(x))) for (const was of ["Bahnarzt-Untersuchung", "Psychologische Untersuchung", "G25", "Sehtest", "Etwas Unbekanntes"]) {
      const t = text(p, fall(was)); expect(t).not.toContain(was); expect(t).not.toMatch(/attest|arzt|untersuch|psych/i); expect(t).toContain(`Musterort: ${WORT} fehlt`);
      const e = entscheidungen({ FAELLE: ohneMedizin({ faelle: [fall(was)] }, p), jetzt: Date.parse("2026-12-23T10:00:00Z"), profil: p }).offen[0]; expect(e.titel).toContain(WORT); expect(JSON.stringify(e)).not.toContain(was);
    }
  });
  it("ein gewöhnlicher Nachweis bleibt lesbar ; wer die Personalakte führt, liest alles, dasselbe Objekt", () => {
    expect(text("einsatzleiter", fall("Erste-Hilfe-Schulung"))).toContain("Musterort: Erste-Hilfe-Schulung fehlt");
    const F = { faelle: [fall("Bahnarzt-Untersuchung")] }; for (const p of LESEN) expect(ohneMedizin(F, p)).toBe(F); expect(ohneMedizin(null, "einsatzleiter")).toBeNull();
  });
  it("in jedem anderen Satz auch, und ein unbekanntes Profil bekommt nichts davon", () => {
    const f = { id: "x", sorte: "Stelle unbesetzt", titel: "t", was: "Person B: Augenärztliche Untersuchung abgelaufen" };
    for (const p of ["einsatzleiter", "", null]) expect(text(p, f)).toContain(`Person B: ${WORT} abgelaufen`);
  });
});
it("eine Krankmeldung heißt für andere Profile Abwesenheit", () => { expect(text("einsatzleiter", { id: "x", titel: "Krankmeldung oder Absage: Ersatz" })).toContain("Abwesenheit oder Absage: Ersatz"); });
it("Dossiers des Büros : ein privater Grund, ein Betrag oder Lohn ist geschützt, ein gewöhnlicher Satz bleibt", () => {
  const r = { teile: { dossiers: [{ id: "a", objekt: "Ersatz für Person A, Klinik", grund: "Vater im Krankenhaus", optionen: [{ id: "1", name: "Vorschuss 300" }, { id: "2", name: "Bus 5 nehmen" }] }, { id: "b", objekt: "Anfahrt kürzen", grund: "zu weit", optionen: [] }], messungen: [{ ergebnis: "1.200,50 gespart" }] } };
  const t = JSON.stringify(dossiersOhne(r, "einsatzleiter")); expect(t).not.toMatch(/Klinik|Krankenhaus|Vorschuss|1\.200/); expect(t).toContain("geschützt (persönlich)"); for (const x of ["Bus 5 nehmen", "Anfahrt kürzen", "zu weit"]) expect(t).toContain(x);
  expect(dossiersOhne(r, "chefin")).toBe(r); expect(dossiersOhne(null, "einsatzleiter")).toBeNull();
});
it("die erste Liste bekommt nur Wochen, Namen und Fahrzeuge", () => {
  const s = schlank({ weeks: [{ blocks: [1] }], antraege: [{ grund: "privat" }], maDokumente: [{ notiz: "Befund" }], sd: { mitarbeiter: [{ id: "a", name: "Person A", stundenlohn: 1, iban: "x", geburtsdatum: "y" }], preis: 2 }, fuhrpark: { fahrzeuge: [{ id: "f", kennzeichen: "K", name: "Bus", notiz: "n" }] } });
  expect(s).toEqual({ weeks: [1], sd: { mitarbeiter: [{ id: "a", name: "Person A" }] }, fuhrpark: { fahrzeuge: [{ id: "f", kennzeichen: "K", name: "Bus" }] }, fahrzeuge: undefined });
});

describe("nur medizinische Unterlagen sind verdeckt, alle Profile (23.12., COORD4)", () => {
  const MEDIZIN = ["Schwerbehindertenausweis", "Bahnarzt-Untersuchung", "Blutbild"], NAMEN = [...MEDIZIN, "Aufenthaltstitel und Arbeitserlaubnis", "Aufenthaltstitel", "Personalausweis", "Führungszeugnis", "Arbeitsvertrag", "PSA-Quittung"];
  it("Titel, Blatt und Daten: die App zeigt die anderen Papiere schon in der Verwaltung, also auch hier", () => {
    expect(ALLE_PROFILE.length).toBeGreaterThanOrEqual(15);
    for (const p of ALLE_PROFILE) for (const was of NAMEN) for (const f of [fall(was), { ...fall(was), sorte: "Nachweis abgelaufen", titel: `Abgelaufen: ${was}`, was: `${was} abgelaufen.`, ursache: "Nicht erneuert." }]) {
      const F = ohneMedizin({ faelle: [f] }, p), e = entscheidungen({ FAELLE: F, jetzt: Date.parse("2026-12-23T10:00:00Z"), profil: p }).offen[0]; expect(e.titel).toBeTruthy();
      expect([p, was, JSON.stringify([F, e]).includes(was)]).toEqual([p, was, LESEN.includes(p) || !MEDIZIN.includes(was)]);
    }
  });
  it("eine Qualifikation bleibt lesbar: ohne sie findet niemand Ersatz", () => { for (const was of ["Prüfungsschein Sakra", "Führerschein B", "Erste-Hilfe-Schulung", "SiPo-Unterweisung"]) expect(text("einsatzleiter", fall(was))).toContain(`Musterort: ${was} fehlt`); });
  it("der freie Text eines Ablaufs folgt derselben Regel", () => { for (const p of ALLE_PROFILE) expect(textOhne("Aufenthaltstitel abgelaufen, Krankmeldung", p)).toBe(LESEN.includes(p) ? "Aufenthaltstitel abgelaufen, Krankmeldung" : "Aufenthaltstitel abgelaufen, Abwesenheit"); expect(textOhne("Bahnarzt-Untersuchung abgelaufen", "einsatzleiter")).toBe("Pflichtnachweis abgelaufen"); });
});
