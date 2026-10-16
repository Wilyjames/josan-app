// ============================================================
//  BUGS-947 / L10 · S123-3 — UNE COURSE ARRETEE A MI-CHEMIN ANNONCAIT SON
//  BILAN EN VERT.
//
//  Le fait : la boucle du Geo-Lauf sort par « Stopp » (`weiter.current` passe
//  a faux) ou par le verdict `GESTOPPT` du takt, et l'ecran affichait ensuite
//  le MEME message de bilan, avec le ton « ok ». Les comptes etaient vrais,
//  mais rien ne disait que la matrice restait incomplete : celui qui lit
//  « Matrix: 12 Strecken » croit la course finie.
//
//  Le bilan garde ses comptes ; seuls le ton et un mot changent, et ce mot
//  est un libelle que l'ecran porte deja (le bouton « Stopp ») — aucun texte
//  neuf n'entre dans la maison par ce defaut.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { GEO_ERGEBNIS } from "../../../modules/einsatzsteuerung/logic.js";

const GEO_SRC = readFileSync(
  new URL("../../../modules/einsatzsteuerung/components/GeoLauf.jsx", import.meta.url), "utf8");

describe("S123-3 · l'arret se dit, et le bilan garde ses comptes", () => {
  it("les deux sorties d'arret posent le drapeau", () => {
    expect(GEO_SRC).toContain("if (!weiter.current) { gestoppt = true; break; }");
    expect(GEO_SRC).toContain(
      "if (t.ergebnis === GEO_ERGEBNIS.GESTOPPT) { gestoppt = true; break; }");
    expect(GEO_SRC).toContain("let gestoppt = false;");
  });

  it("le bilan est le meme texte, le ton et le mot changent", () => {
    expect(GEO_SRC).toContain('if (gestoppt) toast(`${tt("Stopp")} — ${bilanz}`, "warn");');
    expect(GEO_SRC).toContain('else toast(bilanz, "ok");');
    // Plus aucun bilan n'est annonce « ok » sans avoir regarde le drapeau.
    expect(GEO_SRC).not.toMatch(/toast\(`\$\{tt\("Matrix"\)\}[\s\S]*?"ok"\);/);
  });

  it("le mot de l'arret est un libelle que l'ecran porte deja", () => {
    expect(GEO_SRC).toContain('{tt("Stopp")}</button>');
  });

  it("GESTOPPT est bien un verdict du takt, pas une invention de l'ecran", () => {
    expect(GEO_ERGEBNIS.GESTOPPT).toBeTruthy();
  });
});
