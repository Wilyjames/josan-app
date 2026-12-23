// PLANSPIEL-FASSUNG · GESTE — le contrat du message, et la traduction en gestes. Portes factices, monde inventé, jamais la vraie base.
import { describe, it, expect } from "vitest";
import { wahlLesen, ablageNehmen, vonDerSeite, ort, antwort, ABLAGE } from "../vertrag.js";
import { uebersetzen, gleicheFunktion } from "../uebersetzen.js";
import { fassungGesteAn, FASSUNG_GESTE_SCHALTER } from "../schalter.js";
import { handFensterMelden, handFenster } from "../../../planspiel1215/host/plan1222/hand/fenster.js";
import { handPlan, handAusfuehren, handZurueck } from "../../../planspiel1215/host/plan1222/hand/index.js";
import { frage, frageHostSetzen, _frageZuruecksetzen } from "../../../../lib/frage.js";
import { falscheWelt } from "../../../planspiel1215/host/plan1222/hand/__tests__/_falsch.js";

const M = (mehr = {}) => ({ kanal: "josan-planspiel", v: 1, art: "uebernehmen", ruf: "r1", titel: "Weg A", grund: "Erster Weg", schichten: [], ...mehr });
/** Une semaine inventée : cells[bloc][tag] = [[personne, fonction], …] ; lage la relit comme l'app. */
function welt(bloecke, mehr = {}) {
  const x = falscheWelt(mehr), { fenster, p } = x;
  fenster.week = { tag: "KW52", monday: new Date(2026, 11, 21), blocks: bloecke.map((b) => ({ titles: b.titel, pers: Array.from({ length: Math.max(...Object.values(b.z).map((l) => l.length)) }, () => ({})) })) };
  fenster.weeks = [fenster.week];
  p.woche = async (t) => (t === "KW52" ? fenster.week : null);
  p.plan = async () => ({ lage: (w, o) => { const c = ((bloecke[o.block] || { z: {} }).z[o.tag] || [])[o.pi]; return c ? { abwesender: c[0], funktion: c[1] } : { abwesender: "", funktion: "" }; } });
  return x;
}
const titel = (t, n = "Halle") => Array.from({ length: 7 }, (_, i) => (i === t ? n : ""));
const S = (o) => ({ id: "KW52|0|1", bau: "Halle", personen: [{ name: "Berta Muster", funktion: "150" }], ...o });
const lies = (m) => { const r = wahlLesen(m); expect(r.ok, r.grund).toBe(true); return r.wahl; };
const arten = (r) => r.aktionen.map((a) => a.art);

describe("Vertrag", () => {
  it("nimmt nur unsere Nachricht, und nur was lesbar ist", () => {
    expect(ort("21.12-27.12.26|6|4")).toEqual({ weekTag: "21.12-27.12.26", block: 6, tag: 4 }); expect(ort("x|1|7")).toBe(null);
    for (const m of [null, {}, M({ v: 2, schichten: [S()] }), M({ ruf: "" }), M(), M({ schichten: [{ id: "kaputt" }] }), M({ schichten: [S({ personen: [{ name: 5 }] })] }), M({ schichten: Array(61).fill(S()) })]) expect(wahlLesen(m).ok).toBe(false);
    const w = lies(M({ boese: 1, schichten: [S({ extra: { a: 1 }, personen: [{ name: " Berta  Muster ", funktion: "150", lohn: 9 }] })], offen: [{ profil: "lohn", text: "x" }, { profil: "fuhrpark", text: "Reifen" }] }));
    expect(w.schichten[0].personen).toEqual([{ name: "Berta Muster", id: "", funktion: "150" }]); expect(w.offen).toEqual([{ profil: "fuhrpark", text: "Reifen" }]); expect(JSON.stringify(w)).not.toMatch(/boese|extra|lohn/);
  });
  it("die Ablage gilt einmal, und nur kurz", () => {
    const m = new Map(), sp = { getItem: (k) => m.get(k) ?? null, removeItem: (k) => m.delete(k) }, leg = (am) => m.set(ABLAGE, JSON.stringify({ am, geste: M({ schichten: [S()] }) }));
    expect(ablageNehmen(sp, 1000)).toBe(null);
    leg(1000); expect(ablageNehmen(sp, 2000).ok).toBe(true); expect(ablageNehmen(sp, 2000)).toBe(null);
    leg(1000); expect(ablageNehmen(sp, 1000 + 11 * 60000)).toMatchObject({ ok: false }); expect(m.size).toBe(0);
    m.set(ABLAGE, "{"); expect(ablageNehmen(sp).ok).toBe(false);
  });
  it("nur aus unserem Rahmen, gleiche Herkunft, richtiger Pfad", () => {
    const s = { location: { pathname: "/planspiel-fassung/" } }, f = { location: { pathname: "/anders/" } }, w = { location: { origin: "https://a" }, document: { querySelectorAll: () => [{ contentWindow: s }, { contentWindow: f }] } };
    expect(vonDerSeite({ origin: "https://a", source: s }, w)).toBe(true);
    for (const e of [{ origin: "https://b", source: s }, { origin: "https://a", source: f }, { origin: "https://a", source: {} }, { origin: "https://a", source: null }]) expect(vonDerSeite(e, w)).toBe(false);
    expect(antwort("r1", "ganz", "ok")).toEqual({ kanal: "josan-planspiel", v: 1, art: "stand", ruf: "r1", stand: "ganz", satz: "ok" });
  });
});

describe("Schalter", () => {
  it("AUS: das Fenster bleibt leer und nichts wird gezeichnet ; AN: beides", () => {
    expect(fassungGesteAn(() => false)).toBe(false); expect(fassungGesteAn(() => "an")).toBe(false);
    expect(handFensterMelden({ a: 1 }, () => false)).toBe(null); expect(handFenster()).toBe(null);
    expect(handFensterMelden({ a: 1 }, (k) => k === FASSUNG_GESTE_SCHALTER)).not.toBe(null); expect(handFenster()).toEqual({ a: 1 });
    expect(handFensterMelden({ a: 1 }, (k) => k === "planspiel:plan_konzept_1222")).toBe(null); handFensterMelden(null, () => false);
  });
});

describe("Vom Weg zum Schritt", () => {
  it("Funktion: Code, Kürzel oder Name, nie geraten", () => { expect(gleicheFunktion("150", "150 SA")).toBe(true); expect(gleicheFunktion("", "150")).toBe(false); expect(gleicheFunktion("100", "150")).toBe(false); });
  it("wer als abwesend gemeldet ist, wird ersetzt ; der Plan geht zuletzt hinaus", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Anton Beispiel", "150"]] } }]), r = await uebersetzen(lies(M({ schichten: [S()] })), x.p);
    expect(arten(r)).toEqual(["plan.ersatz", "plan.senden"]); expect(r.selbst).toEqual([]);
    expect(r.aktionen[0].werte).toEqual({ weekTag: "KW52", block: 0, tag: 1, pi: 0, abwesender: "Anton Beispiel", ersatz: "Berta Muster", ersatzMaId: "m2" });
  });
  it("wer nur in der Probe ausfällt: Einplanen statt ; freie Zeile: Einplanen", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Anton Beispiel", "150"], ["", "100"]] } }]); x.fenster.antraege = [];
    const r = await uebersetzen(lies(M({ schichten: [S({ personen: [{ name: "Berta Muster", funktion: "150" }, { name: "Carl Probe", funktion: "100" }] })], faelltAus: [{ name: "Anton Beispiel", von: "2026-12-22", bis: "2026-12-22" }] })), x.p);
    expect(arten(r)).toEqual(["plan.besetzen", "plan.besetzen", "plan.senden"]); expect(r.aktionen[0].werte.statt).toBe("Anton Beispiel"); expect(r.aktionen[1].werte).not.toHaveProperty("statt"); expect(r.aktionen[1].werte.pi).toBe(1);
  });
  it("nichts wird geraten: besetzter Platz, andere Baustelle, unbekannter oder doppelter Name, fremde Woche", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Carl Probe", "150"]] } }]);
    const eins = async (s, f) => { if (f) f(); const r = await uebersetzen(lies(M({ schichten: [S(s)] })), x.p); expect(r.aktionen).toEqual([]); return r.selbst[0]; };
    expect((await eins({})).grund).toContain("keinen eindeutigen Platz"); expect((await eins({ bau: "Brücke" })).grund).toContain("steht im Wochenplan jetzt Halle"); expect((await eins({ id: "KW52|0|3" })).grund).toContain("keine Schicht mehr");
    expect((await eins({ id: "KW51|0|1" })).grund).toContain("nicht gelesen"); expect((await eins({ personen: [{ name: "Niemand", funktion: "150" }] })).grund).toContain("nicht in den Stammdaten");
    const d = await eins({}, () => x.fenster.stammdaten.mitarbeiter.push({ id: "m9", name: "Berta Muster" })); expect(d.grund).toBe("Es gibt 2 Personen mit dem Namen Berta Muster."); expect(d.ziel).toEqual({ view: "plan", weekTag: "KW52", bi: 0 });
  });
  it("bleibt ein Schritt offen, geht der Plan nicht hinaus", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Anton Beispiel", "150"]] } }]);
    const r = await uebersetzen(lies(M({ schichten: [S({ personen: [{ name: "Berta Muster", funktion: "150" }, { name: "Carl Probe", funktion: "100" }] })] })), x.p);
    expect(arten(r)).toEqual(["plan.ersatz"]); expect(r.planOffen).toBe(true); expect(r.selbst).toHaveLength(1);
  });
  it("wer am selben Tag woanders steht, kommt erst nach seinem Weggang ; ohne Weggang von Hand", async () => {
    const bl = [{ titel: titel(1), z: { 1: [["Anton Beispiel", "150"]] } }, { titel: titel(1, "Brücke"), z: { 1: [["Berta Muster", "150"]] } }], x = welt(bl);
    const zwei = S({ id: "KW52|1|1", bau: "Brücke", personen: [{ name: "Carl Probe", funktion: "150" }], bleiben: [] });
    const r = await uebersetzen(lies(M({ schichten: [S(), zwei] })), x.p); expect(r.aktionen.map((a) => a.werte.name || a.werte.ersatz || "-")).toEqual(["Carl Probe", "Berta Muster", "-"]);
    const o = await uebersetzen(lies(M({ schichten: [S()] })), x.p); expect(o.aktionen).toEqual([]); expect(o.selbst[0].grund).toContain("schon woanders eingeplant");
  });
  it("steht die Person schon dort: nichts zu tun", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Berta Muster", "150"]] } }]), r = await uebersetzen(lies(M({ schichten: [S()] })), x.p); expect(r).toMatchObject({ aktionen: [], selbst: [] });
  });
  it("Fahrzeug: nur mit eindeutigem Kennzeichen und Fahrer ; wer es schon hat, bekommt keinen Schritt", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [] } }]), los = async (f) => uebersetzen(lies(M({ schichten: [S({ personen: [], fahrzeug: f })] })), x.p);
    const r = await los({ name: "Bus B XX-1", fahrer: "Berta Muster" }); expect(r.aktionen[0]).toMatchObject({ art: "fahrzeug.zuordnen", werte: { fahrzeugId: "f1", mitarbeiterId: "m2" }, basis: { maId: "m1" } }); expect(r.aktionen[0].werte).not.toHaveProperty("grund");
    expect((await los({ name: "B-XX 1", fahrer: "Anton Beispiel" })).aktionen).toEqual([]); expect((await los({ name: "Z-9", fahrer: "Berta Muster" })).selbst[0].grund).toContain("nicht im Fuhrpark"); expect((await los({ name: "B-XX 1" })).selbst[0].grund).toContain("keinen Fahrer");
  });
  it("der Rest wird eine Aufgabe je Profil ; ohne Fenster: nicht gelesen", async () => {
    const x = welt([{ titel: titel(1), z: { 1: [["Berta Muster", "150"]] } }]), r = await uebersetzen(lies(M({ offen: [{ profil: "unterkunft", text: "Bett klären" }, { profil: "unterkunft", text: "Schlüssel" }] })), x.p);
    expect(r.aktionen).toHaveLength(1); expect(r.aktionen[0].werte).toMatchObject({ besitzerRolle: "unterkunft", titel: "Weg A: 2 Punkte klären" });
    x.p.fenster = () => null; expect((await uebersetzen(lies(M({ schichten: [S()] })), x.p)).nichtGelesen).toBeTruthy();
  });
});

describe("Was die App unterwegs fragt, und was zurückgeht", () => {
  it("die Feuille leiht sich die Frage der App und gibt sie zurück", async () => {
    _frageZuruecksetzen(); const wer = [], app = frageHostSetzen((e) => { wer.push("app"); e.aufloesen(true); }), blatt = frageHostSetzen((e) => { wer.push("blatt"); e.aufloesen(true); });
    await frage({}); blatt(); await frage({}); expect(wer).toEqual(["blatt", "app"]);
    const b2 = frageHostSetzen((e) => { wer.push("b2"); e.aufloesen(true); }); app(); await frage({}); b2(); expect(wer.at(-1)).toBe("b2");
    let still = true; frage({}).then(() => { still = false; }); await Promise.resolve(); expect(still).toBe(true); _frageZuruecksetzen();   // plus personne : la question attend, jamais un hôte parti
  });
  it("eine Aufgabe trägt das Profil, das sie gibt ; bleibt sie liegen, geht der Plan trotzdem zurück", async () => {
    const x = falscheWelt(), akt = [{ id: "a", art: "plan.ersatz", werte: { weekTag: "KW52", block: 0, tag: 1, pi: 0, abwesender: "Anton Beispiel", ersatz: "Berta Muster", ersatzMaId: "m2" } }, { id: "b", art: "aufgabe.zuweisen", werte: { besitzerRolle: "fuhrpark", titel: "Reifen", deadline: "2027-01-08" } }];
    const erg = await handAusfuehren(await handPlan(akt, { porten: x.p }), { ja: true, porten: x.p }); expect(erg.stand).toBe("ganz");
    expect(x.ruf.find((r) => r[0] === "todoSpeichern")[1]).toMatchObject({ gesetztVon: "chefin", zugewiesenVon: "Dora Leitung" });
    x.welt.kaputt.todoLoeschen = "Nur wer die Aufgabe gegeben hat, kann sie löschen"; const z = await handZurueck(erg, { porten: x.p });
    expect(z.stand).toBe("teilweise"); expect(x.welt.zelle.abwesender).toBe("Anton Beispiel"); expect(z.schritte[1].grund).toContain("Rückgängig ging nicht");
  });
});
