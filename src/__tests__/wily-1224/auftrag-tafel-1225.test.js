// S5, 25.12.2026 : die Tafel der Aufträge. ① Jeder Satz der Tafel wird von SEINER Karte gelesen ; ② der Füller findet die Werte in jeder Wendung ; ③ zwei Bitten werden zwei. Erfundene Namen.
import { it, describe, expect, vi, beforeEach } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
beforeEach(() => schalterLeserSetzen(() => KARTE)); schalterLeserSetzen(() => KARTE);
const { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { TAFEL, fuellen, tafelSatz } = await import("../../modules/assistent/voll1224/auftragTafel1225.js"), { zweiBitten } = await import("../../modules/assistent/voll1224/zweiAuftraege1225.js"), { unterwegs } = await import("../../modules/assistent/unterwegs.js");
const NAMEN = ["Cleo Musterfeld", "Dario Beispiel", "Elif Übungsberg", "Bruno Probst-Probe", "Arvid Brachfeld", "Joris Fernbach", "Linus Tannreich", "Piet Entwurf", "Enno Sandmark", "Alba Testmann", "Sverre Morgental"], t7 = (x) => Array.from({ length: 7 }, () => x), JETZT = new Date("2026-12-24T09:00:00Z");
const WAGEN = [["Kastenwagen 1", "XX-UE 100"], ["Kastenwagen 2", "XX-UE 101"], ["Bus 6", "XX-UE 105"]].map(([name, kennzeichen], i) => ({ id: `f${i}`, name, kennzeichen }));
const WELT = { wissen: { r_fuhrpark: { fahrzeuge: WAGEN } }, data: { weeks: ["2026-12-21", "2026-12-28"].map((monday, i) => ({ tag: `w${i}`, monday, blocks: ["Musterstadt Gbf", "Testdorf BÜ", "Probeheim Strecke", "Beispielhausen Bf"].map((o) => ({ titles: t7(o), days: t7({ uhrzeit: "07:00-15:00" }), pers: [] })) })), stammdaten: { mitarbeiter: NAMEN.map((name, i) => ({ id: `m${i}`, name })), kunden: [] } } };
const PROFILE = ["master", "lohn", "fuhrpark", "kraftstoff", "material", "unterkunft", "fahrgemeinschaft", "verwaltung", "projektmanager", "lnb", "qm", "einsatzleiter"], karte = (s, drole) => { const b = bueroBefehl(s, { welt: WELT, jetzt: JETZT, kontext: { drole } }); return b ? (b.buero ? b.buero.id : b.titel) : null; }, o = (drole) => ({ welt: WELT, jetzt: JETZT, kontext: { drole }, ordre: (s) => !!karte(s, drole), karte: (s) => karte(s, drole) });
const W = { wer: "Dario Beispiel", wer2: "Elif Übungsberg", leute: "Dario Beispiel", ort: "Musterstadt Gbf", ort2: "Testdorf BÜ", wagen: "Bus 6", kz: "XX-UE 108", wann: "am 28.12.2026", wannOhne: "28.12.2026", am: "am 28.12.2026", tag: "28.12.2026", vonTag: "28.12.2026", zuTag: "29.12.2026", bisTag: "31.12.2026", ab: "ab 01.01.2027", bis: "bis 31.12.2026", monat: "November", uhr: "05:15", uhrEnde: "18:00", min: "30", std: "8", geld: "200 Euro", zahl: "148220", n: "3", ding: "Handlampen", auftrag: "A-9001", projekt: "Übung Eins", kunde: "Kunde Eins", haus: "Pension Probe", funktion: "SA", mail: "a@b.example", tel: "0170 1234567", grund: "weil es so ist", text: "Zaun fehlt", platz: "Bahnhof", neuKunde: "Muster Bau", neuProjekt: "Nord", aufgabe: "Ordner sortieren", sache: "Arzttermin", spaeter: "später", doppelt: "doppelt", kwText: "für KW 52", heuteOder: "heute" };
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
