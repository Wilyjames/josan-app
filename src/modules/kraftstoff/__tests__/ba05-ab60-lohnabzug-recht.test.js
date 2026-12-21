// BA-05 · AB-60 (M2.audit-flotte, anciens-vt2609-flotte-rouges) : la proposition
// de retenue sur salaire n'avait AUCUNE garde de droit. Données inventées.
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository as R } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); _readFromFuerBank({ "kraftstoff:lohnabzug_recht_streng": "ein" }); });   // KS-10 (verdict M5) : la garde stricte est derrière cette clé, STANDARD AUS

async function mitDifferenz() {
  const a = await R.einreichen({ maId: "ma-fiktiv", name: "Fiktiv Fahrerin", zielAdresse: "Speyer", km: 120, betragGeschaetzt: 50 });
  await R.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
  const tx = (await R.uebersicht("ma-fiktiv")).anfragen.find((x) => x.id === a.id).transaktion;
  await R.belegEinreichen({ maId: "ma-fiktiv", transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
}

describe("AB-60 · lohnabzugVorschlagen demande le droit Kraftstoff", () => {
  it("un rôle nommé sans droit → refus, rien écrit", async () => {
    await mitDifferenz();
    await expect(R.lohnabzugVorschlagen({ maId: "ma-fiktiv", maName: "Fiktiv Fahrerin", bearbeiter: "x", rolle: "mitarbeiter", schreibRechte: null })).rejects.toThrow(/Schreibrecht/);
    expect((await R.uebersicht("ma-fiktiv")).lohnabzuege || []).toHaveLength(0);
  });
  it("le Kraftstoff-Manager propose", async () => {
    await mitDifferenz();
    const r = await R.lohnabzugVorschlagen({ maId: "ma-fiktiv", maName: "Fiktiv Fahrerin", bearbeiter: "K", rolle: "kraftstoff", schreibRechte: null });
    expect(r.status).toBe("vorgeschlagen");
  });
  it("l'écran passe rôle et surcharge de la maison", () => {
    const v = fs.readFileSync(new URL("../components/LeitstandBelege.jsx", import.meta.url), "utf8");
    expect(v).toMatch(/lohnabzugVorschlagen\(\{[^}]*rolle: drole, schreibRechte:/);
  });
});

describe("AB-60 · le relais du hook porte le droit", () => {
  it("lohnabzugVorschlagen passe par `entscheidung`", () => {
    const h = fs.readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
    expect(h).toMatch(/\n {6}lohnabzugVorschlagen: entscheidung\(/);
  });
});

describe("KS-10 · interrupteur kraftstoff:lohnabzug_recht_streng (STANDARD AUS)", () => {
  it("AUS (carte vide) : le contrôle d'aujourd'hui — pas de refus pour un rôle sans droit", async () => {
    _readFromFuerBank({});
    await mitDifferenz();
    const r = await R.lohnabzugVorschlagen({ maId: "ma-fiktiv", maName: "Fiktiv Fahrerin", bearbeiter: "x", rolle: "mitarbeiter", schreibRechte: null });
    expect(r.status).toBe("vorgeschlagen");
  });
  it("« ein » seulement", async () => {
    const { lohnabzugRechtStrengAn, LOHNABZUG_RECHT_SCHALTER } = await import("../repository.js");
    for (const v of [undefined, "an", "aus", ""]) expect(lohnabzugRechtStrengAn({ [LOHNABZUG_RECHT_SCHALTER]: v })).toBe(false);
    expect(lohnabzugRechtStrengAn({ [LOHNABZUG_RECHT_SCHALTER]: "ein" })).toBe(true);
  });
});
