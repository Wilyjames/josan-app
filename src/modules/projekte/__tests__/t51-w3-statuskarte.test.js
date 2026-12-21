// ============================================================
//  T51 · W3 — LA CORRESPONDANCE DES STATUTS, DÉCLARÉE SANS RIEN ÉCRASER (docs/T51-W3-PLAN.md §1,
//  docs/T51-TABLEUR-VERS-APP.md §A.1). Rouge sans trackerStatus.js (module absent), vert avec.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { NACHTRAG_STATUS_WORT, NACHTRAG_UEBERGANG } from "../nachtrag.js";
import { NACHTRAG_TRACKER_SCHALTER as W1_SCHALTER } from "../einsatzProjekt.js";
import { TRACKER_STATUS_AUS_APP, TRACKER_WOERTER, trackerStatus, appStatusWort, NACHTRAG_TRACKER_SCHALTER } from "../trackerStatus.js";

const QUELLE = readFileSync(new URL("../trackerStatus.js", import.meta.url), "utf8");

describe("T51 W3 · statuts app → mots du tableur", () => {
  it("chaque statut de l'app a son entrée, et rien d'autre", () => {
    expect(Object.keys(TRACKER_STATUS_AUS_APP).sort()).toEqual(Object.keys(NACHTRAG_STATUS_WORT).sort());
    expect(Object.keys(TRACKER_STATUS_AUS_APP).sort()).toEqual(Object.keys(NACHTRAG_UEBERGANG).sort());
  });
  it("§A.1 mot pour mot", () => {
    const w = (s) => [trackerStatus(s).wort, trackerStatus(s).unter];
    expect(w("erfasst")).toEqual(["Entwurf", ""]);
    expect(w("pruefung")).toEqual(["Entwurf", "in Prüfung"]);
    expect(w("eingereicht")).toEqual(["Beantragt", ""]);
    expect(w("genehmigt")).toEqual(["Genehmigt", ""]);
    expect(w("abgerechnet")).toEqual(["Genehmigt", "abgerechnet"]);
    expect(w("abgelehnt")).toEqual(["Abgelehnt", ""]);
    expect(trackerStatus("storniert")).toMatchObject({ wort: "", unter: "storniert", zeigen: false });
  });
  it("les mots affichés sont exactement la liste du tableur (§9.6 J14), storniert à part", () => {
    expect(TRACKER_WOERTER).toEqual(["Entwurf", "Beantragt", "Genehmigt", "Abgelehnt"]);
    for (const [s, v] of Object.entries(TRACKER_STATUS_AUS_APP)) if (s !== "storniert") expect(TRACKER_WOERTER, s).toContain(v.wort);
  });
  it("statut inconnu ou vide : null (ligne ignorée, §4.3)", () => {
    expect(trackerStatus("Beantragt")).toBeNull();
    expect(trackerStatus("")).toBeNull();
    expect(trackerStatus(undefined)).toBeNull();
  });
  it("rien n'est écrasé : aucune transition déclarée ici, les mots de l'app viennent de nachtrag.js", () => {
    expect(QUELLE).not.toMatch(/UEBERGANG\s*=/);
    expect(QUELLE).not.toMatch(/NACHTRAG_STATUS_WORT\s*=/);
    expect(appStatusWort("pruefung")).toBe(NACHTRAG_STATUS_WORT.pruefung);
    // le circuit de l'app reste plus strict que le tableur : pas de « Entwurf → Genehmigt » direct
    expect(NACHTRAG_UEBERGANG.erfasst).not.toContain("genehmigt");
    expect(NACHTRAG_UEBERGANG.erfasst).not.toContain("eingereicht");
  });
  it("l'interrupteur est celui du Tracker (W1)", () => {
    expect(NACHTRAG_TRACKER_SCHALTER).toBe("projekte:nachtrag_tracker");
    expect(NACHTRAG_TRACKER_SCHALTER, "la même clé que W1").toBe(W1_SCHALTER);
  });
});
