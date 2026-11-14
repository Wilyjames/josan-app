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

// ------------------------------------------------------------
//  Étape 2 (décision M1 00:29Z) — LE MOIS SE PRÉPARE. Wortlaut l.4188 :
//  « télécharger la documentation par jour, par mois ou par an ». Le paquet
//  sait déjà porter plusieurs Kästen (`nachweisPaketVorbereiten({ ziele })`) :
//  « alle Wochen dieser Baustelle » prend les Kästen de la même Baustelle
//  dont un jour tombe dans la période.
// ------------------------------------------------------------
import { kaestenImZeitraum } from "../paketZeitraum.js";
const k = (wt, bi, titel, anr, tage) => ({ key: `${wt}|${bi}`, weekTag: wt, bi, titel, anr, tage });
const kaesten = [
  k("02.11-08.11.26", 0, "Karlsruhe Gbf", "A-2270", { 0: "2026-11-02", 1: "2026-11-03" }),
  k("09.11-15.11.26", 0, "Karlsruhe Gbf", "A-2270", { 0: "2026-11-09", 6: "2026-11-15" }),
  k("16.11-22.11.26", 0, "Karlsruhe Gbf", "A-2270", { 0: "2026-11-16" }),
  k("30.11-06.12.26", 0, "Karlsruhe Gbf", "A-2270", { 1: "2026-12-01" }),
  k("09.11-15.11.26", 1, "BÜ Wiesloch", "A-2280", { 4: "2026-11-13" }),
];
describe("BA06-B4 étape 2 · le mois d'une Baustelle = ses Kästen dans la période", () => {
  it("⑤ novembre, Karlsruhe Gbf : les trois semaines de novembre, ni décembre ni une autre Baustelle", () => {
    const r = kaestenImZeitraum(kaesten, kaesten[1], "2026-11-01", "2026-11-30");
    expect(r.map((x) => x.weekTag)).toEqual(["02.11-08.11.26", "09.11-15.11.26", "16.11-22.11.26"]);
  });
  it("⑥ la période réellement couverte se lit sur l'union : pas d'avertissement si le mois est couvert de bout en bout par ses jours", () => {
    const r = kaestenImZeitraum(kaesten, kaesten[1], "2026-11-01", "2026-11-30");
    const union = { tage: Object.assign({}, ...r.map((x, i) => Object.fromEntries(Object.values(x.tage).map((t, j) => [i * 10 + j, t])))) };
    expect(kastenZeitraumHinweis(union, "2026-11-01", "2026-11-30")).toEqual({ von: "2026-11-02", bis: "2026-11-16" });
  });
  it("⑦ sans choix : la liste vide", () => {
    expect(kaestenImZeitraum(kaesten, null, "2026-11-01", "2026-11-30")).toEqual([]);
  });
  it("⑧ l'écran propose le mois (case « alle Wochen dieser Baustelle ») et passe les Kästen au paquet", () => {
    const src = fs.readFileSync(new URL("../components/DatencenterNachweisPaket.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/datencenter\.nachweis-paket\.ganze-baustelle/);
    expect(src).toMatch(/kaestenImZeitraum\(/);
  });
});
