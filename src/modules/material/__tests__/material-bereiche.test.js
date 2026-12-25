// ============================================================
//  03.11.2026 · Inhaber : « restructure le module Matériel et Matériel QR
//  sans rien oublier … tu prends toutes les fonctions ». Ce banc garde la
//  promesse : chaque Reiter existant appartient à EXACTEMENT un Bereich,
//  chaque bouton du bandeau porte son `data-gruppe`, et la feuille cache
//  par Bereich sans rien retirer du DOM.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MAT_BEREICHE, MATQR_BEREICHE, MAT_REITER_LABEL, MATQR_REITER_LABEL } from "../matBereiche.js";
import { bereichVonSeg, bereicheLuecken } from "../../gemeinsam/modulBereiche.js";

const MAT_SEGS = ["woche", "ar", "verlauf", "bestand", "verbrauch", "verfolgung", "lage", "abgleich", "miete"];   // 10.11.2026 : + Mietmaterial (Bereich neu)
const QR_TABS = ["uebersicht", "pruefung", "vorschlaege", "bericht", "journal", "artikel"];
const app = readFileSync("src/legacy/App.jsx", "utf8");
const verf = readFileSync("src/modules/material/components/MaterialVerfolgung.jsx", "utf8");
const sheet = readFileSync("src/styles/modulPremium.js", "utf8");

describe("Material · Bereiche", () => {
  it("chaque Reiter Material est dans exactement un Bereich", () => {
    for (const s of MAT_SEGS) expect(MAT_BEREICHE.filter((b) => b.segs.includes(s)).length, s).toBe(1);
    expect(MAT_BEREICHE.flatMap((b) => b.segs).sort()).toEqual([...MAT_SEGS].sort());
    for (const s of MAT_SEGS) expect(MAT_REITER_LABEL[s], s).toBeTruthy();
  });
  it("chaque onglet Material-QR est dans exactement un Bereich", () => {
    for (const s of QR_TABS) expect(MATQR_BEREICHE.filter((b) => b.segs.includes(s)).length, s).toBe(1);
    expect(MATQR_BEREICHE.flatMap((b) => b.segs).sort()).toEqual([...QR_TABS].sort());
    for (const s of QR_TABS) expect(MATQR_REITER_LABEL[s], s).toBeTruthy();
  });
  it("aucune lacune", () => {
    const leer = { fehlen: [], doppelt: [], fremd: [] };
    expect(bereicheLuecken(MAT_BEREICHE, MAT_SEGS)).toEqual(leer);
    expect(bereicheLuecken(MATQR_BEREICHE, QR_TABS)).toEqual(leer);
  });
  it("chaque bouton Material porte le data-gruppe de son Bereich", () => {
    for (const s of MAT_SEGS) {
      const g = bereichVonSeg(MAT_BEREICHE, s);
      const re = new RegExp(`seg==="${s}"\\?(" on"|"on"):""\\)?\\} data-gruppe="${g}"`);
      expect(re.test(app), s).toBe(true);
    }
  });
  it("les onglets QR portent leur data-gruppe", () => {
    expect(verf).toMatch(/data-gruppe=\{bereichVonSeg\(MATQR_BEREICHE, k\)\}/);
  });
  it("Chef, 25.12. : jeder Schirm ist wieder ein sichtbarer Reiter unter der Leiste, keine Regel versteckt einen (die Regel vom 03.11. ist weg)", () => {
    expect(sheet).not.toMatch(/\[data-(mat-seg|qr-gruppe)="[^"]+"\][^{]*\[data-gruppe\][^{]*\{[^}]*display:none/);
    expect(app).toMatch(/className=\{seg==="ar"\?"on":""\} data-gruppe="planung" data-anker="mat-volet-ausgabe-rueckgabe"/);
  });
});
