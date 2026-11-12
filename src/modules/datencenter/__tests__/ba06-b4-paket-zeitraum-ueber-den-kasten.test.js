// ============================================================
//  12.11.2026 · M1.ba-06 · geste Büro n°5 (export du mois ouvert), joué à 390 px.
//
//  Le chemin : Datencenter › Nachweis-Paket › Kasten « Karlsruhe Gbf ·
//  09.11-15.11.26 », von 01.11 bis 30.11. L'écran disait « von So., 01.11.2026
//  bis Mo., 30.11.2026 », mais le paquet ne portait que les 4 Schichten de la
//  semaine : même compte et même JSON que pour 09.11→15.11. Le Büro croyait
//  exporter le mois.
//  Attendu : quand la période dépasse les jours du Kasten, l'écran dit la
//  période réellement couverte.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { kastenZeitraumHinweis } from "../paketZeitraum.js";

const kasten = { key: "09.11-15.11.26|0", weekTag: "09.11-15.11.26", tage: { 0: "2026-11-09", 1: "2026-11-10", 2: "2026-11-11", 3: "2026-11-12", 6: "2026-11-15" } };

describe("BA06-B4 · le Nachweis-Paket dit quand il ne couvre pas toute la période", () => {
  it("① le mois sur un Kasten de semaine : la période couverte est nommée", () => {
    const h = kastenZeitraumHinweis(kasten, "2026-11-01", "2026-11-30");
    expect(h).toEqual({ von: "2026-11-09", bis: "2026-11-15" });
  });
  it("② une période dans la semaine : rien à dire", () => {
    expect(kastenZeitraumHinweis(kasten, "2026-11-09", "2026-11-15")).toBeNull();
    expect(kastenZeitraumHinweis(kasten, "2026-11-10", "2026-11-12")).toBeNull();
  });
  it("③ sans Kasten, sans jours ou sans dates : rien", () => {
    expect(kastenZeitraumHinweis(null, "2026-11-01", "2026-11-30")).toBeNull();
    expect(kastenZeitraumHinweis({ tage: {} }, "2026-11-01", "2026-11-30")).toBeNull();
    expect(kastenZeitraumHinweis(kasten, "", "")).toBeNull();
  });
  it("④ l'écran affiche le hinweis (le composant le lit)", () => {
    const src = fs.readFileSync(new URL("../components/DatencenterNachweisPaket.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/kastenZeitraumHinweis\(/);
    expect(src).toMatch(/datencenter\.nachweis-paket\.zeitraum-hinweis/);
  });
});
