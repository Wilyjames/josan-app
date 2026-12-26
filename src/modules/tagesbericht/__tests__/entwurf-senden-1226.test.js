// Z3 26.12.2026 — le rapport tapé sans réseau part à la réouverture (entwurfSenden.js). Monde inventé, aucun réseau.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { editorOffen, entwurfLesen, entwurfSchluessel, entwurfSchreiben } from "../entwurfAblage.js";
import { entwuerfeNachsenden } from "../entwurfSenden.js";

const ICH = "00000000-0000-4000-8000-0000000000aa", ANDERE = "00000000-0000-4000-8000-0000000000bb", T = "2026-12-26";
const tag = { status: null, von: null, bis: null, eintraege: [], geplant: "Übungstext" };
const klient = async () => ({ auth: { getSession: async () => ({ data: { session: { user: { id: ICH } } } }) } });
const ablegen = (wer, mehr = {}) => { const k = entwurfSchluessel(wer, T); entwurfSchreiben(k, { version: 3, entwurf: { eintraege: {}, geplant: "Übungstext" }, beruehrt: ["geplant"], am: Date.now(), senden: { datum: T, tag }, ...mehr }); return k; };
let schreiben, neuLaden;
const los = () => entwuerfeNachsenden({ klient, schreiben, neuLaden });
beforeEach(() => {
  const m = new Map();
  vi.stubGlobal("window", { localStorage: { get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) } });
  schalterLeserSetzen(() => ({ "netz:nicht_warten_1226": "an" }));
  schreiben = vi.fn(async () => ({ datum: T, version: 4, geplant: "Übungstext" })); neuLaden = vi.fn(async () => {});
});
afterEach(() => { vi.unstubAllGlobals(); schalterLeserSetzen(null); });

describe("entwuerfeNachsenden", () => {
  it("envoie le jour sur la version lue, une seule fois, puis efface le brouillon", async () => {
    const k = ablegen(ICH);
    expect(await Promise.all([los(), los()])).toEqual([1, 1]);
    expect(await los()).toBe(0);
    expect(schreiben).toHaveBeenCalledTimes(1);
    expect(schreiben).toHaveBeenCalledWith({ datum: T, tag, version: 3 });
    expect(entwurfLesen(k)).toBeNull(); expect(neuLaden).toHaveBeenCalledTimes(1);
  });
  it("le jour a changé au serveur : la saisie reste, l'envoi n'insiste pas", async () => {
    const k = ablegen(ICH); schreiben = vi.fn(async () => ({ fehler: "Konflikt", code: "40001" }));
    expect(await los()).toBe(0); expect(await los()).toBe(0);
    expect(schreiben).toHaveBeenCalledTimes(1);
    expect(entwurfLesen(k).entwurf.geplant).toBe("Übungstext"); expect(entwurfLesen(k).unklar).toHaveLength(1);
  });
  it("toujours sans réseau : tout reste, l'essai suivant l'envoie", async () => {
    const k = ablegen(ICH); schreiben.mockResolvedValueOnce({ fehler: "kein Netz", code: null, ohneNetz: true });
    expect(await los()).toBe(0); expect(entwurfLesen(k).senden).toBeTruthy();
    expect(await los()).toBe(1);
  });
  it("le serveur ne garde pas « Geplant » : le texte reste sur l'appareil", async () => {
    const k = ablegen(ICH); schreiben = vi.fn(async () => ({ datum: T, version: 4 }));
    expect(await los()).toBe(0); expect(entwurfLesen(k)).not.toBeNull();
  });
  it("rien : clé AUS, autre compte, éditeur ouvert", async () => {
    ablegen(ANDERE); expect(await los()).toBe(0);
    ablegen(ICH); const zu = editorOffen(); expect(await los()).toBe(0); zu();
    schalterLeserSetzen(() => ({})); expect(await los()).toBe(0);
    expect(schreiben).not.toHaveBeenCalled();
  });
});
