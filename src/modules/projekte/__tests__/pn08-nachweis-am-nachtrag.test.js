// ============================================================
//  PN-08 (train 41, couloir C3b, 14.11.2026) — QCM K21.13 : le Nachweis d'un Nachtrag (pièces,
//  Einsätze, Leistungsnachweise), complété après la saisie, tracé au Verlauf ; le PDF ne promet
//  « Nachweis » que s'il existe. Source feat/qcm-g1 @8297f28d0c, réécrit sur le gel 39 @cad00277cf.
//  Derrière read_from["projekte:nachtrag_zahlung"] = "an" (même clé que PN-07).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { NACHTRAG_ZAHLUNG_SCHALTER, nachtragNachweis, hatNachweis } from "../nachtrag.js";
import { projekteRepository } from "../repository.js";
import { nachtragDokument } from "../export.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _readFromFuerBank({}); });
afterEach(() => { _readFromFuerBank({}); setDemo(false); });

const text = (doc) => JSON.stringify(doc);

describe("PN-08 · Nachweis am Nachtrag", () => {
  it("la forme : nettoie, dédouble, ne fabrique rien", () => {
    const nw = nachtragNachweis({ dateien: [{ dateiId: "f1", name: "a.pdf" }, {}, null], einsaetze: [" S1 ", "S1", ""], lnIds: ["LN-1", null] });
    expect(nw).toEqual({ dateien: [{ dateiId: "f1", name: "a.pdf" }], einsaetze: ["S1"], lnIds: ["LN-1"], anzahl: 3 });
    expect(nachtragNachweis(null).anzahl).toBe(0);
    expect(hatNachweis({ einsaetze: ["S9"] })).toBe(true);
    expect(hatNachweis({})).toBe(false);
  });
  it("AUS (défaut) : la porte refuse, rien ne s'écrit, le PDF garde sa phrase d'avant", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "P1", betreff: "Mehrstunden", betrag: 100 }, "PM");
    await expect(projekteRepository.nachtragNachweisSetzen({ id: n.id, einsaetze: ["S1"] }, "PM")).rejects.toThrow(/freigeschaltet/);
    const s = (MEM["state:nachtraege"] || []).find((x) => x.id === n.id);
    expect(s.einsaetze).toBeUndefined();
    expect(text(nachtragDokument({ projekt: {}, nachtrag: s }))).toMatch(/Nachweis lückenlos/);
  });
  it("AN : le Nachweis se pose après la saisie, sans toucher statut ni montant", async () => {
    _readFromFuerBank({ [NACHTRAG_ZAHLUNG_SCHALTER]: "an" });
    const n = await projekteRepository.nachtragErfassen({ projektId: "P1", betreff: "Mehrstunden", betrag: 100 }, "PM");
    const z = await projekteRepository.nachtragNachweisSetzen({ id: n.id, dateien: [{ dateiId: "f1", name: "foto.jpg" }], einsaetze: ["S1", "S2", "S1"], lnIds: ["LN-7"] }, "PM");
    expect(z.status).toBe(n.status);
    expect(z.betrag).toBe(n.betrag);
    expect(nachtragNachweis(z)).toMatchObject({ einsaetze: ["S1", "S2"], lnIds: ["LN-7"], anzahl: 4 });
    const s = (MEM["state:nachtraege"] || []).find((x) => x.id === n.id);
    expect(s.einsaetze).toEqual(["S1", "S2"]);
    await expect(projekteRepository.nachtragNachweisSetzen({ id: "gibtsnicht" }, "PM")).rejects.toThrow(/nicht gefunden/);
  });
  it("AN : le PDF nomme le Nachweis, ou dit qu'il manque — jamais « lückenlos »", () => {
    _readFromFuerBank({ [NACHTRAG_ZAHLUNG_SCHALTER]: "an" });
    const ohne = text(nachtragDokument({ projekt: {}, nachtrag: { typ: "frei", betreff: "x", betrag: 1 } }));
    expect(ohne).not.toMatch(/lückenlos/);
    expect(ohne).toMatch(/noch keiner angehängt/);
    const mit = text(nachtragDokument({ projekt: {}, nachtrag: { typ: "zeitraum", betreff: "x", betrag: 1, einsaetze: ["S1"], lnIds: ["LN-1", "LN-2"] } }));
    expect(mit).not.toMatch(/lückenlos/);
    expect(mit).toMatch(/Automatisch erkannt/);
    expect(mit).toMatch(/1 Einsatz\/Einsätze · 2 Leistungsnachweis\(e\)/);
  });
  it("l'écran monte le bloc sous l'interrupteur seulement", () => {
    const src = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/schalterAn\(NACHTRAG_ZAHLUNG_SCHALTER\) && <NachtragNachweis /);
  });
});
