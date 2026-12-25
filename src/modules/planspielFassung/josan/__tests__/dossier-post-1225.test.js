// Das Dossier reist von der App in die Stadt und zurück (LOTS-VILLE, 25.12.2026). Alles erfunden.
import { afterEach, describe, expect, it, vi } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { dossierHeim, dossierRein, DOSSIER_EREIGNIS, DOSSIER_FRIST_MS, DOSSIER_SCHALTER } from "../dossierPost.js";
import { zielErledigt, zielLegen, zielSehen, ZIEL_FRIST_MS } from "../post.js";
const D = { id: "d1", art: "schicht", titel: "Samstag ohne Sakra", ort: "Beispielhausen", dinge: [{ id: "schicht:2026-12-21:0-5", tag: "2026-12-26", von: "06:00", bis: "14:00", funktion: "Sakra", gewaehlt: true }, { id: "schicht:2026-12-21:0-6", gewaehlt: false, fremd: 1 }], schritteAus: ["bett"], variante: "B", planFassung: 7, modus: "simulation", zurueck: { view: "smart", reiter: "offen", filter: { kw: 52 }, scroll: 320 } };
const an = () => schalterLeserSetzen(() => ({ [DOSSIER_SCHALTER]: "an" })); afterEach(() => { schalterLeserSetzen(null); zielErledigt(); });
describe("Dossier", () => {
  it("nur die vereinbarte Form, die Wahl bleibt ; Fremdes fällt weg", () => {
    const r = dossierRein({ ...D, geheim: "x" }); expect(r).toMatchObject({ id: "d1", variante: "B", modus: "simulation", planFassung: 7, zurueck: D.zurueck }); expect(r.dinge.map((x) => x.gewaehlt)).toEqual([true, false]); expect(r.dinge[1].fremd).toBe(undefined); expect(r.geheim).toBe(undefined);
    for (const x of [null, {}, { id: "a" }, { titel: "b" }]) expect(dossierRein(x)).toBe(null); expect(dossierRein({ ...D, zurueck: { view: "../x" } }).zurueck).toBe(null);
  });
  it("Schalter aus : kein Dossier ; an : es bleibt liegen, bis die Stadt es nimmt, und läuft nie stumm ab", () => {
    schalterLeserSetzen(() => ({})); expect(zielLegen({ dossier: D })).toBe(false); an(); expect(zielLegen({ dossier: D }, 0)).toBe(true);
    expect(zielSehen(ZIEL_FRIST_MS + 1).spaet).toBe(undefined); expect(zielSehen(DOSSIER_FRIST_MS + 1)).toMatchObject({ spaet: true, dossier: { id: "d1" } }); zielErledigt(); expect(zielSehen(1)).toBe(null);
    zielLegen({ haus: "fuhrpark" }, 0); expect(zielSehen(ZIEL_FRIST_MS + 1)).toBe(null);   // andere Ziele wie bisher
  });
  it("zurück : wer das Ereignis nimmt, öffnet selbst ; sonst der Bildschirm, von dem man kam", () => {
    const l = [], F = { CustomEvent: class { constructor(t, o) { Object.assign(this, { type: t, detail: o.detail }); } }, PopStateEvent: class { constructor(t) { this.type = t; } }, history: { state: null, pushState: (...a) => l.push(a[2]) }, dispatchEvent: vi.fn(() => true) };
    expect(dossierHeim(D, F)).toBe(true); expect(F.dispatchEvent.mock.calls[0][0]).toMatchObject({ type: DOSSIER_EREIGNIS, detail: { id: "d1" } }); expect(l.length).toBe(1); expect(l[0]).toContain("smart");
    F.dispatchEvent = () => false; expect(dossierHeim(D, F)).toBe(true); expect(l.length).toBe(1); expect(dossierHeim({}, F)).toBe(false);
  });
});
