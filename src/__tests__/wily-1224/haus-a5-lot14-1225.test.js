// A5, 25.12.2026 (A-COTE-176B von Z0, Teil A5) : gesprochene Sätze aus Fahrt, Projekt, Qualität und Unterkunft. Erfundene Namen.
import { beforeEach, describe, expect, it } from "vitest"; import { MEM, setDemo } from "../../lib/storage.js"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { vi } from "vitest";
const KARTE = { "josan:zwilling_eins_1223": "an" }; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" })); schalterLeserSetzen(() => KARTE);
const { mundAmt } = await import("../../modules/assistent/voll1224/mundAmt1225.js"), { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { notfallZuerst } = await import("../../modules/assistent/unterwegsUnfall.js"), { a5dHausTueren } = await import("../../modules/assistent/voll1224/haus-a5d.js"), { HAUS_WIDERRUF } = await import("../../lib/assistent/widerruf1224/haus.js");
const { hausIm } = await import("../../modules/assistent/voll1224/haus-unterkunft.js"), { einProjekt } = await import("../../modules/assistent/voll1224/projektHilfe.js"), { zweiBitten } = await import("../../modules/assistent/voll1224/zweiAuftraege1225.js");
const { unterwegs } = await import("../../modules/assistent/unterwegs.js");
schalterLeserSetzen(() => KARTE); beforeEach(() => schalterLeserSetzen(() => KARTE));
const GANZ = (s) => { const b = bueroBefehl(s, { welt: WELT, jetzt: JETZT, kontext: { drole: "fahrgemeinschaft" } }); return b && b.buero && b.buero.id; };
const NAMEN = ["Sverre Morgental", "Joris Fernbach", "Bruno Probst-Probe", "Dario Beispiel", "Alba Testmann", "Arvid Brachfeld", "Cleo Musterfeld", "Linus Tannreich", "Piet Entwurf", "Enno Sandmark"], MA = NAMEN.map((name, i) => ({ id: `m${i}`, name })), t7 = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const ORTE = ["Testdorf BÜ", "Musterstadt Gbf", "Probeheim Strecke", "Modellingen Hbf", "Übungstal Tunnel"], U = ["Haus Übungsblick", "Pension Probe", "Wohnung Modell"].map((name, i) => ({ id: `u${i}`, name })), KUNDEN = [{ id: "k1", name: "Kunde Zwei" }];
const WAGEN = [["Kombi 3", "XX-UE 103"], ["Kombi 4", "XX-UE 104"], ["Bus 6", "XX-UE 106"]].map(([name, kennzeichen], i) => ({ id: `f${i}`, name, kennzeichen }));
const WELT = { wissen: { r_unterkuenfte: U, r_fuhrpark: { fahrzeuge: WAGEN } }, file: { unterkuenfte: U }, unterkuenfte: U, data: { stammdaten: { mitarbeiter: MA, kunden: KUNDEN }, weeks: [{ tag: "28.12-03.01.27", monday: "2026-12-28", blocks: ORTE.map((o) => ({ titles: t7(() => o), days: t7(() => ({ uhrzeit: "06:00-14:00" })), pers: [] })) }], unterkuenfte: U } }, JETZT = new Date("2026-12-25T09:00:00Z");
const M = (d, q) => mundAmt(q, { welt: WELT, jetzt: JETZT, kontext: { drole: d } });
describe("jeder Satz aus A-COTE-176B findet seine Karte oder seine Frage", () => {
  it.each([
    ["fahrgemeinschaft", "fährt dr Enno ond dr Bruno zamma en dera Woch oder hen die sich gstritta", "⇢fg-f1 Fahren Enno Sandmark und Bruno Probst-Probe diese Woche zusammen #zusammen"],
    ["fahrgemeinschaft", "was für a Handynummer hot dr Fahrer vom Kombi 3 morga", "⇢fz-f6 Wer fährt am 26.12.2026 mit Kombi 3 #telefon"],
    ["fahrgemeinschaft", "schmeiß da Linus aus em Kombi 3 ond tua den en Bus 6, isch für Mondag", "Nimm Linus Tannreich am 28.12.2026 aus der Fahrt mit Kombi 3. Dann Setz Linus Tannreich am 28.12.2026 in das Auto Bus 6"],
    ["fahrgemeinschaft", "goht sich des aus, fünf Leut ond s ganze Absperrzeigs em Kombi 4", "⇢fz-f15 Passen 5 Personen in Kombi 4 #ladung #personen"],
    ["projektmanager", "wie viel nachtschichten noch bis projekt eins durch is", "⇢plan-f9 Wie viele Nachtschichten hat Projekt Übung Eins noch #projektbis"],
    ["projektmanager", "funk ma die truppe in probeheim an, zug verspätet sich, solln warten", "Schick allen, die heute in Probeheim Strecke arbeiten, eine Nachricht: Zug verspätet sich, bitte warten"],
    ["projektmanager", "mach 'n nachtrag für a neuntausendzwo, zwee posten mehr, vier nächte", "Erfasse einen Nachtrag zum Auftrag A-9002: 2 zusätzliche Sicherungsposten für 4 Nächte"],
    ["projektmanager", "a neuntausenddrei, welcher kunde war dit nochma", "⇢pro-f20 Welcher Kunde gehört zum Auftrag A-9003"],
    ["projektmanager", "auftrach neuntausendfünf kannste zumachen", "Schließ den Auftrag A-9005 ab"],
    ["projektmanager", "testdorf eine woche später anfang'n lassen und kunde bescheid jeben", "Frag die Einsatzleitung: Bitte Testdorf BÜ eine Woche später beginnen lassen. Dann Leg mir eine Aufgabe an: Kunde von Testdorf BÜ über den neuen Beginn informieren"],
    ["qm", "wo hakts denn grade am meisten, ich mein welche Baustelle hat de meisten Beanstandungen", "⇢qm-f20 Welche Baustelle hat die meisten Abweichungen"],
    ["qm", "trag beim Unfall vom Bruno drei Ausfalltage nach", "Frag die Lohnbuchhaltung: Bitte beim Unfall von Bruno Probst-Probe 3 Ausfalltage nachtragen"],
    ["qm", "nee sowas, schon widder der Bruno, wie viele Verstöße hatn der dies Jahr", "⇢qm-f20 Wie viele Abweichungen nennen Bruno Probst-Probe dieses Jahr #person"],
    ["qm", "hat der Kunde Zwei seine Rechnung eischentlich bezahlt, wo er so meckert", "⇢wi-f10 Hat Kunde Zwei seine Rechnung bezahlt"],
    ["qm", "gib das dem Arvid, der soll sich um die Bake kümmern", "Lege eine Maßnahme an: Bake in Ordnung bringen, Arvid Brachfeld"],
    ["unterkunft", "gasthof oder pension, was ist billiger und wo ist platz für zwei ab dienstag", "⇢unt-f2 Betten frei am 29.12.2026 für 2 Leute #fuerleute #preis"],
    ["unterkunft", "bitte arvid ein bett geben in pension probe von montag bis freitag", "Buche Arvid Brachfeld vom 28.12.2026 bis 01.01.2027 in Pension Probe"],
    ["unterkunft", "wer war letzte im zimmer 4, so ein dreck habe ich nicht gesehen", "⇢unt-f6 Wer hat zuletzt in Zimmer 4 gewohnt #zimmer 4"],
    ["unterkunft", "wieviel bett ich habe nächste woche zu wenig", "⇢unt-f1 Wie viele Betten fehlen nächste Woche"],
    ["unterkunft", "bitte sagen allen in übungsblick: morgen kommt putzfrau um neun, küche leer machen", "Schreib allen Bewohnern von Haus Übungsblick: Morgen kommt putzfrau um 9 Uhr, küche leer machen"],
    ["unterkunft", "kommt jemand neu montag? weil ich muss bettwäsche machen", "⇢unt-f8 Einzug: Wer zieht am 28.12.2026 ein"],
    ["unterkunft", "nimm piet raus aus pension und gib sein bett an enno, gleich ab morgen", "Trag den Auszug von Piet Entwurf am 26.12.2026 ein. Dann Buche Enno Sandmark ab 26.12.2026 in Pension"],
  ])("%s : %s", (d, q, soll) => expect(M(d, q)).toBe(soll));
  it("nicht am Treffpunkt : ein Problem zur Fahrt, im Hochdeutschen", () => { const s = M("fahrgemeinschaft", "vermerk dass dr Joris gestern net am Treffpunkt war, mir hen zwanzg Minuta gwartet"); expect(s).toMatch(/^Melde ein Problem zur Fahrt von Joris Fernbach am 24\.12\.2026: War nicht am Treffpunkt, wir haben (?:20|zwanzig) Minuten gewartet$/u); expect(GANZ(s)).toBe("fg_problem"); });
  it("was ein Profil nicht darf, bleibt so, und Wily bietet den Weg an", () => {
    for (const [d, q, kopf] of [["fahrgemeinschaft", "Wer hat die Fahrt von Linus geändert, die war doch gestern noch anders?", /Den sieht dein Profil nicht/u], ["qm", "den Mangel in Testdorf kannste zumachen, das ham se hingekriecht", /Teamleitung und Geschäftsführung/u], ["projektmanager", "Leg für Kunde Zwei ein Angebot an, sechs Sicherungsposten für zwei Wochen im Februar.", /noch nichts angelegt/u], ["unterkunft", "mein lohnzettel von november, wo finde ich", /Mitarbeiter-App/u]]) { const r = M(d, q); expect(r.kopf, q).toMatch(kopf); expect(r.chips.length, q).toBeGreaterThan(0); }
    expect(M("chefin", "Wer hat die Fahrt von Linus geändert?")).toContain("⇢dok-f20");
  });
  it("Nachbarsätze bleiben, was sie sind", () => { for (const [d, q] of [["fahrgemeinschaft", "Wann fährt Linus morgen?"], ["qm", "Warum ist der Mangel in Testdorf noch offen?"], ["unterkunft", "Wie viele Betten sind frei?"], ["projektmanager", "Welche Angebote sind offen?"]]) expect(M(d, q), q).toBe(null); });
});
describe("Haus und Auftrag", () => {
  it("« in Pension », wenn nur ein Haus eine Pension ist", () => { expect(hausIm("Buche Enno Sandmark ab morgen in Pension", U).haus.name).toBe("Pension Probe"); expect(hausIm("Buche Enno in Pension", [...U, { id: "u9", name: "Pension Zwei" }])).not.toHaveProperty("haus"); });
  it("eine Nummer, die es nicht gibt, wird genannt", () => expect(einProjekt("Schließ den Auftrag A-9005 ab", [{ id: "p", titel: "Übung Eins", anrs: ["A-9001"] }], "").halt).toContain("A-9005"));
  it("« was ist billiger und wo ist Platz » ist eine Frage", () => expect(zweiBitten("gasthof oder pension, was ist billiger und wo ist platz für zwei ab dienstag", { welt: WELT, jetzt: JETZT, kontext: { drole: "unterkunft" } })).toBe(null));
});
describe("auf dem ganzen Weg", () => {
  const u = (d, q, faden = []) => unterwegs(q, { welt: WELT, jetzt: JETZT, kontext: { drole: d, person: { name: "Vera Büro" } }, faden });
  it("die Nummer des Auftrags geht nicht verloren", () => expect(u("projektmanager", "auftrach neuntausendfünf kannste zumachen").satz).toBe("Schließ den Auftrag A-9005 ab"));
  it("« Schließ den Auftrag A-9005 ab » ist die Karte des Projekts", () => { const b = bueroBefehl("Schließ den Auftrag A-9005 ab", { welt: WELT, jetzt: JETZT, kontext: { drole: "projektmanager" } }); expect(b.buero.id).toBe("projektab"); });
  it("Piets Bett an Enno : zwei Karten, das Haus bleibt", () => { const q = "nimm piet raus aus pension und gib sein bett an enno, gleich ab morgen"; expect(zweiBitten(q, { welt: WELT, jetzt: JETZT, kontext: { drole: "unterkunft" } })).toBe(null); expect(u("unterkunft", q).satz).toMatch(/ Dann Buche Enno Sandmark .* in Pension$/u); });
  it("später beginnen und der Kunde weiß es : unsere zwei Karten", () => { const q = "testdorf eine woche später anfang'n lassen und kunde bescheid jeben"; expect(zweiBitten(q, { welt: WELT, jetzt: JETZT, kontext: { drole: "projektmanager" } })).toBe(null); expect(u("projektmanager", q).satz).toContain("Dann Leg mir eine Aufgabe an: Kunde von Testdorf BÜ"); });
  it("ein neuer Auftrag ist keine Angabe zur offenen Karte", () => { const offen = { id: "a1", text: "Schließ das Projekt ab", stand: "offen", befehl: { titel: "Projekt abschließen", auftrag: { id: "p" }, blockiert: true, entwurf: { zeilen: [["Projekt", "fehlt"]] } } }; const r = u("projektmanager", "Leg für Kunde Zwei ein Angebot an, sechs Sicherungsposten für zwei Wochen im Februar.", [offen]); expect(JSON.stringify(r)).toContain("Ein Angebot schreibe ich nicht selbst"); });
});
describe("Unfall", () => {
  const o = { jetzt: JETZT, drole: "projektmanager", namen: NAMEN };
  it("Ausfalltage nachtragen ist kein Notfall ; ein Unfall bleibt einer", () => { expect(notfallZuerst("trag beim Unfall vom Bruno drei Ausfalltage nach", o)).toBeFalsy(); expect(notfallZuerst("Unfall in Testdorf, einer blutet", o)).toBeTruthy(); });
  it("« such mir Ersatz für morgen » geht nicht verloren", () => { const r = notfallZuerst("piet is umjeknickt in übungstal, mach unfall uff und such mir ersatz für morjen", o), t = JSON.stringify(r); expect(t).toContain("Wer ist morgen frei?"); expect(t).not.toContain("Piet Entwurf"); });
});
describe("das Problem zur Fahrt : hin und zurück", () => {
  beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
  it("eingetragen, doppelt nicht, zurück als geklärt", async () => {
    const T = a5dHausTueren(), A = { fgId: null, text: "War nicht am Treffpunkt (24.12.2026, Joris Fernbach)", von: "Vera Büro", profil: "fahrgemeinschaft" }, repo = (await import("../../modules/fahrgemeinschaft/repository.js")).fgProblemRepository;
    const r = await T.fahrtProblemMelden(A); expect(r.ok).toBe(true); expect(r.neu).toBe(true); const ding = (l) => l.find((x) => x.id === r.id); expect(ding(await repo.liste()).text || JSON.stringify(ding(await repo.liste()))).toContain("Treffpunkt");
    const her = T[HAUS_WIDERRUF.fahrtProblemMelden.porte]; expect((await her({ ...A, ergebnis: r })).ok).toBe(true); expect(JSON.stringify(ding(await repo.liste()))).toMatch(/gekl(?:ä|ae)rt/iu); expect((await her({ ...A, ergebnis: { ...r, neu: false } })).ok).toBe(false);
  });
});
