// A1 · 25.12.2026 — ce que Z0 a noté faux chez l'Einsatzleitung (wily-fehler/A-COTE-161 et 282, partie A1) : la phrase du bureau devient celle que le plan lit.
// Aujourd'hui : jeudi 24.12.2026. Noms et lieux inventés.
import { it, expect, vi } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { SD, FN, wochen, JETZT, kontext } from "./_welt.js";
const KARTE = { "josan:zwilling_eins_1223": "an" };
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const { teileOrdre } = await import("../../modules/assistent/korrektur1224.js"), { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { planAlltag } = await import("../../modules/assistent/voll1224/planAlltag1225.js"), { planOrdre } = await import("../../modules/assistent/voll1224/planOrdres.js");
const welt = () => ({ data: { weeks: wochen(), stammdaten: SD }, antraege: [], ctxFuer: () => ({ tuerKontext: { stammdaten: SD, maFunktionen: FN } }) });
const sag = (q) => { schalterLeserSetzen(() => KARTE); const u = unterwegs(q, { welt: welt(), kontext: kontext(), faden: [], jetzt: JETZT }); return u ? u.satz || null : null; };
it.each([
  ["hab keinen für oda am dienstag, hilf mir", "Such einen Ersatz für Oda Skizze am 29.12.2026"],
  ["cleo ist donnerstag nicht dabei", "Nimm Cleo Musterfeld am 31.12.2026 aus dem Plan"],
  ["bruno steht freitag nicht zur verfügung", "Bruno Probst-Probe kann am 25.12.2026 nicht"],
  ["bruno kommt mittwoch, hat er mir am telefon gesagt", "Trag die Zusage von Bruno Probst-Probe am 30.12.2026 ein"],
  ["der kunde zahlt in testdorf am mittwoch nur noch einen si", "In Testdorf BÜ reicht am 30.12.2026 1 SI"],
  ["der kunde will für modellingen am dienstag einen sas", "In Modellingen Hbf brauchen wir am 29.12.2026 noch 1 SAS"],
  ["auftraggeber will mittwoch niemanden in modellingen", "Sag die Schicht in Modellingen Hbf am 30.12.2026 ab, der Kunde braucht niemanden"],
  ["modellingen dienstag ist gestorben", "Sag die Schicht in Modellingen Hbf am 29.12.2026 ab"],
  ["arvid vertritt elif am dienstag", "Ersetze Elif Übungsberg am 29.12.2026 durch Arvid Brachfeld"],
  ["nimm lieber kira als gesa am dienstag in testdorf", "Ersetze Gesa Muster am 29.12.2026 durch Kira Vorlage"],
  ["falk hat verschlafen, schick den kira heute", "Ersetze Falk Fiktiv am 24.12.2026 durch Kira Vorlage"],
  ["cleo fällt am montag weg, brauchen keinen ersatz", "Nimm Cleo Musterfeld am 28.12.2026 aus dem Plan"],
  ["hör dich um wer am 1. januar arbeiten würde", "Frag alle, wer am 01.01.2027 arbeiten kann"],
  ["hab ich nächste woche wen doppelt", "Wer hat nächste Woche zwei Schichten am selben Tag?"],
  ["die schicht in modellingen vom dienstag auf freitag schieben", "Verschieb Modellingen Hbf vom 29.12.2026 auf den 01.01.2027"],
  ["alba di und mi raus dafür kira", "Ersetze Alba Testmann am 29.12.2026 durch Kira Vorlage. Dann Ersetze Alba Testmann am 30.12.2026 durch Kira Vorlage"],
  ["sag testdorf am freitag ab und schick die leute nach modellingen", "Versetze Joris Fernbach und Gesa Muster am 25.12.2026 nach Modellingen Hbf. Dann Sag die Schicht in Testdorf BÜ am 25.12.2026 ab"],
  ["Hab ich fer Modellinge am Mittwoch genuch Leit odder net", "Welche Posten sind am 30.12.2026 in Modellingen Hbf offen?"],
  ["Wieviel Stunne hot die Cleo die Woch schun uffm Buckel", "Wie viele Stunden hat Cleo Musterfeld diese Woche gearbeitet?"],
  ["Frog die Cleo ob se am Sunndach kann", "Frag Cleo Musterfeld nach der Verfügbarkeit am 27.12.2026"],
  ["Fahrgemeinschaft, de Enno nemmt ab Mondach de Linus un die Cleo mit", "Leg eine Fahrt am 28.12.2026 nach Musterstadt Gbf an, Fahrer Enno Sandmark, Mitfahrer Linus Tannreich und Cleo Musterfeld"],
])("%s", (q, satz) => { expect(sag(q)).toBe(satz); });
it("jeder Plan-Satz daraus ist einer, den der Plan liest", () => { vi.useFakeTimers({ now: JETZT, toFake: ["Date"] }); schalterLeserSetzen(() => KARTE); try { for (const q of ["bruno steht freitag nicht zur verfügung", "der kunde zahlt in testdorf am mittwoch nur noch einen si", "auftraggeber will mittwoch niemanden in modellingen", "nimm lieber kira als gesa am dienstag in testdorf", "hör dich um wer am 1. januar arbeiten würde"]) expect(planOrdre(sag(q), welt()), q).toBe(true); } finally { vi.useRealTimers(); } });   // die Uhr der Sätze (25.12), nicht die des Tages : am 26.12 war « Freitag » vorbei
it("zwei Aufträge, die der Plan zusammen liest, werden vorher nicht geteilt", () => { vi.useFakeTimers({ now: JETZT, toFake: ["Date"] }); try { expect(teileOrdre("sag testdorf am freitag ab und schick die leute nach modellingen", () => true, welt())).toBe(null); expect(teileOrdre("sag testdorf am freitag ab und schick bruno die adresse", () => true, welt())).toHaveLength(2); } finally { vi.useRealTimers(); } });
it("ein Wort zu viel, und der Satz bleibt : ein Toter, eine Rechnung, eine Nachricht, eine Frage", () => {
  for (const q of ["in modellingen ist am dienstag jemand gestorben", "bruno ist am dienstag gestorben", "bruno dienstag ist gestorben", "der kunde will für testdorf am mittwoch nur noch eine rechnung", "bruno hat verschlafen, schick ihm eine nachricht", "falk hat verschlafen, schick den kira die adresse heute", "wer vertritt elif am dienstag", "cleo ist donnerstag nicht dabei, wenn der zug ausfällt", "der kunde will bruno am dienstag in testdorf sprechen", "bruno kommt mittwoch nicht, hat er gesagt", "arvid vertritt elif", "modellingen ist gestorben"]) expect(planAlltag(q, { welt: welt(), jetzt: JETZT }), q).toBe(null);
});
// Zweite Liste von Z0 (A-COTE-176, Teil A1).
it.each([
  ["Wochenplan raus an alle", "Schick den Plan für nächste Woche an alle"],
  ["wochenplan kw 53 raus an alle", "Schick den Plan für KW 53 an alle"],
  ["kopier mir die Woche rüber auf die nächste", "Kopiere die Woche 52 auf die nächste"],
  ["ist einer doppelt drin nächste Woche", "Wer hat nächste Woche zwei Schichten am selben Tag?"],
  ["Haben alle den Plan für nächste Woche gesehen, wer hat ihn nicht aufgemacht", "Wer hat den Plan für nächste Woche noch nicht gesehen oder bestätigt?"],
  ["wer war letzte Woche in Testdorf, ich brauch nur die Namen", "Wer hat letzte Woche in Testdorf BÜ gearbeitet?"],
  ["Bruno ist krank, nimm ihn raus bis Sonntag", "Melde Bruno Probst-Probe krank bis 27.12.2026. Dann Nimm Bruno Probst-Probe vom 24.12.2026 bis 27.12.2026 aus dem Plan"],
])("%s", (q, satz) => { expect(sag(q)).toBe(satz); });
it.each(["kopier mir den dienstag auf mittwoch", "ist einer doppelt im lager nächste woche", "haben alle den Mietvertrag gesehen", "wer war letzte woche in testdorf krank"])("bleibt, wie es ist: %s", (q) => { expect(planAlltag(q, { welt: welt(), jetzt: JETZT })).toBe(null); });
// Aufschreiben, was passiert ist : ein Vorfall. Verletzte und Namen gehen nicht diesen Weg.
it.each([
  ["schreib auf, in Musterstadt ist ein Absperrgitter umgefallen, niemand verletzt", "Erfasse einen Vorfall in Musterstadt Gbf: Absperrgitter umgefallen, niemand verletzt"],
  ["bitte trag ein: in testdorf wurde gestern ein kabel gestohlen", "Erfasse einen Vorfall in Testdorf BÜ: Kabel gestohlen, am 23.12.2026"],
])("%s", (q, satz) => { expect(sag(q)).toBe(satz); });
it.each(["schreib auf, in Musterstadt wurde ein Mann verletzt, Gerüst umgefallen", "schreib auf, in Musterstadt ist die Heizung kaputt", "schreib auf, in Testdorf hat Joris Fernbach ein Gitter beschädigt", "schreib auf, in Testdorf wurde die Arbeit abgebrochen"])("kein Vorfall von hier: %s", (q) => { expect(planAlltag(q, { welt: welt(), jetzt: JETZT })).toBe(null); });
it("einplanen und ihr schreiben : zwei Bitten, die Nachricht geht an die Person", async () => { schalterLeserSetzen(() => KARTE); const { zweiBitten } = await import("../../modules/assistent/voll1224/zweiAuftraege1225.js"), z = (q) => (zweiBitten(q, { welt: welt(), kontext: kontext(), jetzt: JETZT }) || []).map((x) => x.satz);
  expect(z("setz kira am montag nach modellingen und schreib ihr: treffpunkt ist das tor")).toEqual(["setz kira am montag nach modellingen", "Schick Kira Vorlage eine Nachricht: Treffpunkt ist das tor"]);
  expect(z("hol kira am montag aus modellingen und sag ihr, sie soll anrufen")[1]).toBe("Sag Kira Vorlage, sie soll anrufen"); });
