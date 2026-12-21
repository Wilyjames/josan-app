// ============================================================
//  TRAIN 41 · MT-05 / P064-06 — LES DEUX PHRASES DE L'ÉCRAN VERFOLGUNG.
//  1. « Freigabe / Ablehnung zurücknehmen » nomme enfin l'ARTICLE : la boîte
//     disait la personne, la quantité et la Baustelle, jamais de quoi il s'agit.
//  2. « 1 offener Vorschlag » au singulier : le radar écrivait « 1 offene
//     Vorschläge des Radars ».
//  Noms fictifs.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { rueckgabeZeile, vorschlaegeWort } from "../verfolgungWorte.js";

const SRC = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
const R = { maName: "Probe Mann", menge: 3, baustelle: "Bahnhof Nord", artikelId: "a-1" };

describe("MT-05 · P064-06 : la boîte « zurücknehmen » nomme l'article", () => {
  it("l'article vient en tête, devant la quantité, la personne et la Baustelle", () => {
    expect(rueckgabeZeile({ name: "Rüttelplatte" }, "3 Stück", R.maName, R.baustelle)).toBe("Rüttelplatte · 3 Stück · Probe Mann · Bahnhof Nord");
  });
  it("sans fiche d'article, la ligne ne commence pas par un séparateur vide", () => {
    expect(rueckgabeZeile(null, "3", R.maName, R.baustelle)).toBe("3 · Probe Mann · Bahnhof Nord");
  });
  it("une ligne presque vide ne casse rien", () => {
    expect(rueckgabeZeile(null, "", "", "")).toBe("");
    expect(rueckgabeZeile({ name: "Hilti" }, "1", "", "")).toBe("Hilti · 1");
  });
  it("l'écran utilise la phrase, il ne la réécrit pas, et l'unité reste collée à la quantité (§17.25)", () => {
    expect(SRC).toContain("text: rueckgabeZeile(artById.get(r.artikelId), `${r.menge}${einheitZusatz(artById.get(r.artikelId))}`, r.maName, r.baustelle)");
    expect(SRC).not.toContain("text: `${r.maName} · ${r.menge}${einheitZusatz(artById.get(r.artikelId))} · ${r.baustelle}`");
  });
});

describe("MT-05 · P064-06 : « 1 offener Vorschlag » au singulier", () => {
  it("un seul : singulier ; plusieurs ou zéro : pluriel", () => {
    expect(vorschlaegeWort(1)).toBe("offener Vorschlag des Radars — ansehen");
    expect(vorschlaegeWort(2)).toBe("offene Vorschläge des Radars — ansehen");
    expect(vorschlaegeWort(0)).toBe("offene Vorschläge des Radars — ansehen");
  });
  it("l'écran utilise la phrase, il ne la réécrit pas", () => {
    expect(SRC).toContain("{vorschlaege.length} {vorschlaegeWort(vorschlaege.length)}");
    expect(SRC).not.toContain('{vorschlaege.length} {tt("offene Vorschläge des Radars — ansehen")}');
  });
});
