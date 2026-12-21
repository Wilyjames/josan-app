// ============================================================
//  BA-07 F4 (audit métier GF, 11.11.2026) — KOSTEN-INVENTAR : LA CELLULE
//  « STATUS » ÉTAIT VIDE.
//
//  Vu au banc local (statistiker et chefin, 390 et 820 px) : chaque carte
//  de catégorie porte l'étiquette « STATUS » (data-lbl, cartes sous 820 px)
//  et, pour une catégorie au réglage standard sans règle propre, RIEN
//  dessous — une étiquette sans valeur se lit comme une donnée manquante.
//  Règle : une catégorie au standard le DIT (« Standard », pastille calme,
//  pas un bouton) ; une catégorie réglée garde son bouton « ↺ Standard ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import KostenInventar from "../components/KostenInventar.jsx";

const ST = { alleKosten: [{ id: "k1", kategorie: "material", betrag: 62, datum: "2026-09-02" }],
  einstellungen: { kostenmodell: { material: "pauschal_gleich" } } };   // material réglé hors standard (« direkt »)

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

const zellen = (html) => [...html.matchAll(/<div class="ki-status"[^>]*>([\s\S]*?)<\/div>/g)].map((m) => m[1]);

describe("BA-07 F4 — la cellule Status n'est jamais vide", () => {
  it("chaque ligne de l'inventaire dit son état", () => {
    // aussi sans droit d écrire : la catégorie réglée dit « angepasst »
    expect(zellen(renderToStaticMarkup(createElement(KostenInventar, { st: ST, drole: "lohn" }))).every((c) => c.trim())).toBe(true);
    const html = renderToStaticMarkup(createElement(KostenInventar, { st: ST, drole: "statistiker" }));
    const z = zellen(html);
    expect(z.length).toBeGreaterThan(3);
    for (const c of z) expect(c.trim(), "cellule Status vide").not.toBe("");
  });
  it("au standard : une pastille « Standard », pas un bouton ; réglée : le bouton ↺ reste", () => {
    const html = renderToStaticMarkup(createElement(KostenInventar, { st: ST, drole: "statistiker" }));
    expect(html).toContain('data-anker="statistiker-kostenmodell-ist-standard"');
    expect(html).toContain('data-anker="statistiker-kostenmodell-standard"');
  });
});
