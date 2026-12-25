// Das Dossier reist von der App in die Stadt und zurück (LOTS-VILLE, 25.12.2026). Alles erfunden.
import { afterEach, describe, expect, it, vi } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { dossierHeim, dossierRein, DOSSIER_EREIGNIS, DOSSIER_FRIST_MS } from "../dossierPost.js";
import { DOSSIER_SCHALTER } from "../../direkt/dossierSchalter.js";
import { dossierLesen, dossierMerken } from "../../../../lib/zwilling/dossierSpeicher1225.js";
import { zielErledigt, zielLegen, zielSehen, ZIEL_FRIST_MS } from "../post.js";
const D = { art: "person", machbar: { wort: "Mit Bedingung", satz: "Joris muss noch zusagen" }, titel: "Samstag ohne Sakra", ort: "Beispielhausen", dinge: [{ id: "schicht:2026-12-21:0-5", tag: "2026-12-26", von: "06:00", bis: "14:00", funktion: "Sakra", gewaehlt: true }, { id: "schicht:2026-12-21:0-6", gewaehlt: false, fremd: 1 }], schritteAus: ["bett"], variante: "B", planFassung: 7, modus: "simulation", zurueck: { view: "smart", reiter: "offen", filter: { kw: 52 }, scroll: 320 } };
const an = () => schalterLeserSetzen(() => ({ [DOSSIER_SCHALTER]: "an" })); afterEach(() => { schalterLeserSetzen(null); zielErledigt(); });
describe("Dossier", () => {
  it("nur die vereinbarte Form, die Wahl bleibt ; Fremdes fällt weg", () => {
    const r = dossierRein({ ...D, geheim: "x" }); expect(r).toMatchObject({ art: "person", variante: "B", modus: "simulation", planFassung: "7", zurueck: D.zurueck, machbar: { wort: "Mit Bedingung" } }); expect(r.id).toMatch(/^dossier:person:/); expect(dossierRein({ ...D, machbar: { wort: "Klar" } }).machbar).toBe(undefined); expect(r.dinge.map((x) => x.gewaehlt)).toEqual([true, false]); expect(r.dinge[1].fremd).toBe(undefined); expect(r.geheim).toBe(undefined);
    for (const x of [null, {}, { ...D, art: "quatsch" }, { ...D, dinge: [] }, { ...D, titel: "" }]) expect(dossierRein(x)).toBe(null);
  });
  it("Schalter aus : kein Dossier ; an : es bleibt liegen, bis die Stadt es nimmt, und läuft nie stumm ab", () => {
    schalterLeserSetzen(() => ({})); expect(zielLegen({ dossier: D })).toBe(false); an(); expect(zielLegen({ dossier: D }, 0)).toBe(true);
    expect(zielSehen(ZIEL_FRIST_MS + 1).spaet).toBe(undefined); expect(zielSehen(DOSSIER_FRIST_MS + 1)).toMatchObject({ spaet: true, dossier: { titel: D.titel } }); zielErledigt(); expect(zielSehen(1)).toBe(null);
    zielLegen({ haus: "fuhrpark" }, 0); expect(zielSehen(ZIEL_FRIST_MS + 1)).toBe(null);   // andere Ziele wie bisher
  });
  it("zurück : wer das Ereignis nimmt, öffnet selbst ; sonst der Bildschirm, von dem man kam", () => {
    const l = [], F = { CustomEvent: class { constructor(t, o) { Object.assign(this, { type: t, detail: o.detail }); } }, PopStateEvent: class { constructor(t) { this.type = t; } }, history: { state: null, pushState: (...a) => l.push(a[2]) }, dispatchEvent: vi.fn(() => true) };
    expect(dossierHeim(D, F)).toBe(true); expect(F.dispatchEvent.mock.calls[0][0]).toMatchObject({ type: DOSSIER_EREIGNIS, detail: { titel: D.titel } }); expect(l.length).toBe(1); expect(l[0]).toContain("smart");
    F.dispatchEvent = () => false; expect(dossierHeim(D, F)).toBe(true); expect(l.length).toBe(1); expect(dossierHeim({}, F)).toBe(false);
    const wer = { drole: "chefin", id: "p1" }; dossierHeim({ ...D, dinge: D.dinge.map((x) => ({ ...x, gewaehlt: false })) }, F, wer); expect(dossierLesen(wer).dinge.every((x) => x.gewaehlt === false)).toBe(true); dossierMerken(null, wer);
  });
});

describe("eine ältere Stadt", () => {
  it("nimmt das Ziel an, ohne den Fall zu kennen : die App erfährt es ; die neue Seite sagt « dossier », dann schweigt die App", async () => {
    const { josanAnschliessen } = await import("../anschluss.js"), P = await import("../post.js"); an();
    for (const [antwort, erwartet] of [[{ art: "josan-ziel-da" }, 1], [{ art: "josan-ziel-da", dossier: true }, 0]]) {
      const h = new Set(), seite = { postMessage: vi.fn() }, fenster = { location: { origin: "https://app" }, addEventListener: (_a, f) => h.add(f), removeEventListener: (_a, f) => h.delete(f) }, aelter = vi.fn(), ab = josanAnschliessen({ rahmen: () => seite, fenster, einsAn: () => true, aelter });
      expect(P.zielLegen({ dossier: D })).toBe(true); for (const data of [{ von: "josan-planspiel", art: "gezeigt" }, antwort]) for (const f of h) f({ origin: "https://app", source: seite, data });
      expect(seite.postMessage).toHaveBeenCalledTimes(1); expect(aelter).toHaveBeenCalledTimes(erwartet); expect(P.zielSehen()).toBe(null); ab();
    }
  });
});
