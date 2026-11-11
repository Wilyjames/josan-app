// ROUGE VOULU : la table « Buchhaltung Mietmaterial » ne montre pas la Menge, alors que le prix y est écrit
// « je Stück » : « Kran · 100,00 € pro Tag je Stück · 1 Tag · Kosten 201,50 € » ne se recompte pas (2 pièces) —
// à verdir par la correction dans src/modules/material/components/MaterialMiete.jsx (table, l. 343-363 : une
// colonne « Menge » entre « Bezeichnung » et « Vermieter », comme le CSV la porte déjà, miete.js l. 400).
// ============================================================
//  PARCOURS 064 (11.11.2026) · P064-03. Mesuré à l'écran (Geschäftsführung) :
//  la carte dit « Kran · 2× », la Buchhaltung ne le dit nulle part.
//  Rendu serveur de l'écran, sans navigateur. Noms fictifs.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaterialMiete from "../../modules/material/components/MaterialMiete.jsx";

const JETZT = new Date("2026-11-11T10:00:00Z");
const liste = [{ id: "k1", bezeichnung: "Kran", menge: 3, vermieter: { name: "Muster-Verleih" }, baustelle: "Bahnhof Nord",
  beginn: "2026-11-02", rueckgabeGeplant: "2026-11-20", preisArt: "tag", preis: 45, nebenkosten: [], status: "im_einsatz" }];
const zeile = () => {
  const html = renderToStaticMarkup(createElement(MaterialMiete, { mat: { miete: liste }, weeks: [], jetzt: JETZT,
    drole: "chefin", kannSchreiben: true, wer: "Erfunden Chefin", startAnsicht: "buchhaltung" }));
  const tr = html.slice(html.indexOf("<tbody>"), html.indexOf("</tbody>"));
  return [...tr.matchAll(/<td[^>]*data-label="([^"]+)"[^>]*>(.*?)<\/td>/g)].map((m) => [m[1], m[2].replace(/<[^>]+>/g, "")]);
};

describe("P064-03 · la Buchhaltung dit combien de pièces sont louées", () => {
  it("3 Kräne à 45 €/Tag : la ligne porte une cellule « Menge » = 3", () => {
    expect(zeile().find(([l]) => l === "Menge")).toEqual(["Menge", "3"]);
  });
  it("témoin : le coût de la ligne compte bien 3 pièces (10 jours × 45 € × 3)", () => {
    expect(zeile().find(([l]) => l === "Kosten")[1]).toMatch(/1\.350,00/);
  });
});
