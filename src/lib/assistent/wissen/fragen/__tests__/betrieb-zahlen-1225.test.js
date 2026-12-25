// Z2 25.12 (COORD) : Wily antwortet auf Krankenstand, Unfälle, Kosten je Fahrzeug, Zahlungsdauer und gibt die Schichtliste als Datei, mit dem Recht des Profils. Erfundene Namen und Beträge ; heute ist der 16.12.2026.
import { describe, it, expect } from "vitest"; import { frag, id, text, mit } from "./hilfe-neu-1224.js"; import { betrieb } from "./welt-betrieb-1225.js"; import { mitDatei } from "../../../../../modules/assistent/antwortDatei1224.js";

const S = "wi-f36", antwort = (d, t, wert) => frag(d, t, mit("betriebZahlen", wert)), pruefe = (wert, F, d = "chefin") => { for (const [t, soll] of F) { const e = antwort(d, t, wert); expect(id(e), t).toBe(S); expect(e.antwort.kopf, t).toContain(soll); } };
describe("die fünf Themen", () => {
  it("Krankenstand", () => pruefe(betrieb.krank, [["krankenstand gegen vormonat", "20,8 % (Dezember 2026 bis heute), davor 3,3 % (November 2026)"], ["krankenstand je monat 2026", "am höchsten im Dezember 2026 mit 20,8 %"], ["krankenquote q4", "4. Quartal 2026: Krankenstand 5,6 %. 13 Krankheitstage bei 2 Personen"]]));
  it("Unfälle : Personen und Fahrzeuge, ohne Namen", () => { pruefe(betrieb.unfall, [["Wie viele Unfälle hatten wir dieses Jahr?", "2 Arbeitsunfälle und 1 Fahrzeugunfall. 1 Meldung ist noch nicht fertig bearbeitet"], ["unfälle pro monat", "am meisten in 3 Monaten, je 1 Unfall"], ["Unfälle 2026 gegen 2025", "3 Unfälle (2026 bis heute), davor 0 Unfälle (2025)"]]); });
  it("Kosten je Fahrzeug", () => pruefe(betrieb.fahrzeug, [["Kosten je Fahrzeug 2026", "Am meisten kostet MU-ST 1 (Sprinter) mit 500,00 €. 2 Fahrzeuge kosten zusammen 550,00 €"], ["welches auto ist am teuersten", "MU-ST 1 (Sprinter)"], ["Was hat MU-ST 1 dieses Jahr gekostet?", "MU-ST 1 (Sprinter), 2026 bis heute: 500,00 €"], ["kosten pro auto gegen vormonat", "470,00 € (Dezember 2026 bis heute), davor 80,00 €"]]));
  it("Zahlungsdauer", () => pruefe(betrieb.zahlung, [["Wie lange brauchen Kunden bis sie zahlen?", "Im Schnitt 23 Tage"], ["Zahlungsdauer je Kunde", "Am längsten braucht Muster AG, im Schnitt 30 Tage"], ["welcher kunde zahlt am schnellsten", "Am schnellsten zahlt Probe GmbH, im Schnitt 10 Tage"], ["Wie lange braucht Muster AG zum bezahlen?", "Muster AG, 2026 bis heute: Im Schnitt 30 Tage"]], "statistiker"));
  it("Schichtliste : genau die Schichten des Satzes, und der Knopf für die Datei", () => {
    const e = antwort("statistiker", "liste der schichten von Max Muster im november als excel", betrieb.schichten({ person: "Max Muster" })); expect(id(e)).toBe(S); expect(e.antwort.kopf).toContain("Max Muster, November 2026: 1 Schicht mit 8 h."); expect(text(e)).toContain("Ohne Löhne");
    const f = mitDatei({ art: "antwort", gesten: [] }, e, "x"); expect(f.gesten[0].text).toBe("Für Excel speichern"); expect(e.antwort.schichtliste.zeilen).toHaveLength(1);
    for (const t of ["Exportier mir die Schichtliste vom November", "schichten november als excel", "csv mit allen schichten dieses quartal"]) expect(id(antwort("statistiker", t, betrieb.schichten())), t).toBe(S);
  });
});
describe("die Rechte", () => {
  it("Statistiker : keine Krankheit, keine Arbeitsunfälle, aber Fahrzeuge", () => {
    for (const t of ["krankenstand je monat 2026", "Wie hoch ist der Krankenstand?", "Wie viele Arbeitsunfälle gab es 2026?"]) { const e = antwort("statistiker", t, { verborgen: true }); expect(e.refus && e.refus.code, t).toBe("kein_recht"); }
    const e = antwort("statistiker", "Wie viele Unfälle hatten wir dieses Jahr?", betrieb.nurWagen); expect(e.antwort.kopf).toContain("1 Fahrzeugunfall"); expect(text(e)).toContain("Arbeitsunfälle sind für dein Profil nicht sichtbar");
  });
  it("wer keine Beträge oder Rechnungen sieht, bekommt keine", () => { for (const [d, t] of [["material", "Kosten je Fahrzeug 2026"], ["lnb", "welches auto ist am teuersten"], ["fuhrpark", "Zahlungsdauer je Kunde"], ["material", "krankenstand gegen vormonat"]]) { const e = antwort(d, t, { verborgen: true }); expect(e.refus.code, `${d} ${t}`).toBe("kein_recht"); expect(text(e)).not.toMatch(/€|Tage/); } });
  it("nicht gelesen ist nie eine Null", () => { const e = antwort("chefin", "krankenstand je monat 2026", null); expect(e.antwort.gemessen).toBe(false); expect(text(e)).not.toMatch(/0,0/); });
});
describe("Grenzen", () => { it("andere Fragen bleiben bei ihrem Leser", () => { for (const [t, soll] of [["Wer ist krank?", "plan-f8"], ["Wie viele Arbeitsunfälle gab es 2026?", "qm-f10"], ["Welche Schichten sind offen?", "plan-f6"], ["Welche Rechnungen sind überfällig?", "wi-f10"], ["Wie viel kosten Reparaturen?", "fz-f13"], ["Wie lange ist Max Muster krank?", "pers-f32"]]) expect(id(frag("chefin", t)), t).toBe(soll); }); });
