// S1-FRAGEN · zwanzig neue Fragen für den Mitarbeiter und zwanzig für die Einsatzleitung (24.12.), wie man spricht : ein Test je Frage. Erfundene Namen. Heute ist Mittwoch, 16.12.2026, 10 Uhr.
import { describe, it, expect } from "vitest";
import { fragenStellen, quellenSchluessel } from "../index.js";
import { zeitLesen, erkennen } from "../erkennen.js";
import { schriftlich } from "../../../gesprochen.js";
import { personInhalt } from "../../../../planKopie.js";
import { welt } from "./welt.js";

const W = { baustellen: ["Bahnhof Muster", "Gleis Beispiel"], personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"] };
const frag = (drole, t, w = welt()) => fragenStellen(schriftlich(t, W, drole), { drole, person: drole ? { name: "Muster Büro" } : { name: "Max Muster", maId: "m1" } }, drole ? w : { ...w, maWochen: w.data.weeks }, { roh: t, tages: ({ id, datum }) => ({ antwort: { kopf: `${id} ${datum}`, zeilen: [] } }) });
const mit = (name, wert) => { const w = welt(), e = w.fragen[name]; return { ...w, fragen: new Proxy(w.fragen, { get: (t, k) => (String(k).split("|")[0] === name ? { ...e, wert } : t[k]) }) }; };
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n"), id = (e) => e && e.frageStand && e.frageStand.id;

describe("die Zeit, wie man sie sagt", () => {
  const z = (t, heute = "2026-12-16T10:00:00") => zeitLesen(t, heute);
  it("Feste und Wochenende sind nie « heute »", () => {
    expect(z("an Silvester").tag).toBe("2026-12-31"); expect(z("an Neujahr").tag).toBe("2027-01-01"); expect(z("an Heiligabend").tag).toBe("2026-12-24"); expect(z("Wer arbeitet an Neujahr?", "2027-01-03T10:00:00").tag).toBe("2027-01-01");
    expect(z("an Weihnachten").spanne).toMatchObject({ von: "2026-12-25", bis: "2026-12-26" }); expect(z("à Noël").spanne.von).toBe("2026-12-25"); expect(z("zwischen den Jahren").spanne).toMatchObject({ von: "2026-12-27", bis: "2026-12-31" });
    for (const t of ["am Wochenende", "ce week-end", "hafta sonu", "w weekend"]) expect(z(t).spanne, t).toMatchObject({ von: "2026-12-19", bis: "2026-12-20" });
    expect(z("nächstes Wochenende").spanne.von).toBe("2026-12-26"); expect(z("letztes Wochenende").spanne.von).toBe("2026-12-12"); expect(z("Wer hat am Wochenende gearbeitet?").spanne.von).toBe("2026-12-12"); expect(z("am Samstag").tag).toBe("2026-12-19");
  });
  it("Noel ist auch ein Vorname", () => { expect(erkennen("⇢plan-f17 〔Noel Muster〕 morgen", { woerter: { personen: ["Noel Muster"] }, namen: ["noel", "muster"], jetzt: "2026-12-16T10:00:00" }).zeit.tag).toBe("2026-12-17"); });
});

describe("Mitarbeiter", () => {
  const F = [
    ["wan muss ich morgen anfangn", "ma-f1", "Morgen hast du 2 Schichten"], ["Muss ich am 25.12. arbeiten?", "ma-f1", "25.12.2026 hast du keine Schicht"], ["Arbeite ich an Weihnachten?", "ma-f1", "Weihnachten (25.12.2026 und 26.12.2026): Du hast keine Schicht"],
    ["habe ich diese woche nachtschicht", "ma-f1", "Du hast 1 Nachtschicht"], ["Wie viele Schichten habe ich noch diesen Monat?", "ma-f1", "Dezember 2026: Du hast noch 3 Schichten"], ["Hab ich morgen das gleiche Auto?", "ma-f18", "Du hast das Auto"], ["wer holt mich ab", "ma-f8", "Du fährst mit"],
    ["um wie viel uhr ist abfahrt", "ma-f8", "Morgen ist Abfahrt um 05:15 Uhr"], ["Wo muss ich schlafen?", "ma-f7", "wohnst du in Haus Beispiel"], ["Bin ich Sakra morgen?", "ma-f1", "Ja, morgen bist du Sakra"], ["was verdiene ich diesen monat", "ma-f13", "Lohnabrechnung"], ["Wann kommt mein Geld?", "ma-f13", "Lohnabrechnung"],
    ["Ist mein Urlaub genehmigt?", "ma-f6", "Urlaubsantrag"], ["wie viel überstunden hab ich", "ma-f5", "Stundenkonto"], ["Mein Führerschein läuft wann ab?", "ma-f14", "Führerschein: gültig bis"], ["Kann ich meine Schicht tauschen?", "ma-f10", "Tauschen geht nur mit einem Antrag"],
    ["Je travaille demain ?", "ma-f1", "Morgen hast du 2 Schichten"], ["Combien d'heures j'ai fait ce mois ?", "ma-f5", "Dezember 2026: Du hast"], ["yarın çalışıyor muyum", "ma-f1", "Morgen hast du 2 Schichten"], ["czy jutro pracuję", "ma-f1", "Morgen hast du 2 Schichten"],
  ];
  for (const [t, soll, kopf] of F) it(t, () => { const e = frag(null, t); expect(id(e)).toBe(soll); expect(e.antwort.kopf).toContain(kopf); });
  it("nicht Sakra heißt Nein, mit der wahren Funktion ; das Geld bleibt ohne Betrag und ohne Datum", () => {
    expect(frag(null, "Bin ich morgen Sipo?").antwort.kopf).toMatch(/^Nein, morgen bist du Sakra/); expect(text(frag(null, "Wann kommt mein Geld?"))).toContain("Das sagt dir die Lohnbuchhaltung"); expect(text(frag(null, "Wann kommt mein Geld?"))).not.toMatch(/\d ?€/);
    expect(text(frag(null, "Habe ich nächste Woche Nachtschicht?"))).toContain("Du hast keine Nachtschicht im Plan");
  });
});

describe("Einsatzleitung", () => {
  const F = [
    ["wer is morgen noch frei", "plan-f2", "plan-f2 2026-12-17"], ["Wer hat an Silvester Schicht?", "plan-f1", "plan-f1 2026-12-31"], ["Wer arbeitet am 25.12.?", "plan-f1", "plan-f1 2026-12-25"], ["wen kan ich morgen nach Gleis Beispiel schicken", "plan-f2", "plan-f2 2026-12-17"],
    ["Welche Schicht hat keinen Sakra?", "plan-f20", "2 Schichten haben keinen Sakra"], ["Wer hat heute abgesagt?", "plan-f4", "abgesagt"], ["Hat jemand für morgen zwei Schichten?", "plan-f21", "1 Person hat mehr als eine Schicht"], ["Wer hat diese Woche mehr als 48 Stunden?", "plan-f18", "Niemand hat mehr als 48 Stunden"],
    ["Wie viele Sipos habe ich morgen?", "plan-f23", "1 Person ist als 100 SI eingeplant"], ["wo fehlt noch einer", "plan-f6", "2 Posten sind ohne Person"], ["Ist Bahnhof Muster morgen voll besetzt?", "plan-f6", "auf Bahnhof Muster: 1 Posten"], ["Wer ist heute zu spät gekommen?", "plan-f22", "1 Person hat sich nach dem Beginn vor Ort gemeldet"],
    ["Wer hat sich heute noch nicht gemeldet?", "plan-f22", "1 von 2 Schichten vor Ort gemeldet, 1 fängt erst noch an"], ["Wurde der Plan für nächste Woche schon verschickt?", "plan-f24", "Für keine der 2 Schichten ist ein Versand eingetragen"], ["Wer war gestern in Gleis Beispiel?", "plan-f1", "auf Gleis Beispiel: 1 Person"],
    ["Welcher Sakra ist am Montag frei?", "plan-f23", "Montag, 21.12.2026: 1 von 1 mit 150 SA ist frei"], ["Wann fängt die Schicht in Bahnhof Muster morgen an?", "nb-f2", "Die Schicht auf Bahnhof Muster beginnt um 06:00 Uhr und geht bis 14:00 Uhr"], ["wer kommt mit welchem auto nach Bahnhof Muster", "fg-f1", "17.12.2026"], ["Qui travaille demain ?", "plan-f1", "plan-f1 2026-12-17"], ["Wer hat am Wochenende frei?", "plan-f2", "Wochenende (19.12.2026 und 20.12.2026): 3 Personen"],
  ];
  for (const [t, soll, kopf] of F) it(t, () => { const da = mit("checkin", welt().fragen.checkin.wert), e = frag("einsatzleiter", t, da); expect(id(e)).toBe(soll); expect(e.antwort.kopf).toContain(kopf); });
  it("vor Ort : nicht gelesen ist nie « niemand », ohne Meldung keine Aussage, ohne Recht das Recht", () => {
    expect(text(frag("einsatzleiter", "Wer ist heute zu spät gekommen?"))).toContain("gemeldet um 06:12, 12 Minuten nach Beginn"); expect(frag("einsatzleiter", "Wer ist heute zu spät gekommen?", mit("checkin", null)).antwort.gemessen).toBe(false);
    expect(frag("einsatzleiter", "Wer ist heute zu spät gekommen?", mit("checkin", [])).antwort.kopf).toContain("kann ich nicht sagen"); expect(frag("einsatzleiter", "Wer hat sich morgen vor Ort gemeldet?").antwort.kopf).toContain("kommt erst noch");
    for (const d of ["lohn", "statistiker", "material", "qm"]) expect(frag(d, "Wer ist heute zu spät gekommen?").refus.code, d).toBe("kein_recht"); expect(quellenSchluessel("checkin", { zeit: { genannt: "tag", tag: "2026-12-14", heute: "2026-12-16" } })).toBe("checkin|2026-12-14");
  });
  it("mehr als n Stunden : die Grenze gilt", () => { const e = frag("einsatzleiter", "Wer hat diese Woche mehr als 30 Stunden?"); expect(e.antwort.kopf).toMatch(/\d+ Person(en)? ha(t|ben) mehr als 30 Stunden im Plan/); });
  it("frei mit Funktion : ohne die Abwesenheiten sage ich niemanden frei", () => { expect(frag("einsatzleiter", "Welcher Sakra ist am Montag frei?", welt({ tot: ["antraege"] })).antwort.gemessen).toBe(false); expect(frag("einsatzleiter", "Welcher Sipo ist am Montag frei?").antwort.kopf).toContain("Von 2 ist niemand mit 100 SI frei"); });
  it("verschickt : die Kopie, die die Person bekommen hat, und was sich seitdem geändert hat", () => {
    const w = welt(), b = w.data.weeks[2].blocks[0]; for (const d of [0, 1]) b.days[d].sid = `s${d}`; const k = "anna musterfrau", i = (d) => personInhalt(b, d, k); expect(i(0)).toBeTruthy();
    for (const d of [0, 1]) b.days[d].gesendet = { [k]: { am: "2026-12-15T09:00:00Z", s: `s${d}`, sid: `s${d}`, i: i(d) } }; const e = frag("einsatzleiter", "Ist der Plan für nächste Woche raus?", w); expect(id(e)).toBe("plan-f24"); expect(e.antwort.kopf).toMatch(/Der Plan ist verschickt, alle 2 Schichten/);
    b.days[1].uhrzeit = "08:00-16:00"; expect(frag("einsatzleiter", "Ist der Plan für nächste Woche raus?", w).antwort.kopf).toContain("2 von 2 Schichten verschickt, 1 seitdem geändert");
  });
});

describe("Kosten, kurz gesagt (ABNAHME-2)", () => {
  it("« Kosten im November », « Fahrtkosten im November », « Was haben wir im November ausgegeben? » : das Geld, nie die Frage davor und nie das Material", () => {
    for (const t of ["Kosten im November", "Ausgaben im November", "Fahrtkosten im November", "Was haben wir im November ausgegeben?", "Wie viel Geld haben wir im November ausgegeben?", "Was haben wir letzten Monat ausgegeben?"]) { const e = frag("chefin", t); expect(id(e), t).toBe("wi-f9"); expect(e.antwort.kopf, t).toMatch(/November/); }
    expect(id(frag("material", "Was haben wir ausgegeben?"))).toBe("mat-f11"); expect(id(frag("chefin", "Was haben wir gerade ausgegeben?"))).toBe("mat-f11");
    const vorher = frag("chefin", "Welche Baustellen haben noch keine Rechnung?").frageStand, e = fragenStellen(schriftlich("Kosten im November", W, "chefin"), { drole: "chefin", person: { name: "Muster Büro" }, vorher, frageStand: vorher }, welt(), { roh: "Kosten im November" }); expect(id(e)).toBe("wi-f9");
    expect(frag("material", "Kosten im November").refus || frag("material", "Kosten im November").antwort).toBeTruthy();
  });
});

it("ein unbekannter Vorname beim Nachnamen eines anderen : nie die Antwort dieses anderen, auch umgedreht", () => {
  for (const t of ["Warum ist Muster Karl nicht planbar?", "Warum ist Karl Muster nicht planbar?", "Wo arbeitet Muster Karl morgen?", "Hat Muster Karl Urlaub?"]) { const s = text(frag("chefin", t)); expect(s, t).toMatch(/finde ich nicht/); expect(s, t).not.toMatch(/^Max Muster (ist|hat|arbeitet|fehlt)/); }
  for (const t of ["Warum ist Muster Max nicht planbar?", "Warum ist Max nicht planbar?", "Warum ist Muster nicht planbar?"]) expect(text(frag("chefin", t)), t).toMatch(/Max Muster/);
});
