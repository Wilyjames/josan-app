// S1-FRAGEN · Lohn, Fuhrpark, Unterkunft, Verwaltung, LN-Management : ihre eigenen Fragen. Jede war vorher zu einer anderen Frage beantwortet. Ein Test je Frage. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { erkennen, nameFinden, teile, zeitLesen } from "../erkennen.js";
import { schriftlich } from "../../../gesprochen.js";
import { themaFrage } from "../../../../../modules/planspielFassung/josan/thema.js";
import { auftragAusSatz } from "../../../auftragAusSatz.js";
import { _readFromFuerBank } from "../../../../../data/backendFlag.js";
import { BUERO_PROFILE } from "../../szenario.js";
import { welt, JETZT } from "./welt.js";

const W = { baustellen: ["Bahnhof Muster", "Gleis Beispiel"], personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"] };
const frag = (drole, t, w = welt()) => fragenStellen(schriftlich(t, W, drole), { drole, person: { name: "Muster Büro" } }, w);
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");
const mit = (name, aendern) => { const w = welt(), e = w.fragen[name]; return { ...w, fragen: new Proxy(w.fragen, { get: (t, k) => (k === name ? { ...e, wert: aendern(e.wert) } : t[k]) }) }; };

describe("die Wörter", () => {
  it("ein Name mit Klammer wird ohne sie gesagt ; zwei gleiche bleiben getrennt", () => {
    const f = (t, l) => (nameFinden(teile(t), l) || {}).wert;
    expect(f("Wann muss der Bus 5 zum TÜV", ["Bus 5 (Übung)", "Bus 6 (Übung)"])).toBe("Bus 5 (Übung)");
    expect(f("wer hat den Bus 5 Nord", ["Bus 5 (Nord)", "Bus 5 (Süd)"])).toBe("Bus 5 (Nord)"); expect(f("wer hat den Bus 5", ["Bus 5 (Nord)", "Bus 5 (Süd)"])).toBeUndefined();
  });
  it("„Wer hat am Sonntag gearbeitet?“ : der vergangene ; „Wer arbeitet am Sonntag?“ : der nächste", () => {
    const tag = (t) => zeitLesen(t, JETZT).tag;
    expect(tag("Wer hat am Sonntag gearbeitet?")).toBe("2026-12-13"); expect(tag("Wer war am Montag auf der Baustelle?")).toBe("2026-12-14"); expect(tag("Wer war letzten Mittwoch da?")).toBe("2026-12-09");
    expect(tag("Wer arbeitet am Sonntag?")).toBe("2026-12-20"); expect(tag("Wer hat am Freitag Zeit?")).toBe("2026-12-18"); expect(tag("Wer war letzte Woche am Freitag da?")).toBe("2026-12-11");
  });
  it("„Post“ ist kein Posten", () => { const e = erkennen(schriftlich("Welche Post ist noch offen?", W, "verwaltung"), { jetzt: JETZT }); expect(e && e.id).not.toBe("plan-f6"); });
  it("eine Frage bereitet nie eine Nachricht vor ; der Befehl bleibt ein Befehl", () => {
    try { _readFromFuerBank({ "josan:zwilling_eins_1223": "an" }); for (const t of ["Wen muss ich erinnern?", "Was wurde schon verschickt?", "Wie ist die Telefonnummer von Max Muster?"]) expect(auftragAusSatz(t, {}), t).toBe(null); expect(auftragAusSatz("Erinnere Max Muster an den Beleg", { woerter: W })).not.toBe(null); } finally { _readFromFuerBank(null); }
  });
  it("ein Mitarbeiter behält seinen Satz, ein anderes Profil auch", () => {
    expect(schriftlich("Wer kommt morgen an?", W)).toBe("Wer kommt morgen an?"); expect(schriftlich("Wer kommt morgen an?", W, "einsatzleiter")).toBe("Wer kommt morgen an?");
    expect(schriftlich("Welche Verträge laufen aus?", W, "material")).toBe("⇢pers-f18 Welche Verträge laufen aus?"); expect(schriftlich("Welche Verträge laufen aus?", W, "unterkunft")).toBe("Welche Unterkunft endet bald?");
    expect(schriftlich("Welche Verträge laufen aus?", W, "verwaltung")).toBe("⇢pers-f18 ende");   // A6 24.12 : im Personal sind es die Arbeitsverträge (gesprochenPersonal.js)
  });
});

describe("Lohn", () => {
  it("nicht geprüfte Zeiten, und wo die Zeit vom Plan abweicht", () => {
    expect(frag("lohn", "Welche Zeiten sind noch nicht geprüft?").frageStand.id).toBe("lohn-f4");
    const e = frag("lohn", "Bei wem weicht die Zeit vom Plan ab?"); expect(e.antwort.kopf).toContain("weicht die Ist-Zeit ohne Entscheidung vom Plan ab"); expect(text(e)).toContain("60 Minuten weniger");
  });
  it("Nachtschichten der Woche", () => { expect(frag("lohn", "Welche Nachtschichten gab es diese Woche?").antwort.kopf).toBe("KW 51 (14.12.2026 bis 20.12.2026): 6 Nachtschichten, 45 Stunden."); });
  it("plan-f12: die geplanten Stunden einer Person, nie die bezahlten", () => {
    const e = frag("lohn", "Wie viele Stunden hat Max Muster diese Woche?"); expect(e.antwort.kopf).toBe("Max Muster, KW 51 (14.12.2026 bis 20.12.2026): 37,5 Stunden in 5 Schichten.");
    expect(e.antwort.grenze).toContain("geplante Schichten zählen mit"); expect(frag("lohn", "Wie viele Stunden ist eine Person geplant?").antwort.rueckfrage).toBe(true);
  });
  it("was jemand verdient: nur mit dem Recht des Lohn-Monats (Ordre du Chef, 23.12., 22:43)", () => { expect(frag("lohn", "Was verdient Max Muster?").frageStand.id).toBe("lohn-f14"); for (const p of ["verwaltung", "fuhrpark", "einsatzleiter"]) { const e = frag(p, "Wie hoch ist der Lohn von Max Muster?"); expect(e.refus.code, p).toBe("kein_recht"); expect(JSON.stringify(e)).not.toContain("1.750"); } });
});

describe("Fuhrpark", () => {
  it("fz-f8: die Werkstatt, und wo ein Fahrzeug ist, misst niemand", () => {
    expect(text(frag("fuhrpark", "Welches Auto ist in der Werkstatt?"))).toContain("1 Fahrzeug ist in der Werkstatt.\nMU-ST 3 (Vito)");
    const e = frag("fuhrpark", "Wo ist der Caddy?"); expect(e.antwort.kopf).toBe("MU-ST 2 (Caddy): Status „verfügbar“, niemandem zugeordnet."); expect(e.antwort.grenze).toBe("Wo ein Fahrzeug steht, misst die App nicht.");
  });
  it("TÜV und Fahrer nur für das genannte Fahrzeug", () => { expect(frag("fuhrpark", "Wann muss der Vito zum TÜV?").antwort.kopf).toContain("MU-ST 3 (Vito): Der TÜV ist am 01.12.2026 abgelaufen"); expect(frag("fuhrpark", "Wer hat den Sprinter?").antwort.kopf).toContain("Max Muster"); });
  it("wer fahren darf : der Führerschein, nicht die Fahrten von morgen", () => { const t = text(frag("fuhrpark", "Wer darf fahren?")); expect(t).toContain("1 Person hat einen gültigen Führerschein eingetragen.\nMax Muster: bis 20.01.2027"); expect(t).not.toContain("Beispiel Ben"); expect(frag("fuhrpark", "Wer darf fahren?").antwort.jetzt).toBeUndefined(); });
  it("Reparaturen, und was niemand benutzt", () => { expect(frag("fuhrpark", "Welche Reparaturen stehen an?").frageStand.id).toBe("fz-f7"); expect(frag("fuhrpark", "Welches Auto wird nicht benutzt?").frageStand.id).toBe("fz-f1"); });
  it("fehlende Fahrzeuge gehören der Lage", () => { for (const t of ["Welches Fahrzeug braucht ein Team noch?", "Welche Fahrzeuge brauchen wir morgen?", "Hat jedes Team morgen ein Auto?"]) expect(themaFrage(t), t).toBe("fahrzeug_fehlt"); expect(themaFrage("Ist morgen ein Auto frei?")).toBe(null); });
});

describe("Unterkunft", () => {
  it("unt-f8: wer auszieht und wer einzieht", () => {
    expect(text(frag("unterkunft", "Wer reist diese Woche ab?"))).toContain("1 Person zieht aus.\nMax Muster: Auszug 18.12.2026, Haus Muster"); expect(frag("unterkunft", "Wer zieht heute aus?").antwort.kopf).toBe("Mittwoch, 16.12.2026: Niemand zieht aus.");
    expect(frag("unterkunft", "Wer kommt morgen an?").antwort.kopf).toBe("Donnerstag, 17.12.2026: Niemand zieht ein."); expect(text(frag("unterkunft", "Welcher Einzug war letzte Woche?"))).toContain("Max Muster: Einzug 07.12.2026, Haus Muster");
  });
  it("unt-f7: nur das genannte Haus", () => {
    expect(frag("unterkunft", "Wann müssen wir aus dem Haus Muster raus?").antwort.kopf).toBe("Haus Muster ist bis 22.12.2026 gebucht, noch 6 Tage."); expect(frag("unterkunft", "Bis wann ist das Haus Beispiel gebucht?").antwort.kopf).toBe("Haus Beispiel: Es ist kein Enddatum eingetragen.");
    expect(frag("unterkunft", "Welche Verträge laufen aus?").frageStand.id).toBe("unt-f7");
  });
  it("unt-f2: überbelegt", () => {
    expect(frag("unterkunft", "Sind wir irgendwo überbelegt?").antwort.kopf).toBe("Mittwoch, 16.12.2026: Kein Haus ist überbelegt.");
    const w = mit("unterkunft", (u) => ({ ...u, liste: u.liste.map((h) => (h.id === "u1" ? { ...h, belegungen: [1, 2, 3, 4, 5].map((n) => ({ id: `n${n}`, name: `Person ${n}`, von: "2026-12-01" })) } : h)) }));
    expect(text(frag("unterkunft", "Sind wir irgendwo überbelegt?", w))).toContain("1 Haus ist überbelegt.\nHaus Muster: 5 von 4 belegt");
  });
  it("unt-f4: was ein Haus kostet", () => { expect(frag("unterkunft", "Was kostet das Haus Muster?").antwort.kopf).toContain("Haus Muster: 1.000,00 € im Monat"); });
  it("unt-f9: offene Mieten, mit dem Rest ; Zahlungen nicht gelesen : keine Null", () => {
    const e = frag("unterkunft", "Welche Miete ist noch nicht bezahlt?"); expect(e.antwort.kopf).toBe("2 Mieten sind offen, zusammen 1.600,00 €."); expect(text(e)).toContain("Haus Muster, November 2026: 600,00 €, zum Teil bezahlt");
    expect(text(e)).toContain("überfällig seit 05.12.2026"); expect(frag("unterkunft", "Welche Miete ist noch offen?", mit("unterkunft", (u) => ({ ...u, zahlungen: null }))).antwort.kopf).toBe("Offene Mieten: nicht gelesen.");
  });
  it("ob alle einer Baustelle ein Bett haben", () => { expect(frag("unterkunft", "Haben alle in Bahnhof Muster ein Bett?").antwort.kopf).toContain("1 von 1 Person auf Bahnhof Muster"); });
});

describe("Verwaltung", () => {
  it("wem ein Nachweis fehlt, sind keine Abwesenheiten", () => { expect(frag("verwaltung", "Bei wem fehlt ein Nachweis?").frageStand.id).toBe("pers-f2"); });
  it("Untersuchungen : kein Name, kein Datum, der Weg genannt", () => { const e = frag("verwaltung", "Wer braucht eine neue Untersuchung?"); expect(e.antwort.gemessen).toBe(false); expect(text(e)).not.toMatch(/Beispiel Ben|GEHEIME/); expect(text(e)).toContain("Dokumente & Scheine"); });
  it("der Ausweis einer Person", () => { const t = text(frag("verwaltung", "Ist der Ausweis von Beispiel Ben noch gültig?")); expect(t).toContain("Beispiel Ben: Sipo-Schein"); expect(t).not.toContain("Max Muster"); });
  it("pers-f10: neu im Betrieb ; ohne Eintritt nicht gelesen", () => {
    expect(frag("verwaltung", "Wer ist neu bei uns?").antwort).toMatchObject({ leer: true });
    const w = welt(); w.data.stammdaten.mitarbeiter[0].eintritt = "2026-12-01"; w.data.stammdaten.mitarbeiter[1].eintritt = "2019-01-01";
    const e = frag("verwaltung", "Wer ist neu bei uns?", w); expect(e.antwort.kopf).toBe("In den letzten 90 Tagen: 1 Person hat neu angefangen."); expect(text(e)).toContain("Max Muster: seit 01.12.2026"); expect(e.antwort.grenze).toBe("Bei 1 Person fehlt der Eintritt.");
  });
  it("Arbeitskleidung : die offenen Bestellungen, und was die App nicht weiß", () => { const t = text(frag("verwaltung", "Wer braucht noch Arbeitskleidung?")); expect(t).toContain("1 Bestellung für Kleidung"); expect(t).toContain("Wer noch etwas braucht, steht nicht in der App."); });
  it("Dokumente, die noch niemand geprüft hat ; die Gesundheit zählt hier nicht", () => {
    const w = mit("verwaltung", (v) => ({ ...v, maDokumente: [...v.maDokumente, { id: "d8", mitarbeiterId: "m1", typId: "t1", createdAt: "2026-12-14" }, { id: "d9", mitarbeiterId: "m2", typId: "t2", createdAt: "2026-12-15" }] }));
    const t = text(frag("verwaltung", "Welche Dokumente muss ich prüfen?", w)); expect(t).toContain("1 Dokument ist noch nicht geprüft.\nMax Muster: Sipo-Schein, vom 14.12.2026"); expect(t).toContain("Ohne Gesundheits-Nachweise."); expect(t).not.toMatch(/GEHEIME|Beispiel Ben/);
  });
  it("pers-f11: die Telefonnummer aus den Stammdaten, nur wer sie dort sieht", () => {
    const w = welt(); w.data.stammdaten.mitarbeiter[0].tel = "0000 111"; expect(frag("verwaltung", "Wie ist die Telefonnummer von Max Muster?", w).antwort.kopf).toBe("Max Muster, Telefonnummer: 0000 111.");
    expect(frag("verwaltung", "Wie ist die Telefonnummer von Beispiel Ben?", w).antwort.kopf).toContain("keine Telefonnummer eingetragen"); expect(frag("lohn", "Wie ist die Telefonnummer von Max Muster?", w).refus.code).toBe("kein_recht");
  });
  it("„Wessen Nachweis läuft ab?“ : kein Profil ohne dokumente.medizinisch.select liest den Namen einer Untersuchung", () => {
    for (const p of BUERO_PROFILE) for (const q of ["Wessen Nachweis läuft ab?", "Bei wem fehlt ein Nachweis?", "Welche Dokumente muss ich prüfen?", "Wer braucht eine neue Untersuchung?", "Was fehlt Beispiel Ben, um planbar zu sein?"]) { const e = frag(p, q), sagt = JSON.stringify(e); if (["master", "chefin", "verwaltung"].includes(p) && ["pers-f2", "pers-f3"].includes(e.frageStand.id)) continue; expect(`${p}: ${sagt}`).not.toContain("GEHEIME"); }   // « nicht planbar » nennt die Ursache nur diesen dreien (planbar1224.js)
    expect(BUERO_PROFILE.length).toBe(15); expect(text(frag("verwaltung", "Wessen Nachweis läuft ab?"))).toContain("Sipo-Schein");
  });
  it("Schulungen, die anstehen", () => { expect(frag("verwaltung", "Welche Schulungen stehen an?").frageStand.id).toBe("pers-f8"); });
});

describe("LN-Management", () => {
  it("ln-f7: was zu prüfen ist, was einging, was geprüft wurde", () => {
    const p = frag("lnb", "Welche muss ich prüfen?"); expect(p.antwort.kopf).toBe("2 Leistungsnachweise warten auf deine Prüfung, 1 davon aus dieser Woche."); expect(p.antwort.jetzt[1].pastille).toBe("Du bist dran");
    expect(frag("lnb", "Was ist heute reingekommen?").antwort.kopf).toBe("Mittwoch, 16.12.2026: Kein Leistungsnachweis ist eingegangen.");
    const g = frag("lnb", "Wie viele LN haben wir letzte Woche geprüft?"); expect(g.antwort.kopf).toBe("KW 50 (07.12.2026 bis 13.12.2026): 1 Leistungsnachweis wurde geprüft (1 abgelehnt)."); expect(g.antwort.jetzt).toBeUndefined();
  });
  it("älter als eine Woche : nur, was länger fehlt", () => { const e = frag("lnb", "Welche LN sind älter als eine Woche?"); expect(e.antwort.kopf).toMatch(/seit mehr als einer Woche/); expect(e.antwort.zeilen.every((z) => /(0[789])\.12\.2026/.test(z.text))).toBe(true); });
  it("die Unterschrift und wer fehlt, sind die fehlenden Nachweise ; der Versand sind die Entwürfe", () => {
    for (const t of ["Auf welche Unterschrift warten wir noch?", "Von wem fehlt der LN?"]) expect(frag("lnb", t).frageStand.id, t).toBe("ln-f1");
    for (const t of ["Welche LN kann ich an den Kunden schicken?", "Welcher Kunde wartet noch auf den LN?"]) expect(frag("lnb", t).frageStand.id, t).toBe("ln-f5");
  });
});
