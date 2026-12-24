// S1-FRAGEN · fünfzig Fragen aus der Lohnabteilung. Erfundene Namen und Beträge. Beträge nur mit dem Recht des Bildschirms Lohn-Monat (Ordre du Chef, 23.12.2026, 22:43).
import { describe, it, expect } from "vitest";
import { ansichtenVon, DROLE_LABEL, siehtLohnJePerson } from "../../../../roles.js";
import { darfLohnGeld } from "../leser/lohnGeld.js";
import { BUERO_PROFILE } from "../../szenario.js";
import { fragenStellen, lohnGeldMonate } from "../index.js";
import { schriftlich } from "../../../gesprochen.js";
import { FRAGEN_QUELLEN } from "../../../../../modules/assistent/wissen/fragen-quellen/index.js";
import { welt } from "./welt.js";

const W = { baustellen: ["Bahnhof Muster", "Gleis Beispiel"], personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"] };
const frag = (t, w = welt(), drole = "lohn") => fragenStellen(schriftlich(t, W, drole), { drole, person: { name: "Muster Lohn" } }, w);
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");
const mit = (name, aendern) => { const w = welt(), e = w.fragen[name]; return { ...w, fragen: new Proxy(w.fragen, { get: (t, k) => (String(k).split("|")[0] === name ? { ...e, wert: aendern(e.wert) } : t[k]) }) }; };

const ERWARTET = {
  "lohn-f1": ["Prüfe den Dezember", "Was fällt im Dezember auf?"],
  "lohn-f2": ["Was blockiert den Abschluss?", "Warum können wir nicht abschließen?", "Können wir den Monat abschließen?", "Ist der Monat fertig?", "Wann kann ich den Monat abschließen?", "Ist der November geschlossen?"],
  "lohn-f3": ["Was fehlt noch bei Max Muster für den Lohn?", "Was blockiert die Abrechnung von Max Muster?"],
  "lohn-f13": ["Warum hat Max Muster weniger bekommen?", "Warum hat Max Muster im November weniger bekommen?", "Warum hat sich der Lohn von Max Muster geändert?", "Warum ist die Abrechnung von Max Muster niedriger?", "Warum hat Beispiel Ben mehr bekommen als letzten Monat?"],
  "lohn-f14": ["Welche Abzüge gibt es?", "Was verdient Max Muster?", "Was hat Beispiel Ben im November verdient?", "Wie hoch ist der Lohn von Beispiel Ben?", "Wie hoch ist die Lohnsumme?", "Wie hoch ist die Lohnsumme im November?"],
  "lohn-f15": ["Welcher Vorschuss ist offen?", "Wer hat einen Vorschuss bekommen?", "Hat Beispiel Ben einen Vorschuss?"],
  "lohn-f16": ["Wessen Lohn ist noch nicht freigegeben?", "Bei wem fehlt die Freigabe?", "Ist der Lohn von Max Muster freigegeben?"],
  "lohn-f17": ["Wer hat keinen Stundensatz?", "Wem fehlt der Stundensatz?"],
  "lohn-f4": ["Welche Stunden sind nicht freigegeben?", "Welche Stunden sind noch offen?", "Wer hat keine Ist-Zeit eingetragen?", "Welche Zeiten muss ich noch prüfen?"],
  "lohn-f6": ["Bei wem weicht die Zeit vom Plan ab?", "Wer hat weniger gearbeitet als geplant?"],
  "lohn-f7": ["Welche Belege fehlen für die Abrechnung?"], "plan-f9": ["Wer hat nachts gearbeitet?"],
  "lohn-f10": ["Ist der Export DATEV aktuell?", "Wurde DATEV schon exportiert?", "Wann war der letzte DATEV-Export?"],
  "lohn-f11": ["Wer hat noch keinen Nachweis?", "Für wen fehlt der Stundennachweis?", "Hat Max Muster einen Stundennachweis?"],
  "lohn-f12": ["Welche Klärungen sind offen?", "Hat Max Muster eine offene Klärung?"],
};
describe("Lohn, die Sätze des Alltags", () => {
  for (const [id, saetze] of Object.entries(ERWARTET)) for (const t of saetze) it(`${id}: ${t}`, () => { const e = frag(t); expect(e && e.frageStand.id).toBe(id); });
});

describe("lohn-f10: die DATEV-Datei", () => {
  it("danach geändert: nicht mehr aktuell, mit dem Grund", () => { const e = frag("Ist die DATEV-Datei aktuell?"); expect(text(e)).toContain("Dezember 2026: Die DATEV-Datei ist nicht mehr aktuell.\nBaustelle: abgelegt am 08.12.2026, 13:00 Uhr, 2 Ist-Zeiten haben sich danach geändert, 1 Person war noch ohne Freigabe"); expect(e.antwort.jetzt).toHaveLength(2); });
  it("nichts gefunden: nie „aktuell“ versprochen, die Beträge sind nicht geprüft", () => { const e = frag("Ist die DATEV-Datei aktuell?", mit("lohnExporte", (l) => l.map((d) => ({ ...d, ts: "2026-12-15T12:00:00Z", ohneFreigabe: 0 })))); expect(e.antwort.kopf).toBe("Dezember 2026: Seit der DATEV-Datei habe ich keine Änderung gefunden."); expect(e.antwort.grenze).toContain("prüfe ich nicht"); expect(e.antwort.jetzt).toBeUndefined(); });
  it("keine Datei ; ein geschlossener Monat ; das Büro getrennt", () => {
    expect(frag("Ist die DATEV-Datei aktuell?", mit("lohnExporte", () => [])).antwort.kopf).toBe("Dezember 2026: Es ist keine DATEV-Datei abgelegt.");
    const b = frag("Ist die DATEV-Datei aktuell?", mit("lohnExporte", (l) => [{ ...l[0], kanal: "buero", ohneFreigabe: null }])); expect(text(b)).toContain("Büro: abgelegt am 08.12.2026, 13:00 Uhr, danach keine Änderung gefunden");
  });
  it("Rechte: wer den Lohn-Monat nicht hat, bekommt nichts", () => { for (const t of ["Ist die DATEV-Datei aktuell?", "Für wen fehlt der Stundennachweis?", "Welche Lohn-Klärungen sind offen?"]) expect(frag(t, welt(), "fuhrpark").refus.code, t).toBe("kein_recht"); });
});

describe("lohn-f11 und lohn-f12", () => {
  it("wer noch keinen Stundennachweis hat ; eine Sammeldatei sagt nicht, wer darin steht", () => {
    expect(text(frag("Wer hat noch keinen Nachweis?"))).toContain("Für 2 von 3 Personen ist kein eigener Stundennachweis abgelegt.\nAnna Musterfrau\nBeispiel Ben"); expect(frag("Hat Max Muster einen Stundennachweis?").antwort.kopf).toBe("Dezember 2026: Für Max Muster ist ein Stundennachweis abgelegt.");
    expect(frag("Wer hat noch keinen Nachweis?", mit("lohnExporte", (l) => [...l, { ...l[1], mitarbeiter: "" }])).antwort.grenze).toContain("Sammeldatei");
  });
  it("die Klärungen, ohne ihren Text", () => { const e = frag("Welche Klärungen sind offen?"); expect(text(e)).toContain("2 Lohn-Klärungen sind offen.\nBeispiel Ben, K-2026-11-001, November 2026"); expect(e.antwort.grenze).toBe("Worum es geht, steht nur im Modul Lohn."); });
});

describe("Beträge", () => {
  it("lohn-f13: der Unterschied, der größte Grund zuerst ; höhere Abzüge heißen nie „weniger“", () => {
    const t = text(frag("Warum hat Max Muster weniger bekommen?")); expect(t).toContain("Max Muster: Im November 2026 sind es 250,00 € weniger als im Oktober 2026 (1.750,00 € statt 2.000,00 €). Der größte Grund: weniger gearbeitete Stunden.");
    expect(t).toContain("Abzüge: 150,00 € höher (150,00 €, davor 0,00 €)"); expect(t).toContain("Gearbeitet: 135 h in 18 Schichten, davor 150 h in 20 Schichten");
  });
  it("die Teile geben zusammen genau den Unterschied", () => { const g = welt().fragen.lohnGeld.wert, a = g.davor.zeilen[0], n = g.jetzt.zeilen[0], K = ["grund", "zuschlagSum", "katBetrag", "mindest", "azkAuszahlung", "ausgleich", "vma", "rundung"]; expect(K.reduce((s, k) => s + n[k] - a[k], 0) - (n.abzuege - a.abzuege)).toBe(n.auszahlung - a.auszahlung); });
  it("laufender Monat, erster Monat, Monat davor nicht gelesen, Name doppelt: nie ein halber Vergleich", () => {
    const F = "Warum hat Max Muster weniger bekommen?";
    expect(frag(F, mit("lohnGeld", (g) => ({ ...g, mk: "2026-12", vor: "2026-11" }))).antwort.kopf).toBe("Max Muster: Dezember 2026 läuft noch. Der Vergleich mit November 2026 geht erst am Monatsende.");
    expect(frag("Warum hat Beispiel Ben mehr bekommen?").antwort.kopf).toBe("Beispiel Ben hat erst ab November 2026 eine Abrechnung: 1.200,00 €.");
    const e = frag(F, mit("lohnGeld", (g) => ({ ...g, davor: null }))); expect(e.antwort.gemessen).toBe(false); expect(text(e)).not.toContain("€");
    expect(frag(F, mit("lohnGeld", (g) => ({ ...g, jetzt: { ...g.jetzt, zeilen: [g.jetzt.zeilen[0], g.jetzt.zeilen[0]] } }))).antwort.kopf).toContain("steht mehrmals");
  });
  it("lohn-f14: der Betrag, und ein fehlender Satz macht ihn zu niedrig ; Abzüge nicht gelesen: gesagt", () => {
    expect(frag("Was verdient Max Muster?").antwort.kopf).toBe("Max Muster, November 2026: 1.750,00 €."); expect(text(frag("Wie hoch ist der Lohn von Beispiel Ben?"))).toContain("Beispiel Ben, November 2026: mindestens 1.200,00 €."); expect(frag("Wie hoch ist die Lohnsumme?").antwort.kopf).toBe("2 Personen der Baustellen, November 2026: mindestens 2.950,00 €.");
    const nie = mit("lohnGeld", (g) => ({ ...g, davor: { ...g.davor, zeilen: g.jetzt.zeilen }, jetzt: { ...g.jetzt, zeilen: g.jetzt.zeilen.map((z) => ({ ...z, auszahlung: 0, ohneSatz: z.count })) } }));
    for (const f of ["Was verdient Max Muster?", "Warum hat Max Muster weniger bekommen?"]) { const e = frag(f, nie); expect(e.antwort.gemessen, f).toBe(true); expect(e.antwort.kopf, f).not.toContain("€"); expect(e.antwort.kopf).toMatch(/Stundens(atz|ätze)/); }
    expect(frag("Was verdient Max Muster?", mit("lohnGeld", (g) => ({ ...g, jetzt: { ...g.jetzt, nichtGelesen: ["Kraftstoff"] } }))).antwort.grenze).toContain("Nicht gelesen: Abzüge aus Kraftstoff");
    expect(frag("Was verdient Max Muster?", mit("lohnGeld", (g) => ({ ...g, frueherFehlt: true }))).antwort.grenze).toContain("können falsch sein");
  });
  it("lohn-f15, lohn-f16, lohn-f17", () => {
    expect(text(frag("Welcher Vorschuss ist offen?"))).toContain("1 Vorschuss ist noch abzuziehen, zusammen 777,00 €.\nBeispiel Ben, 777,00 € offen"); expect(frag("Hat Anna Musterfrau einen Vorschuss?").antwort.kopf).toBe("Anna Musterfrau: Kein Vorschuss ist offen.");
    expect(text(frag("Wessen Lohn ist noch nicht freigegeben?"))).toContain("Bei 1 von 2 Personen ist der Lohn noch nicht freigegeben.\nBeispiel Ben"); expect(frag("Ist der Lohn von Max Muster freigegeben?").antwort.kopf).toBe("November 2026: Der Lohn von Max Muster ist schon freigegeben.");
    expect(frag("Wer hat keinen Stundensatz?").antwort.kopf).toBe("November 2026: Bei 1 Person fehlt der Stundensatz, 2 Schichten zählen mit 0 €.");
  });
  it("jedes Büro-Profil ohne Lohn-Monat: kein Betrag, auf keinem Weg", () => {
    const ohne = BUERO_PROFILE.filter((p) => !["master", "chefin", "lohn"].includes(p)); expect(ohne.filter((p) => ansichtenVon(p).includes("lohnmonat"))).toContain("qm"); expect(ohne.length).toBeGreaterThan(8);
    for (const p of ohne) for (const t of [...["lohn-f13", "lohn-f14", "lohn-f15", "lohn-f16", "lohn-f17"].flatMap((k) => ERWARTET[k]), "Warum hat sich der Lohn einer Person geändert?", "Wie hoch ist die Abrechnung einer Person?"]) { const e = frag(t, welt(), p); expect(e && e.refus && e.refus.code, `${p}: ${t}`).toBe("kein_recht"); expect(JSON.stringify(e), `${p}: ${t}`).not.toMatch(/1\.750|1\.200|2\.950|777/); }
  });
  it("die Quelle prüft das Recht selbst", async () => { for (const drole of ["verwaltung", "qm", "teamleiter"]) expect(await FRAGEN_QUELLEN.lohnGeld({ drole }, { zeit: { heute: "2026-12-16" } })).toBe(null); expect(await FRAGEN_QUELLEN.lohnGeld({}, { zeit: { heute: "2026-12-16" } })).toBe(null); });
  it("der Monat der Frage: sonst der letzte fertige", () => { expect(lohnGeldMonate({ zeit: { heute: "2027-01-03", genannt: null } })).toEqual({ mk: "2026-12", vor: "2026-11" }); expect(lohnGeldMonate({ zeit: { heute: "2027-01-03", genannt: "monat", monat: "2026-11" } })).toEqual({ mk: "2026-11", vor: "2026-10" }); });
});

describe("Mitarbeiter: nur das Eigene", () => {
  const ich = (t) => fragenStellen(schriftlich(t, W), { person: { name: "Max Muster", maId: "m1" } }, { ...welt(), maWochen: welt().data.weeks });
  it("ma-f16: mein Vorschuss, was noch abgezogen wird", () => { const e = ich("Was ist mit meinem Vorschuss?"); expect(text(e)).toContain("Von deinem Vorschuss werden noch 200,00 € abgezogen. 1 Antrag wartet auf Antwort."); expect(text(ich("Ist mein Vorschuss genehmigt?"))).toMatch(/genehmigt|wartet auf Antwort/); expect(text(e)).not.toContain("777"); expect(ich("Wie beantrage ich einen Vorschuss?").frageStand.id).toBe("ma-f10"); });
  it("meine Abrechnung: da oder nicht ; der Betrag steht in der Datei", () => { for (const t of ["Wie viel verdiene ich?", "Warum habe ich weniger bekommen?"]) { const e = ich(t); expect(e.frageStand.id, t).toBe("ma-f13"); expect(e.antwort.grenze).toBe("Den Betrag kann ich nicht lesen. Er steht in der Datei."); } });
  it("fragt ein Mitarbeiter nach dem Lohn eines anderen: nichts", () => { for (const t of ["Was verdient Beispiel Ben?", "Wie hoch ist die Lohnsumme?", "Welcher Vorschuss ist offen?"]) expect(JSON.stringify(ich(t) || ""), t).not.toMatch(/1\.200|2\.950|777|Beispiel Ben:/); });
});

it("die Quelle gibt keinen Inhalt weiter", () => { const q = String(FRAGEN_QUELLEN.lohnExporte); expect(q).not.toMatch(/pruefsumme|inhalt|betrag|datei:/i); });

describe("dieselben Augen wie der Lohn-Monat", () => {
  it("Beträge je Person: genau die Profile, die sie auf dem Bildschirm sehen", () => { for (const p of Object.keys(DROLE_LABEL)) expect(darfLohnGeld(p), p).toBe(!!siehtLohnJePerson(p)); });
});

describe("was den Abschluss wirklich aufhält", () => {
  it("fehlende Stundensätze zählen mit, wie im Lohn-Monat und in der Kette", () => {
    const offen = (geld) => { const w = welt(), P = w.fragen.lohnPruefung, G = w.fragen["lohnGeld|2026-11"] || w.fragen.lohnGeld; return { ...w, fragen: new Proxy(w.fragen, { get: (t, k) => (k === "lohnPruefung" ? { ...P, wert: { ...P.wert, abschluss: {} } } : String(k).startsWith("lohnGeld") ? { ...G, wert: geld ? { ...G.wert, mk: "2026-12" } : null } : t[k]) }) }; };
    const e = frag("Was blockiert den Abschluss im Dezember?", offen(true)); expect(text(e)).toMatch(/Schicht(en)? ha(t|ben) keinen Stundensatz/); expect(e.antwort.kopf).not.toContain("Kein geprüfter Punkt");
    const n = frag("Was blockiert den Abschluss im Dezember?", offen(false)); expect(n.antwort.grenze).toContain("Ob Stundensätze fehlen, ist hier nicht geprüft."); expect(text(n)).not.toContain("keinen Stundensatz");
  });
});
