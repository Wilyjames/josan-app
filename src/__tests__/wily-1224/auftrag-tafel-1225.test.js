// S5, 25.12.2026 : die Tafel der Aufträge. ① Jeder Satz der Tafel wird von SEINER Karte gelesen ; ② der Füller findet die Werte in jeder Wendung ; ③ zwei Bitten werden zwei. Erfundene Namen.
import { it, describe, expect, vi, beforeEach } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
beforeEach(() => schalterLeserSetzen(() => KARTE)); schalterLeserSetzen(() => KARTE);
const { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { TAFEL, fuellen, tafelSatz } = await import("../../modules/assistent/voll1224/auftragTafel1225.js"), { MA_TAFEL, TEAMLEITER_TAFEL } = await import("../../modules/assistent/voll1224/auftragTafelMa1225.js"), { zweiBitten } = await import("../../modules/assistent/voll1224/zweiAuftraege1225.js"), { unterwegs } = await import("../../modules/assistent/unterwegs.js");
const { werteImSatz } = await import("../../modules/assistent/voll1224/werteImSatz1225.js");
const NAMEN = ["Cleo Musterfeld", "Dario Beispiel", "Elif Übungsberg", "Bruno Probst-Probe", "Arvid Brachfeld", "Joris Fernbach", "Linus Tannreich", "Piet Entwurf", "Enno Sandmark", "Alba Testmann", "Sverre Morgental"], t7 = (x) => Array.from({ length: 7 }, () => x), JETZT = new Date("2026-12-24T09:00:00Z");
const WAGEN = [["Kastenwagen 1", "XX-UE 100"], ["Kastenwagen 2", "XX-UE 101"], ["Bus 6", "XX-UE 105"]].map(([name, kennzeichen], i) => ({ id: `f${i}`, name, kennzeichen }));
const WELT = { wissen: { r_fuhrpark: { fahrzeuge: WAGEN } }, data: { weeks: ["2026-12-21", "2026-12-28"].map((monday, i) => ({ tag: `w${i}`, monday, blocks: ["Musterstadt Gbf", "Testdorf BÜ", "Probeheim Strecke", "Beispielhausen Bf"].map((o) => ({ titles: t7(o), days: t7({ uhrzeit: "07:00-15:00" }), pers: [] })) })), stammdaten: { mitarbeiter: NAMEN.map((name, i) => ({ id: `m${i}`, name })), kunden: [] } } };
const PROFILE = ["master", "lohn", "fuhrpark", "kraftstoff", "material", "unterkunft", "fahrgemeinschaft", "verwaltung", "projektmanager", "lnb", "qm", "einsatzleiter"], karte = (s, drole) => { const b = bueroBefehl(s, { welt: WELT, jetzt: JETZT, kontext: { drole } }); return b ? (b.buero ? b.buero.id : b.titel) : null; }, o = (drole) => ({ welt: WELT, jetzt: JETZT, kontext: { drole }, ordre: (s) => !!karte(s, drole), karte: (s) => karte(s, drole) });
const W = { alles: "Rolle Praktikant anlegen", bisHeute: "24.12.2026", mail: "ln@probe.example", wer: "Dario Beispiel", wer2: "Elif Übungsberg", leute: "Dario Beispiel", ort: "Musterstadt Gbf", ort2: "Testdorf BÜ", wagen: "Bus 6", kz: "XX-UE 108", wann: "am 28.12.2026", wannOhne: "28.12.2026", am: "am 28.12.2026", tag: "28.12.2026", vonTag: "28.12.2026", zuTag: "29.12.2026", bisTag: "31.12.2026", ab: "ab 01.01.2027", bis: "bis 31.12.2026", monat: "November", uhr: "05:15", uhrEnde: "18:00", min: "30", std: "8", geld: "200 Euro", zahl: "148220", n: "3", ding: "Handlampen", auftrag: "A-9001", projekt: "Übung Eins", kunde: "Kunde Eins", haus: "Pension Probe", funktion: "SA", mail: "a@b.example", tel: "0170 1234567", grund: "weil es so ist", text: "Zaun fehlt", platz: "Bahnhof", neuKunde: "Muster Bau", neuProjekt: "Nord", aufgabe: "Ordner sortieren", sollText: "Ordner sortieren", sollBis: "28.12.2026", sache: "Arzttermin", spaeter: "später", doppelt: "doppelt", kwText: "für KW 52", heuteOder: "heute" };
/** Diese vier liest nicht das Büro, sondern der Planungsassistent, die Erinnerung oder die Frage an eine Abteilung. */
const ANDERSWO = { erinnern: null, "plan-ein": null, "plan-tausch": null, "plan-ersatz": "Im Plan ausführen", "plan-raus": "pl_raus", verspaetet: "fragen" };
describe("① jede Zeile der Tafel führt zu ihrer Karte", () => {
  it.each(TAFEL.flatMap(([id, , , , ...m]) => m.map((x) => [id, x])))("%s : %s", (id, muster) => {
    const satz = fuellen(muster, W), kurz = fuellen(muster, { ...W, grund: "", ab: "", doppelt: "" }) || satz; expect(satz).toBeTruthy(); expect(satz).not.toMatch(/[{}[\]]/u);
    for (const s of [satz, kurz]) { const l = PROFILE.map((d) => karte(s, d)); if (id in ANDERSWO) { if (ANDERSWO[id]) expect(l, s).toContain(ANDERSWO[id]); } else expect(l.some((x) => id.split("|").includes(x)), `${s} → ${[...new Set(l)]}`).toBe(true); }
  });
});
describe("② der Füller", () => {
  it.each([
    ["chefin", "Noi, dr Arvid kriegt da net frei zwischa de Johr, do brauch i den", "Lehn den Urlaub von Arvid Brachfeld vom 28.12.2026 bis 31.12.2026 ab"],
    ["chefin", "mach mir an neua Kunda, Gleisbau Muschter, Ansprechpartner kommt no", "Leg den Kunden „Gleisbau Muster“ an"],
    ["master", "leg neuen wagen an kasten wagen neun kennzeichen x x strich u e eins null acht", "Lege ein neues Fahrzeug an: Kastenwagen 9, Kennzeichen XX-UE 108"],
    ["einsatzleiter", "Die drei Schichte vun Silvester uff Neijohr umlege in Beispielhause, der Bauleiter wills so", "Verschieb die Schicht in Beispielhausen Bf vom 31.12.2026 auf den 01.01.2027"],
    ["teamleiter", "Piet kommt halbe Stunde später, schreib", "Frag die Einsatzleitung: Zur Kenntnis: Piet Entwurf kommt heute 30 Minuten später"],
    ["verwaltung", "mach mir erinnerung dienstag, nein mittwoch, arzttermin bruno", "Erinnere mich am 30.12.2026 an: Arzttermin Bruno Probst-Probe"],
    ["verwaltung", "sverre will nicht mehr urlaub weg damit", "Storniere den Urlaub von Sverre Morgental"],
    ["verwaltung", "dario hört auf ende januar, mach austritt", "Entferne den Mitarbeiter Dario Beispiel zum 31.01.2027"],
    ["projektmanager", "soll stunden neuntausendeins sind falsch, sechshundertvierzig müssen da stehn", "Setz die Soll-Stunden vom Auftrag A-9001 auf 640"],
    ["lohn", "ende war nich achtzehn uhr sondern neunzehn uhr dreißig bei elif am montag", "Korrigiere die Arbeitszeit von Elif Übungsberg am 21.12.2026: bis 19:30 Uhr"],
    ["fuhrpark", "setz d cleo beim linus ens auto, mondag bis mittwoch", "Setz Cleo Musterfeld vom 28.12.2026 bis 30.12.2026 in das Auto von Linus Tannreich"],
    ["kraftstoff", "den doppelten beleg vom acht zehnten dezember bei der hundert eins einmal rausnehmen", "Lösch den Tankbeleg vom 18.12.2026 für XX-UE 101, doppelt"],
    ["material", "buch ma zwanzich baken raus nach musterstadt", "Gib 20 Baken an Musterstadt Gbf aus"],
    ["fahrgemeinschaft", "dr Treffpunkt für d Elif isch jetz dr Bahnhof ond nemme dr Supermarkt", "Setz den Treffpunkt von Elif Übungsberg auf Bahnhof"],
  ])("%s : %s", (d, q, soll) => { const t = tafelSatz(q, o(d)); expect(t && t.satz).toContain(soll); });
  it("eine Frage, eine Nachricht und ein halber Satz sind kein Auftrag der Tafel", () => { for (const q of ["Wer hat Urlaub am Montag?", "isch dr Kastawaga 1 am Mittwoch scho vergeba?", "Schick Linus eine Nachricht: Dein Urlaub ist genehmigt", "Schreib Piet, dass er den Bus 6 bekommt", "Vorschuss", "Bus 6"]) expect(tafelSatz(q, o("master")), q).toBe(null); });
  it("was schon eine richtige Karte hat, bleibt, wie es gesagt ist", () => { for (const [d, q] of [["lohn", "Lehne den Vorschuss von Piet Entwurf ab: zu hoch"], ["verwaltung", "Genehmige den Urlaub von Joris Fernbach"], ["unterkunft", "Sverre Morgental zieht morgen aus"]]) { const u = unterwegs(q, { ...o(d), faden: [] }); expect(u && u.satz ? karte(u.satz, d) : karte(q, d), q).toBe(karte(q, d)); } });
});
describe("③ zwei Bitten, zwei Karten", () => {
  it.each([
    ["lohn", "trag d alba krank ei heit ond morga ond nemm se aus em plan", ["trag d alba krank ei heit ond morga", "Nimm Alba Testmann vom 24.12.2026 bis 25.12.2026 aus dem Plan"]],
    ["lohn", "vorschuss elif zwoihondert genehmiga ond em januar wieder abzieha", ["vorschuss elif zwoihondert genehmiga", "Zieh Elif Übungsberg im Januar 200 Euro ab"]],
    ["verwaltung", "alba krank eintragen heute und suche wer kann für sie", ["alba krank eintragen heute", "Such einen Ersatz für Alba Testmann am 24.12.2026"]],
    ["fuhrpark", "streich em enno sei fahrt morga, er brauchts auto net, der kaschta zwoi kriegt dr sverre", ["streich em enno sei fahrt morga, er brauchts auto net", "Gib Sverre Morgental den Kastenwagen 2 am 25.12.2026"]],
    ["einsatzleiter", "fang morje e halb Stunn später aa in Probeheim un sag dene Leit Bescheid", ["fang morje e halb Stunn später aa in Probeheim", "Sag allen in Probeheim Strecke am 25.12.2026 Bescheid: Die Schicht in Probeheim Strecke am 25.12.2026 beginnt 30 Minuten später"]],
  ])("%s : %s", (d, q, soll) => { const z = zweiBitten(q, o(d)); expect(z && z.map((x) => x.satz)).toEqual(soll); });
  it("eine einzige Bitte bleibt ganz", () => { for (const [d, q] of [["master", "Schick Linus eine Nachricht: Hol den Schlüssel und bring ihn mir"], ["chefin", "Trag Alba am Montag und am Dienstag krank ein"], ["verwaltung", "Lehn den Urlaub von Dario ab, weil zu wenig Leute da sind"], ["verwaltung", "dario hört auf ende januar, mach austritt"], ["einsatzleiter", "Plane Joris und Linus am Montag in Testdorf ein"], ["chefin", "Sag Piet, er soll kommen und den Wagen mitbringen"], ["fuhrpark", "nemm em piet s auto weg, der isch krank"]]) expect(zweiBitten(q, o(d)), q).toBe(null); });
});
const MA_WELT = { ...WELT, ma: { maId: "m8", name: "Enno Sandmark", stamm: WELT.data.stammdaten.mitarbeiter, weeks: WELT.data.weeks } }, maKarte = (s) => { const b = bueroBefehl(s, { welt: MA_WELT, jetzt: JETZT, kontext: { drole: null } }); return b && b.buero ? b.buero.id : null; }, maO = { welt: MA_WELT, jetzt: JETZT, kontext: { drole: null }, faden: [], ordre: (s) => !!maKarte(s), karte: maKarte };
const MW = { ...W, wer: "Joris Fernbach", krankWann: "vom 28.12.2026 bis 30.12.2026", wannOder: "am 28.12.2026", wannMa: "vom 04.01.2027 bis 08.01.2027", heuteOder: "heute", maGrund: "Termin", tagOder: "28.12.2026", vomTag: "vom 23.12.2026", uhr: "07:00", uhrZweite: "15:00", uhrBis: "17:00", geldBeleg: "55,20 Euro", betrag: "50 Euro", geld: "300 Euro", erste: "2", dasDing: "die Lampe", dasWort: "Lampe", anzahl: "2", alles: "Die Heizung ist kaputt", nachDing: "Die Pause gab es nicht", brief: "Wann fährst du los", bisWort: "bis 25.12.2026", jedenTag: "freitags", monat: "August", dauerWort: "zwei Wochen", anDispo: "Ich bin wieder fit", lohnFrage: "Warum weniger Geld?", fehltText: "einer fehlt", falschText: "Die Pause ist doppelt", dingName: "Lampe", dazuGrund: "sie ist kaputt" };
describe("④ die Tafel der Mitarbeiter", () => {
  it.each(MA_TAFEL.flatMap(([id, , , , ...m]) => m.map((x) => [id, x])))("%s : %s", (id, muster) => { const satz = fuellen(muster, MW), leer = fuellen(muster, { ...MW, am: "", wann: "", vomTag: "", betrag: "", bisWort: "", maGrund: "" }) || satz; for (const s of [satz, leer]) expect(id.split("|"), s).toContain(maKarte(s)); });
  it.each([
    ["krank ab montag drei tage", "Ich bin vom 28.12.2026 bis 30.12.2026 krank"], ["i ko am sundog ned", "Ich sage die Schicht am 27.12.2026 ab"], ["hob tankt fuffzig euro", "Lade meinen Tankbeleg hoch: 50 Euro"], ["kann ich montag mit joris tauschen", "Ich möchte die Schicht am 28.12.2026 mit Joris Fernbach tauschen"],
    ["mei zeit vom mittwoch stimmt ned", "Meine Stunden vom 23.12.2026 sind falsch"], ["klo is vastopft", "In der Unterkunft gibt es ein Problem: Klo ist verstopft"], ["vorschuss brauch ich nimma, nimm den antrag raus", "Schreib der Disposition: Ich brauche den Vorschuss nicht mehr, bitte den Antrag löschen"], ["schreib arvid er soll mich abholen", "Schreib Arvid Brachfeld: Bitte mich abholen"],
  ])("%s", (q, soll) => { const u = unterwegs(q, maO); expect(u && u.satz).toBe(soll); });
  it("eine Frage bleibt eine Frage", () => { for (const q of ["Wann habe ich Urlaub?", "wo mus ich morgen hin", "habe ich morgen frei", "wer fährt mich montag", "ist mein vorschuss genehmigt", "wie viel urlaub hab ich noch", "treffpunk heute is wo, ich steh hier keiner da"]) expect(tafelSatz(q, maO), q).toBe(null); });
  it("der Unfall bleibt zuerst, und er wird nie geteilt", () => { for (const q of ["bin ausgerutscht und hab mir den arm gebrochen", "linus ist umgekippt schnell, sag büro bescheid"]) { expect(zweiBitten(q, maO), q).toBe(null); const u = unterwegs(q, maO); expect(u && (u.f || /unfall/iu.test(u.satz)), q).toBeTruthy(); } });
  it("zwei Bitten, zwei Karten", () => { expect(zweiBitten("feierabend jetzt, und büro soll wissen licht in tunnel kaputt", maO).map((x) => x.satz)).toEqual(["feierabend jetzt", "Schreib dem Büro: Licht in tunnel kaputt"]); expect(zweiBitten("gib mir andere zimmer und sag dem piet er soll nicht rauchen drin", maO).map((x) => x.satz)[1]).toMatch(/piet .*nicht rauchen/iu); });
});
describe("⑤ der Teamleiter", () => {
  it.each([["wir brauchen noch vier warnwesten", "Weise der Materialwirtschaft eine Aufgabe zu: Wir brauchen noch vier warnwesten, bis 24.12.2026"], ["transporter 3 bremst schlecht", "Weise dem Fuhrpark eine Aufgabe zu: Transporter 3 bremst schlecht, bis 24.12.2026"], ["aufgabe fürs lager sechs lampen richten bis freitag", "Weise der Materialwirtschaft eine Aufgabe zu: Sechs lampen richten, bis 25.12.2026"], ["bescheid ans team parkplatz ist gesperrt", "Sag meinen Leuten Parkplatz ist gesperrt"]])("%s", (q, soll) => { const t = tafelSatz(q, o("teamleiter")); expect(t && t.satz).toBe(soll); });
  it("die Aufgaben haben ihre Karte, und nur der Teamleiter hat diese Zeilen", () => { expect(TEAMLEITER_TAFEL.filter(([id]) => id === "aufgabe").every(([, , , , m]) => karte(fuellen(m, { ...MW, stelle: "dem Fuhrpark", aufgabeText: "Reifen wechseln", bisHeute: "24.12.2026" }), "teamleiter") === "aufgabe")).toBe(true); expect(tafelSatz("das horn geht nicht mehr", o("einsatzleiter"))).toBe(null); });
});
// A5 25.12 : « bis » ging verloren ; aus « krank bis Sonntag » wurde nur der Sonntag, aus « Urlaub bis Freitag » nur der Freitag.
describe("« bis » bleibt « bis »", () => {
  const am25 = new Date("2026-12-25T10:00:00");
  it.each([["ich bin krank bis sonntag", "bis 27.12.2026"], ["bis zum 29.12. krank", "bis 29.12.2026"], ["von montag bis freitag", "vom 28.12.2026 bis 01.01.2027"], ["am sonntag krank", "am 27.12.2026"]])("%s", (q, wann) => expect(werteImSatz(q, { jetzt: am25 }).wann).toBe(wann));
  it("die Krankmeldung reicht von heute bis dahin ; Urlaub ohne Anfang fragt nach dem ersten Tag", async () => {
    const { bueroBefehl, bueroLesen } = await import("../../modules/assistent/handelnBuero.js"), w = { ma: { name: "Max Muster", antraege: [], weeks: [], stamm: [] } }, o = { welt: w, kontext: { drole: null, person: { name: "Max Muster" } }, jetzt: am25, lesen: { maAbwesenheit: async () => ({ abwesenheitDatumFehler: () => null, abwesenheitUeberschneidung: () => null }) } };
    const lies = async (s) => bueroLesen(bueroBefehl(s, o), o), zeit = (b) => b.entwurf.zeilen.find(([k]) => k === "Zeitraum")[1];
    for (const s of ["Ich bin bis 27.12.2026 krank", "Ich bin krank bis Ende der Woche", "Ich bin krank bis zum Wochenende"]) expect(zeit(await lies(s)), s).toBe("25.12.2026 bis 27.12.2026");
    const u = await lies("Ich möchte Urlaub bis 30.12.2026"); expect(u.blockiert).toBe(true); expect(u.pruefungen.map((p) => p.text).join(" ")).toContain("Ab welchem Tag?"); expect(zeit(await lies("Ich möchte Urlaub bis 30.12.2026 ab 28.12.2026"))).toBe("28.12.2026 bis 30.12.2026");
  });
});
// A5 25.12 : « gib den lohn von gesa im dezember frei » machte die Karte für November.
it("der gesagte Monat bleibt auf der Karte « Lohn freigeben »", () => { for (const q of ["gib den lohn von cleo dezember frei", "gib den lohn von cleo im dezember frei", "lohn cleo dezember freigeben"]) expect(tafelSatz(q, o("lohn")).satz, q).toBe("Gib die Lohnabrechnung von Cleo Musterfeld im Dezember frei"); expect(tafelSatz("gib den lohn von cleo frei", o("lohn")).satz).toBe("Gib die Lohnabrechnung von Cleo Musterfeld frei"); });
describe("⑥ die zweite Bitte geht nicht verloren (Z0, A-COTE-161)", () => {
  it.each([
    ["fahrgemeinschaft", "enno fährt morgen statt piet und sag allen bescheid dass es um 5 losgeht", ["enno fährt morgen statt piet", "Informiere die Besatzung von Enno Sandmark am 25.12.2026: Es geht um 5 los"]],
    ["verwaltung", "urlaub cleo ja machen, urlaub piet nein", ["urlaub cleo ja machen", "Lehn den Urlaub von Piet Entwurf ab"]],
  ])("%s : %s", (d, q, soll) => { const z = zweiBitten(q, { ...o(d), kennt: () => true }); expect(z && z.map((x) => x.satz)).toEqual(soll); });
  it("« urlaub cleo ja machen » ist die Genehmigung", () => { const u = unterwegs("urlaub cleo ja machen", o("verwaltung")); expect(u && u.satz).toBe("Genehmige den Urlaub von Cleo Musterfeld"); expect(karte("Lehn den Urlaub von Piet Entwurf ab", "verwaltung")).toBe("urlaub_entscheiden"); });
  it("« X soll … schreiben und erinner sie am … » ist eine Aufgabe mit Frist", () => { const u = unterwegs("elif soll das angebot übungstal schreiben und erinner sie am mittwoch", o("chefin")); expect(u && u.satz).toBe("Weise Elif Übungsberg eine Aufgabe zu: Angebot übungstal schreiben, bis 30.12.2026"); });
  it("« erinner mich, dass ich nachfrag » : Meldung und Erinnerung", () => { const z = zweiBitten("waschmaschine kaputt in haus übungsblick erinner mich am montag dass ich nachfrag", { ...o("unterkunft"), welt: { ...WELT, wissen: { ...WELT.wissen, r_unterkunft: { unterkuenfte: [{ id: "u1", name: "Haus Übungsblick" }] } } } }); expect(z && z[1].satz).toBe("Erinnere mich am 28.12.2026 an: Nachfragen, Waschmaschine kaputt in haus übungsblick"); });
  it("« Schick den Mitfahrern von X eine Nachricht » : das ganze Auto, nicht nur X", async () => { const { briefKopf } = await import("../../modules/assistent/fadenRegeln.js"), s = "Schick den Mitfahrern von Enno Sandmark eine Nachricht: Es geht um 5 los"; expect(briefKopf(s)).toBe(null); expect(karte(s, "fahrgemeinschaft")).toBe("besatzung"); });
  it("wer im Verlauf nur das Eigene liest, hört nie « keiner erfasst », und kann es weitergeben", async () => {
    const { siehtNurEigenes } = await import("../../modules/assistent/voll1224/werMacht.js"), a = siehtNurEigenes("qm", { satz: "Schreib eine Lektion zur Absperrung für Probeheim Strecke: Absperrung vor Schichtbeginn prüfen", jetzt: JETZT }), knopf = JSON.stringify(a), frage = /Weise dem Qualitätsmanagement eine Aufgabe zu: [^"]+/u.exec(knopf);
    expect(knopf).toContain("nur die eigenen Einträge"); expect(frage && karte(frage[0], "teamleiter")).toBe("aufgabe");
  });
});
