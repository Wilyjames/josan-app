// ============================================================
//  14.11.2026 · P104 (ORDRES-LOT-16 l.184, preuves-k4 PREUVE-ma-cablage-T2:48)
//  — « Sans Schicht, ne pas afficher deux titres "Für dich" dans Heute » :
//  PAS EN PROD, « jamais corrigé : LageMitarbeiter.jsx:165 ("Für dich") et
//  :215 (FuerDichPlatz) ».
//
//  CE QUI SE PASSAIT. Sans Schicht du jour, la carte « à faire » s'intitulait
//  « Für dich », et juste en dessous MaFuerDich (par FuerDichPlatz) portait le
//  même titre : deux fois le même mot dans un seul écran.
//
//  CE QUI EST DÉCIDÉ (M3, 14.11) : « Für dich » reste le SEUL titre de
//  MaFuerDich ; la carte à faire garde le mot qu'elle porte déjà quand il y a
//  une Schicht (« Noch offen »), et « Vor deiner Schicht » avant la Schicht.
//  La maquette qui fait foi pour « Für dich » (l.180 des mêmes ordres) n'est
//  pas tranchée : ce banc ne fige QUE l'unicité du titre, pas le dessin.
//
//  Banc de SOURCE : le titre est calculé dans une seule expression, et le mot
//  « Für dich » n'est plus écrit nulle part dans LageMitarbeiter.
//  Mutant tué : la branche sans Schicht remise à « Für dich ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../components/LageMitarbeiter.jsx", import.meta.url), "utf8");
const CODE = SRC.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");

describe("P104 · un seul « Für dich » dans Heute", () => {
  it("la carte à faire ne s'intitule plus « Für dich »", () => {
    expect(CODE).not.toMatch(/"Für dich"/);
  });

  it("les trois mots du titre, et celui de la carte sans Schicht est « Noch offen »", () => {
    const m = /const tunTitel = ([^;]+);/.exec(CODE);
    expect(m, "le titre se calcule encore en une seule expression").toBeTruthy();
    expect(m[1]).toContain('"Vor deiner Schicht"');   // avant la Schicht
    expect(m[1]).toContain('"Noch offen"');           // avec une Schicht, et sans Schicht
    expect(m[1]).toContain('"Jetzt zu tun"');         // hors du monde MA (Dispo)
  });

  it("« Für dich » reste monté une seule fois, par FuerDichPlatz", () => {
    expect((CODE.match(/<FuerDichPlatz/g) || []).length).toBe(1);
  });
});
