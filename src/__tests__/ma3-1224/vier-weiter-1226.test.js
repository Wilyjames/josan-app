// MA-3, 26.12.2026 (zwilling:vier_apps_1226) — ein gesagter Satz öffnet die andere Anwendung auf derselben Sache, legt eine Karte hin oder fragt nach. Erfundene Namen.
import { describe, it, expect } from "vitest";
import { weiterSatz, sacheZu, textVon, teamKarte, dingeFuer } from "../../modules/assistent/voll1224/vierWeiter1226.js"; import { weiterAuf } from "../../modules/assistent/voll1224/vierAuf1226.js";
import { xRuf } from "../../lib/assistent/trainiert/marken1225.js"; import { xAntwort } from "../../modules/assistent/voll1224/xKlassen1226.js";
const W = { data: { weeks: [{ blocks: [{ titles: ["Bahnhof Muster"], days: [{ kunde: "Muster AG" }] }] }], stammdaten: { mitarbeiter: [{ id: "m1", name: "Enno Probe" }, { id: "m2", name: "Alba Test" }], kunden: ["Muster AG"] } }, fragen: { fuhrpark: { wert: { fahrzeuge: [{ id: "f1", name: "Bus 6", kennzeichen: "MU-ST 6" }] } } } };
const antwort = (stand, text = "Enno Probe arbeitet am Montag in Bahnhof Muster.") => ({ id: "a1", text: "wo ist enno", e: { frageStand: stand }, f: { art: "antwort", saetze: [{ text, kopf: true }] } });
const ENNO = { person: "Enno Probe", zeit: { genannt: "tag", tag: "2026-12-28" } }, s = (satz, faden = [antwort(ENNO)], drole = "chefin") => weiterSatz(satz, { faden, welt: W, drole, heute: "2026-12-26" });

describe("Öffnen", () => {
  it("die Sache der letzten Antwort, mit ihrem Tag", () => { for (const [satz, app] of [["zeig mir das im Zwilling", "zwilling"], ["öffne das in Smart", "smart"]]) expect(s(satz)).toEqual({ auf: { app, sache: { art: "person", id: "mitarbeiter:m1", name: "Enno Probe", tag: "2026-12-28" } } }); });
  it("und gleich weiter : die Sache bleibt dieselbe", () => { const auf = s("zeig mir das im Zwilling").auf; expect(s("und jetzt öffne das in Smart", [antwort(ENNO), { id: "a2", text: "zeig mir das im Zwilling", e: {}, f: { art: "antwort", saetze: [] }, vaSache: auf.sache }])).toEqual({ auf: { ...auf, app: "smart" } }); });
  it("ohne eine Sache davor fragt Wily, mit dem Weg in die Anwendung", () => { const r = s("zeig mir das im Zwilling", []); expect(r.f.art).toBe("praezisierung"); expect(r.f.vorschlaege[0].text).toBe("Öffne Zwilling"); expect(s("Öffne Zwilling", [])).toEqual({ auf: { app: "zwilling", sache: null } }); });
  it("eine andere Frage geht ihren Weg", () => { for (const x of ["wer arbeitet morgen in Bahnhof Muster", "was hat der zwilling heute getan", "Enno ist krank"]) expect(s(x)).toBe(null); });
});
describe("Ins Team schreiben : eine Karte, nichts geht allein hinaus", () => {
  it("an die Person", () => { expect(s("schreib das ins Team")).toEqual({ karte: "Schick Enno Probe eine Nachricht: Enno Probe arbeitet am Montag in Bahnhof Muster." }); });
  it("an die Baustelle, mit dem Tag ; ein Fahrzeug an den Fuhrpark", () => {
    expect(s("schreib das ins Team", [antwort({ baustelle: "Bahnhof Muster", zeit: { genannt: "tag", tag: "2026-12-28" } }, "Zwei Leute.")]).karte).toBe("⇢g:team Sag allen in Bahnhof Muster am 28.12.2026 Bescheid: Zwei Leute.");
    expect(teamKarte({ art: "fahrzeug", id: "fahrzeug:f1", name: "Bus 6" }, "Bus 6 fährt Enno.")).toBe("⇢g:fragen Frag den Fuhrpark: Bus 6 fährt Enno."); });
  it("der Montag einer laufenden Woche ist vorbei : die Karte nimmt den nächsten Einsatz", () => { expect(s("schreib das ins Team", [antwort({ baustelle: "Bahnhof Muster", zeit: { genannt: "woche", woche: { montag: "2026-12-21" } } }, "Zwei Leute.")]).karte).toBe("⇢g:team Sag allen in Bahnhof Muster Bescheid: Zwei Leute."); });
  it("jeder Satz endet mit einem Punkt ; die Quelle bleibt bei Wily", () => { expect(textVon({ f: { art: "antwort", saetze: [{ text: "Bahnhof Muster" }, { text: "Zwei Leute." }, { text: "Gerechnet aus dem Wochenplan." }] } })).toBe("Bahnhof Muster. Zwei Leute."); });
  it("nach « Smart ist offen » geht die Antwort davor ins Team, nicht dieser Satz", () => { const auf = (sache) => ({ id: "a2", text: "öffne das in Smart", e: {}, f: { art: "antwort", saetze: [{ text: "Smart ist offen." }] }, vaAuf: true, vaSache: sache }), soll = "Schick Enno Probe eine Nachricht: Enno Probe arbeitet am Montag in Bahnhof Muster.";
    expect(s("schreib das ins Team", [antwort(ENNO), auf(s("öffne das in Smart").auf.sache)]).karte).toBe(soll); expect(s("schreib das ins Team", [antwort(ENNO), auf(null)]).karte).toBe(soll); });
  it("kein Text oder niemand, an den es geht : Wily fragt", () => { expect(s("schreib das ins Team", []).f.saetze[0].text).toBe("Was soll ins Team?"); expect(s("schreib das ins Team", [{ ...antwort({}), text: "wie spät ist es" }]).f.saetze[0].text).toBe("An wen soll das gehen?"); });
  it("eine Antwort, die noch gelesen wird, und ein Nein sind kein Text", () => { expect(textVon(antwort({}, "Fahrzeuge: wird gelesen …"))).toBe(""); expect(textVon({ f: { art: "refus", saetze: [{ text: "Das habe ich nicht gemacht." }] } })).toBe(""); });
  it("App der Mitarbeiter : an die Disposition ; Smart und Zwilling gibt es dort nicht", () => { expect(s("schreib das ins Team", [antwort({}, "Morgen 06:00.")], "").karte).toBe("⇢g:ma_nachricht Schreib der Disposition: Morgen 06:00."); expect(s("zeig mir das im Zwilling", [antwort(ENNO)], "")).toBe(null); });
});
describe("Der trainierte Leser nennt die Klasse", () => {
  it("jede gelernte Klasse hat eine Antwort", () => { for (const k of ["smart-oeffnen-das", "smart-oeffnen-name", "smart-oeffnen-nichts", "team-oeffnen-das", "team-oeffnen-name", "team-oeffnen-nichts", "team-schreiben-das", "zwilling-oeffnen-das", "zwilling-oeffnen-name", "zwilling-oeffnen-nichts"]) { const ruf = xRuf(`va:${k}`, "schwups mal rüber mit Enno Probe"); expect(ruf, k).toMatch(/^⇢va:/u); const r = s(ruf); expect(r && (r.auf || r.karte), k).toBeTruthy(); } });
  it("sie gilt nur mit Büroprofil und mischt sich nicht mit den « x: »", () => { expect(s("⇢va:smart-oeffnen-das rüber", [antwort(ENNO)], "")).toBe(null); expect(xAntwort("⇢va:smart-oeffnen-das rüber", { kontext: { drole: "chefin" } })).toBe(null); });
});
describe("Die Sache hinter Antwort und Karte", () => {
  it("die Karte nennt sie", () => { expect(sacheZu({ text: "trag Enno Probe krank ein", befehl: {} }, dingeFuer(W, "chefin"))).toMatchObject({ art: "person", name: "Enno Probe" }); });
  it("ein Nein hat keine", () => { expect(sacheZu({ text: "Enno Probe", f: { art: "refus" } }, dingeFuer(W, "chefin"))).toBe(null); });
  it("nur, was das Profil im Menü sieht", () => { expect(dingeFuer(W, "").length).toBe(0); expect(dingeFuer(W, "chefin").map((d) => d.art)).toContain("fahrzeug"); });
});
describe("Die Tür", () => {
  const T = (allow, gut = true) => ({ an: () => true, host: () => ({ drole: "chefin", allow, view: "plan", oeffne: () => gut }), darf: (v, h) => h.allow.includes(v), stadtFuer: async () => () => true, wer: () => null });
  it("offen, nicht freigeschaltet, nicht aufgegangen", async () => {
    globalThis.window ||= { location: { pathname: "/", search: "" }, document: { scrollingElement: null } };
    const sache = { art: "person", id: "mitarbeiter:m1", name: "Enno Probe", tag: "2026-12-28" }, kopf = async (T0, x = sache, geh = () => true) => (await weiterAuf({ app: "smart", sache: x }, geh, T0)).saetze[0].text;
    expect(await kopf(T(["lage"]))).toBe("Smart ist offen: Enno Probe, 28.12.2026."); expect(await kopf(T([]))).toBe("Smart ist für dein Profil nicht freigeschaltet."); expect(await kopf(T(["lage"], false))).toBe("Smart ließ sich gerade nicht öffnen."); expect(await kopf(T(["lage"]), null)).toBe("Smart ist offen."); });
});
