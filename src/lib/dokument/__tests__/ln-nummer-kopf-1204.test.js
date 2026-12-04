// ============================================================
//  M10-C5 (04.12.2026) — décision M10 pt 53 sous la clé ln:nummer_kopf_1204 : l'en-tête « Leistungsnachweis - Nr. » (champ lnNr)
//  d'un LN montre son numéro F/K/L/M (dok.lnNummer) — écran (DokumentAnsicht, KundenModus) et PDF lisent tous dokumentFeld/feldText.
//  AUS = hier (champ vide → « zu ergänzen ») ; une valeur saisie gagne toujours. Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { dokumentFeld, feldText, ZU_ERGAENZEN_TEXT } from "../objekt.js";

const dok = (felder) => ({ id: "dok-erf-1", vorlage: "LNW-INFRAGO", version: 1, lnNummer: "F-2026-0001", ...(felder ? { felder } : {}) });
afterEach(() => _readFromFuerBank(null));

describe("pt 53 — numéro F/K/L/M dans l'en-tête du LN", () => {
  it("AUS (absente, « aus ») : comme hier", () => {
    for (const w of [undefined, "aus"]) {
      _readFromFuerBank(w ? { "ln:nummer_kopf_1204": w } : {});
      expect(dokumentFeld(dok(), "lnNr")).toEqual({ bekannt: false, wert: null, schicht: null, herkunft: null });
      expect(feldText(dok({ lnNr: { wert: "" } }), "lnNr")).toBe(ZU_ERGAENZEN_TEXT);
    }
  });
  it("AN : champ absent, vide ou nu vide → le numéro du LN", () => {
    _readFromFuerBank({ "ln:nummer_kopf_1204": "an" });
    for (const d of [dok(), dok({}), dok({ lnNr: { wert: "" } }), dok({ lnNr: "" })]) expect(feldText(d, "lnNr")).toBe("F-2026-0001");
    expect(dokumentFeld(dok(), "lnNr")).toMatchObject({ bekannt: true, wert: "F-2026-0001", herkunft: "lnNummer" });
  });
  it("AN : une valeur saisie gagne ; sans numéro valide ou autre champ : rien ne change", () => {
    _readFromFuerBank({ "ln:nummer_kopf_1204": "an" });
    expect(feldText(dok({ lnNr: { wert: "Handnummer 7", schicht: "papier" } }), "lnNr")).toBe("Handnummer 7");
    expect(dokumentFeld({ ...dok(), lnNummer: "LN-12" }, "lnNr").bekannt).toBe(false);
    expect(dokumentFeld(dok(), "anr").bekannt).toBe(false);
  });
});
