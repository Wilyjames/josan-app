// ============================================================
//  R3.4 (27.10.2026) — « geöffnet » : une tentative par onglet.
//  Staging (Sakra, LN ECRAN-TEST KW45) : dokument_setzen à CHAQUE ouverture et
//  à chaque rendu (statement timeout, rejoué).
//   ① einmalJeTab : vrai la première fois, faux ensuite ; clé vide → faux ;
//   ② MaDokument.jsx passe par lui avant `geoeffnet` (ROUGE SANS LE CORRECTIF).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { einmalJeTab, _einmalJeTabVergessen } from "../dokument/einmalJeTab.js";

beforeEach(() => _einmalJeTabVergessen());

describe("R3.4 · geöffnet : une fois par onglet", () => {
  it("① vrai la première fois seulement", () => {
    expect(einmalJeTab("geoeffnet|dok-1|ma-1")).toBe(true);
    for (let i = 0; i < 5; i++) expect(einmalJeTab("geoeffnet|dok-1|ma-1")).toBe(false);
    expect(einmalJeTab("geoeffnet|dok-1|ma-2")).toBe(true);
    expect(einmalJeTab("")).toBe(false);
  });
  it("② MaDokument passe par lui avant geoeffnet", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/components/MaDokument.jsx"), "utf8");
    const i = src.indexOf("dokumentAblage.geoeffnet(dokId");
    const vorher = src.slice(Math.max(0, i - 400), i);
    expect(i).toBeGreaterThan(0);
    expect(vorher).toContain('if (!einmalJeTab("geoeffnet|" + dokId + "|"');
  });
});
