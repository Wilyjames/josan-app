// S1-FRAGEN · l'ALLTAG de tous les profils (24.12.) : le jour, le lieu, la personne et le projet dits ne se perdent plus ; ce que l'app sait, Josan le dit. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { fragenStellen } from "../index.js";
import { schriftlich } from "../../../gesprochen.js";
import { welt } from "./welt.js";

const W = { baustellen: ["Bahnhof Muster", "Gleis Beispiel"], personen: ["Max Muster", "Beispiel Ben", "Anna Musterfrau"] };
const frag = (drole, t, w = welt()) => fragenStellen(schriftlich(t, W, drole), { drole, person: { name: "Muster Büro" } }, w);
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");
const id = (e) => e && e.frageStand && e.frageStand.id;
const mitSd = (sd) => { const w = welt(); return { ...w, data: { ...w.data, stammdaten: { ...w.data.stammdaten, ...sd } } }; };

describe("Alltag · Planung", () => {
  it("wie viele Leute, mit Tag und Ort : dieselbe Frage wie « Wer arbeitet »", () => {
    for (const [t, soll] of [["Wie viele Leute sind morgen auf Baustellen?", "Wer arbeitet morgen?"], ["Wie viele Leute arbeiten am Samstag?", "Wer arbeitet am Samstag?"], ["Wie viele Leute sind morgen in Bahnhof Muster?", "Wer arbeitet morgen auf Bahnhof Muster?"], ["Wie viele Leute sind auf Bahnhof Muster?", "Wer arbeitet auf Bahnhof Muster?"]]) expect(schriftlich(t, W, "chefin"), t).toBe(soll);
    expect(schriftlich("Wie viele Mitarbeiter haben wir?", W, "chefin")).toBe("⇢pers-f9 Wie viele Mitarbeiter haben wir?");
  });
  it("wer arbeitet nachts : die Nächte, nicht der Tag", () => { const e = frag("chefin", "Wer arbeitet diese Woche nachts?"); expect(id(e)).toBe("plan-f9"); expect(e.antwort.kopf).toContain("KW 51"); expect(text(e)).toContain("Beispiel Ben"); });
  it("die Schichten einer Person, mit der Zahl zuerst", () => { const e = frag("chefin", "Wie viele Schichten hat Max Muster diese Woche?"); expect(id(e)).toBe("plan-f13"); expect(e.antwort.kopf).toBe("KW 51 (14.12.2026 bis 20.12.2026): Max Muster hat 5 Schichten im Plan."); expect(e.antwort.zeilen).toHaveLength(5); });
  it("der Urlaub einer Person : nur sie, ab heute", () => { const e = frag("chefin", "Wann hat Beispiel Ben Urlaub?"); expect(id(e)).toBe("plan-f8"); expect(e.antwort.kopf).toBe("Beispiel Ben: 1 Abwesenheit ab heute, die nächste 21.12.2026."); expect(text(e)).not.toContain("Max Muster"); });
  it("wie viele sind im Urlaub : heute, und nie der Grund", () => { const e = frag("chefin", "Wie viele Leute sind im Urlaub?"); expect(id(e)).toBe("plan-f8"); expect(e.antwort.kopf).toContain("Mittwoch, 16.12.2026"); expect(text(e)).not.toMatch(/krank/i); expect(frag("chefin", "Wer ist über Silvester weg?").antwort.kopf).toContain("31.12.2026"); });
  it("Urlaubsanträge : der Schicht-Tausch zählt nicht mit", () => {
    const w = { ...welt(), antraege: [...welt().antraege, { id: "u9", typ: "urlaub", name: "Anna Musterfrau", maId: "m3", von: "2027-01-11", bis: "2027-01-12", status: "beantragt", createdAt: "2026-12-14T08:00:00Z" }] };
    expect(frag("chefin", "Welche Urlaubsanträge sind offen?", w).antwort.kopf).toBe("1 Urlaubsantrag wartet auf eine Entscheidung."); expect(frag("chefin", "Welche Anträge sind offen?", w).antwort.kopf).not.toContain("1 Antrag wartet");
  });
  it("welche Baustellen diese Woche : nur die der Woche", () => { const e = frag("chefin", "Welche Baustellen haben wir nächste Woche?"); expect(id(e)).toBe("plan-f11"); expect(e.antwort.kopf).toContain("KW 52"); expect(text(e)).not.toContain("Gleis Beispiel"); });
  it("niemand abwesend, nur ein Antrag : « Niemand », nie « 0 Personen »", () => { const w = { ...welt(), antraege: [{ id: "u8", typ: "urlaub", name: "Anna Musterfrau", maId: "m3", von: "2026-12-31", bis: "2027-01-02", status: "beantragt", createdAt: "2026-12-14T08:00:00Z" }] }; expect(frag("chefin", "Wer ist über Silvester weg?", w).antwort.kopf).toBe("Donnerstag, 31.12.2026: Niemand ist im ganzen Betrieb abwesend, 1 Antrag wartet noch auf Entscheidung."); });
  it("ein Name, den es nicht gibt : nie die Zahl von allen", () => { for (const t of ["Wie viele Schichten hat Karl Unbekannt im Dezember?", "Wann hat Karl Unbekannt Urlaub?", "Hat Karl Unbekannt alle Nachweise?", "Welches Material ist auf Nirgendwo Nord?"]) { const e = frag("chefin", t); expect(e.antwort.kopf, t).toMatch(/^„(Karl Unbekannt|Nirgendwo Nord)“(: Diese Person)? finde ich nicht\./); expect(e.antwort.zeilen, t).toEqual([]); } });
});

describe("Alltag · Kontakte", () => {
  it("plan-f14 : die Adresse, oder dass keine da ist ; die einer Person nie", () => {
    const w = mitSd({ baustellenAdr: { "Bahnhof Muster": "Musterweg 1, 00000 Musterstadt" } });
    expect(frag("einsatzleiter", "Welche Adresse hat Bahnhof Muster?", w).antwort.kopf).toBe("Bahnhof Muster: Musterweg 1, 00000 Musterstadt."); expect(frag("einsatzleiter", "Wie ist die Adresse von Gleis Beispiel?", w).antwort.kopf).toBe("Gleis Beispiel: Es ist keine Adresse eingetragen.");
    expect(frag("einsatzleiter", "Welche Adresse hat Max Muster?", w).antwort.kopf).not.toMatch(/straße|\d{5}/);
  });
  it("plan-f15 : aus dem Wochenplan, je Baustelle und je Kunde", () => {
    const w = welt(); for (const wo of w.data.weeks) for (const b of wo.blocks) for (const d of b.days) if (d && d.anr) d.ap = "Erfundene Bauleitung";
    for (const t of ["Wer ist der Ansprechpartner bei Muster AG?", "Wie erreiche ich Muster AG?", "Wer ist der Ansprechpartner auf Bahnhof Muster?"]) { const e = frag("einsatzleiter", t, w); expect(id(e), t).toBe("plan-f15"); expect(e.antwort.kopf, t).toContain("Erfundene Bauleitung"); }
    expect(frag("einsatzleiter", "Wer ist der Ansprechpartner bei Muster AG?").antwort.kopf).toContain("kein Ansprechpartner eingetragen");
  });
  it("Telefon und E-Mail : nur mit dem Recht auf die Stammdaten", () => {
    const w = welt(); w.data.stammdaten.mitarbeiter[0] = { ...w.data.stammdaten.mitarbeiter[0], tel: "0000 123", email: "max@muster.invalid" };
    const tel = frag("verwaltung", "Wie erreiche ich Max Muster?", w); expect(tel.antwort.kopf).toBe("Max Muster, Telefonnummer: 0000 123."); expect(tel.antwort.quelle).toContain("Stammdaten"); expect(frag("verwaltung", "Welche E-Mail hat Max Muster?", w).antwort.kopf).toContain("max@muster.invalid");
    const nein = frag("fuhrpark", "Wie erreiche ich Max Muster?", w); expect(nein.antwort.gemessen).toBe(false); expect(JSON.stringify(nein)).not.toMatch(/0000 123|muster\.invalid/);
  });
  it("pers-f13 : wer im Büro wofür da ist ; ein Mitarbeiter-Konto zählt nicht", () => {
    expect(frag("chefin", "Wer ist unser Einsatzleiter?").antwort.kopf).toBe("Einsatzleitung: Muster Planerin."); expect(frag("chefin", "Wen rufe ich für Fragen zum Lohn an?").antwort.kopf).toBe("Lohnbuchhaltung: Beispiel Lohn."); expect(frag("chefin", "Wer ist für das Material zuständig?").antwort.kopf).toContain("niemand mit Namen eingetragen");
    expect(text(frag("chefin", "Wer ist im Büro wofür zuständig?"))).not.toContain("Max Muster"); expect(frag("material", "Wer ist unser Einsatzleiter?").refus).toBeTruthy();
  });
});

describe("Alltag · Nachweise", () => {
  it("nicht einplanbar und alle Nachweise", () => { expect(id(frag("verwaltung", "Wer darf nicht eingeplant werden?"))).toBe("pers-f2"); expect(id(frag("verwaltung", "Wie viele Mitarbeiter sind nicht planbar?"))).toBe("pers-f2"); const e = frag("verwaltung", "Hat Beispiel Ben alle Nachweise?"); expect(id(e)).toBe("pers-f3"); expect(e.antwort.kopf).toContain("Beispiel Ben"); });
  it("planbar, aber ein Nachweis ist abgelaufen : Wily sagt beides", () => {
    const w = welt(), v = w.fragen.verwaltung, wert = { ...v.wert, dokumentTypen: [...v.wert.dokumentTypen, { id: "t9", name: "Erste Hilfe", kategorie: "pruefung", pflicht: false, warnungTage: [30] }], maDokumente: [...v.wert.maDokumente, { id: "d9", mitarbeiterId: "m3", typId: "t9", ablaufAm: "2026-12-04", createdAt: "2026-01-01" }] };
    const e = frag("verwaltung", "Hat Anna Musterfrau alle Nachweise?", { ...w, fragen: new Proxy(w.fragen, { get: (t, k) => (k === "verwaltung" ? { ...v, wert } : t[k]) }) }); expect(e.antwort.kopf).toBe("Anna Musterfrau ist planbar, es fehlt kein Pflicht-Nachweis. 1 Nachweis ist aber abgelaufen."); expect(text(e)).toContain("Erste Hilfe: abgelaufen am 04.12.2026");
  });
  it("pers-f12 : gültig und abgelaufen getrennt, nie ein Gesundheits-Nachweis", () => {
    const e = frag("verwaltung", "Wer hat einen Sipo-Schein?"); expect(id(e)).toBe("pers-f12"); expect(e.antwort.kopf).toBe("Sipo-Schein: 2 Personen haben einen gültigen Eintrag, 1 ist abgelaufen."); expect(text(e)).toContain("Beispiel Ben: abgelaufen am 01.12.2026");
    expect(frag("verwaltung", "Wer hat keinen Sipo-Schein?").antwort.kopf).toBe("Sipo-Schein: 1 Person hat keinen gültigen Eintrag."); expect(JSON.stringify(frag("verwaltung", "Wer hat einen Geheime-Schein?"))).not.toContain("GEHEIME-UNTERSUCHUNG");
    expect(frag("verwaltung", "Wer hat Erste Hilfe?").antwort.kopf).toBe("Erste Hilfe: Niemand hat einen gültigen Eintrag.");   // le cours finit le 18.12., pas encore
  });
});

describe("Alltag · Fuhrpark, Material, Unterkunft, Projekte", () => {
  it("Fahrzeuge unterwegs : heute ; ohne Führerschein : nicht die, die bald ablaufen", () => { const e = frag("fuhrpark", "Wie viele Fahrzeuge sind unterwegs?"); expect(id(e)).toBe("fz-f6"); expect(e.antwort.kopf).toContain("Mittwoch, 16.12.2026"); expect(frag("fuhrpark", "Wer hat keinen Führerschein?").antwort.kopf).toMatch(/^\d+ (Person hat|Personen haben) keinen gültigen Führerschein eingetragen\.$/); });
  it("mat-f10 und mat-f11 : die Zahl zuerst, und was davon überfällig ist", () => { expect(frag("material", "Wie viele Artikel haben wir im Lager?").antwort.kopf).toBe("3 Artikel sind angelegt."); for (const t of ["Was ist noch nicht zurückgegeben?", "Was ist gerade ausgegeben?"]) { const e = frag("material", t); expect(id(e), t).toBe("mat-f11"); expect(e.antwort.kopf, t).toBe("3 Positionen sind noch nicht zurück, 1 davon ist überfällig."); } });
  it("Material auf einer Baustelle : nur dort", () => { const e = frag("chefin", "Welches Material ist auf Bahnhof Muster?"); expect(id(e)).toBe("mat-f4"); expect(e.antwort.kopf).toContain("Bahnhof Muster"); });
  it("unt-f10 : die Summe im Monat ; ohne Verträge keine Zahl", () => {
    expect(frag("unterkunft", "Was kostet die Unterkunft diesen Monat?").antwort.kopf).toBe("Dezember 2026: 1.000,00 € für 1 Unterkunft.");
    const w = welt(), u = w.fragen.unterkunft, ohne = { ...w, fragen: new Proxy(w.fragen, { get: (t, k) => (k === "unterkunft" ? { ...u, wert: { ...u.wert, vertraege: null } } : t[k]) }) }; expect(frag("unterkunft", "Was kosten die Unterkünfte?", ohne).antwort.gemessen).toBe(false);
  });
  it("wer in einem Haus wohnt, und was diese Woche endet", () => {
    const e = frag("unterkunft", "Wer wohnt im Haus Muster?"); expect(id(e)).toBe("unt-f3"); expect(e.antwort.kopf).toBe("Haus Muster: 1 Person wohnt dort am 16.12.2026."); expect(e.antwort.zeilen[0].text).toBe("Max Muster");
    expect(frag("unterkunft", "Welche Buchungen enden diese Woche?").antwort.kopf).toMatch(/^KW 51 .*(endet|enden)\.$/);
  });
  it("pro-f3 und pro-f10 : das Projekt beim Namen, sonst die Rückfrage", () => {
    expect(frag("projektmanager", "Wie viele Stunden sind im Projekt Nirgendwo geleistet?").antwort.kopf).toContain("„Projekt Nirgendwo“ finde ich nicht"); expect(frag("projektmanager", "Welche Baustellen gehören zu Projekt Muster-Projekt?").antwort.kopf).toMatch(/^Zu Muster-Projekt (gehört|gehören|ist)/); expect(id(frag("projektmanager", "Zu welchem Projekt gehört Bahnhof Muster?"))).toBe("pro-f10");
  });
  it("eine nicht gelesene Quelle ist keine Null", () => { for (const [d, t, q] of [["material", "Wie viele Artikel haben wir im Lager?", "material"], ["material", "Was ist noch nicht zurückgegeben?", "material"], ["unterkunft", "Was kosten die Unterkünfte?", "unterkunft"], ["verwaltung", "Wer hat Erste Hilfe?", "verwaltung"], ["chefin", "Wer ist unser Einsatzleiter?", "bueroProfile"], ["fuhrpark", "Wer hat keinen Führerschein?", "fuhrpark"]]) { const e = frag(d, t, welt({ tot: [q] })); expect(e.antwort.gemessen, t).toBe(false); expect(e.antwort.kopf, t).toContain("nicht gelesen"); expect(e.antwort.kopf, t).not.toMatch(/\b0\b|kein|niemand/i); } });
});

describe("Alltag · eine Person", () => {
  const ad = (t, d = "chefin", w = welt()) => { const e = frag(d, t, w); return [id(e), e.antwort.kopf, text(e)]; };
  it("plan-f16 : wer am selben Tag auf derselben Baustelle ist", () => {
    const w = welt(); w.data.weeks[1].blocks[0].pers.push({ perDay: Array.from({ length: 7 }, (_, d) => (d < 5 ? { gemeldet: "Anna Musterfrau", maId: "m3", funktion: "SIPO" } : {})) });
    for (const t of ["Wer arbeitet mit Max Muster?", "Mit wem arbeitet Max Muster heute?"]) { const [i, k] = ad(t, "chefin", w); expect(i, t).toBe("plan-f16"); expect(k, t).toBe("Am Mittwoch, 16.12.2026: Max Muster arbeitet mit Anna Musterfrau."); }
    expect(ad("Wer arbeitet mit Max Muster?")[1]).toBe("Am Mittwoch, 16.12.2026: Max Muster ist dort allein eingeplant.");
  });
  it("plan-f17 : arbeitet, abwesend oder frei ; und die nächste Schicht ist die dieser Person", () => {
    expect(ad("Ist Max Muster morgen frei?")[1]).toBe("Max Muster arbeitet am Donnerstag, 17.12.2026."); expect(ad("Ist Anna Musterfrau morgen frei?")[1]).toBe("Anna Musterfrau ist am Donnerstag, 17.12.2026 frei: keine Schicht, keine Abwesenheit."); expect(ad("Ist Anna Musterfrau heute frei?")[1]).toBe("Anna Musterfrau ist am Mittwoch, 16.12.2026 abwesend.");   // selbst gemeldet
    const [i, k, t] = ad("Ist Beispiel Ben am 22.12. im Urlaub?"); expect(i).toBe("plan-f17"); expect(k).toBe("Beispiel Ben ist am Dienstag, 22.12.2026 abwesend."); expect(t).not.toMatch(/krank|GEHEIM/i);
    expect(ad("Ist Beispiel Ben heute im Urlaub?")[2]).toContain("Später abwesend: 21.12.2026 bis 23.12.2026"); expect(ad("Wann fängt Max Muster morgen an?")[2]).toContain("06:00–14:00");
    for (const q of ["Wann ist die nächste Schicht von Anna Musterfrau?", "Wann hat Anna Musterfrau die nächste Schicht?", "Wann arbeitet Anna Musterfrau wieder?"]) expect(ad(q)[1], q).toMatch(/^Anna Musterfrau: Die nächste Schicht ist am Montag, 21\.12\.2026, Bahnhof Muster/);
  });
  it("plan-f17 : ohne das Recht auf Abwesenheiten sagt Wily es, und nie « frei »", () => { const ohneA = welt({ tot: ["antraege"] }); const [, k, t] = ad("Ist Beispiel Ben am 22.12. im Urlaub?", "fuhrpark"); expect(k).toBe("Beispiel Ben hat am Dienstag, 22.12.2026 keine Schicht im Plan."); expect(t).toContain("siehst du mit deinem Profil nicht"); expect(t).not.toContain("23.12.2026"); expect(ad("Ist Anna Musterfrau heute frei?", "chefin", { ...ohneA, fragen: new Proxy(ohneA.fragen, { get: (t, k) => (k === "antraege" ? { wert: null } : t[k]) }) })[2]).toContain("nicht gelesen"); });
  it("ein Auto ist keine Person", () => expect(schriftlich("Ist der Bus 6 heute frei?", W, "chefin")).toBe("Ist der Bus 6 heute frei?"));
  it("pers-f15 : Eintritt, Geburtstag, Vertrag ; nur das Gefragte, nur mit den Stammdaten", () => {
    const w = welt(); w.data.stammdaten.mitarbeiter[0] = { ...w.data.stammdaten.mitarbeiter[0], eintritt: "2024-03-01", geburtstag: "1990-05-07", vertrag: "vollzeit_168" };
    expect(ad("Seit wann ist Max Muster bei uns?", "chefin", w)[1]).toBe("Max Muster ist seit 01.03.2024 bei uns."); const g = ad("Wann hat Max Muster Geburtstag?", "chefin", w); expect(g[1]).toBe("Max Muster hat am 07.05. Geburtstag."); expect(g[2]).not.toContain("1990");
    expect(ad("Welchen Vertrag hat Max Muster?", "chefin", w)[1]).toContain("Vollzeit"); expect(frag("fuhrpark", "Wann hat Max Muster Geburtstag?", w).refus).toBeTruthy();
  });
  it("pers-f16 : die nächsten Geburtstage, über den Jahreswechsel, ohne Jahr", () => {
    const w = welt(), M = w.data.stammdaten.mitarbeiter; M[0] = { ...M[0], geburtstag: "1990-01-05" }; M[1] = { ...M[1], geburtstag: "1991-12-20" }; const [i, k, t] = ad("Wer hat bald Geburtstag?", "chefin", w);
    expect(i).toBe("pers-f16"); expect(k).toBe("In den nächsten 30 Tagen: 2 Personen haben Geburtstag."); expect(t).toContain("Dienstag, 05.01.2027: Max Muster"); expect(t).not.toMatch(/199\d/); expect(ad("Wer hat heute Geburtstag?", "chefin", w)[1]).toBe("Mittwoch, 16.12.2026: Niemand hat Geburtstag."); expect(frag("chefin", "Wer hat Geburtstag?").antwort).toMatchObject({ leer: true, kopf: "Geburtstage kann ich nicht nennen: Bei niemandem ist einer eingetragen." });
  });
  it("wer im selben Haus wohnt", () => { const w = welt(), u = w.fragen.unterkunft, wert = { ...u.wert, liste: u.wert.liste.map((h) => (h.id === "u1" ? { ...h, belegungen: [...h.belegungen, { id: "b2", maId: "m2", name: "Beispiel Ben", von: "2026-12-07", bis: "" }] } : h)) }; expect(ad("Wer wohnt mit Max Muster zusammen?", "unterkunft", { ...w, fragen: new Proxy(w.fragen, { get: (t, k) => (k === "unterkunft" ? { ...u, wert } : t[k]) }) })[2]).toContain("Im selben Haus: Beispiel Ben"); });
});

describe("Alltag · zweite Runde", () => {
  const k = (t, d = "chefin", w = welt()) => { const e = frag(d, t, w); return [id(e), e.antwort.kopf]; };
  it("plan-f18 : gearbeitet heißt bis gestern", () => expect(k("Wer hat am meisten gearbeitet diesen Monat?")).toEqual(["plan-f18", expect.stringMatching(/^Dezember 2026 bis gestern: Max Muster hat am meisten, /)]));
  it("plan-f19 : Kunde und A-Nummer", () => { for (const t of ["Welche Nummer hat die Baustelle Bahnhof Muster?", "Wer ist der Kunde von Bahnhof Muster?"]) expect(k(t), t).toEqual(["plan-f19", "Bahnhof Muster: Kunde: Muster AG, A-Nummer: A-9001."]); });
  it("Absagen, offene Posten, zurück, Beginn", () => {
    expect(k("Wer hat abgesagt?")[0]).toBe("plan-f4"); expect(k("Wer hat abgesagt?")[1]).toMatch(/abgesagt/); expect(k("Wie viele Leute brauchen wir morgen noch?")).toEqual(["plan-f6", expect.stringContaining("Donnerstag, 17.12.2026: 1 Posten")]);
    expect(k("Wer kommt nächste Woche zurück?")).toEqual(["plan-f8", expect.stringMatching(/Personen? kom/)]); expect(k("Welche Baustelle beginnt diese Woche?")).toEqual(["plan-f11", expect.stringMatching(/: 1 Baustelle beginnt neu\.$/)]);
  });
  it("pers-f14 : wie viele Sipos ; und das Büro", () => { expect(k("Wie viele Sipos haben wir?")).toEqual(["pers-f14", expect.stringMatching(/2 Personen haben diese Funktion\.$/)]); expect(k("Wie viele Büro-Leute haben wir?")).toEqual(["pers-f13", "Im Büro sind 2 Personen mit Namen eingetragen."]); });
  it("pers-f14 : die Zuordnung der Verwaltung geht vor der Fiche", () => { const w = welt(), v = w.fragen.verwaltung, wert = { ...v.wert, maFunktionen: { m1: ["100 SI", "150 SA"], m2: [] } }; const e = frag("chefin", "Wie viele Sipos haben wir?", { ...w, fragen: new Proxy(w.fragen, { get: (t, n) => (n === "verwaltung" ? { ...v, wert } : t[n]) }) }); expect(e.antwort.zeilen.map((z) => z.text)).toEqual(["Anna Musterfrau", "Max Muster"]); expect(frag("chefin", "Wie viele Sipos haben wir?", welt({ tot: ["verwaltung"] })).antwort.gemessen).toBe(false); });
  it("Leute für einen Monat, Stunden einer Woche, der beste Kunde", () => { expect(k("Haben wir genug Leute für morgen?")).toEqual(["plan-f6", expect.stringContaining("17.12.2026: 1 Posten")]); expect(k("Haben wir genug Leute für Januar?")[1]).toContain("Januar 2027"); expect(k("Wie viele Stunden haben wir letzte Woche gearbeitet?", "statistiker")).toEqual(["plan-f11", expect.stringMatching(/^KW 50 .* h gearbeitet/)]); expect(k("Welcher Kunde bringt am meisten?", "statistiker")[0]).toBe("wi-f13"); });
  it("Fahrer, Unterkunft, Projekte", () => {
    expect(k("Wer darf den Bus fahren?")[0]).toBe("fz-f4"); expect(k("Welche Adresse hat das Haus Muster?", "unterkunft")).toEqual(["unt-f11", "Haus Muster: Musterweg 1, 12345 Musterstadt."]); expect(k("Welche Unterkunft ist am teuersten?", "unterkunft")[1]).toBe("Dezember 2026: Am teuersten ist Haus Muster, 1.000,00 €.");
    expect(k("Wann ist die nächste Miete fällig?", "unterkunft")[0]).toBe("unt-f9"); expect(k("Welches Projekt ist über dem Soll?", "projektmanager")[0]).toBe("pro-f3"); expect(k("Wer ist der Kunde von Projekt Muster-Projekt?", "projektmanager")).toEqual(["pro-f10", "Der Kunde von Muster-Projekt ist Muster AG."]);
  });
});

describe("Alltag · Mitarbeiter", () => {
  const ich = { drole: null, person: { name: "Max Muster", maId: "m1" } };
  const ma = (t, w = welt()) => { const e = fragenStellen(schriftlich(t, W, null), ich, { jetzt: w.jetzt, fragen: w.fragen, maWochen: w.data.weeks }); return [id(e), e.antwort.kopf, text(e)]; };
  it("ma-f17 : sein Team, wie auf seiner Karte", () => {
    const w = welt(); w.data.weeks[1].blocks[0].pers.push({ perDay: Array.from({ length: 7 }, (_, d) => (d < 5 ? { gemeldet: "Anna Musterfrau", maId: "m3", funktion: "SIPO" } : {})) });
    for (const t of ["Mit wem arbeite ich?", "Wer arbeitet heute mit mir?", "Wer ist heute in meinem Team?"]) expect(ma(t, w).slice(0, 2), t).toEqual(["ma-f17", "Heute arbeitest du mit Anna Musterfrau."]); expect(ma("Mit wem arbeite ich?")[1]).toBe("Heute bist du allein eingeplant.");
  });
  it("ma-f18, ma-f19 : sein Auto, sein nächster freier Tag", () => {
    expect(ma("Welches Auto habe ich?").slice(0, 2)).toEqual(["ma-f18", "Du hast das Auto MU-ST 1."]); const [i, k, t] = ma("Wann habe ich wieder frei?"); expect(i).toBe("ma-f19"); expect(k).toBe("Dein nächster freier Tag ist Freitag, 18.12.2026."); expect(t).toContain("Nachtschicht noch bis 06:00");
  });
  it("ma-f20 : Adresse und Ansprechpartner nur, wo seine Karte sie zeigt", () => {
    const w = welt(), b = w.data.weeks[1].blocks[0]; b.addr = "Musterweg 1"; b.days.forEach((d) => { if (d.anr) d.ap = "Erfundene Bauleitung"; });
    expect(ma("Wer ist mein Ansprechpartner?", w)[1]).toBe("Heute, Bahnhof Muster: Dein Ansprechpartner ist Erfundene Bauleitung."); expect(ma("Welche Adresse hat meine Baustelle?", w)[1]).toBe("Heute ist deine Baustelle Bahnhof Muster, Musterweg 1.");
    b.pers[0].perDay.forEach((p) => { if (p.funktion) p.funktion = "200 HELFER"; }); expect(ma("Welche Adresse hat meine Baustelle?", w)[2]).not.toMatch(/Musterweg|Erfundene/);
  });
  it("die Fragen über andere bleiben beim Büro", () => { for (const t of ["Ist Beispiel Ben morgen frei?", "Wann hat Beispiel Ben Geburtstag?", "Wie erreiche ich Beispiel Ben?"]) expect(schriftlich(t, W, null)).toBe(t); });
});
