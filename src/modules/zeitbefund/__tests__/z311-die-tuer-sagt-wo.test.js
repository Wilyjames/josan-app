// ============================================================
//  Clause 311, constat ③ (validé par la fenêtre 1, 01.10.2026) — UNE PORTE
//  QUI NE FERME NI N'EXPORTE DIT OÙ CELA SE FAIT. « Ohne Ziel eingebunden »
//  laissait celui qui cherchait la clôture sans adresse.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { exportWo, EXPORT_WO, ABSCHLUSS_OHNE_ZIEL, abschlussSperrGrund } from "../zeiterfassung.js";

const lies = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");

describe("clause 311 ③ — chaque porte dit où se fait ce qu'elle ne fait pas", () => {
  it("sans onExport, chaque sortie nomme son endroit ; avec, elle ne dit rien", () => {
    expect(exportWo({ ziel: "nachweis" })).toBe(EXPORT_WO.nachweis);
    expect(exportWo({ ziel: "lnw" })).toBe(EXPORT_WO.lnw);
    expect(EXPORT_WO.nachweis).toMatch(/Lohn-Monat/);
    expect(EXPORT_WO.lnw).toMatch(/LN-Management/);
    expect(exportWo({ ziel: "lnw", hatExport: true })).toBe("");
    expect(exportWo({ ziel: "nachweis", hatExport: true })).toBe("");
  });

  it("TÉMOIN — la porte LN ne reçoit que la LNW-Vorbereitung : le Nachweis renvoie au Lohn-Monat", () => {
    expect(exportWo({ ziel: "lnw", hatExport: true, ziele: ["lnw"] })).toBe("");
    expect(exportWo({ ziel: "nachweis", hatExport: true, ziele: ["lnw"] })).toBe(EXPORT_WO.nachweis);
  });

  it("la clôture sans hôte nomme le Lohn-Monat, plus jamais « ohne Ziel »", () => {
    expect(abschlussSperrGrund({ hatZiel: false }).grund).toBe(ABSCHLUSS_OHNE_ZIEL);
    expect(ABSCHLUSS_OHNE_ZIEL).toMatch(/Lohn-Monat/);
    const ecran = lies("../components/Zeiterfassung.jsx");
    expect(ecran).not.toMatch(/ohne Ziel eingebunden/);
    // La phrase est ÉCRITE (ze-wo), pas seulement posée en title.
    expect(ecran).toContain('data-anker="ze-wo"');
  });

  it("la porte LN branche onExport sur son onglet LNW-Vorbereitung", () => {
    const ln = lies("../../ln/components/LnManagementView.jsx");
    const i = ln.indexOf('<Zeiterfassung week={week} sicht="ln"');
    const bloc = ln.slice(i, ln.indexOf("/>", ln.indexOf("toast={toast}", i)));
    expect(bloc).toContain('exportZiele={["lnw"]}');
    expect(bloc).toMatch(/onExport=\{\(ziel, daten\) => \{[\s\S]*setSeg\("lnw"\)/);
  });

  it("au Lohn-Monat, « An den Nachweis » n'existe pas : il renverrait à lui-même", () => {
    const ecran = lies("../components/Zeiterfassung.jsx");
    expect(ecran).toMatch(/const nachweisKnopf = !\(sicht === "lohn" && monat\);/);
    expect(ecran).toMatch(/\{nachweisKnopf && <button[^>]*data-anker="ze-export-nachweis"/);
    expect(ecran).toContain('nachweisKnopf ? wo("nachweis") : ""');
  });
});
