// Audit métier 10.11.2026 · ecrans-roles m3 — deux liens sans effet visible :
//  « → Ohne LN (Zeitraum) » affiché alors qu'on est déjà sur cet onglet (Leistungsnachweise),
//  « Vorschläge prüfen → » affiché avec 0 Vorschlag ou déjà sur l'onglet (Fahrgemeinschaft).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path"; import { fileURLToPath } from "node:url"; const __dirname = dirname(fileURLToPath(import.meta.url));   // REV-LN 1111 : ESM, eslint no-undef

const ln = readFileSync(resolve(__dirname, "../components/LnManagementView.jsx"), "utf8");
const fg = readFileSync(resolve(__dirname, "../../fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx"), "utf8");

describe("audit 10.11 écrans m3 — un lien mène quelque part", () => {
  it("LN : « → Ohne LN (Zeitraum) » seulement hors de l'onglet Zeitraum", () => {
    expect(ln).toMatch(/\{seg !== "zeitraum" && <button className="linkbtn"[^\n]*onClick=\{\(\) => setSeg\("zeitraum"\)\}>→ \{tt\("Ohne LN \(Zeitraum\)"\)\}/);
  });
  it("FG : « Vorschläge prüfen → » seulement s'il y a des Vorschläge et qu'on n'y est pas", () => {
    expect(fg).toMatch(/aktionen=\{\[fgGeladen && tagVorschlaege > 0 && seg !== "vorschlaege" \? \{ text: `\$\{tt\("Vorschläge prüfen"\)\} →`/);
  });
});
