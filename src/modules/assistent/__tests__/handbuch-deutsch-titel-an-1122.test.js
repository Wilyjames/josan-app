// ============================================================
//  HOTFIX 22.11.2026 — L'INDEX ALLEMAND DU MANUEL, CLÉ ALLUMÉE.
//
//  Constat (M8, 11:55Z) : sous assistent:handbuch_deutsch_titel_1121 = "an",
//  josan-16 « Deutsch zuerst » tombe à 1/16 profils et handbuch-deutsch-zuerst
//  rougit : l'assistant cite un manuel FRANÇAIS alors qu'une section allemande
//  répond, et « Nur auf Französisch verfügbar » disparaît même quand seul le
//  français répond.
//
//  CE BANC REJOUE LES DEUX BANCS EXISTANTS, MOT POUR MOT, CLÉ ALLUMÉE. Piège
//  noté par M8 : chaque banc repose la carte par `_readFromFuerBank` (et le
//  vide entre deux tests). L'enveloppe ci-dessous ajoute la clé « an » à
//  CHAQUE carte posée ; le témoin prouve que `handbuchDeutschTitelAn()` est
//  vrai, y compris après une remise à zéro.
// ============================================================
import { describe, it, expect, vi } from "vitest";

const KLE = "assistent:handbuch_deutsch_titel_1121";
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const m = await orig();
  return { ...m, _readFromFuerBank: (neu) => m._readFromFuerBank({ ...(neu && typeof neu === "object" ? neu : {}), [KLE]: "an" }) };
});

import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { handbuchDeutschTitelAn, handbuecher } from "../../../lib/assistent/handbuch.js";
import { HANDBUECHER as HANDBUECHER_DE } from "../../../lib/assistent/handbuchIndexDeutsch.js";
import { handbuchFranzoesisch } from "../kiFluss.js";

describe("hf handbuch deutsch · le témoin de l'enveloppe", () => {
  it("la clé est allumée après chaque pose de carte, même vide ; l'index servi est l'index allemand", () => {
    _readFromFuerBank(null);
    expect(handbuchDeutschTitelAn()).toBe(true);
    _readFromFuerBank({ "josan.deutsch_zuerst": "ein" });
    expect(handbuchDeutschTitelAn()).toBe(true);
    expect(handbuecher()).toBe(HANDBUECHER_DE);
  });

  it("sous la clé, un manuel dont le TEXTE est resté français reste « français » pour Deutsch zuerst", () => {
    _readFromFuerBank(null);
    expect(handbuchFranzoesisch("fahrgemeinschaft")).toBe(true);
    expect(handbuchFranzoesisch("kraftstoff")).toBe(true);
    expect(handbuchFranzoesisch("mitarbeiter-de")).toBe(false);
    expect(handbuchFranzoesisch("unterweisung-fuhrpark")).toBe(false);
  });
});

// Les deux bancs existants, rejoués tels quels sous la clé (leurs `describe` s'inscrivent ici).
await import("./handbuch-deutsch-zuerst.test.js");
await import("../../../__tests__/josan-mass/josan-16.test.js");
