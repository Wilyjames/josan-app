// ============================================================
//  26.10.2026 · ORDRE DE LE PROPRIÉTAIRE — « le circuit Unterkunft … doit être
//  optimisé ». LU DANS LE CODE : « Einquartieren » (UnterkunftHaeuser.jsx)
//  appelait `unterkunftZuordnen` SANS `clientRequestId`. La moitié magasin
//  de la garde existe (`unterkunftRepository.belegen`, BUGS-947 « un second
//  clic ne posait pas un lit, il en posait deux ») ; la moitié écran
//  manquait — un double clic posait donc deux séjours, deux loyers, et une
//  collision de lit contre soi-même.
//  L'idiome est celui que la MÊME page tient déjà pour les paiements
//  (`zahlungRufRef`) : une clef par geste, frappée au clic, tenue dans un
//  `ref`, effacée au succès, à l'ouverture du formulaire et à chaque
//  changement de saisie (une autre saisie est un autre geste).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../components/UnterkunftHaeuser.jsx", import.meta.url), "utf8");
const BELEGEN = SRC.slice(SRC.indexOf("const belegen = async () => {"), SRC.indexOf("setBeleg(null);", SRC.indexOf("const belegen = async () => {")) + 60);

describe("Einquartieren : deux clics, un seul séjour", () => {
  it("la clef se frappe au niveau module et se tient dans un ref", () => {
    expect(SRC).toMatch(/const neuerBelegRuf = \(\) => "r-uk-beleg-"/);
    expect(SRC).toMatch(/const belegRufRef = useRef\(""\);/);
  });
  it("le geste la frappe une fois et la passe au magasin", () => {
    expect(BELEGEN).toMatch(/if \(!belegRufRef\.current\) belegRufRef\.current = neuerBelegRuf\(\);/);
    expect(BELEGEN).toMatch(/clientRequestId: belegRufRef\.current/);
    expect(BELEGEN).toMatch(/setBeleg\(null\); belegRufRef\.current = "";/);
  });
  it("ouvrir le formulaire ou changer une saisie, c'est un autre geste", () => {
    expect(SRC).toMatch(/onClick=\{\(\) => \{ belegRufRef\.current = ""; setBeleg\(\{ unterkunftId: u\.id/);
    for (const feld of ["wer", "von", "bis", "bett"])
      expect(SRC, feld).toMatch(new RegExp(`belegRufRef\\.current = ""; setBeleg\\(\\{ \\.\\.\\.beleg, ${feld}:`));
  });
});
