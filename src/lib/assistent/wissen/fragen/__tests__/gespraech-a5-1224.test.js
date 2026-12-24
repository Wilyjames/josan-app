// A5 · JOSAN, DAS GESPRÄCH (24.12.2026) : ein Gruß bekommt einen Gruß ; « Warum ist das mehr? » und « Und wer nicht? » führen zur Frage, die das beantwortet. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { folgeLesen } from "../faden1224.js";

const kopf = (r) => r && r.f && r.f.saetze[0].text; const um = (h) => new Date(`2026-12-24T${h}:00:00+01:00`);
describe("Josan, das Gespräch", () => {
  it("Gruß nach der Tageszeit von Berlin, Abschied, « Wie geht's? »", () => {
    expect(kopf(folgeLesen("Guten Morgen", null, { jetzt: um("08") }))).toBe("Guten Morgen."); expect(kopf(folgeLesen("Hallo Josan", null, { jetzt: um("14") }))).toBe("Guten Tag."); expect(kopf(folgeLesen("Moin!", null, { jetzt: um("19") }))).toBe("Guten Abend.");
    expect(kopf(folgeLesen("Wie geht's dir?", null, {}))).toBe("Mir geht es gut, danke."); expect(kopf(folgeLesen("Tschüss", null, {}))).toBe("Bis später."); expect(kopf(folgeLesen("Frohe Weihnachten", null, {}))).toBe("Frohe Weihnachten."); expect(kopf(folgeLesen("Danke", null, {}))).toBe("Gern.");
    expect(folgeLesen("Guten Morgen", null, { jetzt: um("08") }).f.saetze[1].text).toContain("Was muss ich heute tun?");
  });
  it("kein Gruß : « morgen? » bleibt der Tag, eine Frage mit « Hallo » davor bleibt eine Frage", () => {
    expect(kopf(folgeLesen("morgen?", null, {}))).toBeFalsy(); expect(kopf(folgeLesen("Hallo, wer arbeitet morgen?", null, {}))).toBeFalsy(); expect(kopf(folgeLesen("Alles klar", null, {}))).toBeFalsy();
  });
  it("« Warum ist das mehr? » nach dem Lohn einer Person ; « Und wer nicht? » nach den Freigaben", () => {
    const G = { satz: "Was bekommt Max Muster im November?", stand: { id: "lohn-f14", person: "Max Muster", zeit: { genannt: "monat", monat: "2026-11" }, text: "" }, kopf: "x", zeilen: [], personen: ["Max Muster"], orte: [] };
    expect(folgeLesen("Warum ist das mehr?", G, {}).satz).toBe("Warum hat sich der Lohn von Max Muster geändert?"); expect(folgeLesen("Wieso weniger?", G, {}).satz).toBe("Warum hat sich der Lohn von Max Muster geändert?");
    const H = { satz: "Wer ist im November freigegeben?", stand: { id: "lohn-f16", person: null, zeit: { genannt: "monat", monat: "2026-11" }, text: "frei" }, kopf: "x", zeilen: [], personen: [], orte: [] };
    expect(folgeLesen("Und wer nicht?", H, {}).satz).toBe("Wessen Lohn ist im November 2026 noch nicht freigegeben?"); expect(folgeLesen("Und wer schon?", H, {}).satz).toBe("Wer ist im November 2026 freigegeben?");
    expect(folgeLesen("Warum?", G, {}).f).toBeTruthy();
    expect(folgeLesen("Wie viele Stunden hat er gearbeitet?", G, { woerter: { personen: ["Max Muster"] } }).satz).toBe("Wie viele Stunden hat Max Muster gearbeitet im November 2026?");
    expect(folgeLesen("Gib sie alle frei", H, {}).satz).toBe("Gib alle Löhne im November 2026 frei"); expect(folgeLesen("Gib sie alle frei", G, {})).toBeNull();
  });
  it("« Schick ihm die Adresse », « Verlängere seine Unterkunft … », « Bis wann? » : die Person der letzten Antwort", () => {
    const G = { satz: "Wo schläft Max Muster?", stand: { id: "unt-f3", person: "Max Muster", zeit: { genannt: null }, text: "" }, kopf: "x", zeilen: [], personen: ["Max Muster"], orte: [] };
    expect(folgeLesen("Schick ihm die Adresse", G, {}).satz).toBe("Schick Max Muster die Adresse seiner Unterkunft"); expect(folgeLesen("Verlängere seine Unterkunft bis Ende Januar", G, {}).satz).toBe("Verlängere Unterkunft von Max Muster bis Ende Januar");
    expect(folgeLesen("Bis wann?", G, {}).satz).toBe("Wann zieht Max Muster aus?"); expect(folgeLesen("Leg ihn in Bett 2", G, {}).satz).toBe("Leg Max Muster in Bett 2"); expect(folgeLesen("Schreib ihm, dass seine Stunden fehlen", G, {}).satz).toBe("Schreib Max Muster, dass seine Stunden fehlen");
    const V = { ...G, satz: "Wer hat einen Vorschuss beantragt?", stand: { id: "lohn-f20", person: null, zeit: { genannt: null }, text: "" } }; expect(folgeLesen("Genehmige ihn", V, {}).satz).toBe("Genehmige den Vorschuss von Max Muster"); expect(folgeLesen("Lehne ihn ab", V, {}).satz).toBe("Lehne den Vorschuss von Max Muster ab"); expect(folgeLesen("Verlängere ihn bis zum 15.01.", G, {}).satz).toBe("Verlängere die Unterkunft von Max Muster bis zum 15.01.");
    expect(folgeLesen("Schick ihm das", G, {}).satz).toMatch(/^Schick Max Muster eine Nachricht: /); expect(folgeLesen("Schick ihm die Adresse", G, { auftragOffen: true })).toBeNull(); expect(folgeLesen("Und Max Muster auch", G, { auftragOffen: true, woerter: { personen: ["Max Muster"] } })).toBeNull();
  });
  it("« Und in Haus Rose? », « … dort … » : das Haus der letzten Antwort", () => {
    const W = { woerter: { personen: ["Max Muster"], haeuser: ["Pension Linde", "Haus Rose"], unterkuenfte: ["Pension Linde", "Haus Rose"] } };
    const G = { satz: "Wer wohnt in Pension Linde?", stand: { id: "unt-f3", person: null, haus: "Pension Linde", zeit: { genannt: null }, text: "" }, kopf: "x", zeilen: [], personen: [], orte: [] };
    expect(folgeLesen("Und in Haus Rose?", G, W).satz).toBe("Wer wohnt in Haus Rose?"); expect(folgeLesen("Buche Max Muster dort ein Bett ab Montag", G, W).satz).toBe("Buche Max Muster in Pension Linde ein Bett ab Montag");
    expect(folgeLesen("Wie viele Betten sind dort frei?", G, W).satz).toBe("Wie viele Betten sind frei in Pension Linde?");
  });
  it("nach der Fahrt einer Person : « Verschieb ihn auf 6:30 Uhr », « Nimm … da raus », « Ändere den Treffpunkt auf … » meinen dieses Auto an diesem Tag", () => {
    const W = { woerter: { personen: ["Max Muster", "Erika Beispiel"] }, jetzt: um("09") };
    const G = { satz: "Wann fährt Max Muster morgen los?", stand: { id: "fg-f1", person: "Max Muster", zeit: { genannt: "tag", tag: "2026-12-25" }, text: "" }, zeitWort: "morgen", kopf: "x", zeilen: [], personen: ["Max Muster"], orte: [] };
    expect(folgeLesen("Verschieb ihn auf 6:30 Uhr", G, W).satz).toBe("Verschieb die Abfahrt von Max Muster am 25.12.2026 auf 6:30 Uhr"); expect(folgeLesen("Nimm Erika Beispiel da raus", G, W).satz).toBe("Nimm Erika Beispiel am 25.12.2026 aus dem Auto von Max Muster");
    expect(folgeLesen("Ändere den Treffpunkt auf Bahnhof Musterstadt", G, W).satz).toBe("Ändere den Treffpunkt von Max Muster am 25.12.2026 auf Bahnhof Musterstadt"); expect(folgeLesen("Ändere den Treffpunkt von Erika Beispiel auf Bahnhof Musterstadt", G, W)).toBeNull();
    const H = { ...G, satz: "Wer sitzt bei Max Muster im Auto?", stand: { ...G.stand, zeit: { genannt: null } }, zeitWort: "", kopf: "Freitag, 25.12.2026: Max Muster fährt um 07:00 Uhr nach Hanau." }; expect(folgeLesen("Nimm Erika Beispiel da raus", H, W).satz).toBe("Nimm Erika Beispiel am 25.12.2026 aus dem Auto von Max Muster");
  });
});
