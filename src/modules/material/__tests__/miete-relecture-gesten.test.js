// ============================================================
//  10.11.2026 · MIETMATERIAL — LE BANC DE LA RELECTURE, CÔTÉ GESTES
//  (`mieteGesten.js` : ce que les boutons de l'écran exécutent). Les gestes
//  sont joués pour de vrai, contre le magasin DÉMO ou une porte simulée.
//  Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { mieteSpeichernGeste, entwurfAus, leererEntwurf } from "../mieteGesten.js";

const RECHT = { drole: "material", schreibRechte: null, wer: "Nadja Lager", geld: true };
const entwurf = (x = {}) => ({ ...leererEntwurf("2026-11-01", "Bahnhof Nord"), bezeichnung: "Rüttelplatte", vermieter: { name: "Muster-Verleih", kontakt: "" },
  rueckgabeGeplant: "2026-11-20", preis: "20", ...x });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-10T10:00:00Z"));
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material", drole: "material" });
});
afterEach(() => { vi.useRealTimers(); });

describe("C10 · « Speichern » : deux clics du même instant = UNE écriture", () => {
  const tor = () => ({ mieteSpeichern: (a) => materialRepository.mieteSpeichern(a) });
  const stand = async () => { const s = await materialRepository.uebersicht(); return { liste: s.miete || [], audit: s.audit.filter((x) => String(x.aktion).startsWith("miete_")) }; };

  it("en MODIFICATION (pas de clef de saisie) : le double clic n'écrit qu'une fois", async () => {
    const a = await materialRepository.mieteSpeichern({ daten: entwurf(), wer: "Nadja Lager", rolle: "material", schreibRechte: null });
    const sperre = { current: false }, ruf = { current: null };
    const e = { ...entwurfAus(a), notiz: "angeliefert" };
    const clics = [mieteSpeichernGeste({ entwurf: e, mat: tor(), sperre, ruf, ...RECHT }), mieteSpeichernGeste({ entwurf: e, mat: tor(), sperre, ruf, ...RECHT })];
    expect(sperre.current, "la garde est posée avant le premier await").toBe(true);
    expect(await Promise.all(clics)).toEqual([true, false]);
    const { liste, audit } = await stand();
    expect(liste).toHaveLength(1);
    expect(liste[0].notiz).toBe("angeliefert");
    expect(audit.map((x) => x.aktion)).toEqual(["miete_angelegt", "miete_geaendert"]);
    expect(liste[0].verlauf.map((x) => x.aktion)).toEqual(["angelegt", "geaendert"]);
    expect(sperre.current, "relâchée après le succès").toBe(false);
  });
  it("en SAISIE NEUVE : le double clic ne crée qu'une location", async () => {
    const sperre = { current: false }, ruf = { current: null };
    const clics = [mieteSpeichernGeste({ entwurf: entwurf(), mat: tor(), sperre, ruf, ...RECHT }), mieteSpeichernGeste({ entwurf: entwurf(), mat: tor(), sperre, ruf, ...RECHT })];
    expect(await Promise.all(clics)).toEqual([true, false]);
    expect((await stand()).liste).toHaveLength(1);
  });
  it("après un ÉCHEC la garde est relâchée (finally) : un nouvel essai passe", async () => {
    const a = await materialRepository.mieteSpeichern({ daten: entwurf(), wer: "Nadja Lager", rolle: "material", schreibRechte: null });
    const sperre = { current: false }, ruf = { current: null };
    const toast = vi.fn();
    const kaputt = { mieteSpeichern: vi.fn(async () => { throw new Error("Netzwerk nicht erreichbar"); }) };
    expect(await mieteSpeichernGeste({ entwurf: entwurfAus(a), mat: kaputt, sperre, ruf, toast, ...RECHT })).toBe(false);
    expect(toast).toHaveBeenCalledWith("Netzwerk nicht erreichbar", "err");
    expect(sperre.current).toBe(false);
    expect(await mieteSpeichernGeste({ entwurf: { ...entwurfAus(a), notiz: "zweiter Versuch" }, mat: tor(), sperre, ruf, toast, ...RECHT })).toBe(true);
    expect((await stand()).liste[0].notiz).toBe("zweiter Versuch");
  });
  it("un second geste APRÈS la fin du premier passe normalement (la garde ne reste pas collée)", async () => {
    const a = await materialRepository.mieteSpeichern({ daten: entwurf(), wer: "Nadja Lager", rolle: "material", schreibRechte: null });
    const sperre = { current: false }, ruf = { current: null };
    expect(await mieteSpeichernGeste({ entwurf: { ...entwurfAus(a), notiz: "eins" }, mat: tor(), sperre, ruf, ...RECHT })).toBe(true);
    expect(await mieteSpeichernGeste({ entwurf: { ...entwurfAus(a), notiz: "zwei" }, mat: tor(), sperre, ruf, ...RECHT })).toBe(true);
    expect((await stand()).audit.filter((x) => x.aktion === "miete_geaendert")).toHaveLength(2);
  });
  it("la pièce jointe n'est enregistrée qu'une fois, et la saisie porte son id", async () => {
    const sperre = { current: false }, ruf = { current: null };
    const dateiSpeichern = vi.fn(async () => {});
    const e = entwurf({ _datei: { name: "mietschein.pdf", data: "x" } });
    const args = { entwurf: e, mat: tor(), sperre, ruf, dateiSpeichern, dateiId: () => "matmiete-test", ...RECHT };
    expect(await Promise.all([mieteSpeichernGeste(args), mieteSpeichernGeste(args)])).toEqual([true, false]);
    expect(dateiSpeichern).toHaveBeenCalledTimes(1);
    const { liste } = await stand();
    expect(liste[0]).toMatchObject({ anhangId: "matmiete-test", anhangName: "mietschein.pdf" });
    expect(liste[0]._datei).toBeUndefined();
  });
});
