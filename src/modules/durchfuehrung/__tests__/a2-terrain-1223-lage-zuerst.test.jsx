// A2-TERRAIN · 23.12.2026 — INFO-STANDARD, Durchführung : une cause = une ligne, le nombre = sa liste. Personnes inventées.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { durchfuehrungLage, heuteLaufend, endeVon, namenText, alsPunkt, lageZuerstAn, LAGE_ZUERST_SCHALTER } from "../lageZuerst.js";
import { InfoZeile } from "../../gemeinsam/info/InfoZeile.jsx";
import { zaehlen } from "../../gemeinsam/info/info.js";
import LageZuerst from "../components/LageZuerst.jsx";

const D = (t) => new Date(2026, 11, 21 + t);
const z = (name, tag, x = {}) => ({ id: name + tag, name, schichtKey: `b0:t${tag}:p0`, tag, datum: D(tag), von: "07:00", bis: "15:00", net: 480, baustelle: "Musterstadt Gbf", status: "offen", ...x });
const LISTE = [z("Alba Testmann", 0), z("Bruno Probe", 0), z("Cleo Muster", 1, { status: "durchgefuehrt" }), z("Dario Beispiel", 1),
  z("Gesa Platzhalter", 1, { unbestaetigt: true }), z("Hanno Scheinbar", 1, { unbestaetigt: true }), z("Alba Testmann", 2), z("Ida Alt", 0, { alt: 1 })];
const lage = (x = {}) => durchfuehrungLage({ liste: LISTE, abwesend: (e) => (e.name === "Dario Beispiel" ? { typ: "krank" } : null),
  statusVon: (e) => (e.name === "Hanno Scheinbar" ? { st: "abgelehnt", grund: "Termin" } : null), gesperrt: (e) => !!e.alt, ...x });

describe("Durchführung : was jetzt zählt", () => {
  afterEach(() => _readFromFuerBank({}));
  it("ausgeliefert AUS", () => { _readFromFuerBank({}); expect(lageZuerstAn()).toBe(false); _readFromFuerBank({ [LAGE_ZUERST_SCHALTER]: "an" }); expect(lageZuerstAn()).toBe(true); });
  it("jeder offene Einsatz steht in genau EINER Ursache, und die Zahl ist ihre Liste", () => {
    const l = lage(); const alle = l.faelle.flatMap((f) => f.eintraege);
    expect(alle.length).toBe(l.offen); expect(new Set(alle).size).toBe(7);
    for (const f of l.faelle) expect(f.eintraege.length).toBe(f.anzahl);
    expect(l.faelle.map((f) => [f.id, f.anzahl])).toEqual([["rest", 3], ["krank", 1], ["abgelehnt", 1], ["ohne_antwort", 1], ["monat_zu", 1]]);
    expect(l.satz).toBe("1 von 8 beendeten Einsätzen dieser Woche ist festgestellt, 7 fehlen noch.");
  });
  it("die sieben Antworten stehen in jeder Zeile", () => {
    for (const f of lage().faelle) { expect(zaehlen(alsPunkt(f)), f.id).toBe(7); expect(alsPunkt(f).eintraege).toHaveLength(f.anzahl); }
    expect(lage().faelle.find((f) => f.id === "abgelehnt").warum).toContain("„Termin“");
    expect(lage({ statusVon: () => ({ st: "abgelehnt" }) }).faelle.find((f) => f.id === "abgelehnt").warum).toBe("Absage ohne eingetragenen Grund");
  });
  it("trotz Krankmeldung : ist nur eine der Schichten zugesagt, sagt die Zeile die Folge für den Lohn trotzdem, mit ihren Stunden", () => {
    const frei = { st: "ok", von: "07:00", bis: "15:00" };   // JUMEAU-2 26.12 : ohne Feststellung UND ohne freigegebene Ist-Zeit zahlt der Lohn die Schicht (ab 01.10.) nicht
    const folge = (...un) => durchfuehrungLage({ istVon: () => frei, liste: un.map((u, i) => z("Dario Beispiel", i, { unbestaetigt: u })), abwesend: () => ({ typ: "krank" }) }).faelle[0].folge;
    expect(folge(false, true)).toBe("Bei 1 von 2 rechnet der Lohn Krank und Schicht für denselben Tag (8 Std.), der Monat lässt sich nicht abschließen");
    expect(folge(false, false)).toBe("Der Lohn rechnet Krank und Schicht für denselben Tag (16 Std.), der Monat lässt sich nicht abschließen");
    expect(folge(true, true)).toBe("Die Schicht bleibt ohne Feststellung");
  });
  it("JUMEAU-2 26.12 — die Folge ist die des Lohns : ohne Feststellung und ohne freigegebene Ist-Zeit kein Lohn", () => {
    const rest = (istVon, x = {}) => durchfuehrungLage({ istVon, liste: [z("Alba Testmann", 0, x), z("Bruno Probe", 1, x)] }).faelle[0].folge, ok = { st: "ok", von: "07:00", bis: "15:00" };
    expect(rest(() => null)).toBe("16 Std. bleiben ohne Lohn, bis sie festgestellt oder die Ist-Zeit freigegeben ist");
    expect(rest((e) => (e.name === "Bruno Probe" ? ok : null))).toBe("8 Std. von 16 Std. bleiben ohne Lohn, bis sie festgestellt oder die Ist-Zeit freigegeben ist");
    expect(rest(() => ok)).toBe("16 Std. zählen in den Lohn, auch wenn jemand gefehlt hat");
    expect(rest(() => ({ ...ok, st: "gemeldet" }))).toContain("ohne Lohn");
    expect(rest(() => null, { datum: new Date(2026, 8, 21) })).toBe("16 Std. zählen in den Lohn, auch wenn jemand gefehlt hat");
  });
  it("was gerade läuft, steht zuerst ; wer eingetragen ist, fehlt nicht", () => {
    const g = [{ bi: 3, tag: 2, baustelle: "Testdorf BÜ", personen: [{ name: "Alba Testmann", geplant: { von: "07:00", bis: "15:00" }, anwesend: "anwesend" }, { name: "Bruno Probe", geplant: { von: "07:00", bis: "15:00" } }] }];
    const um = (std) => heuteLaufend(g, D, new Date(2026, 11, 23, std, 0));
    expect(um(6)).toEqual([]); expect(um(15)).toEqual([]);
    const f = lage({ heute: um(12) }).faelle[0];
    expect([f.id, f.gruppe, f.anzahl, f.wen]).toEqual(["heute_ohne_anwesenheit", "jetzt", 1, "Bruno Probe · Testdorf BÜ"]);
  });
  it("eine Nachtschicht endet am nächsten Morgen, auch wenn sie gestern begann", () => {
    expect(endeVon(z("X", 0, { von: "22:00", bis: "06:00" })).getDate()).toBe(22);
    const g = [{ bi: 1, tag: 1, baustelle: "N", personen: [{ name: "Bruno Probe", geplant: { von: "22:00", bis: "06:00" } }] }];
    expect(heuteLaufend(g, D, new Date(2026, 11, 23, 3, 0))).toHaveLength(1);
  });
  it("Namen : jede Person einmal", () => {
    expect(namenText([{ name: "A" }, { name: "A" }, { name: "B" }])).toBe("A und B"); expect(namenText("ABCDE".split("").map((name) => ({ name })))).toBe("A, B und 3 weitere");
  });
  it("ohne Schreibrecht : Listen ja, feststellen nein", () => {
    const t = renderToStaticMarkup(h(LageZuerst, { lage: lage(), darf: false })); expect(t).toContain("7 fehlen noch"); expect(t.match(/iz-zeile/g)).toHaveLength(5);
    const rest = lage().faelle[0], auf = (darf) => renderToStaticMarkup(h(InfoZeile, { punkt: alsPunkt(rest, { darf }), oeffnen: () => {}, offen: true })), knopf = 'class="iz-tun"';
    expect(auf(true)).toContain(knopf); expect(auf(false)).not.toContain(knopf); expect(auf(false)).toContain("Alba Testmann · Musterstadt Gbf · Mo 21.12., 07:00–15:00 Uhr");
  });
});
