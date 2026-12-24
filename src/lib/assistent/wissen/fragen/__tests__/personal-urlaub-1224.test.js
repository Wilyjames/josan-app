// JOSAN · Urlaub, Abwesenheiten, Personal, Verträge, geschrieben im Büro (A6, 24.12.2026). Erfundene Namen, heute ist Mittwoch, 16.12.2026.
import { describe, it, expect } from "vitest";
import { frag, jede, id, text, mit } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js";
import { darfFrage } from "../index.js";
import { ansichtenVon } from "../../../../roles.js";
import { BUERO_PROFILE } from "../../szenario.js"; import { wasJetzt } from "../folgen.js";

/** Die Welt der Bänke, mit Eintritt, Personalnummer, Übertrag und einem abgelehnten Urlaub. */
const reich = (stand = {}) => {
  const w = welt(), leute = w.data.stammdaten.mitarbeiter.map((m) => ({ ...m, ...({ m1: { eintritt: "2017-01-10", personalnr: "4711", vertrag: "vollzeit_168" }, m2: { eintritt: "2020-05-02" }, m3: { eintritt: "2016-12-28" } })[m.id] }));
  return { ...w, data: { ...w.data, stammdaten: { ...w.data.stammdaten, mitarbeiter: leute } }, antraege: [...(w.antraege || w.fragen.antraege.wert), ...(stand.antraege || [])] };
};
const U = (o) => ({ typ: "urlaub", createdAt: "2026-12-01T08:00:00Z", ...o });

describe("Verwaltung", () => jede("verwaltung", [
  ["Wie viel Urlaub hat Max Muster dieses Jahr schon genommen?", "pers-f5", "Max Muster hat 2026 schon 20 Tage Urlaub genommen."],
  ["Wie viele Urlaubstage stehen Max Muster zu?", "pers-f5", "Max Muster hat 2026 Anspruch auf 24 Tage Urlaub."],
  ["Wie viele Urlaubstage hat Max Muster noch?", "pers-f5", "Max Muster hat noch 4 Tage Urlaub."],
  ["Wer hat noch Resturlaub?", "pers-f5", "1 Person hat noch Resturlaub, zusammen 4 Tage."],
  ["Wer hat keinen Resturlaub mehr?", "pers-f5", "1 Person hat keinen Resturlaub mehr."],
  ["Wer hat noch keinen Urlaub genommen?", "pers-f5", "Alle haben dieses Jahr schon Urlaub genommen."],
  ["Bei wem verfällt Urlaub?", "pers-f5", "1 Person hat Urlaub, der nur bis zum 31.03.2027 gilt."],
  ["Wer hat noch Resturlaub vom letzten Jahr?", "pers-f5", "Niemand hat noch Urlaub aus dem Vorjahr."],
  ["Wer hat über Weihnachten Urlaub?", "plan-f8", "Weihnachten (25.12.2026 und 26.12.2026)"],
  ["Wer hat zwischen den Jahren Urlaub?", "plan-f8", "Zwischen den Jahren"],
  ["Wer ist an Silvester nicht da?", "plan-f8", "31.12.2026"],
  ["Wer hat im Januar Urlaub?", "plan-f8", "Januar 2027"],
  ["Wer hat sich diese Woche krankgemeldet?", "plan-f8", "KW 51"],
  ["Wer hat sich krank gemeldet?", "plan-f8", "16.12.2026"],
  ["Hat Max Muster im Januar Urlaub beantragt?", "pers-f6", "Max Muster: Kein Urlaubsantrag wartet"],
  ["Warum wurde der Urlaub von Max Muster abgelehnt?", "pers-f6", "Von Max Muster ist kein Urlaubsantrag abgelehnt."],
  ["Welche Urlaubsanträge wurden abgelehnt?", "pers-f6", "Kein Urlaubsantrag ist abgelehnt."],
  ["Wie viele Krankheitstage hatte Max Muster dieses Jahr?", "koo-f7", "Wie oft eine Person krank war, sage ich nicht."],
  ["Warum ist Max Muster krank?", "koo-f7", "Warum jemand krank ist, sage ich nicht."],
  ["Welche Krankheit hat Max Muster?", "koo-f7", "Warum jemand krank ist, sage ich nicht."],
  ["Wie viele Krankheitstage hatten wir im November?", "pers-f19", "November 2026"],
  ["Welche Verträge laufen aus?", "pers-f18", "In der Verwaltung liegt noch kein Arbeitsvertrag"],
  ["Bis wann läuft der Vertrag von Max Muster?", "pers-f18", "Von Max Muster liegt kein Arbeitsvertrag in der Verwaltung"],
  ["Verlängere den Vertrag von Max Muster", "pers-f18", "Von Max Muster liegt kein Arbeitsvertrag in der Verwaltung"],
  ["Wie viele Stunden stehen im Vertrag von Max Muster?", "pers-f15", "Max Muster: Vollzeit."],
  ["Welche Personalnummer hat Max Muster?", "pers-f15", "Max Muster: Es ist keine Personalnummer eingetragen."],
  ["Wer hat zu viel Urlaub genommen?", "pers-f5", "Niemand hat mehr Urlaub genommen, als der Anspruch hergibt."],
  ["Wie viele sind heute krank?", "plan-f8", "16.12.2026"],
  ["Wer hat noch offene Urlaubsanträge?", "pers-f6", "Kein Urlaubsantrag wartet"],
  ["Welche Urlaubsanträge muss ich noch genehmigen?", "pers-f6", "Kein Urlaubsantrag wartet"],
  ["Welche Anträge muss ich entscheiden?", "pers-f6", "2 Anträge warten auf eine Entscheidung."],
  ["Wer vertritt Max Muster im Urlaub?", "koo-f7", "Eine Vertretung für die Zeit einer Abwesenheit führt die App nicht."],
  ["Wer hat Jubiläum?", "pers-f15", "Bei niemandem ist der Eintritt eingetragen."],
  // was S1 am 24.12. ohne Antwort fand
  ["Welche PSA wurde bestellt?", "pers-f7", "Im Jahr 2026 sind 2 Bestellungen für Kleidung und Schutzausrüstung eingetragen."],
  ["Wer hat keine Warnweste bekommen?", "pers-f17", "Warnweste: Bei 2 Personen ist keine Ausgabe eingetragen."],
  ["Wer hat keine Sicherheitsschuhe bekommen?", "pers-f17", "Sicherheitsschuhe: Es ist bei niemandem eine Ausgabe eingetragen."],
  ["Welche Schulungen sind im Januar?", "pers-f8", "Januar 2027: Keine Schulung ist eingetragen."],
  ["Welche Schulungen gibt es im Dezember?", "pers-f8", "Dezember 2026: 1 Schulung ist eingetragen."],
  ["Wer braucht eine neue Unterweisung?", "pers-f8", "1 Unterweisung oder Schulung muss erneuert werden, sie ist schon abgelaufen."],
  ["Welche Dokumente wurden abgelehnt?", "pers-f1", "Kein Dokument ist bei der Prüfung als ungültig markiert."],
  ["Wer hat kein Foto?", "pers-f23", "2 Personen haben noch kein Profilfoto, 1 von 3 haben eins."],
  ["Hat Max Muster ein Profilfoto?", "pers-f23", "Max Muster hat ein Profilfoto."],
  ["Wer hat einen Kettensägen-Schein?", "pers-f12", "Kettensägen-Schein: 1 Person hat einen gültigen Eintrag."],
  ["Welche Nationalität hat Max Muster?", "koo-f7", "Die Nationalität führt die App nicht."],
  ["Wer hat keinen Ausweis abgegeben?", "pers-f12", "„Ausweis“ ist in der Verwaltung nicht als Nachweis angelegt."],
  ["Welche Personalakte ist unvollständig?", "pers-f15", "Bei 3 Personen von 3 fehlen Pflichtangaben in der Akte."],
  ["Hat Beispiel Ben einen Vertrag?", "pers-f15", "Beispiel Ben: Vollzeit."],
  ["Welche Post ist neu?", "ln-f3", "1 Scan ist noch keiner Baustelle"],
  ["Wie viele Tage Urlaub wurden dieses Jahr genommen?", "pers-f5", "2 Personen haben 2026 zusammen 44 Tage Urlaub genommen."],
]));
describe("Geschäftsführung", () => jede("chefin", [["Welche Dokumente wurden abgelehnt?", "pers-f1", "Kein Dokument ist bei der Prüfung als ungültig markiert."], ["Welche Verträge laufen aus?", "pers-f18", "In der Verwaltung liegt noch kein Arbeitsvertrag"]]));
describe("Statistiker", () => jede("statistiker", [["Wie viele Tage Urlaub wurden genommen?", "pers-f5", "kein_recht"]]));

describe("mit mehr Angaben", () => {
  it("Arbeitsverträge : das Ende steht am Dokument der Verwaltung ; ohne das Recht auf Dokumente kein Ende", () => {
    const v = structuredClone(welt().fragen.verwaltung.wert); v.dokumentTypen.push({ id: "tv", name: "Arbeitsvertrag", kategorie: "vertrag" });
    v.maDokumente.push({ id: "v1", mitarbeiterId: "m1", typId: "tv", ausgestelltAm: "2026-01-01", ablaufAm: "2027-01-31" }, { id: "v2", mitarbeiterId: "m2", typId: "tv", ausgestelltAm: "2020-05-02", ablaufAm: null }, { id: "v3", mitarbeiterId: "m2", typId: "tv", ausgestelltAm: "2019-05-02", ablaufAm: "2020-05-01" });
    const w = mit("verwaltung", v), f = (t, p = "verwaltung") => text(frag(p, t, w));
    expect(f("Welche Verträge laufen aus?")).toBe("1 Vertrag hat ein Ende.\nMax Muster: bis 31.01.2027\nBei 1 Person liegt kein Arbeitsvertrag in der Verwaltung.");
    expect(f("Welche Verträge laufen im Januar aus?")).toContain("Januar 2027: 1 Vertrag hat ein Ende."); expect(f("Bis wann läuft der Vertrag von Max Muster?")).toContain("Der Vertrag von Max Muster läuft bis 31.01.2027.");
    expect(f("Wann endet der Vertrag von Beispiel Ben?")).toContain("unbefristet eingetragen"); expect(f("Wer hat noch keinen Vertrag?")).toContain("Es fehlt bei: Anna Musterfrau.");
    const l = f("Welche Verträge laufen aus?", "lohn"); expect(l).toContain("siehst du mit deinem Profil nicht"); expect(l).not.toContain("31.01.2027");
  });
  it("selbst eingetragene Nachweise zählen mit ; was die Verwaltung schon führt, steht einmal da ; Gesundheit nie", () => {
    const t = text(frag("verwaltung", "Welche Nachweise laufen bald ab?")); expect(t).toContain("Anna Musterfrau: Kettensägen-Schein, bis 28.12.2026"); expect(t.match(/Max Muster/g)).toHaveLength(1); expect(t).not.toMatch(/GEHEIM|Bahnarzt/);
    expect(text(frag("verwaltung", "Wer hat keinen Kettensägen-Schein?"))).not.toContain("Anna Musterfrau");
  });
  it("Personalnummer, Stunden im Vertrag, Jubiläum", () => {
    expect(text(frag("verwaltung", "Welche Personalnummer hat Max Muster?", reich()))).toContain("Personalnummer 4711.");
    expect(text(frag("verwaltung", "Wie viele Stunden stehen im Vertrag von Max Muster?", reich()))).toContain("Vollzeit 168 h");
    const j = text(frag("verwaltung", "Wer hat bald Jubiläum?", reich())); expect(j).toContain("2 Personen haben ein Jubiläum."); expect(j).toContain("Anna Musterfrau: 10 Jahre am 28.12.2026"); expect(j).toContain("Max Muster: 10 Jahre am 10.01.2027"); expect(j).not.toContain("Beispiel Ben");
  });
  it("Wann kommt … wieder : das Ende der laufenden Abwesenheit, die direkt folgende mitgezählt ; nie der Grund", () => {
    const w = reich({ antraege: [U({ id: "x1", name: "Max Muster", maId: "m1", von: "2026-12-14", bis: "2026-12-17", status: "genehmigt" }), U({ id: "x2", typ: "krank", name: "Max Muster", maId: "m1", von: "2026-12-18", bis: "2026-12-18", status: "genehmigt", grund: "GEHEIMER-GRUND" })] });
    for (const t of ["Wann kommt Max Muster wieder?", "Wie lange ist Max Muster noch krank?", "Wann ist Max Muster wieder da?"]) { const e = frag("verwaltung", t, w); expect(id(e), t).toBe("plan-f8"); expect(text(e), t).toContain("Max Muster ist ab Samstag, 19.12.2026 wieder da."); expect(text(e)).not.toMatch(/GEHEIM|krank/i); }
    expect(text(frag("verwaltung", "Wann kommt Beispiel Ben wieder?", reich()))).toContain("Beispiel Ben ist heute nicht abwesend gemeldet.");
  });
  it("abgelehnt : Person und Tage, nie der Grund ; ein anderer Antrag zählt nicht", () => {
    const w = reich({ antraege: [U({ id: "x3", name: "Max Muster", maId: "m1", von: "2027-01-04", bis: "2027-01-08", status: "abgelehnt", ablehnGrund: "GEHEIMER-GRUND" }), U({ id: "x4", typ: "krank", name: "Max Muster", maId: "m1", von: "2027-02-01", bis: "2027-02-02", status: "abgelehnt" })] });
    const a = text(frag("verwaltung", "Warum wurde der Urlaub von Max Muster abgelehnt?", w)); expect(a).toContain("Von Max Muster ist 1 Urlaubsantrag abgelehnt."); expect(a).toContain("04.01.2027 bis 08.01.2027"); expect(a).not.toMatch(/GEHEIM|02\.2027/);
    expect(text(frag("verwaltung", "Welche Urlaubsanträge wurden abgelehnt?", w))).toContain("1 Urlaubsantrag ist abgelehnt.");
    // schon entschieden : kein « Zusagen oder ablehnen » ; ein offener Antrag behält seinen nächsten Schritt (ABNAHME-2, 24.12.)
    expect(wasJetzt("pers-f6", frag("verwaltung", "Warum wurde der Urlaub von Max Muster abgelehnt?", w).antwort)).toEqual([]);
    expect(JSON.stringify(wasJetzt("pers-f6", frag("verwaltung", "Welche Anträge muss ich entscheiden?", w).antwort))).toContain("Zusagen oder ablehnen.");
  });
  it("Übertrag : nur was noch da ist", () => {
    const w = reich(); const f = w.fragen, v = structuredClone(f.verwaltung.wert); v.urlaubKonto.m1 = { jahr: 2026, anspruch: 24, uebertrag: 3, genommen: 20 }; const w2 = { ...w, jetzt: "2026-02-10T10:00:00", fragen: new Proxy(f, { get: (t, k) => { const e = t[k]; return e && { ...e, stand: "2026-02-10T09:59:50", ...(k === "verwaltung" ? { wert: v } : {}) }; } }) };
    expect(text(frag("verwaltung", "Wer hat noch Urlaub vom letzten Jahr?", w2))).toContain("Max Muster: 3 Tage"); const e = text(frag("verwaltung", "Bei wem verfällt Urlaub?", w2)); expect(e).toContain("31.03.2026"); expect(e).toContain("Max Muster: 3 Tage");
  });
});

it("niemand sieht mehr als sein Menü : das Urlaubskonto nur mit « Urlaub », die Personalnummer nur mit « Stammdaten »", () => {
  for (const p of BUERO_PROFILE) for (const [t, q, sicht] of [["Wie viel Urlaub hat Max Muster schon genommen?", "pers-f5", "urlaubverw"], ["Wer hat keinen Resturlaub mehr?", "pers-f5", "urlaubverw"], ["Welche Personalnummer hat Max Muster?", "pers-f15", "stamm"], ["Welche Urlaubsanträge wurden abgelehnt?", "pers-f6", "antr"]]) {
    const e = frag(p, t, reich()); expect(id(e), `${p} ${t}`).toBe(q); expect(darfFrage(q, { drole: p })).toBe(ansichtenVon(p).includes(sicht)); expect(!!e.refus, `${p} ${t}`).toBe(!ansichtenVon(p).includes(sicht)); if (e.refus) expect(e.refus.text).not.toMatch(/4711|20 Tage/);
  }
});

describe("Zu zweit frei, und wer lange fehlt", () => {
  const lang = () => reich({ antraege: [U({ id: "l1", typ: "krank", name: "Anna Musterfrau", von: "2026-12-07", bis: "2026-12-11", status: "genehmigt", detail: "Bandscheibe" }), U({ id: "l2", typ: "krank", name: "Anna Musterfrau", von: "2026-12-12", bis: "2026-12-18", status: "genehmigt" }), U({ id: "l3", name: "Beispiel Ben", von: "2026-12-15", bis: "2026-12-17", status: "genehmigt" })] });
  it("Können beide gleichzeitig Urlaub haben : Schichten, Abwesenheiten, wer sonst fehlt", () => {
    for (const s of ["Können Max Muster und Anna Musterfrau gleichzeitig Urlaub haben?", "Können Max und Anna gleichzeitig Urlaub haben?", "Dürfen Max Muster und Anna Musterfrau zusammen Urlaub nehmen?"]) { const e = frag("verwaltung", s); expect(id(e), s).toBe("plan-f8"); expect(e.antwort.kopf, s).toContain("Max Muster und Anna Musterfrau, in den nächsten 90 Tagen: Es stehen noch 5 Schichten im Plan, aber nie beide zusammen."); expect(text(e), s).toContain("Sonst schon weg: Beispiel Ben"); }
    expect(text(frag("verwaltung", "Können Max Muster und Anna Musterfrau diese Woche beide frei haben?"))).toContain("KW 51");
    expect(frag("verwaltung", "Können Max Muster und Nico Fremd gleichzeitig Urlaub haben?").antwort.kopf).toContain("beide Personen");
  });
  it("länger als eine Woche : anschließende Abwesenheiten zählen zusammen ; der Grund bleibt ungesagt", () => {
    for (const s of ["Wer ist länger als eine Woche krank?", "Wer fehlt länger als eine Woche?", "Wer ist seit mehr als 7 Tagen weg?"]) { const e = frag("verwaltung", s, lang()); expect(id(e), s).toBe("plan-f8"); expect(e.antwort.kopf, s).toBe("1 Person fehlt länger als 7 Tage."); expect(e.antwort.zeilen.map((z) => z.text), s).toEqual(["Anna Musterfrau: 07.12.2026 bis 18.12.2026, 12 Tage"]); expect(text(e), s).not.toMatch(/krank|Bandscheibe/i); }
    expect(frag("verwaltung", "Wer ist länger als zwei Wochen krank?", lang()).antwort.kopf).toBe("Niemand fehlt gerade länger als 14 Tage."); expect(frag("material", "Wer ist länger als eine Woche krank?", lang()).refus.code).toBe("kein_recht");
  });
});
