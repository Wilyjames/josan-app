// K7, 25.12.2026 (Wort des Chefs : jeder Auftrag, in jeder Wendung) — PERSONAL, VERWALTUNG, DOKUMENTE, NACHWEISE, SCHULUNGEN, QM, AUDIT, DOSSIER, KETTE.
// ① Jeder Satz aus scripts/wily-amt-1225/*.txt trifft SEINE Karte ; mit « ? » davor fehlt etwas : dann ist eine Frage richtig. ② Die Werte stimmen. ③ Was keine Karte sein darf, wird keine. Alles erfunden.
import fs from "node:fs"; import { it, describe, expect, vi, beforeEach } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = { "josan:zwilling_eins_1223": "an", "lohn:ausfall_motive_1224": "an" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
beforeEach(() => schalterLeserSetzen(() => KARTE)); schalterLeserSetzen(() => KARTE);
const { bueroBefehl } = await import("../../modules/assistent/handelnBuero.js"), { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { amtSatz } = await import("../../modules/assistent/voll1224/auftragAmt1225.js");
const NAMEN = ["Cleo Musterfeld", "Dario Beispiel", "Elif Übungsberg", "Bruno Probst-Probe", "Arvid Brachfeld", "Joris Fernbach", "Linus Tannreich", "Piet Entwurf", "Enno Sandmark", "Alba Testmann", "Sverre Morgental", "Hanno Scheinbar", "Falk Demowski"], t7 = (x) => Array.from({ length: 7 }, () => x), JETZT = new Date("2026-12-24T09:00:00Z");
const WELT = { wissen: {}, data: { weeks: ["2026-12-21", "2026-12-28"].map((monday, i) => ({ tag: `w${i}`, monday, blocks: ["Musterstadt Gbf", "Testdorf BÜ", "Probeheim Strecke", "Beispielhausen Bf"].map((o) => ({ titles: t7(o), days: t7({ uhrzeit: "07:00-15:00" }), pers: [] })) })), stammdaten: { mitarbeiter: NAMEN.map((name, i) => ({ id: `m${i}`, name })), kunden: [] } } };
const k = (drole) => ({ welt: WELT, jetzt: JETZT, kontext: { drole } }), ordre = (d) => (s) => bueroBefehl(s, k(d)), id = (b) => (b ? (b.buero ? b.buero.id : b.titel) : null);
function hoeren(d, q) { const u = unterwegs(q, { ...k(d), faden: [], ordre: (s) => !!ordre(d)(s), karte: (s) => ((ordre(d)(s) || {}).buero || {}).id || null }), s = u && u.satz ? u.satz : q; return u && u.f ? { frage: true, f: u.f } : { id: id(ordre(d)(s)), satz: s }; }
const GRUPPEN = ["personal", "nachweise", "qm", "akten", "neu"].flatMap((f) => { const l = []; for (const z of fs.readFileSync(`scripts/wily-amt-1225/${f}.txt`, "utf8").split("\n")) { if (!z || z.startsWith("# ")) continue; if (z.startsWith("## ")) { const [ids, d] = z.slice(3).split(" "); l.push([ids, d.split("|")[0], []]); } else l.at(-1)[2].push(z); } return l; });

describe("① jede Wendung trifft ihre Karte", () => {
  it("alle Gruppen sind da", () => { expect(GRUPPEN.length).toBeGreaterThan(80); expect(GRUPPEN.reduce((n, g) => n + g[2].length, 0)).toBeGreaterThan(1600); });
  it.each(GRUPPEN)("%s, gesagt von %s", (ids, d, saetze) => {
    const daneben = saetze.flatMap((z) => { const offen = z.startsWith("? "), q = offen ? z.slice(2) : z, r = hoeren(d, q); return ids.split("|").includes(r.id) || (offen && r.frage) ? [] : [`${q} → ${r.id || (r.frage ? "Frage" : "nichts")}`]; }); expect(daneben).toEqual([]);
  });
});
describe("② die Werte stimmen", () => {
  it.each([
    ["verwaltung", "trag cleo erste hilfe ein bis fünfzehnten zwölften zwanzig achtundzwanzig", "Trag bei Cleo Musterfeld den Nachweis Erste Hilfe ein, gültig bis 15.12.2028"],
    ["einsatzleiter", "Bruno war am Dienstag in Musterstadt ohne Weste, schreib einen Vorfall", "Erfasse einen Vorfall in Musterstadt Gbf am 22.12.2026: Ohne Weste, Bruno Probst-Probe"],
    ["qm", "Der Mangel in Probeheim kam, weil zu wenig Gitter da waren", "Halte zur Abweichung in Probeheim Strecke die Ursache fest: Weil zu wenig Gitter da waren"],
    ["qm", "QM-Freigabe Baustellen-Check zurückziehen: Fehler drin", "Zieh die QM-Freigabe für die Vorlage Baustellen-Check zurück: Fehler drin"],
    ["qm", "Zurückziehen: Maßnahme Zaun prüfen, falsche Baustelle", "Zieh die Maßnahme Zaun prüfen zurück: falsche Baustelle"],
    ["qm", "den Mangel in Testdorf kannste zumachen, das ham se hingekriecht", "Schließ die Abweichung in Testdorf BÜ"],
    ["verwaltung", "alba umgezogen, jetzt probeweg 7 in musterstadt", "Ändere die Adresse von Alba Testmann auf Probeweg 7, Musterstadt"],
    ["verwaltung", "neuer mann ab 1. februar, heißt falko dornbusch, bahnhelfer", "Bereite die Aufnahme von Falko Dornbusch vor: Eintritt 01.02.2027"],
    ["einsatzleiter", "Bei LN verspätet minus 4 Punkte statt minus 2", "Setz bei der Notenregel LN verspätet auf -4 Punkte"],
    ["chefin", "Der Auditor hat in Musterstadt bemängelt, dass Lampen fehlen, trag das als Befund ein", "Leg einen Befund für Musterstadt Gbf an: Lampen fehlen"],
    ["verwaltung", "d Alba isch jetzt au Sakra", "Gib Alba Testmann zusätzlich die Funktion SA"],
    ["verwaltung", "bei Linus den doppelten SiPo-Schein rausnehmen", "Lösch den Nachweis SiPo-Schein von Linus Tannreich: doppelt eingetragen"],
  ])("%s : %s", (d, q, soll) => expect(amtSatz(q, k(d))).toBe(soll));
});
describe("③ was keine Karte sein darf", () => {
  it.each([
    ["verwaltung", "Gib Bruno keine Warnweste aus", "psa_ausgabe"], ["verwaltung", "enno hat die handschuhe nie bekommen", "psa_ausgabe"], ["verwaltung", "Melde Material als nicht erhalten: Handschuhe", "psa_geliefert"], ["verwaltung", "reichen die helme noch für zehn neue", "psa_bestand"],
    ["chefin", "tankkarte von piet sperren die ist geklaut", "konto_sperren"], ["chefin", "karte vom enno sperren der hat die verloren", "konto_sperren"], ["verwaltung", "sperr den zugang von arvid, der ist nicht mehr bei uns", "person_entfernen"], ["verwaltung", "bruno hat dienstag geburtstag, gib ihm frei", "person_feld"],
    ["verwaltung", "Leg die Sache Nummer 1 auf morgen", "aufnahme"], ["verwaltung", "Mein Anliegen: Ich brauche einen neuen Spind", "aufnahme"], ["verwaltung", "Leg den SiPo-Schein von Max Muster in den Papierkorb", "aufnahme"], ["chefin", "gabs in testdorf schon mängel", "abweichung"],
    ["qm", "Erfasse eine Abweichung Schranke in Testdorf schließt nicht", "nk-schliessen"], ["chefin", "Die Maßnahme Absperrung hat 300 Euro gebracht", "nk-ergebnis"], ["chefin", "Ändere die Funktion von Dario auf 100 SI", "funktion_aendern"], ["chefin", "Mahne die fehlenden Leistungsnachweise an", "abteilung-erinnern"],
  ])("%s : « %s » ist nicht %s", (d, q, nie) => expect(hoeren(d, q).id).not.toBe(nie));
  it.each(["Trag bei Cleo die G25 ein bis 15.12.2028", "Cleos Tauglichkeit gilt jetzt bis 15.12.2028"])("G25 trägt Wily nicht ein : %s", (q) => { const r = amtSatz(q, k("verwaltung")); expect(typeof r).toBe("object"); expect(r.weiter || "").toBe(""); });
  it.each(["Alba ist krank, trag das ein", "Bruno hatte einen Unfall in Musterstadt, schreib einen Vorfall", "Cleo ist verletzt, erfass einen Mangel in Musterstadt"])("Gesundheit liest dieser Leser nie : %s", (q) => { for (const d of ["verwaltung", "qm", "chefin", "einsatzleiter"]) expect(amtSatz(q, k(d))).toBeNull(); });
  it("zwei Personen gesagt, eine Karte für eine : dann lieber keine", () => expect(amtSatz("Unterweisung Brandschutz für Cleo Musterfeld und Joris Fernbach am 07.01.2027 anlegen", k("qm"))).toBeNull());
  it("wer das Recht nicht hat, bekommt von diesem Leser keine Karte", () => { expect(amtSatz("Sperr Sverre in der App", k("teamleiter"))).toBeNull(); expect(amtSatz("Lösch das Konto von Piet", k("mitarbeiter"))).toBeNull(); });
});
