// ============================================================
//  NUIT 21.11.2026 (M8.planung, n°241) — LA LIBÉRATION QM NE PART QU'UNE FOIS PAR CLIC EN COURS.
//
//  KontrolleVorbereiten garde son voyant en ÉTAT React (`freigabeLaeuft`) : deux clics avant le rendu suivant passent
//  tous deux, et `freigabeGeste` (PhaseCSchirme.jsx) appelait deux fois la porte. Sous `ui:qm_freigabe_sperre`
//  (AUS ; seule "an" allume) : un verrou useRef « en cours », SANS minuterie — le second appel pendant le premier rend
//  LA MÊME promesse (même résultat, même refus), la porte n'est appelée qu'une fois ; le verrou tombe à la fin.
//  AUS (absente, "", "aus", "ein", true, "AN") : l'appel d'avant, deux appels. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { QM_FREIGABE_SPERRE, gesperrteGeste } from "../../modules/phasec/freigabeSperre.js";

const karte = (wert) => schalterLeserSetzen(() => (wert === undefined ? {} : { [QM_FREIGABE_SPERRE]: wert }));
afterEach(() => { schalterLeserSetzen(() => ({})); vi.restoreAllMocks(); });
const offen = () => { let fertig; const p = new Promise((r) => { fertig = r; }); return { p, fertig }; };

describe("n°241 — verrou « en cours » de freigabeGeste", () => {
  it('"an" : deux clics pendant l\'écriture → la porte une fois, les deux reçoivent le même résultat ; ensuite rouvert', async () => {
    karte("an");
    const ref = { current: null }; const tor = offen(); const tat = vi.fn(() => tor.p);
    const zeit = vi.spyOn(globalThis, "setTimeout");
    const a = gesperrteGeste(ref, tat); const b = gesperrteGeste(ref, tat);
    expect(tat).toHaveBeenCalledTimes(1);
    tor.fertig({ ok: 1 });
    expect(await a).toEqual({ ok: 1 }); expect(await b).toEqual({ ok: 1 });
    expect(zeit).not.toHaveBeenCalled();
    expect(ref.current).toBe(null);
    await gesperrteGeste(ref, () => Promise.resolve(2));
    expect(ref.current).toBe(null);
  });
  it('"an" : un refus de la porte rouvre le verrou (le second clic voit le même refus)', async () => {
    karte("an");
    const ref = { current: null }; const tor = offen(); const tat = vi.fn(() => tor.p.then(() => { throw new Error("nein"); }));
    const a = gesperrteGeste(ref, tat).catch((e) => e.message); const b = gesperrteGeste(ref, tat).catch((e) => e.message);
    tor.fertig();
    expect([await a, await b]).toEqual(["nein", "nein"]);
    expect(tat).toHaveBeenCalledTimes(1); expect(ref.current).toBe(null);
  });
  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`ÉTEINTE (${name}) : l'appel d'avant — deux clics, deux appels, aucun verrou posé`, async () => {
      karte(wert);
      const ref = { current: null }; const tat = vi.fn(() => Promise.resolve(1));
      await Promise.all([gesperrteGeste(ref, tat), gesperrteGeste(ref, tat)]);
      expect(tat).toHaveBeenCalledTimes(2); expect(ref.current).toBe(null);
    });
  it("PhaseCSchirme.jsx : freigabeGeste passe par le verrou (useRef)", () => {
    const src = fs.readFileSync(new URL("../../modules/phasec/PhaseCSchirme.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/const freigabeLaeuftRef = useRef\(null\)/);
    expect(src).toMatch(/await gesperrteGeste\(freigabeLaeuftRef, tat\)/);
  });
});
