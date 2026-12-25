// S5, 25.12.2026 : die Fragen der dritten Prüfung, die eine Rechnung brauchen, in Mundart gefragt. Erfundene Namen.
import { it, describe, expect } from "vitest";
import { frageText } from "../../modules/assistent/voll1224/klartext1225.js";
import { mitGenau } from "../../lib/assistent/wissen/fragen/leser/genau1225.js";
import { LESER } from "../../lib/assistent/wissen/fragen/leser/index.js";
import { istAenderungsauftrag } from "../../lib/assistent/auftragOffen1224.js"; import { angenommen } from "../../modules/assistent/antwortRuhig/zeilen.js";
const NAMEN = ["Joris Fernbach", "Dario Beispiel", "Cleo Musterfeld"], t7 = (v) => Array(7).fill(v), WELT = { data: { stammdaten: { mitarbeiter: NAMEN.map((name, i) => ({ id: `m${i}`, name })), kunden: [] }, weeks: [{ tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [{ titles: t7("Probeheim Strecke"), days: t7({}), pers: [] }, { titles: t7("Modellingen Hbf"), days: t7({ anr: "A-9005" }), pers: [] }] }] } };
const f = (q, drole) => frageText(q, { welt: WELT, jetzt: new Date("2026-12-24T09:00:00Z"), kontext: { drole } });
describe("die Frage in Mundart findet ihre Rechnung", () => {
  it.each([
    ["lnb", "Kannste mir sagen, welcher LN am längsten offen rumliegt, ich hab da so e schlecht Jefühl", /^⇢ln-f1 laengste/],
    ["lnb", "wieviel prozent von de LNs sind diese monat zu spät jekommen", /^⇢ln-f10 zuspaet diese monat/],
    ["lnb", "wie oft hammer dem dario sein LN zurückjeben müssen dies jahr, is ja nit böse jemeint", /^⇢ln-f10 wieoft Dario Beispiel dieses Jahr/],
    ["lnb", "Un beim Monatsabschluss, welche Baustellen sind denn für Dezember schon komplett?", /^⇢ln-f11 komplett Dezember/],
    ["lnb", "wat hat die cleo da als bemerkung reinjeschrieben, bei dem LN probeheim, ich kann dat nit lesen", /^⇢ln-f4 bemerkung Probeheim Strecke/],
    ["lnb", "stunden im LN modellingen gestern un stunden in der anwesenheit, passt dat zusamme", /^⇢koo-f7 lnstunden$/],
    ["qm", "wo find i die aktuelle checkliste für bahnübergänge und von wann is die", /^⇢koo-f7 checkliste$/],
    ["qm", "durchschnittliche note von de kontrollen im vierten quartal, und wie wars im dritten", /^⇢koo-f7 kontrollnote$/],
    ["lnb", "Man fragt mich eben am Telefon, wann die Rechnung für A-9005 fällig war, wüssten Sie das", /^⇢wi-f14 rechnung Modellingen Hbf$/],
    ["qm", "wie lang brauch ma im schnitt bis a mangel behoben is", /^⇢qm-f14 dauer/],
    ["qm", "welche mängel kommen denn allweil wieder, gib ma die top fünf", /^⇢qm-f6/],
    ["statistiker", "kosten unterkunft pro nacht pro person, haus übungsblick und pension probe, wer billiger", /^⇢unt-f17/],
  ])("%s : %s", (d, q, soll) => expect(f(q, d), q).toMatch(soll));
});
it("ein Ziel ist eine Frage, nie ein Auftrag, und steht nicht im Bild", () => { expect(istAenderungsauftrag("⇢ln-f4 bemerkung Testdorf")).toBe(false); expect(angenommen({ text: "x", satz: "⇢ln-f1 laengste", lesart: { roh: "⇢ln-f1 laengste" } })).not.toContain("⇢"); });
describe("die Rechnung", () => {
  const N = (id, von, bis) => ({ id, titel: `Mangel ${id}`, ziel: { bezeichnung: "Übungstal" }, erfasstAm: `${von}T08:00:00Z`, massnahmen: [], abschluss: bis ? { am: `${bis}T08:00:00Z`, von: "Joris Fernbach", text: "Foto liegt bei" } : null });
  const x = (text, l) => ({ drole: "master", person: null, kontext: {}, heute: "2026-12-24", f: { text, zeit: {} }, welt: { abweichungen: l } });
  it("ein Mangel im Schnitt : nur die abgeschlossenen zählen", () => { const a = LESER["qm-f14"].leser(x("dauer", [N("a", "2026-12-01", "2026-12-03"), N("b", "2026-12-01", "2026-12-07"), N("c", "2026-12-01")])); expect(a.kopf).toBe("Im Schnitt 4 Tage von der Erfassung bis zum Abschluss, bei 2 Abweichungen."); expect(a.grenze).toContain("1 Abweichung ist noch offen"); });
  it("wer hat geschlossen", () => { expect(LESER["qm-f12"].leser(x("geschlossen", [N("a", "2026-12-01", "2026-12-03")])).kopf).toContain("hat Joris Fernbach am 03.12.2026 geschlossen"); });
  it("ohne das Wort antwortet der Leser von gestern", () => { const alt = { "qm-f14": { titel: "t", leser: () => "alt" } }; expect(mitGenau(alt)["qm-f14"].leser(x("älteste", []))).toBe("alt"); });
});
