// JUMEAU-1, 26.12.2026 — am Telefon rechnet immer nur einer: Stadt offen → die Liste ruht ; Stadt zu → ihr Rechner geht. Am Computer wie bisher. Alles erfunden.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { nurEiner, stadtKommt, stadtVorn, stadtHoeren, stadtLiestVor, stadtVorAbwarten, listeRechnet, listeDa } from "../einRechner.js";
import { berechnetGeteilt, vergessen } from "../../modules/zwillingNeu/kern/faelle.js";
import { halterNeu, HALTE_MS } from "../../modules/planspielFassung/host/halten.js";

const ruhe = async () => { for (let i = 0; i < 40; i++) await Promise.resolve(); };
beforeEach(() => { vergessen(); }); afterEach(() => { vi.useRealTimers(); });

describe("wer zählt als Telefon", () => {
  it("der Finger als Zeiger ; Maus, alter Browser oder kein Fenster: wie bisher", () => {
    expect(nurEiner({ matchMedia: (q) => ({ matches: q === "(pointer: coarse)" }) })).toBe(true); expect(nurEiner({ matchMedia: () => ({ matches: false }) })).toBe(false); expect(nurEiner({})).toBe(false);
  });
});

/** Ein Rechner je `laden` ; `an` : wie viele gerade laufen. */
function liste(einer) {
  const W = { gebaut: 0, an: 0, horcher: 0, laeufe: [] }; let offen = false;
  const porten = { wer: "k|chefin", ruhe: (f) => { Promise.resolve().then(f); return () => {}; }, gilt: () => true, sicht: { da: () => true, hoeren: () => () => {} },
    laden: async () => { W.gebaut++; W.an++; offen = true; return { teile: [{ tabellen: ["schichten"] }] }; }, ruhen: () => { if (offen) W.an--; offen = false; }, weg: () => { if (offen) W.an--; offen = false; },
    lauf: (o) => { const l = { start: vi.fn(() => { l.start.o = o; }), geaendert: vi.fn(), halt: vi.fn(), fertig: (nr) => o.fertig({ K: { jetzt: Date.now(), werte: new Map([["FAELLE", { nr }], ["DRAN", {}]]) }, nichtGelesen: [] }) }; W.laeufe.push(l); return l; },
    horcher: () => { W.horcher++; return { stop: () => { W.horcher--; } }; } };
  return { W, nehmen: (o = {}) => berechnetGeteilt(porten, { einer: () => einer, ...o }) };
}
describe("die Liste hinter der Stadt", () => {
  it("Telefon: Stadt auf → beendet, der Stand bleibt mit seiner Uhrzeit ; Stadt zu → ein neuer, und alles wird neu gerechnet", async () => {
    const { W, nehmen } = liste(true), B = nehmen(); await ruhe(); expect(W).toMatchObject({ gebaut: 1, an: 1, horcher: 1 }); W.laeufe[0].fertig(1); const um = B.stand().gelesen;
    const zu = stadtKommt(); expect(W).toMatchObject({ an: 0, horcher: 0 }); expect(W.laeufe[0].halt).toHaveBeenCalled(); expect(B.stand()).toMatchObject({ FAELLE: { nr: 1 }, gelesen: um, frisch: false });
    W.laeufe[0].fertig(9); zu(); await ruhe(); expect(W).toMatchObject({ gebaut: 2, an: 1, horcher: 1 }); expect(W.laeufe[1].start).toHaveBeenCalledTimes(1); W.laeufe[1].fertig(2); expect(B.stand()).toMatchObject({ FAELLE: { nr: 2 }, frisch: true }); B.halt();
  });
  it("die Stadt steht schon offen: keiner beginnt ; geht sie zu, genau einer", async () => {
    const { W, nehmen } = liste(true), zu = stadtKommt(), B = nehmen(); await ruhe(); expect(W.gebaut).toBe(0); zu(); await ruhe(); expect(W).toMatchObject({ gebaut: 1, an: 1 }); B.halt();
  });
  it("mitten im Laden geht die Stadt auf: was noch kommt, startet nichts", async () => {
    const { W, nehmen } = liste(true), B = nehmen(), zu = stadtKommt(); await ruhe(); expect(W.laeufe.every((l) => !l.start.mock.calls.length)).toBe(true); expect(W.horcher).toBe(0); zu(); await ruhe(); expect(W.horcher).toBe(1); expect(W.laeufe.at(-1).start).toHaveBeenCalledTimes(1); B.halt();
  });
  it("ein Dossier über der Stadt rechnet, solange es offen ist", async () => {
    const { W, nehmen } = liste(true), B = nehmen(); await ruhe(); const zu = stadtKommt(); expect(W.an).toBe(0); const D = nehmen({ vorn: true }); await ruhe(); expect(W.an).toBe(1); D.halt(); D.halt(); expect(W.an).toBe(0); zu(); await ruhe(); expect(W.an).toBe(1); B.halt();
  });
  it("Computer: nichts ändert sich", async () => {
    const { W, nehmen } = liste(false), B = nehmen(); await ruhe(); const zu = stadtKommt(); expect(W).toMatchObject({ gebaut: 1, an: 1, horcher: 1 }); zu(); await ruhe(); expect(W.gebaut).toBe(1); B.halt();
  });
});

function stadt(einer) {
  const H = halterNeu({ einer: () => einer }), m = { stop: vi.fn(), stand: null };
  const antrieb = (o) => { m.o = o; return { wecken: async () => {}, tabellen: async () => [], stand: () => m.stand, stop: m.stop, kannWarten: () => true }; }, nichts = () => {};
  const ziel = { gib: vi.fn(), gibAusfall: nichts, gibDran: nichts, gibWege: nichts, arbeitet: nichts, fortschritt: nichts };
  const auf = (still) => { const A = H.nehmen({ schluessel: "k|chefin", antrieb, horcher: () => ({ zustand: nichts, stop: nichts }), still }).antrieb(ziel); A.wecken(); return A; };
  return { H, m, auf, gib: () => { m.stand = { gelesen: 1, werte: new Map(), nichtGelesen: [] }; m.o.gib(m.stand); } };
}
describe("der Rechner der Stadt", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] }); });
  it("Telefon: Stadt zu → er geht sofort ; Computer: er wartet seine fünf Minuten", () => {
    const T = stadt(true), a = T.auf(); T.gib(); a.stop(); expect(T.m.stop).toHaveBeenCalledTimes(1); expect(T.H.wartet()).toBe(false);
    const C = stadt(false), b = C.auf(); C.gib(); b.stop(); expect(C.m.stop).not.toHaveBeenCalled(); vi.advanceTimersByTime(HALTE_MS); expect(C.m.stop).toHaveBeenCalledTimes(1);
  });
  it("Telefon, im Voraus: der eine Durchgang geht zu Ende, dann Schluss ; die Liste wartet so lange", async () => {
    const T = stadt(true), a = T.auf(true); a.stop(); expect(T.m.stop).not.toHaveBeenCalled(); let frei = false; stadtVorAbwarten().then(() => { frei = true; }); await ruhe(); expect(frei).toBe(false);
    T.gib(); vi.advanceTimersByTime(1); await ruhe(); expect(T.m.stop).toHaveBeenCalledTimes(1); expect(frei).toBe(true);
  });
  it("Telefon: wer die Stadt mitten in der Lesung im Voraus öffnet, übernimmt sie, und sie bleibt", async () => {
    const T = stadt(true); T.auf(true).stop(); T.auf(); T.gib(); vi.advanceTimersByTime(HALTE_MS); expect(T.m.stop).not.toHaveBeenCalled(); await stadtVorAbwarten();
  });
  it("die Liste wartet nie länger als die Höchstzeit", async () => { const fertig = stadtLiestVor(); let da = false; stadtVorAbwarten(1000).then(() => { da = true; }); vi.advanceTimersByTime(1000); await ruhe(); expect(da).toBe(true); fertig(); });
});
it("offen, zu und gezählt: doppelt schließen zählt einmal ; ein Wechsel ohne Pause weckt niemanden", async () => {
  const f = vi.fn(), ab = stadtHoeren(f), a = stadtKommt(); expect(stadtVorn()).toBe(true); a(); a(); const b = stadtKommt(); await ruhe(); expect(f.mock.calls.every(([x]) => x === true)).toBe(true); b(); await ruhe(); expect(f).toHaveBeenLastCalledWith(false); ab();
  const l = listeRechnet(); expect(listeDa()).toBe(true); l(); l(); expect(listeDa()).toBe(false);
});
