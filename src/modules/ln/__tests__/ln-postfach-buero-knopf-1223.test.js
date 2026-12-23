// P4-LN-AUTO (23.12.2026) — au Postfach, libérer un LN Büro attend la signature du bureau : le bouton le dit AVANT le clic, avec la règle de la porte.
// La règle est essayée sur la vraie lecture du Postfach ; l'écran la lit au même endroit (ligne contrôlée). DONNÉES INVENTÉES.
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import fs from "node:fs";
import { neuesDokument } from "../../../lib/dokument/objekt.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { postfachLesen } from "../postfach.js";
import { bueroFreigabeErlaubt, bueroProjektFuerDokument, lnProjektBueroSetzen } from "../projektBuero.js";

beforeEach(() => schalterLeserSetzen(() => ({ "ln:postfach_design_1212": "an" })));   // wie in Produktion: der Dossier trägt sein Projekt
afterEach(() => { lnProjektBueroSetzen(null); schalterLeserSetzen(null); });
const P = { id: "p1", name: "P-Projekt", ln_modus: "infrago_buero" };
const dok = (unterschriften) => ({ ...neuesDokument({ id: "d1", vorlage: "LNW-INFRAGO", jetzt: "2026-06-18T06:00:00.000Z" }), lnProjekt: "p1", variante: "infrago_buero", unterschriften });
const darf = (u, projekt = P) => {
  const d = postfachLesen({ dokumente: [dok(u)] }).dossiers[0];
  return bueroFreigabeErlaubt({ dokument: d.nachweise, projekt: bueroProjektFuerDokument(d, [projekt]) }).ok;
};
const BUERO = [{ zone: "ln_management", name: "P-Büro", zeit: "2026-06-18T07:00:00.000Z", bild: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==" }];

describe("LN-Postfach · Freigabe eines Büro-LN", () => {
  it("ohne Unterschrift des LN-Managements gesperrt, danach offen", () => {
    lnProjektBueroSetzen(true);
    expect(darf([])).toBe(false);
    expect(darf(BUERO)).toBe(true);
  });
  it("hebt das Projekt die Pflicht auf, oder ist die Regel AUS : nie gesperrt", () => {
    lnProjektBueroSetzen(true);
    expect(darf([], { ...P, unterschrift_vor_freigabe: false })).toBe(true);
    lnProjektBueroSetzen(false);
    expect(darf([])).toBe(true);
  });
  it("der Knopf nutzt diese Regel und nennt den Grund", () => {
    const s = fs.readFileSync("src/modules/ln/components/LnPostfach.jsx", "utf8");
    expect(s).toMatch(/data-anker="ln-postfach\.freigeben"\s+disabled=\{[^}]*bueroOhneUnterschrift\(d\)/);
    expect(s).toContain("bueroOhneUnterschrift(d) ? tt(FREIGABE_NACH_BUERO_TEXT)");
  });
});
