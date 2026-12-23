// S1-FRAGEN · Koordination : une vraie réponse par question, les cases dites respectées, les refus dits. Noms inventés.
import { entscheidungenFuer } from "../../../../entscheidungen.js";
import { zustandSetzen, _zustandZuruecksetzen } from "../../../../../modules/zwillingZustand/zustand.js";
import * as F from "../../../../../data/backendFlag.js";
import { describe, it, expect } from "vitest";
import { fragenStellen, frageAntworten } from "../index.js";
import { welt } from "./welt.js";

/** La phrase entière voyage avec la question (f.text), comme l'hôte la pose. */
const frag = (t, k = chefin, w = welt()) => { const e = fragenStellen(t, k, w); return e && e.antwort && e.frageStand ? frageAntworten({ ...e.frageStand, verstanden: e.verstanden, text: t }, k, w, new Date(w.jetzt)) : e; };
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");
const mit = (name, wert) => { const w = welt(); const alt = w.fragen; w.fragen = new Proxy({}, { get: (_, k) => (String(k).split("|")[0] === name ? { wert, stand: new Date("2026-12-16T09:59:50").toISOString() } : alt[k]) }); return w; };
const chefin = { drole: "chefin", person: { name: "Muster Chefin" } }, fuhrpark = { drole: "fuhrpark", person: { name: "Muster Fuhrpark" } };

describe("S1-FRAGEN · Koordination", () => {
  it("koo-f1: meins heute, je Profil und je Tag", () => {
    const e = frag("Was ist heute meins?"); expect(e.antwort.kopf).toBe("Heute sind 2 Aufgaben für dich dran, davon 1 überfällig.");
    expect(text(e)).toContain("Angebot freigeben (überfällig seit 14.12.2026)"); expect(e.antwort.ziel).toEqual({ view: "todos" });
    expect(text(frag("Was ist heute meins?", fuhrpark))).toContain("Fahrzeug abmelden"); expect(text(frag("Was ist heute meins?", fuhrpark))).not.toContain("Angebot");
    expect(frag("Was ist heute meins?", chefin, mit("kooListe", { todos: [], ziele: [] })).antwort.kopf).toBe("Heute ist keine Aufgabe für dich fällig.");
  });
  it("koo-f2: andere Abteilung, und eine bestimmte", () => {
    expect(frag("Was wartet auf eine andere Abteilung?").antwort.kopf).toBe("3 Aufgaben warten auf eine andere Abteilung.");
    const e = fragenStellen("Was wartet auf eine andere Abteilung?", chefin, welt()), w = welt();
    expect(frageAntworten({ ...e.frageStand, text: "Was wartet auf den Fuhrpark?" }, chefin, w, new Date(w.jetzt)).antwort.kopf).toBe("2 Aufgaben warten auf Fuhrpark.");
    expect(frag("Was wartet auf eine andere Abteilung?", fuhrpark).refus.code).toBe("kein_recht");
  });
  it("koo-f3: überfällig, ohne Frist wird gesagt", () => {
    const e = frag("Was ist überfällig?"); expect(e.antwort.kopf).toBe("2 Aufgaben sind überfällig."); expect(e.antwort.grenze).toContain("keine Frist"); expect(text(e)).not.toMatch(/GEHEIM|Stunden prüfen/);
  });
  it("koo-f3: wer « Alle Aufgaben » nicht hat, liest nur seine eigenen, und das wird gesagt", () => {
    const e = frag("Welche Aufgaben sind überfällig?", fuhrpark); expect(e.refus || null).toBe(null); expect(e.antwort.kopf).toMatch(/^(Keine Aufgabe von dir ist|\d+ Aufgaben? von dir (ist|sind)) überfällig\.$/);
    expect(e.antwort.ziel).toEqual({ view: "todos" }); expect(e.antwort.grenze).toContain("nur deine Aufgaben"); expect(text(e)).not.toMatch(/Angebot|GEHEIM|Stunden prüfen/);
    const alt = welt().fragen.kooListe.wert, meine = { ...alt, todos: [...alt.todos, { id: "t-neu", titel: "Reifen bestellen", status: "offen", besitzerRolle: "fuhrpark", deadline: "2026-12-10" }, { id: "t-fremd", titel: "Fremde Sache", status: "offen", besitzerRolle: "lohn", deadline: "2026-12-10" }] };
    const f = text(frag("Welche Aufgaben sind überfällig?", fuhrpark, mit("kooListe", meine))); expect(f).toContain("Reifen bestellen: seit 10.12.2026"); expect(f).not.toContain("Fremde Sache");
  });
  it("koo-f4: nicht gemessen ist keine Null; ein gemessener Fall steht da", () => {
    const f = "Welche Entscheidung wartet auf die Geschäftsführung?"; expect(frag(f).antwort.gemessen).toBe(false); expect(frag(f).antwort.grenze).toContain("keine Null");
    const w = welt(); w.file = { berichtKritisch: [{ id: "b1", titel: "Muster" }], lohnAbrechnungUngesehen: 0 };
    const e = frag(f, chefin, w); expect(e.antwort).toMatchObject({ gemessen: true, kopf: "1 Entscheidung wartet in deiner Liste, sie ist kritisch." }); expect(text(e)).toContain("Kritischer Bericht");
  });
  it("koo-f4: wer nicht alles sehen darf, liest nie « nichts », und wer es sieht, steht da", () => {
    const vor = { ...F.readFromKarte() }; F._readFromFuerBank({ ...vor, "entscheidungen:nur_recht": "an" });   // so steht es im Betrieb
    const f = "Welche Entscheidung wartet auf die Geschäftsführung?", w = welt(); w.file = { berichtKritisch: [], lohnAbrechnungUngesehen: 0 };
    const leer = frag(f, { drole: "qm", person: null }, w).antwort; expect(leer.gemessen).toBe(false); expect(leer.kopf).toBe("Was auf die Geschäftsführung wartet, siehst du mit deinem Profil nicht vollständig."); expect(leer.grenze).toContain("Sehen können es: Geschäftsführung");
    w.file = { berichtKritisch: [{ id: "b1", titel: "Muster" }], lohnAbrechnungUngesehen: 0 };
    const voll = frag(f, { drole: "qm", person: null }, w).antwort; expect(voll.kopf).toBe("1 Entscheidung wartet auf die Geschäftsführung, sie ist kritisch."); expect(voll.grenze).toContain("Du siehst nicht alles");
    w.file = { berichtKritisch: [], lohnAbrechnungUngesehen: [] }; const gf = frag(f, chefin, w).antwort; expect(JSON.stringify(gf)).not.toMatch(/siehst du/); F._readFromFuerBank(vor);
  });
  it("koo-f4: die Geschäftsführung liest dieselbe Zahl wie ihr Schirm « Entscheidungen », mit wer zuständig ist", () => {
    const w = welt(); w.file = { berichtKritisch: [{ id: "b1", titel: "Muster" }], lohnAbrechnungUngesehen: 0, todosBlockiert: [{ id: "a1", titel: "Muster" }] };
    const n = entscheidungenFuer("chefin", w.file).filter((e) => !e.nichtGemessen).length, a = frag("Welche Entscheidung wartet auf die Geschäftsführung?", chefin, w).antwort;
    expect(n).toBeGreaterThan(1); expect(a.zeilen).toHaveLength(n); expect(a.kopf).toBe(`${n} Entscheidungen warten in deiner Liste, davon 1 kritisch.`); expect(JSON.stringify(a.zeilen)).toContain("zuständig: ");
  });
  it("koo-f4: was hier gefunden und noch nicht in der gemeinsamen Liste ist, macht die Zahl zum Zwischenstand", () => {
    const vor = { ...F.readFromKarte() }; F._readFromFuerBank({ ...vor, "zwilling:ein_zustand_1213": "an", "zwilling:q2_konzept_1213": "an" }); _zustandZuruecksetzen();
    const f = "Welche Entscheidung wartet auf die Geschäftsführung?", w = welt(), fakt = { id: "assistent:probe", quelle: "assistent", titel: "Probe", schwere: "info", daten: {} };
    try {
      w.file = { berichtKritisch: [{ id: "b1", titel: "Muster" }], lohnAbrechnungUngesehen: 0 };
      zustandSetzen({ fakten: [], ich: ["chefin"] }); const leer = frag(f, chefin, w).antwort; expect(leer.gemessen).toBe(false); expect(leer.grenze).toContain("werden gerade übertragen");
      zustandSetzen({ fakten: [fakt], ich: ["chefin"] }); const teil = frag(f, chefin, w).antwort; expect(teil.kopf).toMatch(/^Bisher: 1 Entscheidung wartet/); expect(teil.grenze).toContain("Die Zahl ändert sich noch.");
    } finally { _zustandZuruecksetzen(); F._readFromFuerBank(vor); }
  });
  it("koo-f5: ordnet, erfindet keine Grenze", () => {
    const e = frag("Wer hat zu viele Aufgaben?"); expect(e.antwort.kopf).toBe("Am meisten hat Geschäftsführung: 3 offene Aufgaben, 1 überfällig."); expect(e.antwort.grenze).toContain("Eine feste Grenze");
    const n = (z) => +(/: (\d+) offen/.exec(z.text) || [])[1]; expect(Math.max(...e.antwort.zeilen.map(n))).toBe(3);   // « am meisten » ist die größte Zahl der Liste
  });
  it("koo-f6: diese Woche und die letzte", () => {
    expect(frag("Wie stehen die Wochenziele?").antwort.kopf).toBe("KW 51 (14.12.2026 bis 20.12.2026): 1 von 2 Wochenzielen erreicht, 1 noch offen.");
    expect(frag("Wie stehen die Wochenziele letzte Woche?").antwort.kopf).toContain("KW 50 (07.12.2026 bis 13.12.2026): 0 von 1 Wochenzielen erreicht, 1 verfehlt");
  });
});
