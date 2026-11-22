// ============================================================
//  HOTFIX 22.11.2026 — L'INDEX ALLEMAND DU MANUEL, CLÉ ALLUMÉE.
//
//  Constat (M8, 11:55Z) : sous assistent:handbuch_deutsch_titel_1121 = "an",
//  josan-16 « Deutsch zuerst » tombe à 1/16 profils et handbuch-deutsch-zuerst
//  rougit : l'assistant cite un manuel FRANÇAIS alors qu'une section allemande
//  répond, et « Nur auf Französisch verfügbar » disparaît même quand seul le
//  français répond.
//
//  CE BANC REJOUE LE BANC « DEUTSCH ZUERST » EXISTANT, MOT POUR MOT, CLÉ ALLUMÉE. Piège
//  noté par M8 : chaque banc repose la carte par `_readFromFuerBank` (et le
//  vide entre deux tests). L'enveloppe ci-dessous ajoute la clé « an » à
//  CHAQUE carte posée ; le témoin le prouve, y compris après une remise à zéro.
//  josan-16 n'est PAS rejoué ici : sous la clé, son état « AUS » (titres allemands SANS
//  josan.deutsch_zuerst) reste sous son plancher — voir la fiche, « Limite connue ».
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
import { HANDBUECHER as HANDBUECHER_PROD } from "../../../lib/assistent/handbuchIndex.js";
import { handbuchFranzoesisch } from "../kiFluss.js";

describe("hf handbuch deutsch · le témoin de l'enveloppe", () => {
  it("la clé est allumée après chaque pose de carte, même vide ; l'index servi est l'index aux titres allemands", () => {
    _readFromFuerBank(null);
    expect(handbuchDeutschTitelAn()).toBe(true);
    _readFromFuerBank({ "josan.deutsch_zuerst": "ein" });
    expect(handbuchDeutschTitelAn()).toBe(true);
    expect(handbuecher()).toBe(HANDBUECHER_DE);
  });
});

describe("hf handbuch deutsch · la langue du TEXTE ne dépend pas de la langue du titre", () => {
  it("sous la clé, un manuel dont le texte est resté français reste « français » pour Deutsch zuerst", () => {
    _readFromFuerBank({ "josan.deutsch_zuerst": "ein" });
    for (const h of ["fahrgemeinschaft", "kraftstoff", "lohn", "lnb", "projektmanager", "fuhrpark"]) expect(handbuchFranzoesisch(h), h).toBe(true);
    for (const h of ["mitarbeiter-de", "unterweisung-fuhrpark", "unterweisung-mitarbeiter", "unterweisungen"]) expect(handbuchFranzoesisch(h), h).toBe(false);
  });

  it("clé éteinte : la même liste qu'hier (les manuels au titre « Notice … » de l'index de la prod)", () => {
    const hier = HANDBUECHER_PROD.filter((h) => /^Notice\b/i.test(String(h.titel || ""))).map((h) => h.h);
    expect(hier.length).toBe(17);
    _readFromFuerBank({ "josan.deutsch_zuerst": "ein" });
    for (const h of HANDBUECHER_PROD) expect(handbuchFranzoesisch(h.h), h.h).toBe(hier.includes(h.h));
  });
});

// Le banc « Deutsch zuerst » existant, rejoué tel quel sous la clé (ses `describe` s'inscrivent ici) :
// 30 questions par profil, 0 citation française quand une section allemande répond, « Nur auf Französisch » dit.
await import("./handbuch-deutsch-zuerst.test.js");
