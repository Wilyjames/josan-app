// A9 (T42, C6) — MASQUE DU PERMIS CÔTÉ CLIENT (PLAN-2 l.24 ; source fix/k3-reparatur-freigabe, 09-M4 @e65e39be14, à réécrire).
// Sur le gel 39, REV-FUHRPARK 12 (P069-02) fait déjà le gros : sans `sonder.fuehrerschein_pflegen`, ✎ refuse dès le tap
// (FS_PFLEGE_REFUS) et le dépôt refuse avant d'écrire — plus d'échec à l'enregistrement. Il manquait l'AVIS : la base des
// permis se lit, et l'écran le DIT d'emblée (« Nur lesen »). Cet avis est derrière `fuhrpark:fuehrerschein_nur_lesen`
// (read_from, "an" = EIN ; Standard AUS = l'écran d'hier).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync("src/modules/fuhrpark/components/FuhrparkBereich.jsx", "utf8");
const i = SRC.indexOf("function FuehrerscheinPanel(");
const PANEL = SRC.slice(i, SRC.indexOf("\nfunction ", i + 10));
const AVIS = '{tt("Nur lesen: Führerscheine pflegt, wer das Recht „Führerscheine pflegen“ hat.")}';

describe("A9 · sans le droit, la base des permis se lit — et l'écran le dit", () => {
  it("le panneau juge le droit du serveur (déjà au gel : darfFs sur sonder.fuehrerschein_pflegen)", () => {
    expect(PANEL).toContain('const darfFs = !drole || hatRecht("sonder.fuehrerschein_pflegen", drole);');
  });
  it("EIN : sans le droit, l'avis « Nur lesen » s'affiche au-dessus de la liste", () => {
    expect(PANEL).toContain('data-anker="fuhrpark-fuehrerschein-nur-lesen"');
    expect(PANEL).toContain(AVIS);
    expect(PANEL).toMatch(/\{fsNurLesenAn && !darfFs && <div className="hint" data-anker="fuhrpark-fuehrerschein-nur-lesen">/);
  });
  it("AUS (Standard) : le Schalter se lit dans un try → AUS ; sans lui, rien ne s'affiche", () => {
    expect(PANEL).toContain('const fsNurLesenAn = (() => { try { return schalterAn("fuhrpark:fuehrerschein_nur_lesen"); } catch { return false; } })();');
  });
});
