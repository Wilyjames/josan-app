// Les événements que le serveur écrit lui-même, et les « Später » là où le Kompass les garde.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
const auf = vi.hoisted(() => ({ liste: "[]" }));
vi.mock("../../../smart/speicher.js", () => ({ geraeteSpeicher: () => ({ getItem: (k) => (k === "josan:smart:aufschuebe" ? auf.liste : null), setItem() {} }) }));
import { listeAusApp } from "../teile.js";
import { WORTE } from "../worte.js";
import { kurzHash } from "../../../zwillingZustand/kurzHash.js";
import { aufschubNeu } from "../../../../lib/smart/aufschub.js";
import { ZUSTAND_SCHALTER, zustandSetzen, _zustandZuruecksetzen } from "../../../zwillingZustand/zustand.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";

const jetzt = Date.parse("2030-01-09T09:00:00Z"), SQL = "supabase/migrations/";
const fakt = (o) => ({ quelle: "ereignis", schwere: "rot", daten: {}, ...o });
const setzen = (fakten) => zustandSetzen({ fakten, ich: ["einsatzleiter"], gelesenAm: "2030-01-09T08:59:00Z" });

describe("Ereignisse des Servers", () => {
  beforeAll(() => { _readFromFuerBank({ [ZUSTAND_SCHALTER]: "an" }); });
  afterAll(() => { _readFromFuerBank({}); _zustandZuruecksetzen(); });

  it("jedes Ereignis, dem das Laufwerk einen Titel gibt, hat hier seine Worte", () => {
    const datei = readdirSync(SQL).sort().filter((f) => /create or replace function public\.zwilling_ereignis_titel/i.test(readFileSync(SQL + f, "utf8"))).pop(), t = readFileSync(SQL + datei, "utf8");
    const arten = [...t.slice(t.search(/function public\.zwilling_ereignis_titel/i)).split("end;")[0].matchAll(/when '([a-z_]+)'/g)].map((m) => m[1]);
    expect(arten.length).toBeGreaterThan(8); for (const a of arten) { expect(WORTE[a], a).toBeTruthy(); expect(WORTE[a].folge, a).toBeTruthy(); expect(WORTE[a].geste, a).not.toBe("Öffnen"); }
  });
  it("Schicht ohne Besetzung heute: vor der Unterschrift und der Rechnung, Datum einmal, mit Folge und Knopf", () => {
    setzen([fakt({ id: "kompass:rechnung_fehlt:1", quelle: "kompass", regel: "rechnung_fehlt", titel: "R", daten: { tag: "2030-01-09" } }), fakt({ id: "ereignis:ausfall:1", regel: "ausfall", titel: "Schicht ohne Besetzung · 09.01.2030", daten: { tag: "2030-01-09", ziel: "plan" } }), fakt({ id: "kompass:einweisung_fehlt:1", quelle: "kompass", regel: "einweisung_fehlt", titel: "E", daten: { tag: "2030-01-09" } })]);
    const [a] = listeAusApp("einsatzleiter", { jetzt }).vorn;
    expect(a.regel).toBe("ausfall"); expect(a.was).toBe("Eine Schicht hat keine Besetzung"); expect(a.wann).toContain("09.01.2030"); expect(a.folge).toBeTruthy(); expect(a.geste).toBe("Schicht besetzen"); expect(a.ziel.view).toBe("plan");
  });
  it("« Später » kommt aus dem Speicher des Kontos, ohne dass der Bildschirm etwas angibt", () => {
    setzen([fakt({ id: "ereignis:panne:1", regel: "panne", titel: "P" })]); auf.liste = "[]"; const [e] = listeAusApp("einsatzleiter", { jetzt }).eintraege; expect(e.regel).toBe("panne");
    auf.liste = JSON.stringify(e.spaeter.map((a) => aufschubNeu({ aufgabe: a, art: "vertagt", grund: "Später", bis: "2030-01-10T05:00:00Z", jetzt: "2030-01-09T08:00:00Z" })));
    const r = listeAusApp("einsatzleiter", { jetzt }); expect(r.eintraege).toEqual([]); expect(r.vertagt.map((x) => x.id)).toEqual(["ereignis:panne:1"]);
  });
  it("eine Vorwarnung sagt, WAS abläuft: Worte, Ort und Knopf der Sache ; steht die Sache selbst in der Liste, zählt nur sie", () => {
    auf.liste = "[]"; const vor = fakt({ id: "vorwarnung:ab", regel: "frist_droht", schwere: "orange", titel: "Frist heute: Rechnung zur Woche fehlt", frist: "2030-01-09", daten: { quelle_fakt: "kompass:rechnung_fehlt:1", quelle_regel: "rechnung_fehlt", vor_der_abweichung: true } });
    const quelle = fakt({ id: "kompass:rechnung_fehlt:1", quelle: "kompass", regel: "rechnung_fehlt", titel: "R", frist: "2030-01-09", daten: { baustelle: "Musterstadt" } });
    setzen([vor]); const a = listeAusApp("einsatzleiter", { jetzt }); expect(a.eintraege.length).toBe(1);
    expect(a.eintraege[0]).toMatchObject({ was: WORTE.rechnung_fehlt.was, folge: WORTE.rechnung_fehlt.folge, geste: WORTE.rechnung_fehlt.geste, bis: "heute", regel: "frist_droht" }); expect(a.eintraege[0].warum).toMatch(/Rechnungs-Nr.*Nummer am Kasten/);
    setzen([quelle, vor]); const b = listeAusApp("einsatzleiter", { jetzt }); expect(b.eintraege.length).toBe(1); // A1 (23.12, zwillingZustand/zustand.js) : la file écarte déjà le préavis dont le fait est là, avec la clé ou sans : un seul point, plus deux
    expect(b.zahlen.offen).toBe(1); expect(b.eintraege[0]).toMatchObject({ regel: "rechnung_fehlt", wo: "Musterstadt", anzahl: 1, bis: "heute" }); expect(b.eintraege[0].ids).toEqual(["rechnung_fehlt:1"]);
    expect(b.gruppen.reduce((n, g) => n + g.anzahl, 0)).toBe(1);
  });
  it("eine Vorwarnung zum Lohn verrät nichts ; ohne Angabe der Sache bleibt ihr Titel", () => {
    setzen([fakt({ id: "vorwarnung:l", regel: "frist_droht", titel: "Frist morgen: Lohn von Person X", frist: "2030-01-10", daten: { quelle_fakt: "kompass:lohn_ist_abweichung:9", quelle_regel: "lohn_ist_abweichung" } }), fakt({ id: "vorwarnung:o", regel: "frist_droht", titel: "Frist morgen: Schein", frist: "2030-01-10" })]);
    const l = listeAusApp("einsatzleiter", { jetzt }).eintraege, x = l.find((e) => e.id === "vorwarnung:l"), o = l.find((e) => e.id === "vorwarnung:o"); expect(JSON.stringify(x)).not.toMatch(/Person X/); expect(x.was).toBe(WORTE.lohn_ist_abweichung.was); expect(o.was).toBe("Frist morgen: Schein"); expect(o.warum).toBe(null);
  });
  it("LV-Wächter: Ort und einfacher Satz ; eine Karte für mehrere sagt, wo man anfängt ; eine Panne sagt die Folge ; der Tag steht einmal da", () => {
    auf.liste = "[]"; const fall = (id, sorte, o) => ({ id, sorte, zustand: "offen", zustaendig: "einsatzleiter", titel: sorte, objekte: [], folgen: [], gesten: [], personen: [], ...o });
    setzen([fakt({ id: "ereignis:lv:1", regel: "lv_waechter", titel: "LV-Wächter · Projekt Übung · Los 1: LV fast verbraucht (geleistet) — Nachtrag prüfen" }), fakt({ id: "kompass:ln_fehlt:1", quelle: "kompass", regel: "ln_fehlt", titel: "L", daten: { anzahl: 16 } })]);
    const FAELLE = { faelle: [fall("ln-b", "Leistungsnachweis fehlt", { zustaendig: "lnb", baustelle: "Spätort", fristIso: "2030-01-12" }), fall("ln-a", "Leistungsnachweis fehlt", { zustaendig: "lnb", baustelle: "Frühort", fristIso: "2030-01-10" }), fall("p", "Panne oder Schaden", { titel: "Bus 5 Panne: gemeldet" }), fall("s", "Stelle unbesetzt", { titel: "Testdorf: eine SI fehlt am 11.01.2030", baustelle: "Testdorf", fristIso: "2030-01-11T06:00" })], nichtGelesen: [] };
    const l = listeAusApp("einsatzleiter", { jetzt, dazu: { FAELLE } }).eintraege, von = (r) => l.find((e) => e.regel === r);
    expect(von("lv_waechter")).toMatchObject({ was: "Fast alles ist abgerufen", wo: "Projekt Übung, Los 1", geste: "Nachtrag prüfen" }); expect(von("ln_fehlt").wo).toMatch(/^zuerst: Frühort, bis Do 10\.01\.2030$/);
    expect(von("panne")).toMatchObject({ was: "Bus 5 Panne: gemeldet", folge: WORTE.panne.folge, geste: "Schicht prüfen" }); const s = l.find((e) => e.id === "s"); expect(s.was).toBe("Testdorf: eine SI fehlt"); expect(s.wann).toContain("11.01.2030");
  });
  it("ein Nachweis, der eine kommende Schicht nicht deckt: die Einsatzleitung sichert die Schichten, die Verwaltung erneuert ihn ; vorbei ist vorbei", () => {
    auf.liste = "[]"; const n = (tag) => fakt({ id: "kompass:nachweis_laeuft_ab:p6|madokument|d1", quelle: "kompass", regel: "nachweis_laeuft_ab", schwere: "orange", titel: "Nachweis läuft vor einer geplanten Schicht ab", frist: "2030-01-04", daten: { tag, stand: "abgelaufen", person: "Person X", baustelle: "Testdorf", objekte: ["Schein A"] } });
    const sieht = (profil, f) => { zustandSetzen({ fakten: [f], ich: [profil], gelesenAm: "2030-01-09T08:59:00Z" }); return listeAusApp(profil, { jetzt }).eintraege; };
    const [e] = sieht("einsatzleiter", n("2030-01-10")); expect(e).toMatchObject({ was: "Betroffene Schichten bis zur Erneuerung absichern", wo: "Testdorf", geste: "Schicht prüfen", meins: true, warumDu: "Deine Aufgabe als Einsatzleitung." }); expect(e.ziel.view).toBe("plan");
    expect(sieht("verwaltung", n("2030-01-10"))[0]).toMatchObject({ geste: "Nachweis öffnen", meins: true, warumDu: "Deine Aufgabe als Verwaltung." });
    expect(sieht("einsatzleiter", n("2030-01-08"))[0]).toMatchObject({ meins: false }); expect(sieht("teamleiter", n("2030-01-10"))[0]).toMatchObject({ meins: false });
  });
  it("eine Panne, die eine Schicht berührt: beim Fuhrpark und bei der Einsatzleitung je EINE Zeile mit dem Fahrzeug, auch wenn der Server sie schon meldet", () => {
    auf.liste = "[]"; const ziel = (o) => `/?ort=${encodeURIComponent(o)}`, panne = { id: "panne-e6", sorte: "Panne oder Schaden", zustand: "offen", zustaendig: "fuhrpark", titel: "XX-YY 6 · Bus 6: Panne gemeldet", objekt: "fahrzeug:f6", objekte: ["fahrzeug:f6"], baustelle: "Testdorf", fristIso: "2030-01-10", folgen: [], personen: [], gesten: [{ name: "Fahrzeug öffnen", ziel: ziel("/fzliste") }], auchBei: { einsatzleiter: [{ name: "Schicht prüfen", ziel: ziel("/plan/kw02-2030") }] } };
    const DRAN = { vorgaenge: [], nichtGelesen: [], vertretung: {} }, sieht = (profil, faelle, fakten = []) => { zustandSetzen({ fakten, ich: [profil], gelesenAm: "2030-01-09T08:59:00Z" }); return listeAusApp(profil, { jetzt, dazu: { FAELLE: { faelle, nichtGelesen: [] }, DRAN } }).eintraege; };
    const server = fakt({ id: "ereignis:panne:fahrzeug:f6", regel: "panne", schwere: "orange", titel: "Panne am Fahrzeug" });
    for (const fakten of [[], [server]]) { const e = sieht("einsatzleiter", [panne], fakten); expect(e.length).toBe(1); expect(e[0]).toMatchObject({ was: panne.titel, wo: "Testdorf", geste: "Schicht prüfen", dringend: true }); expect(e[0].ziel.view).toBe("plan"); expect(e[0].ids.length).toBe(1 + fakten.length); }
    expect(sieht("fuhrpark", [panne], [server]).map((e) => [e.was, e.geste])).toEqual([[panne.titel, "Fahrzeug öffnen"]]); expect(sieht("material", [panne])).toEqual([]);
    expect(sieht("einsatzleiter", [{ ...panne, auchBei: undefined }])).toEqual([]);   // keine Schicht hängt daran: allein beim Fuhrpark
  });
  it("dieselbe leere Schicht als Ereignis und als Fall: eine Zeile ; derselbe Tag, eine andere Baustelle: zwei", () => {
    auf.liste = "[]"; const W = "07.01-13.01.30", ref = (b, d) => `ereignis:ausfall:schicht:${kurzHash(`schicht:${W}|${b}|${d}`)}`, ereignis = (b, d) => fakt({ id: ref(b, d), regel: "ausfall", titel: "Schicht ohne Besetzung · 10.01.2030", daten: { tag: "2030-01-10", ziel: "plan" } });
    const FAELLE = { faelle: [{ id: "abwesend-a", sorte: "Stelle unbesetzt", zustand: "blockiert", zustaendig: "einsatzleiter", titel: "Aort: eine SI fällt am 10.01.2030 aus", baustelle: "Aort", fristIso: "2030-01-10T07:00", objekte: ["schicht:1-3"], folgen: [{ ort: "einsatzleitung", was: "Aort, Do 10.01.2030, 07:00–15:00 Uhr: Team nicht vollständig", zustand: "offen" }], gesten: [], personen: [], rechnung: { ids: [`${W}|1|3`] } }], nichtGelesen: [] };
    setzen([ereignis(1, 3), ereignis(3, 3)]); const l = listeAusApp("einsatzleiter", { jetzt, dazu: { FAELLE } });
    expect(l.eintraege.map((e) => e.ids.length).sort()).toEqual([1, 2]); expect(l.eintraege.find((e) => e.id === "abwesend-a").folge).toBe("Team nicht vollständig"); expect(l.eintraege.find((e) => e.id === "abwesend-a").ids).toContain(ref(1, 3)); expect(l.eintraege.find((e) => e.regel === "ausfall").ids).toEqual([ref(3, 3)]); expect(l.zahlen.offen).toBe(2);
    // die Leitung sieht das Ereignis: mit dem Ort des Falls, und nicht noch einmal unter « Eilig bei anderen »
    zustandSetzen({ fakten: [ereignis(1, 3)], ich: ["chefin"], gelesenAm: "2030-01-09T08:59:00Z" }); const c = listeAusApp("chefin", { jetzt, dazu: { FAELLE, DRAN: { vorgaenge: [], nichtGelesen: [], vertretung: {} } } });
    expect(c.eintraege.map((e) => [e.regel, e.wo])).toEqual([["ausfall", "Aort"]]); expect(c.andere).toEqual([]);
  });
});
