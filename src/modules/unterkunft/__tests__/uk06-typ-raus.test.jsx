// ============================================================
//  UK-06 (ordre du propriétaire du 24.10.2026) — LE MENU « Typ » QUITTE L'UNTERKUNFT.
//  Rouge avant : la fiche maison offrait un menu Typ (Wohnung, Haus, Pension, Hotel) et la
//  carte affichait « 🏠 Nom · Typ ». Vert après : plus de menu, plus de mention sur la carte.
//  Ce qui est déjà écrit n'est pas effacé : `typ` reste dans le magasin et UNTERKUNFT_TYPEN
//  reste exporté (logic.js) — personne ne le saisit ni ne le lit à l'écran.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { UkFelder } from "../components/UnterkunftHaeuser.jsx";
import { UNTERKUNFT_TYPEN } from "../logic.js";

const SRC = fs.readFileSync(new URL("../components/UnterkunftHaeuser.jsx", import.meta.url), "utf8");

const fiche = (werte) => renderToStaticMarkup(createElement(UkFelder, {
  werte: { name: "Haus Linde", adresse: "", baustelle: "", plaetze: 4, kostenMonat: 900, ...werte },
  setzen: () => {}, baustellen: [], toast: () => {},
}));

describe("UK-06 · le Typ quitte l'écran", () => {
  it("la fiche maison n'offre plus le menu Typ", () => {
    const h = fiche({ typ: "" });
    expect(h).toContain("Haus Linde");          // la fiche se monte toujours
    expect(h).not.toContain(">Typ<");
    for (const t of UNTERKUNFT_TYPEN) expect(h).not.toContain(`value="${t}"`);
  });

  it("une maison qui PORTE DÉJÀ un typ : la valeur reste dans la fiche, l'écran ne la montre plus", () => {
    expect(fiche({ typ: "Pension" })).not.toContain("Pension");
  });

  it("la carte ne dit plus « · Typ » à côté du nom", () => {
    expect(SRC).not.toContain('{u.typ ? <span className="dim">');
    expect(SRC).toContain('{zeichen("🏠")} {u.name}</b>');
  });

  it("rien n'est effacé : UNTERKUNFT_TYPEN reste exporté pour les données déjà écrites", () => {
    expect(UNTERKUNFT_TYPEN).toEqual(["Wohnung", "Haus", "Pension", "Hotel"]);
  });
});
