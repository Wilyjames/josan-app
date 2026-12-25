// 25.12.2026 · LE DOSSIER DE SMART (clé zwilling:dossier_1225) : ce qu'on emporte dans la ville et ce qui revient ; « Noch 3, dann ist die Woche fertig ». Mondes INVENTÉS.
import { ersterSatz } from "../../../components/loesen/Loesungen.jsx";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromiumOeffnen, buendeln } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { dossierLoesen, dossierRein, dossierWahl } from "../../../lib/zwilling/dossier1225.js";
import { planKarte } from "../daten/smartPlan.js";
import { nachDruck, planDossier, planZurueck, sonntagVon, wocheFertig } from "../daten/smartDossier.js";

const JETZT = Date.parse("2026-12-24T17:42:00Z"), kasten = (tag, k = 1) => `21.12-27.12.26|${k}|${tag}`;
const stand = { weeks: [], sd: { mitarbeiter: [{ id: "m7", name: "Ida Beispiel" }, { id: "m9", name: "Linus Muster" }] }, fuhrpark: { fahrzeuge: [{ id: "f1", kennzeichen: "XX-UE 101" }], zuordnungen: [] } };
const hilf = (tag, datum, person = "m7", uhr = "07:00–15:00") => ({ schichtId: kasten(tag), personId: person, text: `200 HELFER auf „Beispielhausen Bf“, ${datum}2026, ${uhr} Uhr`, zuBestaetigen: [] });
const option = (mehr = {}) => ({ id: "option-1", rang: 1, titel: "2 Personen springen ein", minutenGerettet: 1350, minutenOffen: 0, stunden: { gerettet: "22,5 Std.", sicher: "0 Std.", offen: "0 Std." }, woche: [4, 5].map((t) => ({ schichtId: kasten(t), baustelle: "Beispielhausen Bf", segment: { von: 1000, bis: 1480 } })),
  schritte: [hilf(4, "Fr 25.12."), hilf(5, "Sa 26.12.", "m9"), { schichtId: kasten(4), fahrzeugId: "f1", personId: "m7", text: "Fahrzeug für „Beispielhausen Bf“, Fr 25.12.2026, 07:00–15:00 Uhr", zuBestaetigen: [] }], handarbeit: [], ...mehr });
const karte = (o = option()) => planKarte({ V: { gelesen: true, lage: { danach: { minutenOffen: 1350, stunden: { offen: "22,5 Std." } } }, optionen: [o], ueberblick: "", nichtGelesen: [] }, stand, titelVon: (x) => x.titel }, { jetzt: JETZT });
const FR = "schicht:2026-12-21:1-4", SA = "schicht:2026-12-21:1-5", zeileVon = (k, id) => k.sicht.zeilen.filter((z) => z.id.startsWith(`21.12-27.12.26|1|${id}|`)).map((z) => z.id);

describe("die Woche geht mit in die Stadt", () => {
  it("jede Schicht einmal, mit der Nummer der Stadt ; Ort, Zeit, Funktion ; der Rückweg", () => {
    const d = planDossier(karte(), { auf: true, scroll: 420, um: JETZT }); expect(d).toEqual(dossierRein(d)); expect(d.dinge.map((x) => [x.id, x.name, x.tag, x.von, x.bis, x.gewaehlt])).toEqual([[FR, "Beispielhausen Bf", "2026-12-25", "07:00", "15:00", true], [SA, "Beispielhausen Bf", "2026-12-26", "07:00", "15:00", true]]);
    expect(d.dinge[0].funktion).toBe("HELFER"); expect(d).toMatchObject({ art: "person", ort: "Beispielhausen Bf", modus: "jetzt", zurueck: { view: "assistent", reiter: "smart", filter: { auf: true }, scroll: 420 } }); expect(d.loesungen[0]).toMatchObject({ beste: true, knopf: "Ja, übernehmen" });
  });
  it("abgewählt hier : zurück ist es noch abgewählt ; abgewählt in der Stadt : hier auch", () => {
    const k = karte(), aus = new Set(zeileVon(k, 5)), d = planDossier(k, { aus }); expect(aus.size).toBe(1); expect(dossierLoesen(d).dinge.map((x) => x.id)).toEqual([FR]); expect(planZurueck(d, k)).toEqual({ auf: false, scroll: 0, aus, neu: false, geaendert: false });
    const s = dossierWahl(planDossier(k), { ding: { [FR]: false } }); expect([...planZurueck(s, k).aus].sort()).toEqual(zeileVon(k, 4).sort());
  });
  it("neu gelesen und gleich : gilt weiter ; ein anderer Plan : nichts wird still übernommen", () => {
    const k = karte(), d = planDossier(k, { aus: new Set(zeileVon(k, 5)) }); expect(planZurueck(d, karte()).aus.size).toBe(1);
    const neu = karte(option({ schritte: [hilf(4, "Fr 25.12."), hilf(5, "Sa 26.12.", "m7")] })), z = planZurueck(d, neu); expect([z.aus.size, z.neu, z.geaendert]).toEqual([0, true, true]); expect(planZurueck(planDossier(k), neu)).toMatchObject({ neu: true, geaendert: false }); expect(planZurueck(d, { art: "bester", sicht: null })).toMatchObject({ neu: true }); expect([planZurueck(d, { art: "laedt" }), planZurueck(d, { art: "nicht" })]).toEqual([null, null]);
  });
  it("Probe : in der Simulation kann das Dossier nichts schreiben ; nichts Besseres, eine unlesbare Schicht, ein fremdes Dossier : keins", () => {
    expect(dossierLoesen(planDossier(karte(), { modus: "simulation" }))).toBe(null); expect(planDossier(null)).toBe(null); expect(planDossier({ art: "bester", sicht: null })).toBe(null); expect(planDossier(karte(option({ schritte: [{ schichtId: "sans-place", personId: "m7", text: "Von Hand", zuBestaetigen: [] }] })))).toBe(null);
    expect(planZurueck({ ...planDossier(karte()), zurueck: { view: "plan", reiter: "", filter: {}, scroll: 0 } }, karte())).toBe(null);
  });
});

const e = (id, mehr = {}) => ({ id, regel: "tuev", was: `Sache ${id}`, wer: "Testdorf BÜ", schwere: "orange", tag: "2026-12-26", meins: true, ...mehr }), loesen = (l) => ({ ursache: "fahrzeug", dinge: l.map((x) => ({ id: `fahrzeug:${x.id}` })), eigen: l[0].regel !== "lose", erste: l[0].regel === "posten" && l.length === 1 ? `einsetzen-${l[0].id}` : `alle-${l[0].regel}` });
const liste = (eintraege, mehr = {}) => ({ gelesen: true, eintraege, laedt: [], nichtGelesen: [], gruppen: [{ regel: "tuev", thema: "TÜV läuft ab" }], ...mehr });
describe("noch wie viele Schritte, dann ist die Woche fertig", () => {
  it("der berechnete Fall ohne Namen, Ort und Knopf wiederholt die Meldungen : kein zweiter Schritt ; nennt er etwas, oder steht er allein, bleibt er", () => {
    const fall = (mehr) => ({ ...e("stunden-ohne-lv"), art: "fall", wer: null, ...mehr }), knopf = (l) => (l.some((x) => x.art === "fall") ? null : loesen(l)), wie = (l) => wocheFertig(liste(l), { jetzt: JETZT, loesen: knopf }).schritte.map((x) => x.eintrag.id);
    expect([wie([e("a"), fall()]), wie([e("a"), fall({ wo: "Testdorf BÜ" })]), wie([fall()])]).toEqual([["a"], ["a", "stunden-ohne-lv"], ["stunden-ohne-lv"]]);
  });
  it("die Zeile nennt niemanden, der Knopf kennt die Person : sie steht da ; ohne Namen bleibt es leer", () => {
    const x = { ...e("a"), wer: null }, mit = (namen) => wocheFertig(liste([x]), { jetzt: JETZT, loesen: () => ({ ursache: "nachweis", dinge: namen.map((n, i) => ({ id: `kompass:ma_nicht_planbar:${i}`, name: "Nachweis", ...(n ? { namen: [n] } : {}) })), eigen: true, erste: "x" }) }).schritte[0].ort;
    expect([mit(["Ida Beispiel"]), mit(["Ida Beispiel", "Linus Muster", "Alba Testmann", "Bruno Probe"]), mit([""])]).toEqual(["Ida Beispiel", "Ida Beispiel, Linus Muster, Alba Testmann +1", ""]);
  });
  it("der Sonntag in Berlin", () => { expect([sonntagVon(JETZT), sonntagVon(Date.parse("2026-12-27T22:30:00Z")), sonntagVon(Date.parse("2026-12-27T23:30:00Z"))]).toEqual(["2026-12-27", "2026-12-27", "2027-01-03"]); });
  it("dieselbe Sorte ist EIN Schritt ; Reihenfolge der Lage ; nächste Woche, fremd oder von anderen entschieden zählt nicht", () => {
    const w = wocheFertig(liste([e("a", { was: "TÜV" }), e("b", { was: "TÜV", wer: "Beispielhausen Bf" }), e("c", { regel: "lose" }), e("d", { tag: "2026-12-30" }), e("f", { tag: "2026-12-30", dringend: true, regel: "lose" }), e("g", { meins: false }), e("h", { entscheidet: "Chefin" }), e("i", { tag: "", schwere: "info" })]), { jetzt: JETZT, loesen });
    expect(w.schritte.map((x) => [x.id, x.titel, x.eintraege.length])).toEqual([["fahrzeug|tuev|TÜV", "TÜV läuft ab: 2", 2], ["eintrag:c", "Sache c", 1], ["eintrag:f", "Sache f", 1]]); expect(w.sachen).toBe(4); expect(w.ganz).toBe(true);
    expect(w.schritte[0].ort).toBe("Testdorf BÜ, Beispielhausen Bf");
  });
  it("ein Knopf, der für jede Schicht jemand anderen nennt, behält seine Zeile ; ohne Lösung im Register : dieselbe Aufgabe, ein Schritt", () => {
    const f = (l, lo = loesen) => wocheFertig(liste(l), { jetzt: JETZT, loesen: lo }).schritte.map((x) => [x.titel, !!x.loesen]); expect(f([e("a", { regel: "posten", was: "Posten fehlt" }), e("b", { regel: "posten", was: "Posten fehlt" })])).toEqual([["Posten fehlt", true], ["Posten fehlt", true]]);
    expect(f([e("a", { was: "Absichern" }), e("b", { was: "Absichern" })], () => null)).toEqual([["TÜV läuft ab: 2", false]]);
  });
  it("Entscheidungen, die bei dir liegen, sind ein Schritt nach dem, was drängt ; noch nicht da oder nicht gelesen : kein Versprechen", () => {
    const f = (E) => wocheFertig(liste([e("a", { schwere: "rot" }), e("b", { was: "x" })]), { jetzt: JETZT, loesen, entscheidungen: E }), k = { id: "entscheidungen", stand: "gelesen", zahl: 10 };
    expect(f({ ...k, meine: 2 }).schritte.map((x) => x.titel)).toEqual(["Sache a", "2 Entscheidungen warten auf dich", "x"]); expect(f(k).schritte).toHaveLength(2); expect([f({ ...k, stand: "laedt" }).ganz, f({ ...k, stand: "ungelesen" }).ganz, f(k).ganz]).toEqual([false, false, true]); expect(f({ ...k, stand: "ungelesen" }).fehlt).toEqual(["Entscheidungen"]);
  });
  it("nach dem Druck : ganz getan ist fertig ; halb getan, zurückgenommen oder von der Quelle « wieder offen » ist es nicht", () => {
    const x = wocheFertig(liste([e("a", { was: "TÜV" }), e("b", { was: "TÜV" })]), { jetzt: JETZT, loesen }).schritte[0], f = nachDruck([], x, { getan: ["1", "2"], nicht: [] }); expect(f).toEqual([x]); expect(nachDruck(f, x, { getan: ["1", "2"] })).toEqual([x]);
    expect(nachDruck([], x, { getan: ["1"], nicht: [["2", "nein"]] })).toEqual([]); expect(nachDruck(f, x, { getan: ["1"], zurueckgenommen: true })).toEqual([]); expect(nachDruck(f, x, { getan: [], wiederOffen: true })).toEqual([]);
  });
  it("ohne Tag oder erst später : nicht in der Zahl der Woche, aber mit Knopf da (Lohn : Tankbelege) ; fremd oder von anderen entschieden : nie", () => {
    const w = wocheFertig(liste([e("a", { tag: "", schwere: "info", was: "Tankbeleg" }), e("b", { tag: "", schwere: "info", was: "Tankbeleg" }), e("d", { tag: "2027-01-30", regel: "lose" }), e("k", { tag: "2027-01-30", was: "Später" }), e("g", { tag: "", meins: false }), e("h", { tag: "", entscheidet: "Chefin" })]), { jetzt: JETZT, loesen });
    expect([w.schritte.length, w.sachen, w.danach.map((x) => x.eintraege.length), w.spaeter.zahl]).toEqual([0, 0, [2, 1], 2]);
  });
  it("Lohn : Stunden, die nicht zum Plan passen, sind sein Schritt (die Liste hat dafür nur eine Zahl) ; was andere tragen und er regeln kann, steht als Hilfe da, nie eine bloße Aufgabe", () => {
    const l = (n) => ({ ...liste([e("a", { meins: false }), e("b", { meins: false, regel: "lose" })]), zahlen: { lohnStunden: n } }), lo = (x) => ({ ...loesen(x), eigen: x[0].id !== "b" }), f = (n, profil) => wocheFertig(l(n), { jetzt: JETZT, loesen: lo, profil });
    expect([f(3, "lohn").schritte.length, f(3, "lohn").danach.map((x) => x.id), f(3, "lohn").helfen.map((x) => x.eintrag.id)]).toEqual([0, ["lohn-stunden"], ["a"]]); expect(f(0, "lohn").danach).toEqual([]); expect(f(3, "chefin").danach).toEqual([]);
  });
  it("Lohn : der Monat steht mit den Worten der Tafel da, nur was an ihm ist und ein echter Knopf löst ; nach dem Zahltag zählt er in der Woche ; lädt oder ungelesen wird gesagt", () => {
    const st = (id, mehr = {}) => ({ id, name: "Prüfung", stand: "offen", beiMir: true, grund: ["165 Schichten haben keinen Stundensatz"], ...mehr }), kette = (...l) => ({ kette: { name: "Lohn-Monat 11.2026", schritte: l } }), lo = (l) => ({ ursache: l[0].sache.ursache, dinge: l[0].sache.dinge, eigen: l[0].ids[0] !== "lohnschritt:abrechnung", erste: "x" });
    const w = (lohn, zahlen) => wocheFertig({ ...liste([]), ...(zahlen ? { zahlen } : {}) }, { jetzt: JETZT, loesen: lo, profil: "lohn", lohn }), a = w(kette(st("pruefung"), st("freigabe", { beiMir: false }), st("abrechnung")));
    expect(a.schritte).toEqual([]); expect(a.danach.map((x) => [x.id, x.titel, x.ort])).toEqual([["lohnschritt:pruefung", "Prüfung: 165 Schichten haben keinen Stundensatz", "Lohn-Monat 11.2026"]]); expect(a.danach[0].loesen.dinge).toEqual([{ id: "lohnschritt:pruefung", name: "Prüfung", grund: "165 Schichten haben keinen Stundensatz" }]);
    expect(w(kette(st("pruefung", { stand: "haengt" }))).schritte.map((x) => x.id)).toEqual(["lohnschritt:pruefung"]); expect(w({ kette: null, laedt: true })).toMatchObject({ laedt: true, zaehlt: false }); expect(w({ kette: null, laedt: false, fehlt: true })).toMatchObject({ ganz: false, fehlt: ["Lohn-Monat"] }); expect(w({ kette: null, laedt: false, fehlt: false }).ganz).toBe(true);
    const x = a.danach[0]; expect(nachDruck([], x, { getan: ["lohnschritt:pruefung"], rest: true })).toEqual([]); expect(nachDruck([], x, { getan: ["lohnschritt:pruefung"] })).toEqual([x]);
  });
  it("sein eigenes Haus : was die Liste nicht nennt, steht auch da ; ein Tag dieser Woche zählt, ohne Tag kommt es danach ; nichts doppelt ; lädt oder ungelesen wird gesagt", () => {
    const z = (ursache, id, name, grund = "Eine Mitfahrt ist nicht eingetragen.") => ({ ursache, dinge: [{ id, name, grund }] }), lo = (l) => (l[0].sache ? { ...l[0].sache, eigen: l[0].sache.ursache !== "lose", erste: "x" } : loesen(l)), w = (haus, l = []) => wocheFertig(liste(l), { jetzt: JETZT, loesen: lo, profil: "fuhrpark", haus: { name: "Fuhrpark", ...haus } });
    const a = w({ zeilen: [z("fahrt", "ohnefahrt:2026-12-25:Testdorf BÜ", "Testdorf BÜ: 1 Person ohne eingetragene Fahrt"), z("uebernahme", "fahrzeug:f1", "XX-UE 100"), z("lose", "fahrzeug:f2", "XX-UE 200"), z("fahrzeug", "fahrzeug:a", "steht schon in der Liste"), z("fahrt", "ohnefahrt:2027-01-08:Nord", "Nord")] }, [e("a")]);
    expect(a.schritte.map((x) => x.id)).toEqual(["eintrag:a", "haus:ohnefahrt:2026-12-25:Testdorf BÜ"]); expect(a.danach.map((x) => x.titel)).toEqual(["XX-UE 100", "Nord"]); expect(a.schritte[1].ort).toBe("Eine Mitfahrt ist nicht eingetragen");
    expect(w({ zeilen: null, laedt: true })).toMatchObject({ laedt: true, zaehlt: false }); expect(w({ zeilen: null, laedt: false, fehlt: true })).toMatchObject({ ganz: false, fehlt: ["Fuhrpark"] }); expect(w({ zeilen: [], laedt: false, fehlt: false }).ganz).toBe(true);
  });
  it("was « fertig » nicht zählt, wird genannt : später, ohne Tag, dringend bei anderen", () => {
    const w = wocheFertig(liste([e("a", { tag: "2026-12-30" }), e("b", { tag: "2026-12-29" }), e("c", { tag: "", schwere: "info" }), e("d", { meins: false, schwere: "rot" }), e("f", { meins: false }), e("g", { entscheidet: "Chefin", dringend: true })]), { jetzt: JETZT, loesen });
    expect(w.schritte).toEqual([]); expect(w).toMatchObject({ ganz: true, spaeter: { was: "Sache b", tag: "2026-12-29", zahl: 2 }, ohneTag: 1, andere: 2 }); expect(wocheFertig(liste([]), { jetzt: JETZT, loesen })).toMatchObject({ ganz: true, spaeter: null, ohneTag: 0, andere: 0 });
  });
  it("nicht ganz gelesen : kein Versprechen, und was fehlt wird genannt ; gar nicht gelesen : nichts", () => {
    const f = (m) => wocheFertig(liste([e("a")], m), { jetzt: JETZT, loesen }); expect([f({ laedt: ["Lohn"], nichtGelesen: ["Lohn"] }).ganz, f({ nichtGelesen: ["Lohn"] }).ganz, f({ vorlaeufig: true }).ganz]).toEqual([false, false, false]); expect([f({ laedt: ["Lohn"], nichtGelesen: ["Lohn"] }).zaehlt, f({ nichtGelesen: ["Lohn"] }).zaehlt, f({ ganz: false }).zaehlt, f({}).zaehlt]).toEqual([false, true, false, true]); expect(f({ nichtGelesen: ["Lohn"] }).fehlt).toEqual(["Lohn"]); expect(wocheFertig(liste([e("a", { tag: "" })]), { jetzt: JETZT, loesen }).schritte).toHaveLength(1); expect(f({ gelesen: false })).toBe(null); expect(wocheFertig(null, { loesen })).toBe(null);
  });
});

const BUEHNE = `
import { createElement as h, StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Weg } from "src/modules/wilyPlattform1224/WegZurNull.jsx";
import { wocheFertig } from "src/modules/wilyPlattform1224/daten/smartDossier.js";
import { erledigtLegen, erledigtLesen, schluessel } from "src/components/loesen/erledigt.js";
import { loesungenSetzen } from "src/lib/zwilling/loesen/register.js";
loesungenSetzen([1, 2, 3, 4].map((i) => ({ id: "test-" + i, ursache: ["bett", "fahrzeug", "material", "ln"][i - 1], haupt: true, recht: null, porte: "x", knopf: () => "Knopf " + i, wirkung: () => "Wirkung " + i })));
const wer = () => ({ drole: "chefin", name: "Testleitung", id: "k1", schreibRechte: null, jetzt: new Date("2026-12-24T17:42:00Z") }), U = ["bett", "fahrzeug", "material", "ln"];
const bank = { tueren: { werJetzt: wer, ausfuehren: async (x) => ({ ok: true, getan: x.dinge.map((d) => d.id), nicht: [], text: "Getan " + x.ursache, namen: [], zurueck: { porte: "z", args: {} } }), zuruecknehmen: async (z, getan) => ({ ok: true, getan, nicht: [], text: "Zurück", namen: [], zurueck: null, zurueckgenommen: true }) } };
const root = createRoot(document.getElementById("wurzel")); window.__weg = [];
window.__geprueft = (u, id) => { const k = schluessel(u, [{ id }], wer()); erledigtLegen(k, { ...erledigtLesen(k), beweis: { stand: "geprueft", satz: "Gelöst um 07:00 · geprüft", schritte: [], offen: [] } }); };
window.__roh = (x) => root.render(h(Weg, { key: Math.random(), bank, sonst: h("p", null, "SONST"), ctx: { tt: (y) => y, tueren: { gehZu: () => true } }, woche: wocheFertig({ gelesen: true, laedt: [], nichtGelesen: [], gruppen: [], ...x }, { jetzt: Date.parse("2026-12-24T17:42:00Z"), loesen: () => null }) }));
const anders = (w, ja) => (ja ? { ...w, schritte: w.schritte.map((x) => ({ ...x, id: "anders:" + x.id })) } : w);
window.__liste = (ids, { neuerName = false, ...mehr } = {}) => root.render(h(StrictMode, null, h(Weg, { bank, tuer: { an: () => true, wer, zeigen: () => true, bauen: async (x) => { window.__weg.push([x.zurueck.filter.schritt, x.zurueck.reiter, x.zurueck.scroll >= 0]); return null; }, oeffnen: () => true }, ctx: { tt: (x) => x, tueren: { gehZu: () => true } }, woche: anders(wocheFertig({ gelesen: true, laedt: [], nichtGelesen: [], gruppen: [], eintraege: ids.map((i) => ({ id: "e" + i, regel: "r" + (i > 9 ? i - 10 : i), was: "Sache " + i, tag: "2026-12-26" })), ...mehr },
  { jetzt: Date.parse("2026-12-24T17:42:00Z"), loesen: (l) => ({ ursache: U[(+l[0].id.slice(1) % 10) - 1], dinge: l.map((x) => ({ id: "ding:" + x.id })), eigen: true }) }), neuerName) })));`;
let c, page; beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) { const skript = await buendeln(BUEHNE); page = await c.browser.newPage(); page.on("pageerror", (x) => console.warn("page:", x.message)); await page.route(/^(https?|wss?):\/\//, (r) => r.abort()); await page.setContent('<!doctype html><html lang="de"><body><div id="wurzel"></div></body></html>'); await page.addScriptTag({ content: skript }); } }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
describe("die knappe Form am Telefon : ein Satz vor dem Knopf", () => {
  it("der erste Satz steht da, der Rest hinter « Einzelheiten » ; eine Abkürzung endet keinen Satz", () => {
    expect(ersterSatz("Die Verwaltung bekommt eine Aufgabe bis morgen. An den Kunden geht von hier nichts.")).toEqual(["Die Verwaltung bekommt eine Aufgabe bis morgen.", "An den Kunden geht von hier nichts."]);
    expect(ersterSatz("Es fehlen 15 Std. Fahrt am 25.12. Bitte prüfen")).toEqual(["Es fehlen 15 Std. Fahrt am 25.12. Bitte prüfen", ""]); expect(ersterSatz(null)).toEqual(["", ""]);
  });
});
describe("gestern gelöst, heute wieder offen", () => {
  it("die Sache steht ganz vorn und zählt mit, auch mit einem Tag der nächsten Woche ; die eines anderen nicht ; nichts zurück : dieselbe Liste", () => {
    const l = liste([e("a", { schwere: "rot" }), e("b", { was: "Sache b", tag: "2026-12-30" }), e("c", { meins: false })]), f = (wieder) => wocheFertig(l, { jetzt: JETZT, loesen, wieder });
    expect(f(null)).toEqual(f(() => false)); const w = f((x) => x.id !== "a"); expect(w.schritte[0].eintrag.id).toBe("b"); expect(w.schritte).toHaveLength(f(null).schritte.length + 1); expect(w.schritte.some((x) => x.eintrag.id === "c")).toBe(false); expect(w.danach.some((x) => x.eintrag.id === "b")).toBe(false);
  });
});
describe("im Browser gedrückt", () => {
  const titel = () => page.locator("h2").innerText(), offen = () => page.locator('[data-stand="auf"] strong').innerText(), druck = (n) => page.getByRole("button", { name: n, exact: true }).click(), zeig = (l, m) => page.evaluate(([a, b]) => { window.__liste(a, b); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))); }, [l, m]);
  it("ein Druck, der nächste Schritt geht von selbst auf ; das Ergebnis bleibt, auch wenn die Liste neu kommt ; Rückgängig öffnet ihn wieder", async () => {
    if (!c.browser) { console.warn("kein Chromium: nicht gemessen"); return; } await zeig([1, 2, 3, 4]); expect(await titel()).toBe("Noch 4, dann ist deine Woche fertig"); expect(await page.locator("li").count()).toBe(3); expect(await page.getByText("Danach: 1 weiterer Schritt").count()).toBe(1); expect(await offen()).toBe("Sache 1");
    await druck("Knopf 1"); await page.getByText("Getan bett").waitFor(); expect(await titel()).toBe("Noch 3, dann ist deine Woche fertig"); expect(await offen()).toBe("Sache 2"); expect(await page.getByText("1 noch nicht bestätigt").count()).toBe(1); await page.evaluate(() => window.__geprueft("bett", "ding:e1")); await page.waitForTimeout(60); expect(await page.getByText("noch nicht bestätigt").count()).toBe(0); expect(await titel()).toBe("Noch 3, dann ist deine Woche fertig");
    await zeig([2, 3, 4]); expect(await page.getByText("Getan bett").count()).toBe(1); expect(await page.getByText("noch nicht bestätigt").count()).toBe(0); await zeig([1, 2, 3, 4]); await druck("Rückgängig"); await page.getByText("Noch 4, dann").waitFor(); expect(await offen()).toBe("Sache 1");
    await page.getByRole("button", { name: /Sache 3/ }).click(); expect(await offen()).toBe("Sache 3"); await druck("Im Zwilling ansehen"); expect(await page.evaluate(() => window.__weg)).toEqual([["eintrag:e3", "smart", true]]);
  });
  it("etwas Neues derselben Sorte ist wieder ein Schritt ; am Ende steht, dass nichts mehr zu tun ist ; unvollständig gelesen : kein Versprechen", async () => {
    if (!c.browser) return; await zeig([2]); await druck("Knopf 2"); await page.getByText("Getan fahrzeug").waitFor(); expect(await titel()).toBe("Diese Woche ist bei dir nichts mehr zu tun"); await zeig([12]); expect(await titel()).toBe("Noch 1, dann ist deine Woche fertig"); expect(await offen()).toBe("Sache 12");
    await page.evaluate(() => window.__liste([])); expect(await titel()).toBe("Diese Woche ist bei dir nichts mehr zu tun"); const lose = (m) => ({ eintraege: [{ id: "e4", regel: "r4", was: "Sache 4", tag: "", warumDu: "Zuständig ist Kraftstoff.", ...m }] });
    await zeig([], lose({})); expect(await titel()).toBe("Deine nächsten Schritte"); expect(await offen()).toBe("Sache 4"); await zeig([], lose({ meins: false })); expect(await titel()).toBe("Hier kannst du helfen"); expect(await page.getByText("Zuständig ist Kraftstoff.").count()).toBe(1);
    await zeig([], {}); expect(await page.locator("#wurzel").innerText()).toContain("Getan"); await zeig([3], { nichtGelesen: ["Lohn"] }); expect(await titel()).toBe("Noch 1 Schritt für diese Woche"); expect(await page.getByText("Nicht gelesen: Lohn").count()).toBe(1);
  });
  it("dieselbe Sache kommt unter einem anderen Namen zurück : sie steht einmal da, nicht zweimal", async () => {
    if (!c.browser) return; await zeig([4]); await page.waitForTimeout(60); await druck("Knopf 4"); await page.getByText("Getan ln").first().waitFor(); await zeig([4, 3], { neuerName: true }); expect(await page.getByText("Sache 4").count()).toBe(1); expect(await page.getByText("Getan ln").count()).toBe(1); expect(await page.getByText("1 noch nicht bestätigt").count()).toBe(1);
    await page.locator('[data-stand="fertig"]').filter({ hasText: "Sache 4" }).getByRole("button", { name: "Rückgängig" }).click(); await page.waitForTimeout(80); expect(await page.locator('[data-stand="fertig"]').filter({ hasText: "Sache 4" }).count()).toBe(0); expect(await page.getByText("Sache 4").count()).toBe(1);
  });
  it("nichts zu tun : nie ein Titel allein ; was kommt, was bei anderen drängt ; noch nicht gelesen : der Satz der Seite", async () => {
    if (!c.browser) return; const text = async (x) => { await page.evaluate((y) => window.__roh(y), x); await page.waitForTimeout(60); return page.locator("#wurzel").innerText(); };
    const a = await text({ eintraege: [{ id: "e3", regel: "r3", was: "Sache 3", tag: "2026-12-29" }, { id: "e4", regel: "r4", was: "Sache 4", schwere: "rot", meins: false }] }); expect(a).toContain("Diese Woche ist bei dir nichts mehr zu tun"); expect(a).toContain("Als Nächstes: Sache 3, Di., 29.12."); expect(a).toContain("Dringend bei anderen: 1"); expect(a).toContain("Meine Lage öffnen");
    expect(await text({ eintraege: [] })).toContain("Sobald etwas kommt, steht es hier."); expect(await text({ eintraege: [], laedt: ["Lohn"], nichtGelesen: ["Lohn"] })).toBe("SONST");
  });
});
