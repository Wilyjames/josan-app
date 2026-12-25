// WILY (A5, 25.12.2026) : kurze Aufträge aus der Prüfung von Z0, vor allem Teamleitung und Einsatzleitung ; dazu die zwei neuen Türen « wieder gesund » und « länger krank » auf einem Speicher im Test. Erfundene Namen.
import { it, describe, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo, sSet, sGet } = await import("../../lib/storage.js");
const { packWeek } = await import("../../lib/woche.js"); const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../../modules/assistent/handelnBuero.js");
const { kurzAuftrag } = await import("../../modules/assistent/kurzAuftrag1225.js"); const { unterwegs } = await import("../../modules/assistent/unterwegs.js");
const { auftragWeiter, abteilungFuer, mitWeg } = await import("../../modules/assistent/auftragWeiter1225.js");
const { tuevBisIm } = await import("../../modules/assistent/voll1224/rsFuhrparkMehr.js"); const { zeitIm } = await import("../../modules/assistent/voll1224/geldStundenA5.js");
const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../lib/assistent/auftragLauf.js"); const { notificationsRepository } = await import("../../modules/notifications/repository.js");
const { gewacht } = await import("../../modules/assistent/voll1224/kartenWache.js");

const NAMEN = ["Sverre Morgental", "Joris Fernbach", "Bruno Probst-Probe", "Dario Beispiel", "Enno Sandmark", "Alba Testmann", "Piet Entwurf", "Arvid Brachfeld", "Cleo Musterfeld", "Linus Tannreich"];
const MA = NAMEN.map((name, i) => ({ id: `m${i}`, name, eintritt: "2020-05-02" })), id = (n) => (MA.find((m) => m.name.startsWith(n)) || {}).id, t7 = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const WOCHE = { tag: "28.12-03.01.27", monday: "2026-12-28", blocks: [{ titles: t7((d) => (d < 2 ? "Testdorf BÜ" : "")), days: t7((d) => (d < 2 ? { uhrzeit: "06:00-14:00", anr: "A-1" } : {})), pers: [{ perDay: t7((d) => (d < 2 ? { gemeldet: "Joris Fernbach", maId: id("Joris"), funktion: "SI" } : {})) }] }] };
const WELT = { wissen: {}, file: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [] }, weeks: [WOCHE] } }, JETZT = new Date("2026-12-24T09:00:00Z");
const P = (drole) => ({ drole, person: { name: "Vera Büro" } }), akteur = (k) => ({ name: k.person.name, rolle: k.drole });
const kurz = (q, drole = "teamleiter") => kurzAuftrag(q, { welt: WELT, kontext: P(drole), jetzt: JETZT });
const satzVon = (q, k) => { const u = unterwegs(q, { welt: WELT, kontext: k, faden: [], jetzt: JETZT, ordre: (s) => !!bueroBefehl(s, { welt: WELT, kontext: k, jetzt: JETZT }) }); return u && u.satz ? u.satz : q; };
const sag = async (q, drole) => { const k = P(drole); setVerlaufAkteur({ name: k.person.name, drole }); const s = satzVon(q, k), b = bueroBefehl(s, { welt: WELT, kontext: k, jetzt: JETZT }); return gewacht([s, s === q ? null : q], b && b.buero ? await bueroLesen(b, { welt: WELT, kontext: k, jetzt: JETZT }) : b, { welt: WELT, jetzt: JETZT }); };
const T = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} }), ja = (b, k) => auftragAusfuehren(b.auftrag, { akteur: akteur(k), tueren: T(), speicher: null, frage: "x" }), zurueck = (l, k) => rueckgaengigAusfuehren(l, { akteur: akteur(k), tueren: T() });
const KRANK = (n, von, bis) => ({ id: `k-${n}`, typ: "krank", name: NAMEN.find((x) => x.startsWith(n)), maId: id(n), von, bis, status: "genehmigt", erstellt: "2026-12-20T08:00:00Z" });
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an", "smart.staffelstab_lage": "ein" });
  await sSet("app:stammdaten", { mitarbeiter: MA, kunden: [] }); await sSet("state:msgs", []); await sSet("plan:index", [WOCHE.tag]); await sSet(`plan:week:${WOCHE.tag}`, packWeek(WOCHE));
  await sSet("state:antraege", [KRANK("Joris", "2026-12-22", "2026-12-30"), KRANK("Piet", "2026-12-14", "2026-12-18")]); vi.restoreAllMocks(); vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => n);
});
const antraege = async () => ((await sGet("state:antraege", [])) || []).filter((a) => a && !a.deletedAt);

describe("der kurze Satz wird der ganze", () => {
  for (const [q, soll, drole] of [
    ["Erinnere alle, dass sie bis Sonntag ihre Stunden eintragen.", "Schick allen eine Nachricht: Bitte bis Sonntag deine Stunden eintragen", "einsatzleiter"],
    ["allen frohe weihnachten schicken von mir", "Schick allen eine Nachricht: Frohe Weihnachten", "chefin"],
    ["bitte allen sagen heut nacht ab 23 uhr is die app kurz weg", "Schick allen eine Nachricht: Heute Nacht ab 23 Uhr ist die App kurz weg", "master"],
    ["sag allen dass morgen das büro zu ist", "Schick allen eine Nachricht: Morgen ist das Büro zu", "einsatzleiter"],
    ["plan raus an alle für kw 53", "Schick den Plan für KW 53 an alle", "einsatzleiter"],
    ["joris is wieder gesund ab morgen", "Beende die Krankmeldung von Joris Fernbach, gesund ab morgen"],
    ["Leg das Attest von Dario in seine Akte und verlänger ihn bis Silvester.", "Verlängere die Krankmeldung von Dario Beispiel bis 31.12."],
    ["cleo is krank bis freitag, krankenschein kommt noch", "Melde Cleo Musterfeld krank bis Freitag: Krankenschein kommt noch", "unterkunft"],
    ["urlaub arvid doch nich, zieh den wieder zurück, is mit ihm besprochen", "Storniere den Urlaub von Arvid Brachfeld: Mit ihm besprochen"],
    ["enno zwei tage abfeiern 29 und 30", "Weise der Einsatzleitung eine Aufgabe zu: Enno Sandmark vom 29.12. bis 30.12. frei geben, Überstunden abfeiern, bis 30.12."],
    ["enno zwei tage abfeiern 29 und 30", "Nimm Enno Sandmark vom 29.12. bis 30.12. aus dem Plan. Dann weise der Lohnbuchhaltung eine Aufgabe zu: Freizeitausgleich für Enno Sandmark vom 29.12. bis 30.12. vom Stundenkonto nehmen, bis 30.12.", "einsatzleiter"],
    ["allen frohe weihnachten schicken von mir, kurz und nett", "Schick allen eine Nachricht: Frohe Weihnachten", "chefin"],
    ["schreib allen es wird glatt morgen, spikes an die schuhe", "Schick allen eine Nachricht: Es wird glatt morgen, Spikes an die Schuhe", "qm"],
    ["neuer mann fängt am 4. an, tilo beispiel, sipo, leg den an", "Lege einen neuen Mitarbeiter an: Tilo Beispiel, Eintritt 04.01., Funktion SI"],
    ["pension probe kündigen zum 31.1. wird zu teuer", "Kündige die Pension Probe zum 31.1.", "chefin"],
    ["pack die abrechnungen november in die freigabe raus, passt alles", "Gib alle Löhne im November frei", "chefin"],
    ["mach ma 20 handlampen klar beim lieferanten", "Bestell 20 Handlampen", "master"],
    ["Melde einen Schaden am Bus 6: Außenspiegel rechts abgebrochen, passiert heute Mittag.", "Panne am Bus 6: Außenspiegel rechts abgebrochen, passiert heute Mittag", "fuhrpark"],
    ["kastenwagen 1 tüv is durch, bis 12/2028", "Trag beim Kastenwagen 1 den neuen TÜV ein, gültig bis 12/2028", "fuhrpark"],
    ["Nimm Dario als Fahrer vom Bus 6 raus und setz Enno rein.", "Nimm Dario Beispiel das Fahrzeug Bus 6 weg. Dann weise Enno Sandmark das Fahrzeug Bus 6 zu", "fuhrpark"],
    ["kombi 4 ölwarnlampe an, sag dem büro bescheid", "Panne am Kombi 4: Ölwarnlampe an", "fuhrpark"],
    ["mach nen termin inventur 8. januar mit dario und enno", "Weise der Materialwirtschaft eine Aufgabe zu: Termin Inventur mit Dario Beispiel und Enno Sandmark, bis 08.01.", "material"],
    ["erinner mich am 30. dass ich die tankabrechnung fertig mach", "Erinnere mich am 30.12. um 8 Uhr: Die Tankabrechnung fertig machen", "kraftstoff"],
    ["weis den ln testdorf zurück, da fehlt der posten von der nachtschicht", "Gib den Leistungsnachweis von Testdorf BÜ zurück: Da fehlt der Posten von der Nachtschicht", "lnb"],
    ["fwd hat heute 4200 überwiesen, buch das", "Rechnung von Fwd ist heute bezahlt", "lnb"],
    ["cleo und piet tauschen, cleo fährt, piet sitzt daneben", "Setze Cleo Musterfeld als Fahrer ein", "fuhrpark"],
    ["frag die buchhaltung ob im november noch rechnungen fehlen", "Frag die Verwaltung: Könnt ihr mir bitte sagen, ob im November noch Rechnungen fehlen?", "statistiker"],
    ["Setze den Mangel mit der Warnleuchte in Testdorf auf erledigt.", "Melde die Maßnahme in Testdorf BÜ erledigt", "qm"],
    ["stell den mangel testdorf wieder auf offen der is gar nich behoben", "Öffne die Abweichung in Testdorf BÜ wieder: Der Mangel ist nicht behoben", "qm"],
    ["kontrolle testdorf heute war alles ok, nur doku fehlte, trags ein", "Erfasse eine Abweichung zu Testdorf BÜ: Kontrolle heute in Ordnung, nur Dokumentation fehlte", "qm"],
    ["Leg das Audit für den 9. Februar an und setz Alba und mich als Teilnehmer ein.", "Erinnere mich am 09.02. um 8 Uhr: Audit. Dann schick Alba Testmann eine Nachricht: Am 09.02. ist das Audit, du bist dabei.", "qm"],
    ["Frag Joris, warum er zweimal am selben Tag getankt hat.", "Schick Joris Fernbach eine Nachricht: Warum hast du zweimal am selben Tag getankt?", "kraftstoff"],
    ["bin krank meld mich ab für montag", "Frag die Verwaltung: Ich bin krank. Könnt ihr mich für Montag abwesend eintragen?", "kraftstoff"],
    ["mangel aufnehmen testdorf, absperrgitter steht nicht fest", "Erfasse eine Abweichung zu Testdorf BÜ: Absperrgitter steht nicht fest", "qm"],
    ["Trag für Cleo am 5. Januar einen Arzttermin ein, nur vormittags.", "Weise der Teamleitung eine Aufgabe zu: Arzttermin von Cleo Musterfeld, nur vormittags, bis 05.01."],
    ["g25 termin alba 12.1. um 9 rein", "Weise der Teamleitung eine Aufgabe zu: Termin G25-Untersuchung von Alba Testmann, 9 Uhr, bis 12.1."],
    ["schieb die aufgabe mit der inventur auf den 8.", "Verschieb die Aufgabe Inventur auf den 08.01."],
    ["neuer mann fängt am 4. an, tilo vorlage, sipo, leg den an", "Lege einen neuen Mitarbeiter an: Tilo Vorlage, Eintritt 04.01., Funktion SI"],
    ["alba is umgezogen, probeweg 12 in modellingen, änder das ma", "Ändere die Adresse von Alba Testmann: Probeweg 12 in Modellingen"],
    ["Melde Arvid und Bruno zur Schulung am 14. Januar an.", "Lege am 14.01. eine Schulung für Arvid Brachfeld an. Dann lege am 14.01. eine Schulung für Bruno Probst-Probe an"],
    ["linus seine 8 stunden von gestern fehlen, mach die rein", "Korrigiere die Arbeitszeit von Linus Tannreich gestern: 8 Stunden"],
    ["joris war heut bis 18 uhr da nich bis 16, korrigier das", "Korrigiere die Arbeitszeit von Joris Fernbach heute: bis 18:00 Uhr", "einsatzleiter"],
    ["piet fährt beim bruno mit ab montag", "Nimm Piet Entwurf am Montag in die Fahrgemeinschaft von Bruno Probst-Probe", "einsatzleiter"],
    ["15 gitter nach testdorf", "Gib 15 Gitter an Testdorf BÜ aus", "einsatzleiter"],
    ["Schick den Bagger zurück, den braucht keiner mehr.", "Das Mietgerät Bagger ist zurück"],
    ["druck mir ma die abwesenheiten vom januar aus", "Wer ist im Januar abwesend, als PDF?"],
    ["kratzer am kombi 4 hinten rechts, nimm das auf", "Panne am Kombi 4: Kratzer hinten rechts", "fuhrpark"],
  ]) it(q, () => expect(kurz(q, drole)).toBe(soll));
  for (const q of ["Wer ist im Januar krank?", "ist joris wieder gesund", "Schick allen eine Nachricht: Der Plan geht raus an alle", "Plane Cleo morgen in Testdorf ein", "hat alba eine neue adresse", "3 leute nach testdorf", "3 leuchten in testdorf geklaut worden, trag das ein", "Verlängere die Unterkunft von Dario bis 31.12."]) it(`bleibt, wie er ist : ${q}`, () => expect(kurz(q)).toBeNull());
  it("der Mitarbeiter bekommt diese Sätze nie umgeschrieben", () => expect(kurzAuftrag("joris is wieder gesund ab morgen", { welt: WELT, kontext: {}, jetzt: JETZT })).toBeNull());
});

describe("wieder gesund, länger krank", () => {
  it("ohne das Recht geht es an die Einsatzleitung, ohne Angaben aus der Krankmeldung", async () => { const b = await sag("joris is wieder gesund ab morgen", "teamleiter"); expect(JSON.stringify(b)).toMatch(/Beende die Krankmeldung von Joris Fernbach|Krank gemeldet/u); });
  it("früher gesund : die alte Meldung ist storniert, die neue endet am letzten kranken Tag ; zurück stellt sie wieder her", async () => {
    const k = P("chefin"), b = await sag("joris is wieder gesund ab morgen", "chefin"); expect(b.blockiert, JSON.stringify(b.pruefungen)).toBeFalsy(); expect(b.entwurf.zeilen).toContainEqual(["Krank bleibt", "22.12.2026 bis 24.12.2026"]);
    const l = await ja(b, k); expect(l.stand || l.ok, JSON.stringify(l)).toBeTruthy(); let a = await antraege(); expect(a.find((x) => x.id === "k-Joris").status).toBe("storniert"); const neu = a.find((x) => x.typ === "krank" && x.maId === id("Joris") && x.status === "genehmigt"); expect([neu.von, neu.bis]).toEqual(["2026-12-22", "2026-12-24"]);
    await zurueck(l, k); a = await antraege(); expect(a.find((x) => x.id === "k-Joris").status).toBe("genehmigt"); expect(a.filter((x) => x.maId === id("Joris") && x.status === "genehmigt")).toHaveLength(1);
  });
  it("länger krank : nur die Tage danach kommen dazu ; zurück nimmt nur sie weg", async () => {
    const k = P("chefin"), b = await sag("verlänger die krankmeldung von piet bis silvester", "chefin"); expect(b.entwurf.zeilen).toContainEqual(["Dazu kommt", "19.12.2026 bis 31.12.2026"]);
    const l = await ja(b, k); expect((await antraege()).filter((x) => x.maId === id("Piet") && x.status === "genehmigt").map((x) => x.bis).sort()).toEqual(["2026-12-18", "2026-12-31"]);
    await zurueck(l, k); expect((await antraege()).filter((x) => x.maId === id("Piet") && x.status === "genehmigt").map((x) => x.bis)).toEqual(["2026-12-18"]);
  });
  it("keine Krankmeldung : das steht da, nichts geschieht", async () => { const b = await sag("alba ist wieder gesund", "chefin"); expect(b.blockiert).toBe(true); expect(b.pruefungen.at(-1).text).toMatch(/gerade keine Krankmeldung/u); });
});

describe("Daten, die richtig gelesen werden", () => {
  it("TÜV bis Dezember 2028 ist der letzte Tag des Monats", () => { expect(tuevBisIm("neuer TÜV, gültig bis Dezember 2028", JETZT)).toBe("2028-12-31"); expect(tuevBisIm("tüv bis 14.3.28", JETZT)).toBe("2028-03-14"); expect(tuevBisIm("tüv bis 02/2028", JETZT)).toBe("2028-02-29"); expect(tuevBisIm("tüv bis 31.02.2028", JETZT)).toBeNull(); });
  it("« bis 18 Uhr » ändert nur das Ende", () => { expect(zeitIm("Korrigiere die Arbeitszeit von Joris heute: bis 18:00 Uhr")).toEqual({ ende: "18:00" }); expect(zeitIm("von 7:00 bis 17:30 Uhr")).toMatchObject({ von: "07:00", bis: "17:30" }); });
  it("eine Weitergabe behält den Punkt des Datums", async () => { const b = await sag("Genehmige Linus den Urlaub vom 11. bis 15. Januar.", "teamleiter"); expect(b.antwort).toBeFalsy(); expect(JSON.stringify(b.entwurf.zeilen)).toMatch(/15\.01\."/u); });
});

describe("kein Auftrag geht verloren", () => {
  const w = (q, drole, e = { auftragOffen: true }) => auftragWeiter(q, e, null, { kontext: P(drole), jetzt: JETZT }), kopf = (f) => f.saetze[0].text;
  it("nennt die Abteilung und bietet zwei Wege an", () => { const f = w("Bestell für Bruno Sicherheitsschuhe in 44.", "teamleiter"); expect(kopf(f)).toBe("Das ist ein Auftrag für die Verwaltung."); expect(f.vorschlaege.map((c) => c.text)).toEqual(["Ja, an die Verwaltung", "Als Aufgabe für mich"]); expect(f.vorschlaege[0].frage).toBe("Weise der Verwaltung eine Aufgabe zu: Bestell für Bruno Sicherheitsschuhe in 44, bis 26.12.2026"); expect(JSON.stringify(f)).toMatch(/noch nichts geändert/u); });
  it("QM fragt, es weist keine Aufgaben zu", () => expect(w("mach die abrechnung von linus neu", "qm").vorschlaege[0].frage).toMatch(/^Frag die Lohnbuchhaltung:/u));
  it("in der eigenen Abteilung wird es die eigene Aufgabe", () => expect(w("kratzer am kombi 4 hinten rechts, nimm das auf", "fuhrpark").vorschlaege.map((c) => c.text)).toEqual(["Ja, als Aufgabe aufschreiben"]));
  it("wer es macht : Kleidung die Verwaltung, der Bagger die Materialwirtschaft", () => { for (const [q, d] of [["Bestell für Linus eine Warnjacke in XL.", "verwaltung"], ["melde den bagger ab, holt der vermieter montag", "material"], ["storno die leuchtenbestellung von gestern", "material"], ["Verlängere den Mietvertrag der Wohnung", "unterkunft"], ["Die Tankkarte sperren", "kraftstoff"]]) expect(abteilungFuer(q), q).toBe(d); });
  it("« Da bin ich nicht sicher » hat einen Weg ; jede andere Antwort bleibt", () => { const f = { saetze: [{ text: "Da bin ich nicht sicher. Es ist nichts passiert.", kopf: true }] }, k = { kontext: P("material"), jetzt: JETZT }; expect(mitWeg("Gib die Bestellung von Bruno frei, aber nur bis 500 Euro.", f, k).vorschlaege.length).toBeGreaterThan(0); const g = { saetze: [{ text: "Morgen arbeiten 3 Personen.", kopf: true }] }; expect(mitWeg("Wer arbeitet morgen?", g, k)).toBe(g); });
  it("eine Frage und ein Nein vom Recht bleiben, wie sie sind", () => { expect(w("Wer hat Winterschuhe?", "teamleiter")).toBeNull(); expect(w("Ändere den Lohn von Enno", "teamleiter", { refus: { code: "recht" } })).toBeNull(); });
  it("jede Weitergabe ist eine Karte, die der Auftrag « Aufgabe » liest", async () => { for (const d of ["verwaltung", "chefin", "master", "lohn", "teamleiter", "einsatzleiter", "fuhrpark", "kraftstoff", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "statistiker"]) for (const c of w("Bestell für Bruno Sicherheitsschuhe in 44.", d).vorschlaege) { const b = await sag(c.frage, d); expect(b && !b.blockiert && b.titel, `${d}: ${c.frage} ${JSON.stringify(b && (b.antwort || b.pruefungen))}`).toBe("Aufgabe zuweisen"); } });
  it("die Abteilung zum Satz", () => { for (const [s, a] of [["kastenwagen 1 springt nicht an, melden", "fuhrpark"], ["Buch die Kosten von Haus Übungsblick auf das Projekt", "unterkunft"], ["tankkarte für linus sperren", "kraftstoff"], ["mach was", null]]) expect(abteilungFuer(s), s).toBe(a); });
});
it("eine Delle am Kombi, von jemandem gemeldet, ist ein Schaden am Fahrzeug und keine Notiz zur Person (Z0, N1.10)", () => {
  const z = (drole) => ({ jetzt: new Date("2026-12-24T10:00:00Z"), kontext: { drole }, welt: { data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Joris Fernbach" }] }, weeks: [] } } }), s = "delle am Kombi 4 hinten rechts, hat der joris gemeldet, schreib das auf";
  expect(kurzAuftrag(s, z("fuhrpark"))).toBe("delle am Kombi 4 hinten rechts, hat der joris gemeldet"); expect(kurzAuftrag(s, z("lohn"))).toMatch(/Notiz zu Joris Fernbach/); expect(kurzAuftrag("Joris kriegt keinen Kombi mehr, schreib das auf", z("fuhrpark"))).toMatch(/Notiz zu Joris Fernbach/);
});
it("ein Steinschlag ist ein Schaden zum Eintragen, keine Panne mit Ersatzfahrzeug (Z0, N1.17)", () => { const z = { jetzt: new Date("2026-12-24T10:00:00Z"), kontext: { drole: "fuhrpark" }, welt: { data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Alba Testmann" }] }, weeks: [] } } }; expect(kurzAuftrag("steinschlag in der scheibe kombi 3 von alba gemeldet", z)).toBe(null); });
