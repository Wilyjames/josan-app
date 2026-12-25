// PLANSPIEL-FASSUNG · REGELN (L1) — le message, puis le brouillon relu au serveur, puis « Übernehmen » et « Rückgängig ». Portes factices, monde inventé.
import { describe, it, expect } from "vitest";
import * as REGLER from "../../../planspiel1215/host/plan1222/regler/index.js";
import { probeQuellen } from "../../../planspiel1215/host/plan1222/regler/_probe.js";
import { handFensterMelden, handFenster } from "../../../planspiel1215/host/plan1222/hand/fenster.js";
import { FASSUNG_GESTE_SCHALTER } from "../../geste/schalter.js";
import { fassungEinstellenAn, FASSUNG_EINSTELLEN_SCHALTER } from "../schalter.js";
import { werteLesen, ablageNehmen, ABLAGE, MAX } from "../vertrag.js";
import { vorbereiten } from "../vorbereiten.js";

const FRIST = "frist.objektiv.ln_3t", M = (werte, mehr = {}) => ({ kanal: "josan-planspiel", v: 1, art: "einstellen", ruf: "r1", grund: "Weil es passt", werte, ...mehr });
const lies = (m) => { const r = werteLesen(m); expect(r.ok, r.grund).toBe(true); return r.wahl; };
/** Un petit serveur : les lectures rendent `q`, les portes le changent et notent l'appel. */
function welt() {
  const q = { ...probeQuellen(), betriebswerte: { darf_regeln: true, werte: [{ schluessel: "deadline_bestaetigung_h", wert: 24 }] } }, rufe = [], leser = Object.fromEntries(Object.keys(q).filter((n) => !["bekannt", "stufe5An", "bedingungSollAn"].includes(n)).map((n) => [n, async () => structuredClone(q[n])]));
  const w = { q, rufe, leser, weist: null };
  const porten = { leser,
    soll: { sollSetzen: async (a) => { rufe.push(["soll", a]); if (w.weist) throw new Error(w.weist); q.soll.soll = q.soll.soll.filter((z) => z.ziel !== a.ziel); if (a.geste !== "zuruecksetzen") q.soll.soll.push({ ziel: a.ziel, wert: a.wert, einheit: "anteil", art: "ersetzt" }); return { ok: true }; } },
    regler: { fristSetzen: async (a) => { rufe.push(["frist", a]); q.regler.fristen = q.regler.fristen.filter((f) => !(f.element === a.element && f.portee === a.portee)); if (a.wert != null) q.regler.fristen.push({ art: a.art, element: a.element, portee: a.portee, portee_ref: a.ref, wert: a.wert, einheit: a.einheit, aktiv: true }); return { ok: true }; } } };
  w.R = { ...REGLER, reglerLesen: (o) => REGLER.reglerLesen({ ...o, leser }), reglerUebernehmen: (r, x, o) => REGLER.reglerUebernehmen(r, x, { ...o, porten }), reglerZurueck: (b, o) => REGLER.reglerZurueck(b, { ...o, porten }) };
  w.vor = (werte, mehr, o) => vorbereiten(lies(M(werte, mehr)), { R: w.R, profil: "master" /* le seul à qui aucun réglage n'est fermé (rechte-1223.test.js juge le droit) */, recht: async () => "", jetzt: Date.UTC(2026, 11, 23, 9), stand: null, ...o });
  w.frist = () => q.regler.fristen.find((f) => f.element === "ln_3t" && f.portee === "firma").wert;
  return w;
}

describe("Vertrag", () => {
  it("nur unsere Nachricht, und ganz oder gar nicht", () => {
    const ok = { id: FRIST, wert: 3 };
    for (const m of [null, {}, M([ok], { art: "uebernehmen" }), M([ok], { kanal: "x" }), M([ok], { v: 2 }), M([ok], { ruf: " " }), M([]), M(null), M([ok, ok]), M([{ id: "", wert: 1 }]), M([null]), M([{ id: "a", wert: NaN }]), M([{ id: "a", wert: {} }]), M([{ id: "a" }]), M([ok, { id: "b", wert: "" }]), M(Array.from({ length: MAX + 1 }, (_, i) => ({ id: `a${i}`, wert: 1 })))]) expect(werteLesen(m).ok).toBe(false);
    expect(lies(M([{ id: FRIST, wert: 3, vorher: 5, text: " 3  Tage ", boese: 1 }], { boese: 1 }))).toEqual({ ruf: "r1", grund: "Weil es passt", werte: [{ id: FRIST, wert: 3, vorher: 5, text: "3 Tage" }] });
  });
  it("Lohn kommt nie herein", () => { expect(werteLesen(M([{ id: "ablauf.Lohn.x", wert: 1 }])).grund).toContain("Lohnbereich"); });
  it("die Ablage gilt einmal, und nur zehn Minuten", () => {
    const m = new Map(), sp = { getItem: (k) => m.get(k) ?? null, removeItem: (k) => m.delete(k) }, leg = () => m.set(ABLAGE, JSON.stringify({ am: 1000, geste: M([{ id: FRIST, wert: 3 }]) }));
    expect(ablageNehmen(sp, 1)).toBe(null); leg(); expect(ablageNehmen(sp, 2000).ok).toBe(true); expect(ablageNehmen(sp, 2000)).toBe(null);
    leg(); expect(ablageNehmen(sp, 1000 + 11 * 60000).ok).toBe(false); expect(m.size).toBe(0); m.set(ABLAGE, "{"); expect(ablageNehmen(sp).ok).toBe(false);
  });
});

describe("Schalter", () => {
  it("AUS: nichts wird gezeichnet ; jeder Schlüssel öffnet nur sein Ohr", () => {
    expect(fassungEinstellenAn(() => "an")).toBe(false); expect(fassungEinstellenAn(() => { throw new Error("x"); })).toBe(false);
    const n = (...an) => { const e = handFensterMelden({ a: 1 }, (k) => an.includes(k), () => "master"); return e ? e.props.children.length ?? 1 : 0; };
    expect(n()).toBe(0); expect(n(FASSUNG_GESTE_SCHALTER)).toBe(1); expect(n(FASSUNG_GESTE_SCHALTER, FASSUNG_EINSTELLEN_SCHALTER)).toBe(2);
    expect(n(FASSUNG_EINSTELLEN_SCHALTER)).toBe(1); expect(handFenster()).toBe(null); handFensterMelden(null, () => false);
  });
});

describe("Von der Seite zum Entwurf der App", () => {
  it("nichts wird geschrieben, bevor ein Mensch Übernehmen drückt ; dann einmal, und Rückgängig bringt den alten Wert", async () => {
    const w = welt(), da = await w.vor([{ id: FRIST, wert: 3, vorher: 5 }]);
    expect(da.zeilen).toEqual([{ id: FRIST, hinweis: "" }]); expect(da.nicht).toEqual([]); expect(da.lage.stand().entwurf).toEqual({ [FRIST]: 3 });
    await new Promise((r) => setTimeout(r, 20)); expect(w.rufe).toEqual([]); expect(w.frist()).toBe(5);
    const r = await da.lage.uebernehmen(); expect(r.getan).toHaveLength(1); expect(w.rufe).toHaveLength(1); expect(w.frist()).toBe(3); expect(da.lage.stand().letzte[0]).toMatchObject({ id: FRIST });
    expect(await da.lage.zurueck(da.lage.stand().letzte)).toBe(true); expect(w.frist()).toBe(5); expect(da.lage.stand().meldung.ok).toBe(true);
  });
  it("sagt, warum etwas bleibt: gibt es nicht, gilt schon, außerhalb der Grenzen", async () => {
    const w = welt(), da = await w.vor([{ id: "gibt.es.nicht", wert: 1, text: "Alte Zeile" }, { id: FRIST, wert: 5 }, { id: "soll.glied.5", wert: 4000 }]);
    expect(da.zeilen).toEqual([]); expect(da.nicht.map((x) => x.id)).toEqual(["gibt.es.nicht", FRIST, "soll.glied.5"]);
    expect(da.nicht[0]).toMatchObject({ text: "Alte Zeile", grund: "Diese Einstellung gibt es in der App nicht mehr." }); expect(da.nicht[1].grund).toMatch(/^Das gilt schon: 5/); expect(da.nicht[2].grund.length).toBeGreaterThan(5); expect(w.rufe).toEqual([]);
  });
  it("das Recht kommt vom Server, nicht von der Seite", async () => {
    const w = welt(); w.q.regler.darf_regeln = false; w.q.soll.darf_regeln = false;
    const da = await w.vor([{ id: FRIST, wert: 3 }], {}, { profil: "qm" }); expect(da.zeilen).toEqual([]); expect(da.nicht[0].grund).toBeTruthy(); expect(da.lage.stand().entwurf).toEqual({});
  });
  it("hat sich der Wert in der App geändert, steht es da", async () => {
    const w = welt(), da = await w.vor([{ id: FRIST, wert: 3, vorher: 4 }]); expect(da.zeilen[0].hinweis).toMatch(/In der App gilt jetzt: 5/);
  });
  it("die Quelle fällt aus: nicht gelesen, nie ein falscher Wert", async () => {
    const w = welt(), weg = async () => { throw new Error("weg"); }; w.leser.regler = weg; expect((await w.vor([{ id: FRIST, wert: 3 }])).nichtGelesen).toBeTruthy();
    const x = welt(); x.leser.soll = weg; const da = await x.vor([{ id: "soll.glied.5", wert: 85 }]); expect(da.zeilen).toEqual([]); expect(da.nicht[0].grund).toMatch(/nicht lesbar/);
    const y = welt(); y.leser.autonomie = weg; expect((await y.vor([{ id: "autonomie.z1", wert: 3 }])).nicht[0].grund).toBe("Diese Einstellung ist gerade nicht gelesen.");
  });
  it("ein Nein des Servers bleibt im Entwurf, das andere gilt", async () => {
    const w = welt(), da = await w.vor([{ id: "soll.glied.5", wert: 85 }, { id: FRIST, wert: 3 }]); w.weist = "nein";
    const r = await da.lage.uebernehmen(); expect(r.getan.map((x) => x.id)).toEqual([FRIST]); expect(da.lage.stand().fehler["soll.glied.5"]).toMatch(/^Nicht gespeichert/); expect(da.lage.stand().entwurf).toEqual({ "soll.glied.5": 85 });
  });
});
