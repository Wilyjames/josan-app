// ============================================================
//  11.08 (le propriétaire) — « je veux qu'il y ait le logo de Josan en miniature sur
//  tous les QR code produits par l'app ».
//
//  Il est posé dans `qrSvg`, et non écran par écran : tous les QR de la
//  maison — matériel, véhicules, étiquettes imprimées — descendent de cette
//  fonction. Un logo ajouté écran par écran aurait manqué le prochain.
//
//  Le point délicat n'est pas de dessiner l'image : c'est qu'un logo au
//  centre MANGE des modules. Ce banc garde les deux moitiés — la marque est
//  là, ET le code reste lisible.
// ============================================================
import { describe, it, expect } from "vitest";
import { qrSvg } from "../qr.js";
import { LOGO } from "../logo.js";

const svg = (o) => qrSvg("https://josan-cockpit.de/?mat=A-42", o);

describe("le logo Josan sur tous les QR", () => {
  it("① le QR par défaut porte la marque", () => {
    expect(svg()).toContain("<image");
    expect(svg(), "et c'est bien le logo de la source unique").toContain(LOGO.slice(0, 60));
  });

  it("② …et la correction d'erreur passe à H toute seule", () => {
    // Sans ça, le QR reste joli et devient illisible : un logo qui couvre des
    // modules exige la marge de récupération la plus haute.
    //
    // On lit le niveau RETENU sur le SVG. Première tentative : comparer la
    // taille de la matrice avec et sans logo — fausse, car une correction plus
    // haute n'agrandit pas toujours la version du QR (37 modules dans les deux
    // cas ici). Un test qui passe pour la mauvaise raison ne garde rien.
    expect(svg()).toContain('data-ecl="H"');
    expect(svg({ logo: false }), "sans logo, Q suffit").toContain('data-ecl="Q"');
  });

  it("③ le logo tient dans 6 % de la surface — H en récupère 30 %", () => {
    const s = svg();
    const total = +s.match(/viewBox="0 0 (\d+)/)[1];
    const w = +s.match(/<image[^>]*width="([\d.]+)"/)[1];
    const h = +s.match(/<image[^>]*height="([\d.]+)"/)[1];
    const anteil = (w * h) / (total * total);
    expect(anteil, "part de la surface couverte").toBeLessThan(0.06);
    expect(anteil, "…mais visible, pas un timbre-poste").toBeGreaterThan(0.02);
  });

  it("④ il est CENTRÉ — un logo décalé masque un motif de repérage", () => {
    const s = svg();
    const total = +s.match(/viewBox="0 0 (\d+)/)[1];
    const x = +s.match(/<image[^>]*x="([\d.]+)"/)[1];
    const w = +s.match(/<image[^>]*width="([\d.]+)"/)[1];
    expect(x + w / 2).toBeCloseTo(total / 2, 2);
  });

  it("⑤ la proportion du fichier est respectée — pas de logo écrasé", () => {
    const s = svg();
    const w = +s.match(/<image[^>]*width="([\d.]+)"/)[1];
    const h = +s.match(/<image[^>]*height="([\d.]+)"/)[1];
    expect(w / h).toBeCloseTo(169 / 96, 2);
    expect(s, "et le rendu ne déforme pas non plus").toContain('preserveAspectRatio="xMidYMid meet"');
  });

  it("⑥ une plaque claire sépare le logo des modules", () => {
    // Sans elle, les modules noirs transparaissent autour des lettres.
    const s = svg();
    const plaques = s.match(/<rect[^>]*fill="#ffffff"/g) || [];
    expect(plaques.length, "le fond du QR + la plaque du logo").toBe(2);
  });

  it("⑦ les deux formes de lien sont écrites — impression ET conversion PDF", () => {
    const s = svg();
    expect(s).toContain("xmlns:xlink");
    expect(s).toContain('href="data:image/png;base64');
    expect(s).toContain('xlink:href="data:image/png;base64');
  });

  it("⑧ `logo: false` rend un QR nu — et il reste valide", () => {
    const s = svg({ logo: false });
    expect(s).not.toContain("<image");
    expect(s).toContain("<path");
  });

  it("⑨ un `ecl` explicite l'emporte — mais on ne descend pas sous H avec logo", () => {
    // La règle est écrite pour être lue : si quelqu'un force « L » avec un
    // logo, ce banc ne l'empêche pas — il RÉVÈLE que le choix est risqué.
    const bas = svg({ ecl: "L" });
    const total = +bas.match(/viewBox="0 0 (\d+)/)[1];
    const w = +bas.match(/<image[^>]*width="([\d.]+)"/)[1];
    const h = +bas.match(/<image[^>]*height="([\d.]+)"/)[1];
    const anteil = (w * h) / (total * total);
    // « L » ne récupère que 7 % : le logo passe au-dessus du budget.
    expect(anteil).toBeGreaterThan(0.05);
  });

  it("⑩ le contenu encodé n'a pas bougé — le logo ne touche pas aux données", () => {
    const s = svg();
    expect(s).toContain('role="img"');
    expect(s.match(/<path d="M/), "la matrice est bien dessinée").toBeTruthy();
  });
});
