// WILY IM ALLTAG (A5, 24.12.2026) : was man ein Telefon fragt, hat eine Antwort ; eine Frage über das Haus behält ihren Weg.
import { describe, it, expect, vi } from "vitest";
vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => true }));
import { alltag, offeneAntwort, vorFolge } from "../../modules/assistent/alltag1224.js"; import { wacheAusSatz } from "../../lib/assistent/wacheSatz.js"; import { ansichtenVon } from "../../lib/roles.js"; import { emptyBlock } from "../../lib/woche.js";

const JETZT = new Date("2026-12-24T19:30:00Z");   // Donnerstag, 20:30 in Berlin
const block = (t) => { const b = emptyBlock(); b.titles = Array(7).fill(t); return b; };
const welt = { data: { weeks: [{ tag: "21.12-27.12.26", monday: "2026-12-20T23:00:00.000Z", blocks: [block("Beispielhausen Bf"), block("Musterstadt Gbf"), block("Musterstadt Hbf")] }], stammdaten: { mitarbeiter: [], baustellenAdr: { "Beispielhausen Bf": "Musterweg 1, 00000 Beispielhausen" } } } };
const K = { drole: "chefin", person: { name: "Emil Leitung", maId: "m9" } };
const a = (q, kontext = K) => alltag(q, { welt, kontext, jetzt: JETZT }), t = (q) => { const r = a(q); return r && r.f ? r.f.saetze.map((s) => s.text).join(" ") : r && r.satz ? `=> ${r.satz}` : null; };
const l = (q) => a(q).f.gesten.map((g) => g.href);

it("« Ruf X an » : wer die Nummer sehen darf, ruft mit einem Tipp an", async () => {
  const { unterwegs } = await import("../../modules/assistent/unterwegs.js");
  const w = { data: { weeks: [], stammdaten: { mitarbeiter: [{ id: "m1", name: "Dario Beispiel", tel: "49170000001" }, { id: "m2", name: "Ida Fantasius" }] } } }, u = (q, drole) => unterwegs(q, { welt: w, kontext: { drole, person: K.person }, faden: [], jetzt: JETZT });
  const r = u("Ruf Dario Beispiel an", "chefin"); expect(r.f.gesten).toEqual([{ id: "anruf", art: "link", text: "Anrufen", href: "tel:+49170000001" }]); expect(r.f.vorschlaege[0].frage).toBe("Schick Dario Beispiel eine Nachricht");
  expect(u("Ruf Ida Fantasius an", "chefin").f.saetze[0].text).toMatch(/keine Nummer eingetragen/);
  for (const d of ["material", "fuhrpark"]) if (!(ansichtenVon(d) || []).includes("stamm")) expect(JSON.stringify(u("Ruf Dario Beispiel an", d)), d).not.toContain("49170000001");
});
describe("Wily im Alltag", () => {
  it.each([
    ["Wie spät ist es?", "Es ist 20:30 Uhr."], ["Hey Wily, wie viel Uhr ist es denn gerade?", "Es ist 20:30 Uhr."], ["Wieviel Uhr haben wir?", "Es ist 20:30 Uhr."],
    ["Welcher Tag ist heute?", "Heute ist Donnerstag, 24.12.2026. KW 52."], ["Den wievielten haben wir heute?", "Heute ist Donnerstag, 24.12.2026. KW 52."],
    ["Welches Datum ist nächsten Freitag?", "Freitag, 25.12.2026. KW 52. Das ist morgen."], ["Welcher Wochentag war der 1.12.2026?", "Dienstag, 01.12.2026. KW 49. Das war vor 23 Tagen."],
    ["Welche Kalenderwoche haben wir?", "Wir haben KW 52. 21.12.2026 bis 27.12.2026."], ["Welche KW ist nächste Woche?", "Nächste Woche ist KW 53. 28.12.2026 bis 03.01.2027."],
    ["Wann ist KW 3?", "KW 3: 18.01.2027 bis 24.01.2027."], ["Wann ist KW 53 2027?", "Das Jahr 2027 hat keine KW 53."],
    ["Wie viele Tage sind es noch bis Silvester?", "Noch 7 Tage. Donnerstag, 31.12.2026."], ["Wie lange ist es bis zum 1.1.2027?", "Noch 8 Tage. Freitag, 01.01.2027."],
    ["Wann ist Ostern?", "Sonntag, 28.03.2027. Das ist in 94 Tagen."], ["Wann ist nächstes Jahr Weihnachten?", "Samstag, 25.12.2027. Das ist in 366 Tagen."],
    ["Ist morgen ein Feiertag?", "Ja, Freitag, 25.12.2026: 1. Weihnachtstag."], ["Ist heute Feiertag?", "Nein, Donnerstag, 24.12.2026 ist kein Feiertag. Heiligabend ist kein gesetzlicher Feiertag."],
    ["Wann ist der nächste Feiertag?", "1. Weihnachtstag: Freitag, 25.12.2026. Das ist morgen."],
  ])("Tag und Uhr : %s", (q, soll) => { expect(t(q)).toBe(soll); });
  it.each([
    ["Wie viel ist 17 mal 23?", "Das macht 391."], ["Was ist 2 plus 3 mal 4?", "Das macht 14."], ["Was sind 19 Prozent von 1200?", "19 Prozent von 1.200 sind 228."], ["Wie viel ist 1.200,50 plus 19 Prozent?", "Das macht 1.428,595."],
    ["Rechne 100 geteilt durch 8", "Das macht 12,5."], ["Was ist 5 geteilt durch 0?", "Durch null lässt sich nicht teilen."], ["Was ist zwei mal drei?", "Das macht 6."], ["12*12", "Das macht 144."],
    ["Wie viele Stunden sind von 7 bis 15:30 Uhr mit 30 Minuten Pause?", "8 Stunden. 30 Minuten Pause sind schon abgezogen."], ["Wie viele Stunden sind es von 22 bis 6 Uhr?", "8 Stunden. Über Mitternacht gerechnet."], ["Wie viele Minuten sind 2,5 Stunden?", "150 Minuten."],
  ])("Rechnen : %s", (q, soll) => { expect(t(q)).toBe(soll); });
  it("Wecker und Timer werden ein Rappel, den Wily kennt", () => {
    expect(t("Stell einen Wecker auf 5 Uhr")).toBe("=> Erinnere mich um 5:00 Uhr: Wecker"); expect(t("Weck mich morgen um 4:30 Uhr")).toBe("=> Erinnere mich morgen um 4:30 Uhr: Wecker"); expect(t("Stell mir den Wecker morgen früh auf 5 Uhr 15")).toBe("=> Erinnere mich morgen um 5:15 Uhr: Wecker");
    expect(t("Stell einen Timer auf zehn Minuten")).toBe("=> Erinnere mich in 10 Minuten: Der Timer ist um (10 Minuten)"); expect(t("Erinnere mich in einer halben Stunde an den Anruf")).toBe("=> Erinnere mich in 30 Minuten an den Anruf"); expect(a("Erinnere mich in 10 Minuten an den Anruf")).toBeNull();
    expect(wacheAusSatz(a("Stell einen Timer auf 10 Minuten").satz, { jetzt: JETZT })).toEqual({ art: "zeit", text: "Der Timer ist um (10 Minuten)", am: "2026-12-24T19:40:00.000Z" });
    expect(wacheAusSatz(a("Stell einen Wecker auf 5 Uhr").satz, { jetzt: JETZT })).toEqual({ art: "zeit", text: "Wecker", am: "2026-12-25T04:00:00.000Z" }); expect(wacheAusSatz(a("Erinnere mich in einer Viertelstunde an den Anruf").satz, { jetzt: JETZT }).text).toBe("Denk an den Anruf");
  });
  it("eine Notiz : es fehlt nur die Uhrzeit, danach ist es ein Rappel", () => {
    const r = a("Merk dir, dass der Schlüssel im Büro liegt").f; expect(r.weiter).toBe("Erinnere mich: der Schlüssel im Büro liegt "); expect(r.saetze.at(-1).text).toMatch(/\?$/);
    expect(wacheAusSatz(`${r.weiter}morgen um 9 Uhr`, { jetzt: JETZT })).toMatchObject({ art: "zeit", am: "2026-12-25T08:00:00.000Z" }); for (const v of r.vorschlaege) expect(wacheAusSatz(v.frage, { jetzt: JETZT }).fehlt, v.frage).toBeUndefined(); expect(a("Merk dir das Wort Buddel für Bahnhof")).toBeNull();
  });
  it("nicht verstanden, Hilfe, Plan, Lage", () => {
    expect(t("Kannst du mir helfen?")).toBe("=> Was kannst du alles?"); expect(t("Ich verstehe das nicht")).toBe("=> Was kannst du alles?"); expect(alltag("Erklär mir das", { welt, kontext: K, jetzt: JETZT, faden: [{ f: { art: "antwort" } }] })).toEqual({ satz: "Warum?" });
    expect(t("Mach mir einen Plan für nächste Woche")).toBe("=> Füll die offenen Posten nächste Woche"); expect(t("Plane die nächste Woche")).toBe("=> Füll die offenen Posten nächste Woche"); expect(t("Was ist schief gelaufen?")).toBe("=> Welche Abweichungen sind offen?"); expect(t("Wie läuft die Firma?")).toBe("=> Wie ist die Lage?");
    expect(l("Such im Internet nach Warnwesten")).toEqual(["https://www.google.com/search?q=warnwesten"]);
  });
  it("nichts gefunden : ein Weg weiter ; ein Name aus der App geht nicht ins Internet", () => {
    const w = { data: { ...welt.data, stammdaten: { mitarbeiter: [{ id: "m1", name: "Dario Beispiel" }] } } }, o = (q) => offeneAntwort({ sprache: "de", art: "refus", saetze: [] }, q, { welt: w });
    expect(o("Wer ist der Bundeskanzler?").gesten[0].href).toContain("Bundeskanzler"); expect(o("Wer ist der Bundeskanzler?").saetze[0].text).not.toMatch(/kenne ich nicht/); for (const q of ["Wie groß ist Dario?", "Was denkt Beispielhausen Bf darüber?", "Wem gehört 0170123456?"]) expect(o(q).gesten, q).toEqual([]);
  });
  it("auf dem Telefon des Mitarbeiters : krank, verpasst, früher gehen, Rückruf, der Weg zur nächsten Schicht", () => {
    const MA = { person: { name: "Dario Beispiel", maId: "m1" } }, u = (q, w = welt, k = MA) => alltag(q, { welt: w, kontext: k, jetzt: JETZT });
    expect(u("Mir geht es nicht gut").f.vorschlaege[0].frage).toBe("Melde mich heute krank"); expect(u("Ich hab den Zug verpasst")).toEqual({ satz: "Schreib der Dispo: Ich hab den Zug verpasst und komme später" }); expect(u("Ich hab den Zug verpasst", welt, { ...K, ...MA, drole: "chefin" })).toBeNull();
    expect(u("Kann ich heute früher gehen?").f.vorschlaege[0]).toEqual({ text: "Ja, Büro fragen", frage: "Frag das Büro nach einem früheren Feierabend heute", sofort: true }); expect(u("Ruf die Dispo an").f.vorschlaege[0].frage).toBe("Schreib der Dispo: Bitte ruft mich zurück");
    expect(u("Mein Handy ist kaputt").f.vorschlaege[0].frage).toBe("Schreib der Dispo: Mein Handy ist kaputt"); expect(u("Ist morgen Arbeit?")).toEqual({ satz: "Arbeite ich morgen?" }); expect(u("Der Kunde ist nicht da")).toEqual({ satz: "Wer ist mein Ansprechpartner?" }); expect(u("Das Auto ist kaputt")).toBeNull();
    const b = emptyBlock(); b.titles = Array(7).fill("Beispielhausen Bf"); b.days = b.days.map((d) => ({ ...d, uhrzeit: "07:00-15:00", tp: "Parkplatz Süd" })); const z = { gemeldet: "Dario Beispiel", maId: "m1", funktion: "100 SI", abgerechnet: "", abMaId: "" }; b.pers = [{ perDay: Array(7).fill(z) }];
    const w = { data: { ...welt.data, weeks: [{ ...welt.data.weeks[0], blocks: [b] }] } }, r = u("Navigiere zu meiner Baustelle", w).f; expect(r.saetze.map((s) => s.text)).toEqual(["Beispielhausen Bf, Freitag, 25.12.2026 um 07:00 Uhr.", "Treffpunkt: Parkplatz Süd"]); expect(r.gesten[0].href).toContain("destination=Parkplatz"); expect(u("Navigiere zu meiner Baustelle").f.saetze[0].text).toMatch(/keine kommende Schicht/);
  });
  it("anders gesagt : Vorlesen, Anzeige, Mahnung, Geld, Vormonat, Eintragen, Termin", () => {
    const w = { data: { ...welt.data, stammdaten: { mitarbeiter: [{ id: "m1", name: "Dario Beispiel" }] } } }, u = (q, faden = []) => alltag(q, { welt: w, kontext: K, jetzt: JETZT, faden });
    expect(u("Lies mir das vor", [{ f: { art: "antwort" } }])).toEqual({ vorlesen: true }); expect(u("Lies mir das vor").f.saetze[0].text).toMatch(/noch keine Antwort/); expect(vorFolge("Lies mir das vor")).toBe(true); expect(vorFolge("Erklär mir das")).toBe(true); for (const q of ["Und morgen?", "Lies mir meine Nachrichten vor", "Sag Dario Beispiel Bescheid", "Warum?"]) expect(vorFolge(q), q).toBe(false);
    expect(u("Schalte den Dunkelmodus ein")).toEqual({ anzeige: "dunkel" }); expect(u("Schalte den Dunkelmodus aus")).toEqual({ anzeige: "hell" }); expect(u("Mach es hell")).toEqual({ anzeige: "hell" }); expect(u("Mach die Schrift größer")).toEqual({ anzeige: "groesser" });
    expect(u("Mahne die offenen Rechnungen an").satz).toBe("Weise der Verwaltung eine Aufgabe zu: Überfällige Rechnungen beim Kunden anmahnen, bis 27.12.2026"); expect(u("Mahne Rechnung UE-1 an").satz).toContain("Rechnung UE-1 beim Kunden"); expect(u("Wie viel Geld bekommen wir noch?")).toEqual({ satz: "Welche Rechnungen sind offen?" });
    expect(u("Zeig mir die Kosten von letztem Monat")).toEqual({ satz: "Zeig mir die Kosten im November 2026" }); expect(u("Wie war der Lohn im Vormonat?").satz).toBe("Wie war der Lohn im November 2026?");
    expect(u("Trag Dario Beispiel für Montag in Beispielhausen Bf ein")).toEqual({ satz: "Plane Dario Beispiel am 28.12.2026 in Beispielhausen Bf ein" }); expect(u("Trag Dario Beispiel am Montag krank ein")).toBeNull();
    const m = u("Mach einen Termin mit Dario Beispiel am Montag um 10 Uhr").f.vorschlaege.map((v) => v.frage); expect(m[0]).toBe("Schick Dario Beispiel eine Nachricht: Können wir uns am Montag um 10 Uhr treffen? Bitte antworte kurz."); expect(wacheAusSatz(m[1], { jetzt: JETZT })).toMatchObject({ art: "zeit", am: "2026-12-28T09:00:00.000Z" }); expect(u("Mach einen Termin mit Dario Beispiel").f.weiter).toBe("Mach einen Termin mit Dario Beispiel ");
  });
  it("die Route : Adresse der Baustelle, sonst der Name ; zwei gleiche Namen werden gefragt", () => {
    expect(t("Navigiere nach Beispielhausen Bf")).toBe("Beispielhausen Bf: Musterweg 1, 00000 Beispielhausen."); expect(l("Bring mich nach Beispielhausen")[0]).toBe("https://www.google.com/maps/dir/?api=1&destination=Musterweg%201%2C%2000000%20Beispielhausen");
    expect(a("Navigiere nach Musterstadt").f.vorschlaege.map((v) => v.text).sort()).toEqual(["Musterstadt Gbf", "Musterstadt Hbf"]); expect(t("Navigiere nach Musterstadt Gbf")).toContain("keine Adresse eingetragen");
    expect(l("Wo ist die nächste Tankstelle?")[0]).toContain("query=Tankstelle"); expect(l("Wie ist der Verkehr auf der A3?")[0]).toContain("layer=traffic"); expect(l("Wie wird das Wetter morgen?")).toEqual(["https://www.dwd.de/"]);
  });
  it("Wily selbst", () => {
    expect(t("Wie heißt du?")).toBe("Ich heiße Wily. Ich bin der Assistent in deiner App."); expect(t("Bist du ein Mensch?")).toMatch(/^Nein, ich bin ein Programm/); expect(t("Bist du ein Roboter?")).toMatch(/^Ja/); expect(t("Erzähl mir einen Witz")).toBeTruthy(); expect(t("Was ist ein Sicherungsposten?")).toMatch(/Zügen/); expect(t("Was ist ein Tankbeleg?")).toBeNull();
  });
  it("der Tag im Büro ; auf dem Telefon bleibt der Weg des Mitarbeiters", () => { for (const q of ["Was ist heute wichtig?", "Was steht heute in meinem Kalender?", "Wie sieht mein Tag aus?"]) { expect(t(q), q).toBe("=> Was muss ich heute tun?"); expect(a(q, { person: K.person }), q).toBeNull(); } });
  it("eine Frage oder ein Auftrag über das Haus geht nie hier durch", () => {
    for (const q of ["Wer arbeitet morgen?", "Wann ist Schichtende?", "Wie viele Stunden sind offen?", "Wie viele Stunden hat Dario Beispiel?", "Wann ist die nächste Prüfung?", "Welche Schichten sind in KW 52?", "Wie viele Leute sind morgen da?", "Fahr Max Muster morgen nach Hanau", "Bring das Material nach Hanau", "Bring mich in die nächste Schicht",
      "Such eine Unterkunft in der Nähe", "Such ein Hotel für Max Muster", "Wo ist das Fahrzeug?", "Mach den Plan fertig", "Zieh Max Muster 50 Euro ab", "Wie viel ist offen?", "Was macht Max Muster?", "Wie viel kostet die Unterkunft?", "Wie komme ich zu meiner Baustelle?", "Erinnere Max Muster an die Bestätigung", "Wann ist Max Muster im Urlaub?", "Ist morgen jemand krank?", "Setz den Treffpunkt auf 5 Uhr"]) expect(a(q), q).toBeNull();
  });
});
it("Austritt, Plan als PDF, Einstellungen, Übersetzen, eine Nummer, Allgemeinwissen", () => {
  const w = { data: { ...welt.data, stammdaten: { mitarbeiter: [{ id: "m1", name: "Dario Beispiel", tel: "49170000001" }] } } }, u = (q, drole = "chefin") => alltag(q, { welt: w, kontext: { drole, person: K.person }, jetzt: JETZT });
  for (const q of ["Kündige Dario Beispiel", "Dario Beispiel hat gekündigt", "Dario Beispiel verlässt uns"]) expect(u(q), q).toEqual({ satz: "Entferne den Mitarbeiter Dario Beispiel" });
  const g = u("Dario Beispiel verlässt uns zum 31.01.2027").f; expect(g.saetze[0].text).toBe("Dario Beispiel geht zum 31.01.2027."); expect(g.vorschlaege[0].frage).toBe("Weise der Verwaltung eine Aufgabe zu: Austritt von Dario Beispiel zum 31.01.2027 vorbereiten, bis 31.01.2027");
  expect(u("Kündige den Vertrag von Pension Linde zum 31.01.2027")).toBeNull();
  for (const q of ["Exportiere den Wochenplan als PDF", "Druck den Wochenplan", "Wochenplan drucken", "Drucke mir den Plan von dieser Woche aus"]) { const x = u(q); expect(x && x.f && x.f.saetze[0].text, q).toBe("Der Wochenplan KW 52 ist bereit."); expect(x.f.gesten[0]).toMatchObject({ id: "plan-pdf", art: "tun" }); }
  expect(u("Druck den Wochenplan für nächste Woche").f.saetze[0].text).toBe("Der Wochenplan für KW 53 ist nicht angelegt.");
  expect(u("Öffne die Einstellungen").f.vorschlaege.map((v) => v.text)).toContain("Dunkel");
  expect(u("Übersetze Guten Morgen auf Polnisch")).toEqual({ satz: "Übersetze auf Polnisch: Guten Morgen" }); expect(u("Was heißt Guten Morgen auf Polnisch?")).toEqual({ satz: "Übersetze auf Polnisch: Guten Morgen" }); expect(u("Übersetze für Dario Beispiel: Treffpunkt ist um 6 Uhr auf Polnisch")).toBeNull();
  expect(u("Wem gehört die Nummer 0170 000001?").f.saetze[0].text).toBe("Die Nummer gehört Dario Beispiel."); for (const d of ["material", "fuhrpark"]) if (!(ansichtenVon(d) || []).includes("stamm")) expect(JSON.stringify(u("Wem gehört die Nummer 0170 000001?", d)), d).not.toContain("Dario");
  expect(u("Wie viele Einwohner hat Berlin?").f.gesten[0].href).toContain("Einwohner"); expect(u("Wer hat gestern gearbeitet?")).toBeNull();
});
