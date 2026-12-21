// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, n°188 d/e) — LEISTE HORS LIGNE / DIAGNOSE · LES FAHRTEN SAISIES À LA MAIN SE LISAIENT
//  SOUS LEUR CLÉ DE MAGASIN.
//
//  Une saisie de la Disposition sur une Fahrt (fahrgemeinschaftRepository : anlegen, einsteigen, aussteigen…) écrit
//  state:fahrgemeinschaft. Retenue hors ligne ou en collision, la Leiste (OfflineLeiste, haltZeile) et la Diagnose
//  la nomment par schluesselText : la clé n'était pas dans la table, l'écran montrait « state:fahrgemeinschaft ».
//  Le nom vient de l'écran (FahrgemeinschaftBereich, onglet « Fahrten »). Texte seul → sans clé.
// ============================================================
import { describe, it, expect } from "vitest";
import { schluesselText, haltZeile } from "../../lib/kollisionsText.js";

describe("NUIT 21.11 · Leiste — « Fahrten » au lieu de state:fahrgemeinschaft", () => {
  it("la clé des Fahrten saisies à la main a son nom ; la clé reste dans `roh`", () => {
    expect(schluesselText("state:fahrgemeinschaft")).toEqual({ text: "Fahrten", roh: "state:fahrgemeinschaft" });
    expect(haltZeile({ key: "state:fahrgemeinschaft", grund: "netz", ts: 1 }).was).toBe("Fahrten");
  });
  it("témoin : les Fahrgemeinschaften confirmées gardent leur nom d'hier", () => {
    expect(schluesselText("state:fahrgemeinschaften").text).toBe("Fahrgemeinschaften");
  });
});
