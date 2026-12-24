// S1-FRAGEN · Kunden, Angebote, Projektanfragen, Reklamationen. Vorher keine Antwort, oder die auf eine andere Frage. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { schriftlich } from "../../../gesprochen.js";
import { BUERO_PROFILE } from "../../szenario.js";
import { welt } from "./welt.js";

const W = { baustellen: ["Bahnhof Muster", "Gleis Beispiel"], personen: ["Max Muster", "Beispiel Ben"] };
const frag = (drole, t, w = welt()) => fragenStellen(schriftlich(t, W, drole), { drole, person: { name: "Muster Büro" } }, w);
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");
const mit = (name, aendern) => { const w = welt(), e = w.fragen[name]; return { ...w, fragen: new Proxy(w.fragen, { get: (t, k) => (k === name ? { ...e, wert: aendern(e.wert) } : t[k]) }) }; };

describe("Kunden und Aufträge", () => {
  it("pro-f7: der Kunde mit den meisten Aufträgen, mit Zeitraum und Zählweise", () => {
    for (const t of ["Welcher Kunde hat die meisten Aufträge?", "Wer ist unser größter Kunde?", "Für welchen Kunden arbeiten wir am meisten?", "Wie viele Aufträge haben wir?", "Welche Kunden haben wir?"]) {
      const e = frag("chefin", t); expect(e.frageStand.id, t).toBe("pro-f7"); expect(text(e), t).toContain("Muster AG"); expect(text(e), t).toContain("Im Wochenplan vom"); expect(text(e), t).toContain("Gezählt sind die A-Nummern");
    }
    expect(frag("chefin", "Welcher Kunde hat diesen Monat die meisten Aufträge?").antwort.kopf).toContain("Dezember 2026: ");
  });
  it("pro-f7: ein Kunde beim Namen", () => expect(frag("chefin", "Wie viele Aufträge hat Muster AG?").antwort.kopf).toMatch(/: Muster AG hat \d+ (Auftrag|Aufträge)\.$/));
  it("pro-f7: der ganze Name im Satz reicht, die anderen Kunden bleiben weg", () => {
    const w = welt(); let i = 0; for (const wo of w.data.weeks) for (const b of wo.blocks) for (const d of (b && b.days) || []) if (d && d.kunde) d.kunde = ["Kunde Eins", "Kunde Zwei", "Kunde Drei"][i++ % 3];
    const e = frag("chefin", "Wie viele Aufträge hat Kunde Eins?", w); expect(e.antwort.kopf).toContain(": Kunde Eins hat "); expect(text(e)).not.toContain("Kunde Zwei"); expect(frag("chefin", "Welcher Kunde hat die meisten Aufträge?", w).antwort.kopf).toContain("Kunde ");
  });
  it("pro-f7: ohne Plan keine Zahl", () => { const e = frag("chefin", "Welcher Kunde hat die meisten Aufträge?", welt({ ohne: ["plan"] })); expect(e.antwort.gemessen).toBe(false); expect(e.antwort.kopf).toContain("nicht gelesen"); });
  it("pro-f8: die App führt keine Angebote, und sagt es zuerst", () => {
    const e = frag("projektmanager", "Welche Angebote sind offen?"); expect(e.frageStand.id).toBe("pro-f8"); expect(text(e)).toContain("Angebote für neue Aufträge führt die App nicht. 1 Nachtrag wartet auf die Antwort des Kunden.\nNeuer Zeitraum (Beispiel-Projekt)"); expect(text(e)).not.toContain("€");
    expect(frag("projektmanager", "Welche Angebote sind offen?", mit("projekteListe", (p) => ({ ...p, nachtraege: null }))).antwort.gemessen).toBe(false);
  });
  it("pro-f9: die Anfragen, die auf ein Ja warten ; entschiedene nicht", () => {
    const e = frag("projektmanager", "Welche Projektanfragen sind neu?"); expect(e.frageStand.id).toBe("pro-f9"); expect(text(e)).toContain("1 Projektanfrage wartet auf eine Entscheidung.\nKlein-Projekt, Klein GmbH: geprüft am 10.12.2026"); expect(frag("projektmanager", "Gibt es neue Anfragen?").frageStand.id).toBe("pro-f9");
    for (const status of ["angenommen", "verworfen"]) expect(frag("projektmanager", "Welche Projektanfragen sind neu?", mit("projekteListe", (p) => ({ ...p, projekte: p.projekte.map((k) => ({ ...k, varianten: (k.varianten || []).map((v) => ({ ...v, status })) })) }))).antwort.kopf, status).toBe("Keine Projektanfrage wartet auf eine Entscheidung.");
    expect(frag("lohn", "Welche Projektanfragen sind neu?").refus).toBeTruthy(); expect(frag("chefin", "Welche Anträge sind offen?").frageStand.id).toBe("pers-f6");
  });
});

describe("Reklamationen", () => {
  const mitReklamation = () => { const w = welt(); return { ...w, abweichungen: w.abweichungen.map((n) => (n.id === "nk3" ? { ...n, herkunft: { art: "reklamation", ref: null } } : n.id === "nk4" ? { ...n, herkunft: { art: "reklamation", ref: null } } : n)) }; };
  it("qm-f8: nur, was ein Auftraggeber reklamiert hat, und nur offene", () => {
    const e = frag("qm", "Welche Reklamationen sind offen?", mitReklamation()); expect(e.frageStand.id).toBe("qm-f8"); expect(e.antwort.kopf).toBe("1 Reklamation ist offen."); expect(text(e)).toContain("Protokoll unvollständig"); expect(text(e)).not.toContain("Alter Fall");
    expect(frag("qm", "Gibt es Beschwerden vom Kunden?").antwort.kopf).toBe("Es ist keine Reklamation offen.");
  });
  it("qm-f8: ein nicht gelesenes Register ist keine Null", () => { const e = frag("qm", "Welche Reklamationen sind offen?", { ...welt(), abweichungen: null }); expect(e.antwort.gemessen).toBe(false); expect(e.antwort.kopf).toContain("nicht gelesen"); });
  it("lohn-f18: im Lohn sind es die Stunden ; ohne Grund, ohne Betrag, und nur für wen entscheidet", () => {
    const w = welt(), mitR = { ...w, antraege: [...w.antraege, { id: "r1", typ: "reklamation", name: "Beispiel Ben", maId: "m2", status: "beantragt", grund: "Geheimer Satz", createdAt: "2026-12-14T08:00:00Z" }, { id: "r2", typ: "reklamation", name: "Max Muster", maId: "m1", status: "genehmigt", createdAt: "2026-12-13T08:00:00Z" }] };
    const e = frag("lohn", "Welche Reklamationen sind offen?", mitR); expect(e.frageStand.id).toBe("lohn-f18"); expect(e.antwort.kopf).toBe("1 Stunden-Reklamation ist offen."); expect(text(e)).toContain("Beispiel Ben, gemeldet am 14.12.2026"); expect(text(e)).not.toContain("Geheimer"); expect(text(e)).not.toContain("Max Muster");
    const v = frag("verwaltung", "Welche Stunden sind reklamiert?", mitR); expect(v.refus).toBeTruthy(); expect(JSON.stringify(v)).not.toContain("Beispiel Ben");
  });
});

describe("Audit und Arbeitsunfall", () => {
  it("qm-f9: kein Termin in der App, und die Frage, die hilft", () => { for (const t of ["Wann ist das nächste Audit?", "Wann kommt der Prüfer?"]) { const e = frag("qm", t); expect(e.frageStand.id, t).toBe("qm-f9"); expect(e.antwort.kopf).toBe("Den Termin für das nächste Audit kennt die App nicht."); } expect(frag("qm", "Sind wir bereit für das Audit?").frageStand.id).toBe("qm-f5"); });
  it("qm-f9: niemand hat das Datum, also hört es jedes Büro-Profil, ohne Verweis an andere", () => { for (const p of BUERO_PROFILE) { const e = frag(p, "Wann ist das nächste Audit?"); expect(e.refus, p).toBeFalsy(); expect(e.antwort.kopf, p).toContain("kennt die App nicht"); } });
  it("qm-f10: die Zahl, kein Name, kein Ort", () => {
    const e = frag("verwaltung", "Gab es diese Woche einen Unfall?"); expect(e.frageStand.id).toBe("qm-f10"); expect(e.antwort.kopf).toContain("1 Arbeitsunfall ist gemeldet, 1 noch nicht fertig bearbeitet."); expect(e.antwort.zeilen).toEqual([]);
    expect(frag("verwaltung", "Wie viele Arbeitsunfälle gab es?").antwort.kopf).toContain("Im Jahr 2026: 2 Arbeitsunfälle sind gemeldet"); expect(text(frag("lohn", "Wie viele Arbeitsunfälle gab es?"))).toContain("1 Meldung hat kein Datum");
  });
  it("qm-f10: nicht gelesen ist keine Null, und das Recht ist das des Verbandbuchs", () => {
    expect(frag("verwaltung", "Gab es diese Woche einen Unfall?", mit("unfaelle", () => null)).antwort.gemessen).toBe(false);
    for (const p of ["qm", "einsatzleiter", "teamleiter", "projektmanager"]) expect(frag(p, "Gab es diese Woche einen Unfall?").refus, p).toBeTruthy(); for (const p of ["master", "chefin", "verwaltung", "lohn"]) expect(frag(p, "Gab es diese Woche einen Unfall?").refus, p).toBeFalsy();
  });
  it("ein Unfall mit dem Fahrzeug bleibt beim Fuhrpark", () => expect(frag("fuhrpark", "Welche Fahrzeug-Unfälle sind offen?").frageStand.id).toBe("fz-f7"));
  it("im Fuhrpark ist ein Unfall ein Ereignis am Fahrzeug", () => expect(frag("fuhrpark", "Gab es diese Woche einen Unfall?").frageStand.id).toBe("fz-f7"));
});
