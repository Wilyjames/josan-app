// S1-FRAGEN · die Fragen, die ohne Antwort blieben (24.12.) : ein Test je Frage. Was die App nicht führt, sagt Josan: nie eine 0 dafür. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { schriftlich } from "../../../gesprochen.js";
import { einspringenFuer } from "../../../einspringenFuer.js";
import { ersatzName } from "../personFrage.js";
import { welt, wochen } from "./welt.js";

const W = { baustellen: ["Bahnhof Muster", "Gleis Beispiel"], personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"] };
const frag = (drole, t, w = welt()) => fragenStellen(schriftlich(t, W, drole), { drole, person: drole ? { name: "Muster Büro" } : { name: "Max Muster", maId: "m1" } }, drole ? w : { ...w, maWochen: w.data.weeks }, { roh: t });
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");
const id = (e) => e && e.frageStand && e.frageStand.id;
const mit = (name, aendern) => { const w = welt(), e = w.fragen[name]; return { ...w, fragen: new Proxy(w.fragen, { get: (t, k) => (String(k).split("|")[0] === name ? { ...e, wert: aendern(e.wert) } : t[k]) }) }; };
const km = mit("fuhrpark", (f) => ({ ...f, protokolle: [{ ...f.protokolle[0], km: 45000 }, { ...f.protokolle[0], id: "p2", km: 999999, widerrufen: true }, { id: "p3", fahrzeugId: "v2", art: "rueckgabe", km: 12000, zeitpunkt: "2026-12-10T07:00:00Z" }] }));

describe("Fuhrpark", () => {
  it("fz-f9 : der Kilometerstand eines Fahrzeugs, aus dem letzten gültigen Protokoll", () => {
    for (const t of ["Wie viele Kilometer hat der Sprinter?", "Wie ist der Kilometerstand vom Sprinter?", "Kilometerstand Sprinter", "Wie viele km hat der Sprinter drauf?"]) { const e = frag("fuhrpark", t, km); expect(id(e), t).toBe("fz-f9"); expect(e.antwort.kopf, t).toBe("MU-ST 1 (Sprinter): 45.000 km, Stand vom 01.12.2026."); }
    expect(frag("fuhrpark", "Wie viele Kilometer hat der Vito?", km).antwort.kopf).toBe("MU-ST 3 (Vito): Es ist kein Kilometerstand eingetragen.");
  });
  it("fz-f9 : die meisten, die wenigsten, und wie viele fehlen", () => {
    const e = frag("fuhrpark", "Welches Fahrzeug hat die meisten Kilometer?", km); expect(e.antwort.kopf).toContain("Die meisten Kilometer hat MU-ST 1"); expect(e.antwort.grenze).toContain("Bei 2 Fahrzeugen ist kein Kilometerstand eingetragen.");
    expect(frag("fuhrpark", "Welches Fahrzeug hat die wenigsten Kilometer?", km).antwort.kopf).toContain("Die wenigsten Kilometer hat MU-ST 2 (Caddy): 12.000 km"); expect(text(frag("fuhrpark", "Welches Fahrzeug hat die meisten Kilometer?"))).toContain("Bei keinem Fahrzeug ist ein Kilometerstand eingetragen.");
  });
  it("fz-f10 : wann in die Werkstatt, wann zuletzt ; ohne Eintrag kein erfundener Termin", () => {
    const e = frag("fuhrpark", "Wann muss der Sprinter in die Werkstatt?"); expect(id(e)).toBe("fz-f10"); expect(e.antwort.kopf).toBe("MU-ST 1 (Sprinter): Es ist kein Termin in der Werkstatt eingetragen."); expect(text(e)).toContain("Zuletzt: Wartung am 02.12.2026");
    const w = mit("fuhrpark", (f) => ({ ...f, ereignisse: [...f.ereignisse, { id: "e9", typ: "wartung", fahrzeugId: "v1", datum: "2027-01-08", beschreibung: "Inspektion" }] }));
    expect(frag("fuhrpark", "Wann muss der Sprinter in die Werkstatt?", w).antwort.kopf).toContain("1 Termin ist eingetragen, der nächste: Wartung am 08.01.2027: Inspektion"); expect(frag("fuhrpark", "Welcher Termin steht in der Werkstatt an?", w).antwort.kopf).toContain("MU-ST 1 (Sprinter): Wartung am 08.01.2027");
    const z = frag("fuhrpark", "Wann war der Sprinter zuletzt in der Werkstatt?"); expect(id(z)).toBe("fz-f10"); expect(z.antwort.kopf).toContain("MU-ST 1 (Sprinter): Zuletzt Wartung am 02.12.2026"); expect(z.antwort.kopf).not.toContain("nicht ordnen");
    expect(id(frag("fuhrpark", "Welche Fahrzeuge sind in der Werkstatt?"))).toBe("fz-f8");
  });
});

describe("Verwaltung und Leistungsnachweise", () => {
  it("pers-f17 : die Schutzausrüstung einer Person ; ein fremder Name bleibt fremd", () => {
    for (const t of ["Welche PSA hat Max Muster bekommen?", "Hat Max Muster schon Schutzausrüstung bekommen?"]) { const e = frag("verwaltung", t); expect(id(e), t).toBe("pers-f17"); expect(e.antwort.kopf, t).toBe("Max Muster: 2 Ausgaben von Schutzausrüstung, bei 1 fehlt die Unterschrift."); expect(text(e)).not.toContain("Musterfrau"); }
    expect(text(frag("verwaltung", "Welche PSA ist ausgegeben?"))).toContain("Anna Musterfrau: 1 × Helm, 05.11.2026"); expect(frag("verwaltung", "Welche PSA hat Karl Unbekannt bekommen?").antwort.kopf).toContain("Diese Person finde ich nicht");
    const aus = frag("verwaltung", "Welche PSA hat Max Muster bekommen?", mit("psaAusgaben", () => ({ an: false, liste: [] }))); expect(aus.antwort.gemessen).toBe(false); expect(aus.antwort.kopf).toContain("nicht eingeschaltet"); expect(frag("fuhrpark", "Welche PSA hat Max Muster bekommen?").refus).toBeTruthy();
  });
  it("pers-f17 : wer die Ausgaben auf dem Server nicht lesen darf, hört das Recht, nie « keine »", () => { for (const d of ["lohn", "statistiker", "einsatzleiter", "material"]) { const e = frag(d, "Welche PSA ist ausgegeben?"); expect(e.refus && e.refus.code, d).toBe("kein_recht"); expect(e.antwort, d).toBeNull(); } });
  it("Lieferung und Bestellung : was offen ist, und dass der Tag fehlt", () => { for (const t of ["Welche Lieferung kommt heute?", "Was ist noch bestellt?"]) { const e = frag("verwaltung", t); expect(id(e), t).toBe("pers-f7"); expect(e.antwort.kopf, t).toContain("noch nicht geliefert"); expect(e.antwort.grenze, t).toContain("Den Tag einer Lieferung führt die App nicht."); } });
  it("ln-f8 : verschickt, nicht geklappt, ausgeschaltet", () => {
    for (const t of ["Was wurde schon verschickt?", "Welche Leistungsnachweise haben wir verschickt?"]) { const e = frag("lnb", t); expect(id(e), t).toBe("ln-f8"); expect(e.antwort.kopf, t).toBe("5 Leistungsnachweise sind verschickt, in 2 E-Mails, 1 Versand hat nicht geklappt."); expect(text(e)).toContain("LN-90001, LN-90002, für 07.12.2026 bis 13.12.2026"); }
    expect(frag("lnb", "Was wurde diese Woche verschickt?").antwort.kopf).toContain("2 Leistungsnachweise sind verschickt"); expect(frag("lnb", "Was wurde schon verschickt?", mit("lnVersand", () => ({ an: false, liste: [] }))).antwort.kopf).toContain("Der Versand per E-Mail ist ausgeschaltet");
    expect(frag("fuhrpark", "Was wurde schon verschickt?").refus).toBeTruthy();
  });
  it("qm-f11 : nur geprüfte Maßnahmen, die nicht gewirkt haben", () => {
    expect(frag("qm", "Welche Maßnahme hat nicht gewirkt?").antwort.kopf).toBe("Keine geprüfte Maßnahme ist als unwirksam eingetragen."); const w = welt(); w.abweichungen = w.abweichungen.map((n) => (n.id === "nk2" ? { ...n, wirksamkeit: { wirksam: false, am: "2026-12-05T08:00:00Z", nachweis: "x" } } : n));
    const e = frag("qm", "Welche Maßnahmen haben nichts gebracht?", w); expect(id(e)).toBe("qm-f11"); expect(e.antwort.kopf).toBe("Bei 1 Abweichung hat die Maßnahme nicht gewirkt."); expect(text(e)).toContain("Absperrung fehlt: Bahnhof Muster, geprüft am 05.12.2026. Maßnahme: Muster-Maßnahme");
  });
});

describe("Lohn und Kosten", () => {
  const spesen = mit("lohnGeld", (g) => ({ ...g, jetzt: { ...g.jetzt, summe: { ...g.jetzt.summe, vma: 90 }, zeilen: g.jetzt.zeilen.map((z, i) => ({ ...z, vma: i ? 30 : 60 })) } }));
  it("lohn-f19 : Spesen sind die Verpflegung des Lohn-Monats ; ohne Lohn-Recht nichts", () => {
    const e = frag("lohn", "Wie hoch sind die Spesen im November?", spesen); expect(id(e)).toBe("lohn-f19"); expect(e.antwort.kopf).toMatch(/90,00.€ Verpflegung für 2 Personen/); expect(e.antwort.zeilen[0].text).toMatch(/^Max Muster: 60,00/);
    const p = frag("lohn", "Wie viel Spesen hat Beispiel Ben bekommen?", spesen); expect(p.antwort.kopf).toMatch(/^Beispiel Ben, .*30,00.€ Verpflegung/); expect(text(p)).not.toContain("Max");
    for (const d of ["qm", "verwaltung", "fuhrpark"]) { const n = frag(d, "Wie hoch sind die Spesen im November?", spesen); expect(n.refus, d).toBeTruthy(); expect(JSON.stringify(n)).not.toMatch(/90,00/); }
  });
  it("lohn-f20 : hat eine Person ihre Abrechnung ; wer sie noch nicht hat", () => {
    const e = frag("lohn", "Hat Max Muster die Abrechnung bekommen?"); expect(id(e)).toBe("lohn-f20"); expect(e.antwort.kopf).toBe("Max Muster: Die Abrechnung für November 2026 liegt seit 05.12.2026 in der App."); expect(e.antwort.grenze).toContain("misst die App nicht");
    const b = frag("lohn", "Hat Beispiel Ben seine Lohnabrechnung schon bekommen?"); expect(text(b)).toContain("Beispiel Ben: Für November 2026 ist noch keine Abrechnung abgelegt.\nDie letzte ist von Oktober 2026");
    const a = frag("lohn", "Wer hat seine Abrechnung noch nicht bekommen?"); expect(a.antwort.kopf).toBe("November 2026: Für 1 von 3 Personen ist die Abrechnung abgelegt."); expect(text(a)).toContain("Fehlt: Anna Musterfrau"); expect(frag("einsatzleiter", "Hat Max Muster die Abrechnung bekommen?").refus).toBeTruthy();
  });
  it("wi-f9 : Fahrtkosten sind nur der Kraftstoff, und das steht da ; alle Kosten eines Monats", () => {
    const e = frag("statistiker", "Wie hoch sind die Fahrtkosten im November?"); expect(id(e)).toBe("wi-f9"); expect(e.antwort.kopf).toMatch(/^November 2026: 900,00.€ für Kraftstoff\.$/); expect(e.antwort.grenze).toContain("Fahrtkosten als eine Zahl führt die App nicht.");
    const a = frag("statistiker", "Wie hoch sind die Kosten im November?"); expect(a.antwort.kopf).toMatch(/^November 2026: 5\.500,00.€ Kosten\.$/);   // Z0 26.12 : dieselbe Zahl wie « was hat uns der November gekostet », mit den Arbeitskosten der Firma
  });
  it("Was hat Wily eingespart : die Bilanz, die sagt, was sie nicht misst", () => { const e = frag("chefin", "Was hat Wily eingespart?"); expect(id(e)).toBe("wi-f7"); expect(e.antwort.grenze).toContain("misst die Bilanz noch nicht"); });
});

describe("Rechnungen : ein Wort, eine Zahl", () => {
  it("wi-f10 : offen heißt nicht bezahlt, bei jedem Profil", () => {
    for (const d of ["statistiker", "lnb"]) { const e = frag(d, "Welche Rechnungen sind offen?"); expect(id(e), d).toBe("wi-f10"); expect(text(e), d).toContain("2 Rechnungen sind noch nicht bezahlt, 1 davon überfällig.\nRechnung R-1 – Bahnhof Muster: überfällig seit 10 Tagen\nRechnung R-2 – Gleis Beispiel: fällig am 30.12.2026"); expect(text(e)).not.toContain("€"); }
    expect(frag("statistiker", "Welche Rechnungen sind überfällig?").antwort.kopf).toBe("1 Rechnung ist überfällig."); expect(frag("statistiker", "Wer hat noch nicht bezahlt?").antwort.kopf).toBe("1 Rechnung ist überfällig."); expect(frag("fuhrpark", "Welche Rechnungen sind offen?").refus).toBeTruthy();
  });
  it("wi-f11 : ganze Baustellen und einzelne Wochen sind zwei Zahlen mit zwei Sätzen", () => {
    const w = { ...welt(), file: { rechnungFehlt: [{ id: "a", baustelle: "Bahnhof Muster", tag: "2026-12-04" }, { id: "b", baustelle: "Bahnhof Muster", tag: "2026-11-27" }, { id: "c", baustelle: "Gleis Beispiel", tag: "2026-12-11" }] } };
    const s = frag("statistiker", "Welche Baustellen haben noch keine Rechnung?", w); expect(id(s)).toBe("wi-f11"); expect(s.antwort.kopf).toBe("Bei 1 Baustelle ist gearbeitet und noch gar keine Rechnung gestellt."); expect(text(s)).toContain("Halle Probe"); expect(text(s)).not.toContain("gearbeitete Woche"); expect(s.antwort.grenze).toContain("sieht das LN-Management");
    const verborgen = (x) => ({ ...x, fragen: new Proxy(x.fragen, { get: (t, k) => (k === "wirtschaftBild" ? { ...t[k], wert: { verborgen: true } } : t[k]) }) });
    const l = frag("lnb", "Welche Baustellen haben noch keine Rechnung?", verborgen(w)); expect(l.antwort.kopf).toBe("3 gearbeitete Wochen haben noch keine Rechnung, auf 2 Baustellen."); expect(text(l)).toContain("Bahnhof Muster: 2 Wochen, die älteste bis 27.11.2026");
    const o = frag("statistiker", "Welche Baustellen haben noch keine Rechnung?", verborgen({ ...welt(), file: { rechnungFehlt: [{ id: "c", baustelle: "Gleis Beispiel", tag: "2026-12-14" }] } })); expect(o.antwort.kopf).toBe("Diese Woche: 1 Baustelle hat noch keine Rechnung."); expect(o.antwort.grenze).toContain("nur die laufende Woche");
    expect(frag("lnb", "Welche Baustellen haben noch keine Rechnung?", verborgen(welt())).antwort.gemessen).toBe(false);
  });
});

describe("Mitarbeiter", () => {
  it("ma-f21 : sein Material, das Überfällige zuerst", () => { for (const t of ["Welches Material habe ich noch?", "Was muss ich zurückgeben?"]) { const e = frag(null, t); expect(id(e), t).toBe("ma-f21"); expect(text(e), t).toContain("Du hast noch 2 Artikel, bei 1 ist die Rückgabe überfällig.\nFunkgerät: 1 Stück, Bahnhof Muster, zurück bis 14.12.2026\nWarnbake: 4 Stück"); } });
  it("ma-f22 : nur Nummern, die seine App schon zeigt", () => {
    const nr = mit("maNummern", () => ({ chef: "0000 12345", sakraTel: (n) => (n === "Beispiel Ben" ? "0000 77777" : "0000 99999") })), e = frag(null, "Wie ist die Nummer der Einsatzleitung?", nr); expect(id(e)).toBe("ma-f22"); expect(e.antwort.kopf).toContain("Eine eigene Nummer der Einsatzleitung steht nicht in deiner App."); expect(text(e)).toContain("Geschäftsführung: 0000 12345");
    expect(text(e)).not.toMatch(/77777|99999/);   // er ist selbst der Sakra seiner Schicht: keine Nummer eines Kollegen
    expect(frag(null, "Wen kann ich anrufen?").antwort.kopf).toBe("In deiner App steht gerade keine Nummer.");
  });
  it("ma-f23 : seine Schutzausrüstung", () => { const e = frag(null, "Welche Schutzausrüstung habe ich bekommen?"); expect(id(e)).toBe("ma-f23"); expect(e.antwort.kopf).toBe("Auf deinen Namen stehen 2 Ausgaben, 1 musst du noch unterschreiben."); });
  it("die Kilometer seines Autos, nur aus seinem eigenen Protokoll", () => { expect(text(frag(null, "Wie viele Kilometer hat mein Auto?", mit("maFahrzeug", (f) => ({ ...f, fahrzeug: { ...f.fahrzeug, km: 45000 } }))))).toContain("Kilometerstand: 45.000 km"); expect(text(frag(null, "Wie viele Kilometer hat mein Auto?"))).toContain("steht nicht in deinem letzten Übergabe-Protokoll"); });
});

describe("Jemanden ersetzen, den es nicht gibt", () => {
  it("der Name im Satz : ohne Tag, ohne « Herr » ; ein Posten, ein Ort oder ein Profil ist keiner", () => {
    for (const [t, n] of [["Wer kann Xaver Unbekannt ersetzen?", "Xaver Unbekannt"], ["Was passiert, wenn Herr Xaver morgen ausfällt?", "Xaver"], ["Wer kann morgen für Xaver einspringen?", "Xaver"], ["Wer springt für Xaver Unbekannt ein?", "Xaver Unbekannt"], ["Gibt es Ersatz für Xaver?", "Xaver"], ["Wer kann den Sipo ersetzen?", null], ["Was passiert, wenn der Bus 5 ausfällt?", null], ["Was passiert, wenn die Einsatzleitung ausfällt?", null], ["Wer kann heute einspringen?", null]]) expect([t, ersatzName(t)]).toEqual([t, n]);
  });
  it("im Büro ohne Leitwerk : dieselbe Antwort", () => { for (const t of ["Wer kann Xaver Unbekannt ersetzen?", "Was passiert, wenn Xaver Unbekannt ausfällt?"]) expect(frag("einsatzleiter", t).antwort.kopf, t).toContain("Diese Person finde ich nicht"); });
  it("jemand von hier : « ersetzen » heißt « wenn … ausfällt »", () => { const o = { weeks: wochen(), personen: W.personen, jetzt: new Date("2026-12-16T10:00:00") }; expect(einspringenFuer("Wer kann Max Muster ersetzen?", o)).toBe("Was passiert, wenn Max Muster ausfällt?"); expect(einspringenFuer("Wer kann Xaver ersetzen?", o)).toBe("Wer kann Xaver ersetzen?"); });
});
