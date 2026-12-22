// PLAN 1222 · DINGE — de la semaine réelle (monde INVENTÉ, moteurs réels de l'app) au graphe.
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { echtStand } from "../../../../../v2/anschluss/__tests__/_echtWelt.js";
import { lauf, _laufLeeren } from "../../../../../v2/anschluss/echt.js";
import { v2WerkzeugeSetzen, _werkzeugeLeeren } from "../../../../../v2/anschluss/werkzeugTor.js";
import { wocheMessenVoll } from "../../../../../zwillingRegler/leitstand/kette.js";
import { weltAusApp } from "../ausApp.js";
import { dingeLaden, dingeSpaeter } from "../laden.js";
import { graphBauen } from "../graph.js";
import { artenLeiste, artListe } from "../karte.js";
import { schichtZoom } from "../schicht.js";
import { projektZoom } from "../projekt.js";
import { geteiltSicht } from "../abhaengigkeiten.js";

const H = "2026-12-16", MO = "2026-12-14";
const WERKZEUG = { materialVerlauf: () => [{ wi: 0, bi: 0, mi: 0, tag: "KW51-2026", dtag: 0, dateIso: MO, name: "Funkgerät", menge: 2, artikelId: "A1", baustelle: "Nord" }], artikelStand: () => ({ imLager: 1, jeBaustelle: {}, defekt: 0, bestand: 1 }) };
const PROJEKT = { id: "P7", titel: "Musterprojekt Nord", baustellen: ["Nord"], nachtragModell: true, lose: [{ id: "L1", projektNr: "1", positionen: [{ nr: "01.02.0010", kurztext: "[h] Einsatz Sicherungspersonal", einheit: "h", mengeLV: 100 }, { nr: "09.09.0010", kurztext: "Pauschale", einheit: "psch" }], abrufe: [{ mengen: { "01.02.0010": 90 } }] }] };
const voll = (extra = {}) => echtStand({
  fuhrpark: { fahrzeuge: [{ id: "F1", kennzeichen: "XX-1", status: "verfuegbar", sitze: 5 }], zuordnungen: [{ id: "z1", fahrzeugId: "F1", mitarbeiterId: "e01", von: MO, bis: "2026-12-17" }] },
  unterkuenfte: [{ id: "H1", name: "Haus Ost", baustelle: "Ost", plaetze: 4, status: "Aktiv", belegungen: [] }], material: { inventar: [{ id: "A1", name: "Funkgerät", bestand: 1 }], bewegungen: [] }, ...extra });
const datenVon = (s, extra = {}) => ({ weeks: s.weeks, lnState: { "KW51-2026|0|0": { st: "unterschrieben" }, "KW51-2026|1|0": { st: "abgelehnt" } }, istState: null, wahr: { durch: {}, ist: {}, anwesen: {} }, projekte: [PROJEKT], lvMeldungen: [], stand: "2026-12-16T06:00:00.000Z", ...extra });
const bauen = (s = voll(), d = datenVon(s), o = {}) => weltAusApp({ daten: d, lauf: s ? lauf(s, { heute: H }) : null, app: s, nachtraege: [], ...o }, { heute: H, montag: MO, profil: "chefin" });
beforeEach(() => { _laufLeeren(); v2WerkzeugeSetzen(WERKZEUG); });
afterAll(() => { _werkzeugeLeeren(); _laufLeeren(); });

describe("weltAusApp", () => {
  it("chaque personne inscrite garde son nom pour le bureau, même vue d'abord comme Ersatz d'une autre Schicht", () => {
    const w = bauen(), da = new Map(w.personen.map((p) => [p.id, p])), im = new Set(w.schichten.flatMap((s) => s.posten.map((p) => p.person).filter(Boolean)));
    expect(im.size).toBeGreaterThan(1); for (const id of im) { expect(da.get(id)).toBeTruthy(); expect(da.get(id).name).not.toBe("eine Person"); expect(da.get(id).nurKandidat).toBeUndefined(); }
  });
  it("toutes les Schichten de la semaine, avec EXACTEMENT les heures du Leitstand", () => {
    const s = voll(), w = bauen(s), m = wocheMessenVoll(s.weeks[0], { vorschau: true });
    expect(w.schichten.map((x) => x.id).sort()).toEqual(["KW51-2026|0|0", "KW51-2026|0|1", "KW51-2026|1|0", "KW51-2026|2|2", "KW51-2026|3|3"]);
    expect(w.schichten.flatMap((x) => x.einsaetze).reduce((n, e) => n + e.stunden, 0)).toBeCloseTo(m.einsaetze.reduce((n, e) => n + e.stunden, 0), 6);
    expect(w.kw).toMatch(/KW ?51/); expect(w.schichten[0].datum).toBe(MO);
  });
  it("les postes montrent le PLAN : le poste vide de Ost est vide, même si le moteur propose quelqu'un", () => {
    const z = schichtZoom(graphBauen(bauen()), "schicht:KW51-2026|2|2");
    expect(z.gedeckt).toMatchObject({ zustand: "rot", besetzt: 1, soll: 2 }); expect(z.ersatz[0].offen).toBe(true); expect(z.ersatz[0].gelesen).toBe(true);
    expect(z.ersatz[0].sofort.map((x) => x.name)).toContain("Person MA-02");
  });
  it("la personne absente garde sa case : on sait qui remplacer, elle n'est jamais son propre Ersatz, son motif reste dehors", () => {
    const s = voll({ antraege: [{ id: "a1", typ: "krank", status: "genehmigt", maId: "e04", name: "MA-04", von: "2026-12-16", bis: "2026-12-16" }] });
    const g = graphBauen(bauen(s)), id = "schicht:KW51-2026|2|2", p = g.dinge.get(id).roh.posten.find((x) => x.funktion === "100 SI"), z = schichtZoom(g, id).ersatz.find((x) => x.funktion === "100 SI");
    expect(p.person || p.fehlt).toBe("e04"); expect(z.hand).toMatchObject({ typ: "schicht", weekTag: "KW51-2026", block: 2, tag: 2, pi: 0 });
    expect(z.sofort.map((x) => x.person)).toEqual(["e01", "e05"]); expect([...z.sofort, ...z.klaeren].map((x) => x.person)).not.toContain("e04"); expect(JSON.stringify(z)).not.toMatch(/krank/i);
  });
  it("la personne et son véhicule demandés à Nord et Süd la même nuit se voient", () => {
    const g = graphBauen(bauen());
    expect(geteiltSicht(g).konflikte.map((k) => k.ding).sort()).toEqual(["fahrzeug:F1", "material:A1", "person:e01"]);
    expect(schichtZoom(g, "schicht:KW51-2026|1|0").zustand).toBe("rot");
  });
  it("LN, LV et projet : signé, zurückgewiesen, à venir ; la position en heures prend la semaine en compte", () => {
    const w = bauen(), ln = Object.fromEntries(w.schichten.map((s) => [s.id.slice(10), s.ln && s.ln.zustand]));
    expect(ln).toEqual({ "0|0": "ok", "0|1": "offen", "1|0": "rot", "2|2": "offen", "3|3": null });
    const z = projektZoom(graphBauen(w), "projekt:P7");
    expect(z.lv.positionen).toHaveLength(1); expect(z.lv.positionen[0]).toMatchObject({ nr: "01.02.0010", text: "Sicherungspersonal", soll: 100, verbraucht: 90, geplant: 7.5, danach: 2.5, zustand: "offen" });
  });
  it("sources absentes : « nicht gelesen », jamais vert, jamais 0", () => {
    const s = echtStand(), w = weltAusApp({ daten: datenVon(s, { lnState: null, wahr: null, projekte: [], lvMeldungen: null }), lauf: lauf(s, { heute: H }), app: s }, { heute: H, montag: MO, profil: "chefin" });
    expect(w.gelesen).toMatchObject({ plan: true, projekte: false, fahrzeuge: false, unterkuenfte: false, material: false, ln: false, vorgaenge: false, nachtraege: false });
    const b = w.schichten[0].bedingungen; expect([b.fahrzeug.zustand, b.unterkunft.zustand, b.einweisung.zustand]).toEqual(["unbekannt", "unbekannt", "unbekannt"]);
    expect(w.schichten[0].einsaetze[0].stufen).toMatchObject({ 3: "ja", 4: null, 5: null, 6: null });
    expect(weltAusApp({}, { heute: H }).gelesen.plan).toBe(false);
  });
  it("l'état commun a le dernier mot sur le chemin et les cas ouverts ; sans moteur V2 la carte tient quand même", () => {
    const s = voll(), id = "KW51-2026_0_0_0", stand = { fenster: { montag: MO }, projekte: [{ id: "P7", name: "Musterprojekt Nord", glieder: [] }], schichten: [{ id, projekt: "P7", stunden: 6, stufen: { 1: "ja", 2: "ja", 3: "nein", 4: null, 5: null, 6: null, 7: null }, bedingungen: { fahrt: "blockiert", kraftstoff: "frei" } }] };
    const x = bauen(s, datenVon(s), { stand, lauf: null }).schichten.find((y) => y.id === "KW51-2026|0|0");
    expect(x.einsaetze.find((e) => e.id === id)).toMatchObject({ stunden: 6, stufen: { 3: "nein" } }); expect(x.bedingungen.fahrt.zustand).toBe("rot"); expect(x.projekt).toBe("P7"); expect(x.posten).toHaveLength(2);
  });
  it("qui a confirmé n'a plus à déclarer sa disponibilité ; sans confirmation, la question reste", () => {
    const s = voll({ verf: {} }), w = bauen(s), x = w.schichten.find((y) => y.id === "KW51-2026|3|3"); expect(x.einsaetze.every((e) => e.stufen[3] === "ja")).toBe(true); expect(x.bedingungen.person_regel.text).not.toMatch(/Verfügbarkeit/);
    const offen = { fenster: { montag: MO, bis: MO, text: "bis heute" }, projekte: [], schichten: x.einsaetze.map((e) => ({ id: e.id, projekt: null, stunden: e.stunden, stufen: { ...e.stufen, 3: "offen" }, bedingungen: {} })) }, w2 = bauen(s, datenVon(s), { stand: offen });
    expect(w2.schichten.find((y) => y.id === x.id).bedingungen.person_regel.text).toMatch(/Verfügbarkeit nicht gemeldet/); expect(w2).toMatchObject({ istBis: MO, istText: "bis heute" });
  });
  it("un profil sans droit sur les projets : « nicht für dein Profil », aucune Baustelle comptée comme projet ; lecture tombée : « nicht gelesen »", () => {
    const s = voll(), d = datenVon(s, { projekte: [], lvMeldungen: null }), stand = { fenster: { montag: MO }, schichten: [], projekte: [{ id: "baustelle:Nord", name: "Nord", glieder: [] }] };
    const an = (profil) => { const g = graphBauen(weltAusApp({ daten: d, lauf: lauf(s, { heute: H }), app: s, stand }, { heute: H, montag: MO, profil })); return { g, l: Object.fromEntries(artenLeiste(g).map((x) => [x.art, x])) }; };
    const f = an("fuhrpark"); expect(f.l.projekt).toMatchObject({ ohneRecht: true, gelesen: false, zahl: null }); expect(f.l.lv.ohneRecht).toBe(true); expect(artListe(f.g, "projekt").gesamt).toBe(0); expect(projektZoom(f.g, "projekt:baustelle:Nord").lv.text).toBe("Projekt und LV: nicht für dein Profil");
    expect(an("chefin").l.projekt).toMatchObject({ ohneRecht: false, gelesen: false, zahl: null });
    expect(artenLeiste(graphBauen(bauen())).find((x) => x.art === "projekt")).toMatchObject({ gelesen: true, zahl: 1 });
  });
  it("aucun identifiant technique ni motif d'absence dans les textes ; hors bureau : « eine Person »", () => {
    const s = voll(), g = graphBauen(bauen(s)), t = JSON.stringify([...g.dinge.values()].flatMap((d) => [d.name, ...d.gruende.map((x) => x.text)]).concat([...g.dinge.keys()].filter((i) => i.startsWith("schicht:")).flatMap((i) => schichtZoom(g, i).bedingungen.map((b) => b.text))));
    expect(t).not.toMatch(/KW51-2026\||zuordnung:|\be0\d\b|krank|urlaub/i);
    const fremd = weltAusApp({ daten: datenVon(s), lauf: lauf(s, { heute: H }), app: s }, { heute: H, montag: MO, profil: "mitarbeiter" });
    expect(new Set(fremd.personen.map((p) => p.name))).toEqual(new Set(["eine Person"]));
  });
});

describe("dingeLaden", () => {
  it("un morceau qui ne revient pas ne retient pas la carte ; arrivé après coup, il la complète", async () => {
    let los; const lahm = new Promise((ok) => { los = ok; }), leer = datenVon(voll(), { projekte: [], lvMeldungen: null }), app = { _q: { leitstand: leer }, _heute: H };
    const porten = { warten: 20, appStand: () => null, lauf: () => new Promise(() => {}), vorgaenge: () => lahm, zusagen: async () => null };
    const g = await dingeLaden({ app, profil: "chefin" }, porten); expect(g.welt.schichten.length).toBeGreaterThan(0); expect(g.welt.unterwegs).toEqual(["Bedarf und Ersatz", "Abläufe"]); expect(g.welt.gelesen.vorgaenge).toBe(false);
    const da = new Promise((ok) => { const ab = dingeSpaeter((x) => { ab(); ok(x); }); }); los([]);
    expect((await da).welt.unterwegs).toEqual(["Bedarf und Ersatz"]); expect((await dingeLaden({ app, profil: "chefin" }, porten)).welt.gelesen.vorgaenge).toBe(true);
  });
  it("une seule construction par lecture ; Nachträge lus seulement si les projets sont lus ; une lecture tombée laisse le reste", async () => {
    const s = voll(), app = { _q: { leitstand: datenVon(s) }, _heute: H }; let n = 0;
    const porten = { appStand: () => s, lauf: (x, o) => lauf(x, o), nachtraege: async () => { n += 1; throw new Error("netz"); } };
    const a = dingeLaden({ app, profil: "chefin" }, porten), b = dingeLaden({ app, profil: "chefin" }, porten);
    expect(a).toBe(b); const g = await a; expect(n).toBe(1); expect(g.welt.gelesen.nachtraege).toBe(false); expect(g.welt.schichten).toHaveLength(5);
    const app2 = { _q: { leitstand: datenVon(s, { projekte: [], lvMeldungen: null }) }, _heute: H }; await dingeLaden({ app: app2 }, porten); expect(n).toBe(1);
    const leer = await dingeLaden({ app: {} }, { appStand: () => null }); expect(leer.welt.gelesen.plan).toBe(false); expect(leer.dinge.size).toBe(0);
  });
});
