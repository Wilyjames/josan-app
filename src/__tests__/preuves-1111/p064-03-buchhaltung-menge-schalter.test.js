// P064-03 — CORRECTION derrière l'interrupteur `material:miete_menge_spalte` (AUS ; fiche
// docs/schalter/material-miete-menge-spalte.md). Rejoue MOT POUR MOT les assertions de
// p064-03-buchhaltung-ohne-menge.rouge.test.js (lecture de la table réécrite, déclarée), interrupteur EIN,
// puis la position AUS. Le .rouge reste rouge (cellule Menge) jusqu'à la bascule.
// ROUGE VOULU : la table « Buchhaltung Mietmaterial » ne montre pas la Menge, alors que le prix y est écrit
// « je Stück » : « Kran · 100,00 € pro Tag je Stück · 1 Tag · Kosten 201,50 € » ne se recompte pas (2 pièces) —
// à verdir par la correction dans src/modules/material/components/MaterialMiete.jsx (table, l. 343-363 : une
// colonne « Menge » entre « Bezeichnung » et « Vermieter », comme le CSV la porte déjà, miete.js l. 400).
// ============================================================
//  PARCOURS 064 (11.11.2026) · P064-03. Mesuré à l'écran (Geschäftsführung) :
//  la carte dit « Kran · 2× », la Buchhaltung ne le dit nulle part.
//  Rendu serveur de l'écran, sans navigateur. Noms fictifs.
// ============================================================
import { describe, it, expect, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: true }));
vi.mock("../../data/backendFlag.js", async (orig) => { const m = await orig(); return { ...m, schalterAn: (k) => (k === "material:miete_menge_spalte" ? schalter.an : m.schalterAn(k)) }; });
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaterialMiete from "../../modules/material/components/MaterialMiete.jsx";

const JETZT = new Date("2026-11-11T10:00:00Z");
const liste = [{ id: "k1", bezeichnung: "Kran", menge: 3, vermieter: { name: "Muster-Verleih" }, baustelle: "Bahnhof Nord",
  beginn: "2026-11-02", rueckgabeGeplant: "2026-11-20", preisArt: "tag", preis: 45, nebenkosten: [], status: "im_einsatz" }];
const zeile = () => {
  const html = renderToStaticMarkup(createElement(MaterialMiete, { mat: { miete: liste }, weeks: [], jetzt: JETZT,
    drole: "chefin", kannSchreiben: true, wer: "Erfunden Chefin", startAnsicht: "buchhaltung" }));
  // RÉÉCRITURE DÉCLARÉE (M2.fautes-app, 12.11) : depuis express-flotte c09f34ae9c (11.11 14:15), la vue Buchhaltung
  // rend D'ABORD le « Wochenrückblick » (MaterialWochenRueckblick, sa propre <tbody> sans data-label) ; le banc lisait
  // cette table-là, d'où le témoin « Kosten » rouge (undefined). On lit la table de la section Buchhaltung. Aucune
  // assertion changée (2 expect, les mêmes).
  const ab = html.indexOf('data-anker="material-miete-buchhaltung-ansicht"');
  const tr = html.slice(html.indexOf("<tbody>", ab), html.indexOf("</tbody>", ab));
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

describe("interrupteur material:miete_menge_spalte AUS : la table d'avant", () => {
  it("AUS : pas de colonne Menge, le coût inchangé", () => {
    schalter.an = false;
    try {
      expect(zeile().find(([l]) => l === "Menge")).toBeUndefined();
      expect(zeile().find(([l]) => l === "Kosten")[1]).toMatch(/1\.350,00/);
    } finally { schalter.an = true; }
  });
});
