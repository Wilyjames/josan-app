// AUDIT-1111 Flotte — anciens constats VT2609 (app-befunde AB-60, AB-98, AB-122, AB-124, AB2-3, AB2-6) ENCORE PRÉSENTS sur 32i. Cas inventés. AB-122 et AB2-6 lisent le source (esquisses à remplacer par un banc de rendu).
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import { aktionLabel } from "../../modules/verlauf/aktionen.js";
import { postfachKraftstoff } from "../../modules/dateien/logic.js";
import { MEM, setDemo } from "../../lib/storage.js";
import { kraftstoffRepository } from "../../modules/kraftstoff/repository.js";
import { _resetDemo } from "../../modules/notifications/repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });

describe("AB-98 Verlauf", () => {
  it("la reprise d'une dette carburant ne se lit pas 'Materialbewegung'", () => {
    expect(aktionLabel("bewegung_storniert")).not.toMatch(/Material/);
  });
});

describe("AB-124 Postfach", () => {
  it("un Tankbeleg posé au Postfach nomme celui qui l'a déposé", () => {
    const fuelreq = { anfragen: [], transaktionen: [], belege: [
      { id: "b1", transaktionId: null, direkt: true, dateiId: "f1", belegBetrag: 40, erfasstVon: "Erika Beispiel", createdAt: "2026-11-02T08:00:00Z" }] };
    const kasten = { key: "K1", title: "Baustelle A", addr: "", anrs: [], weekTag: "2026-11-02", bi: 0 };
    const r = postfachKraftstoff(fuelreq, kasten, { b1: { baustelleKey: "K1", ts: "2026-11-02T08:00:00Z", akteur: "Erika Beispiel" } });
    expect(r.belege.length).toBe(1);
    expect(r.belege[0].maName).toBe("Erika Beispiel");
  });
});

describe("AB-60 lohnabzugVorschlagen", () => {
  it("un profil sans droit d'ecriture Kraftstoff ne propose pas de retenue", async () => {
    const a = await kraftstoffRepository.einreichen({ maId: "ma-anna", name: "Anna Muster", zielAdresse: "Speyer", km: 120, betragGeschaetzt: 50 });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
    const u = await kraftstoffRepository.uebersicht("ma-anna");
    const tx = u.anfragen.find((x) => x.id === a.id).transaktion;
    await kraftstoffRepository.belegEinreichen({ maId: "ma-anna", transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
    await expect(kraftstoffRepository.lohnabzugVorschlagen({ maId: "ma-anna", maName: "Anna Muster", bearbeiter: "x", rolle: "mitarbeiter", schreibRechte: null }))
      .rejects.toThrow();
  });
});

describe("AB-122 LN-Papierkorb", () => {
  it("une pièce de Tankbeleg détachée au LN-Management a un chemin de retour à l'écran", () => {
    const v = fs.readFileSync(new URL("../../modules/ln/components/LnManagementView.jsx", import.meta.url), "utf8");
    expect(/tankbelege[^\n]*dateiPapierkorb|dateiPapierkorb[^\n]*tankbeleg/i.test(v)).toBe(true);
  });
});

describe("AB2-6 FgProbleme", () => {
  it("un cas clarifié hors des huit derniers reste réouvrable", () => {
    const v = fs.readFileSync(new URL("../../modules/fahrgemeinschaft/components/FgProbleme.jsx", import.meta.url), "utf8");
    expect(v).not.toMatch(/geklaert\.slice\(-8\)/);
  });
});
