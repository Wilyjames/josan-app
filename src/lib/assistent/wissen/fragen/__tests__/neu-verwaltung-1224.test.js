// S1-FRAGEN · zwanzig neue Fragen für die Verwaltung (24.12.), wie man spricht : ein Test je Frage. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { jede, frag, text, mit, id } from "./hilfe-neu-1224.js";
import { welt, stammdaten } from "./welt.js";

const mitLeute = (f) => { const w = welt(); w.data.stammdaten = { ...w.data.stammdaten, mitarbeiter: stammdaten().mitarbeiter.map(f) }; return w; };
const krank = (l) => ({ ...welt(), antraege: l });
describe("Verwaltung", () => {
  jede("verwaltung", [
    ["bei wem läuft was ab", "pers-f1", "1 Nachweis ist schon abgelaufen, 2 laufen in den nächsten 30 Tagen ab"], ["Wer hat noch keinen Vertrag unterschrieben?", "pers-f18", "keine Vertragsart eingetragen"], ["Wer fängt im Januar an?", "pers-f10", "Bei niemandem ist der Eintritt eingetragen"], ["Wessen Probezeit endet?", "koo-f7", "Probezeit führt die App nicht"],
    ["Wer hat am meisten Urlaub übrig?", "pers-f5", "Resturlaub"], ["Wer hat heute Geburtstag?", "pers-f16", "Bei niemandem ist einer eingetragen."], ["Welche Post ist noch offen?", "ln-f3", "1 Scan ist noch keiner Baustelle"], ["Wer braucht neue Schuhe?", "pers-f7", "1 Bestellung für Kleidung"],
    ["Wann hat Max Muster Urlaub?", "plan-f8", "Ab heute: Für Max Muster ist kein Urlaub eingetragen"], ["Wer hat keinen Ausweis hochgeladen?", "pers-f12", "„Ausweis“ ist in der Verwaltung nicht als Nachweis angelegt"], ["Wie viele Leute sind im Urlaub?", "plan-f8", "1 Person ist im ganzen Betrieb abwesend"], ["Welcher Vertrag läuft aus?", "pers-f18", "In der Verwaltung liegt noch kein Arbeitsvertrag"],
    ["Wer hat seine Krankmeldung nicht abgegeben?", "pers-f22", "Es fehlt keine Bescheinigung vom Arzt"], ["Welche Schulung ist als nächstes?", "pers-f8", "die nächste endet am 18.12.2026"], ["Wer spricht Polnisch?", "koo-f7", "Sprachen jemand spricht"], ["Wie ist die Adresse von Max Muster?", "pers-f15", "Bei Max Muster ist keine Adresse eingetragen"],
    ["Wer ist ausgetreten?", "pers-f21", "kein Austritt eingetragen"], ["Wer hat keine Telefonnummer?", "pers-f11", "Bei 3 Personen ist keine Telefonnummer eingetragen"], ["Kto ma urlop w tym tygodniu?", "plan-f8", "KW 51"], ["Wie viele Neue haben wir dieses Jahr?", "pers-f10", "Bei niemandem ist der Eintritt eingetragen"],
  ]);
  it("Bescheinigung : die Liste der Mahnung, mit Namen und Tag ; eine da, eine abgelehnt : nicht dabei", () => {
    const w = krank([{ id: "k1", typ: "krank", name: "Max Muster", maId: "m1", von: "2026-12-10", bis: "2026-12-18", status: "genehmigt", grund: "GEHEIMER-GRUND" }, { id: "k2", typ: "krank", name: "Beispiel Ben", maId: "m2", von: "2026-12-10", status: "abgelehnt" }, { id: "k3", typ: "krank", name: "Anna Musterfrau", maId: "m3", von: "2026-08-03", bis: "2026-08-04", status: "genehmigt" }]);
    const t = text(frag("verwaltung", "Bei wem fehlt die Krankmeldung?", w)); expect(t).toContain("Es fehlt eine Bescheinigung vom Arzt."); expect(t).toContain("Max Muster: Krankmeldung vom 10.12.2026 bis 18.12.2026, seit 6 Tagen"); expect(t).not.toMatch(/GEHEIM|Beispiel Ben|Anna/);
    expect(text(frag("verwaltung", "Bei wem fehlt die Krankmeldung?", krank([{ id: "a", typ: "krank", name: "Max Muster", von: "2026-12-10", status: "genehmigt" }, { id: "b", typ: "krank", name: "Beispiel Ben", von: "2026-12-11", status: "genehmigt" }])))).toContain("Es fehlen 2 Bescheinigungen");
    for (const p of ["statistiker", "fuhrpark", "lnb", "projektmanager"]) expect(frag(p, "Bei wem fehlt die Krankmeldung?", w).refus.code, p).toBe("kein_recht");
    expect(frag("verwaltung", "Bei wem fehlt die Krankmeldung?", welt({ tot: ["antraege"] })).antwort.gemessen).toBe(false);
  });
  it("neu im Januar, neu dieses Jahr", () => {
    const w = mitLeute((m, i) => ({ ...m, eintritt: ["2027-01-04", "2026-03-01", "2020-01-01"][i] }));
    expect(text(frag("verwaltung", "Wer fängt im Januar an?", w))).toContain("Max Muster: ab 04.01.2027"); const t = text(frag("verwaltung", "Wie viele Neue haben wir dieses Jahr?", w)); expect(t).toContain("Im Jahr 2026: 1 Person hat neu angefangen"); expect(t).toContain("Beispiel Ben: seit 01.03.2026"); expect(t).not.toContain("Max Muster");
  });
  it("Telefonnummer : nur wem sie fehlt, nie die Nummer der anderen", () => { const w = mitLeute((m, i) => (i ? m : { ...m, tel: "0123-GEHEIM" })), t = text(frag("verwaltung", "Bei wem fehlt die Handynummer?", w)); expect(t).toContain("Bei 2 Personen"); expect(t).not.toMatch(/Max Muster|GEHEIM/); });
  it("Ausweis : der Nachweis aus der Verwaltung, wenn es ihn gibt", () => {
    const v = welt().fragen.verwaltung.wert, w = mit("verwaltung", { ...v, dokumentTypen: [...v.dokumentTypen, { id: "pa", name: "Personalausweis", kategorie: "person" }], maDokumente: [...v.maDokumente, { id: "p1", mitarbeiterId: "m1", typId: "pa", createdAt: "2026-01-01" }] });
    const e = frag("verwaltung", "Wer hat keinen Ausweis hochgeladen?", w); expect(id(e)).toBe("pers-f12"); expect(text(e)).toContain("Personalausweis: 2 Personen haben keinen gültigen Eintrag"); expect(text(e)).not.toContain("Max Muster");
  });
});
