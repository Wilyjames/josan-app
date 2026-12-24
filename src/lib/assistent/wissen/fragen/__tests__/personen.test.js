// S1-FRAGEN · Personen und Verwaltung : une vraie réponse par question. Aucune donnée de santé, aucun montant de Vorschuss. Noms inventés.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { welt } from "./welt.js";

const frag = (t, w = welt(), drole = "chefin") => fragenStellen(t, { drole, person: { name: "Muster Chefin" } }, w);
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");

describe("S1-FRAGEN · Personen", () => {
  it("pers-f1: Nachweise in der genannten Frist", () => {
    expect(text(frag("Welche Nachweise laufen in 7 Tagen ab?"))).toContain("Max Muster: Sipo-Schein, bis 20.12.2026 (noch 4 Tage)");
    expect(frag("Welche Nachweise laufen in 2 Tagen ab?").antwort.kopf).toContain("1 Nachweis ist schon abgelaufen. Kein Nachweis läuft in den nächsten 2 Tagen ab.");
  });
  it("pers-f2: nicht planbar und warum ; der Name eines Gesundheits-Nachweises nur mit dem Recht (C4-ABNAHME-3, 24.12.)", () => {
    const wie = (drole) => text(fragenStellen("Wer ist nicht planbar, und warum?", { drole, person: { name: "Muster Büro" } }, welt()));
    for (const d of ["chefin", "verwaltung"]) expect(wie(d), d).toContain("Beispiel Ben: Sipo-Schein (abgelaufen 01.12.2026), GEHEIME-UNTERSUCHUNG (abgelaufen 02.12.2026)");
    expect(wie("qm")).toContain("Beispiel Ben: Sipo-Schein (abgelaufen 01.12.2026), Pflichtnachweis (abgelaufen)"); expect(wie("qm")).not.toMatch(/GEHEIME|02\.12\./);
  });
  it("pers-f3: was einer Person fehlt", () => {
    expect(frag("Was fehlt Beispiel Ben, um planbar zu sein?").antwort.kopf).toContain("Beispiel Ben fehlt noch: Sipo-Schein");
    expect(frag("Was fehlt Max Muster, um planbar zu sein?").antwort.kopf).toContain("ist planbar");
    expect(frag("Was fehlt einer Person, um planbar zu sein?").antwort.rueckfrage).toBe(true);
  });
  it("pers-f4: Unterweisungen der Baustelle", () => {
    expect(text(frag("Welche Unterweisungen fehlen für Gleis Beispiel?"))).toContain("Beispiel Ben: Unterweisung Gleis, abgelaufen am 01.12.2026");
    expect(frag("Welche Unterweisungen fehlen für Bahnhof Muster?").antwort.grenze).toContain("nicht als Liste");
  });
  it("pers-f5: Resturlaub, ohne erfundenen Rest", () => {
    const e = frag("Wer hat noch Resturlaub?");
    expect(e.antwort.kopf).toBe("1 Person hat noch Resturlaub, zusammen 4 Tage.");
    expect(e.antwort.grenze).toContain("fehlt der Anspruch");
    const ohne = welt(); ohne.fragen.verwaltung.wert.urlaubKonto = {}; for (const m of ohne.data.stammdaten.mitarbeiter) delete m.vertrag;
    const leer = frag("Wer hat noch Resturlaub?", ohne).antwort; expect(leer.gemessen).toBe(false); expect(leer.kopf).toBe("Resturlaub: Bei 3 Personen ist kein Anspruch eingetragen, deshalb gibt es dort keinen Rest.");
    expect(frag("Wer hat noch Resturlaub?", welt(), "fuhrpark").refus.code).toBe("kein_recht");
  });
  it("pers-f6: offene Anträge, ohne Betrag und Grund", () => {
    const e = frag("Welche Anträge sind offen?");
    expect(e.antwort.kopf).toBe("2 Anträge warten auf eine Entscheidung.");
    expect(text(e)).not.toMatch(/777|GEHEIM|krank/i); expect(text(e)).toContain("wartet seit 2 Tagen");
  });
  it("pers-f6: wer an diesen Tagen noch im Wochenplan steht, steht so da", () => {
    const w = welt(), son = { ...w, antraege: [{ id: "u1", typ: "urlaub", name: "Max Muster", maId: "m1", von: "2026-12-16", bis: "2026-12-16", status: "beantragt", createdAt: "2026-12-16T06:00:00Z" }] };
    expect(text(frag("Welche Anträge sind offen?", son))).toMatch(/Max Muster: Abwesenheit 16\.12\.2026, steht an 1 Tag noch im Wochenplan, eingegangen .+, wartet seit heute/);
  });
  it("pers-f6: ein Vorschuss ist Lohn : nicht mitgezählt, ohne Namen, aber gesagt", () => {
    const w = welt(), son = [...w.fragen.sonstige.wert, { id: "v9", typ: "vorschuss", name: "Anna Musterfrau", mitarbeiterId: "m3", status: "beantragt", betrag: 555, createdAt: "2026-12-14T09:00:00Z" }];
    const e = frag("Welche Anträge sind offen?", { ...w, fragen: new Proxy({}, { get: (_, n) => (n === "sonstige" ? { ...w.fragen.sonstige, wert: son } : w.fragen[n]) }) });
    expect(e.antwort.kopf).toBe("2 Anträge warten auf eine Entscheidung."); expect(e.antwort.grenze).toContain("Dazu 1 Antrag aus dem Lohn"); expect(text(e)).not.toMatch(/Anna|555|Vorschuss/);
  });
  it("pers-f6: wer nicht alle Arten sehen darf, liest nie « kein Antrag »", () => {
    const w = welt(), leer = { ...w, antraege: [], fragen: new Proxy({}, { get: (_, n) => (n === "antraege" ? { ...(w.fragen.antraege || w.fragen.sonstige), wert: [] } : w.fragen[n]) }) };
    const e = frag("Welche Anträge sind offen?", leer, "qm"); expect(e.antwort.gemessen).toBe(false); expect(e.antwort.kopf).toBe("Die offenen Anträge siehst du mit deinem Profil nicht vollständig."); expect(e.antwort.grenze).toMatch(/Sehen können es: .+/);
    expect(JSON.stringify(frag("Welche Anträge sind offen?", leer, "chefin"))).not.toMatch(/siehst du/);
  });
  it("pers-f9: wie viele Mitarbeiter, nur die aktiven, kein Name", () => {
    const e = frag("Wie viele Mitarbeiter haben wir?"); expect(e.antwort.kopf).toBe("3 Mitarbeiter sind aktiv."); expect(text(e)).not.toContain("Muster");
  });
  it("pers-f7: Schutzausrüstung in diesem Jahr", () => {
    expect(frag("Was kostet uns die Schutzausrüstung in diesem Jahr?").antwort.kopf).toBe("Im Jahr 2026: 340,00 € geliefert, 100,00 € noch offen.");
  });
  it("pers-f8: welche Schulung endet wann", () => {
    expect(text(frag("Welche Schulung endet wann?"))).toContain("Erste Hilfe, Anna Musterfrau: endet am 18.12.2026");
  });
});
