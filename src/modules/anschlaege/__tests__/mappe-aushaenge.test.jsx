// ============================================================
//  07.10.2026 — LA MAPPE DIT QUELLE CONSIGNE A CHANGÉ.
//  Concept SMART, table des rôles : « Sakra : consigne modifiée depuis sa
//  dernière consultation ».
//
//  UNIT (`aushaengeZuBestaetigen`, les vraies règles du Brett) :
//   ① jamais confirmé → « neu » ; confirmé sur un texte changé depuis →
//     « geaendert » ; confirmé sur le texte actuel → absent ;
//   ② la Zielgruppe compte : un avis aux Sakra ne vise qu'une Sakra ; un avis
//     expiré ne compte plus ;
//   ③ une source non lue rend `null`, jamais « rien à confirmer ».
//  RENDU : le bloc nomme l'avis et sa raison, se tait vide, n'offre le geste
//  qu'avec sa porte ; sans fournisseur de requêtes, il ne rend rien.
//  KETTE (source) : la Mappe le monte dans ses deux branches, et la Mappe
//  porte le statut Sakra de la coque (`istSakra` de modules/ln).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { aushaengeZuBestaetigen } from "../logic.js";
import MappeAushaenge, { MappeAushaengeListe } from "../components/MappeAushaenge.jsx";

const JETZT = new Date("2026-10-07T08:00:00");
const STORE = { items: [
  { id: "a1", titel: "Treffpunkt Süd statt Nord", ts: "2026-10-05T07:00:00", zielgruppe: "alle",
    inhaltGeaendertAm: "2026-10-06T09:00:00" },
  { id: "a2", titel: "Neue Funkregel", ts: "2026-10-06T07:00:00", zielgruppe: "alle" },
  { id: "a3", titel: "Nur für Sakra", ts: "2026-10-06T08:00:00", zielgruppe: ["sakra"] },
  { id: "a4", titel: "Schon bestätigt", ts: "2026-10-04T07:00:00", zielgruppe: "alle" },
  { id: "a5", titel: "Abgelaufen", ts: "2026-09-01T07:00:00", zielgruppe: "alle", gueltigBis: "2026-09-30" },
] };
const LESUNGEN = {
  a1: { "ma-adel": "2026-10-05T12:00:00" },   // signé AVANT le changement du 06.10
  a4: { "ma-adel": "2026-10-04T12:00:00" },
};
const ADEL = { id: "ma-adel", name: "Adel Muster" };

describe("UNIT · aushaengeZuBestaetigen", () => {
  it("① neu, geaendert, et le confirmé à jour n'y est pas", () => {
    const r = aushaengeZuBestaetigen(STORE, LESUNGEN, ADEL, { jetzt: JETZT });
    expect(r.map((a) => [a.id, a.grund])).toEqual([["a2", "neu"], ["a1", "geaendert"]]);
    expect(r.find((a) => a.id === "a1").geaendertAm).toBe("2026-10-06T09:00:00");
  });
  it("② la Zielgruppe et la validité comptent ; TÉMOIN : la Sakra voit l'avis aux Sakra", () => {
    const sakra = aushaengeZuBestaetigen(STORE, LESUNGEN, { ...ADEL, istSakra: true }, { jetzt: JETZT });
    expect(sakra.map((a) => a.id)).toContain("a3");
    expect(aushaengeZuBestaetigen(STORE, LESUNGEN, ADEL, { jetzt: JETZT }).map((a) => a.id)).not.toContain("a3");
    expect(sakra.map((a) => a.id)).not.toContain("a5");
  });
  it("③ une source non lue rend null ; tout confirmé rend []", () => {
    expect(aushaengeZuBestaetigen(null, LESUNGEN, ADEL)).toBeNull();
    expect(aushaengeZuBestaetigen(STORE, null, ADEL)).toBeNull();
    expect(aushaengeZuBestaetigen(STORE, LESUNGEN, {})).toBeNull();
    const alle = { a1: { "ma-adel": "2026-10-07T07:00:00" }, a2: { "ma-adel": "2026-10-07T07:00:00" },
      a4: { "ma-adel": "2026-10-04T12:00:00" } };
    expect(aushaengeZuBestaetigen(STORE, alle, ADEL, { jetzt: JETZT })).toEqual([]);
  });
});

describe("RENDU · le bloc de la Mappe", () => {
  const offen = aushaengeZuBestaetigen(STORE, LESUNGEN, ADEL, { jetzt: JETZT });
  const male = (p) => renderToStaticMarkup(createElement(MappeAushaengeListe, p));
  it("nomme l'avis et sa raison, et dit qu'une consigne a changé", () => {
    const h = male({ offen, onGehZu: () => {} });
    expect(h).toContain('data-anker="sakra-mappe-aushaenge"');
    expect(h).toContain("Treffpunkt Süd statt Nord");
    expect(h).toContain("geändert seit deiner Bestätigung");
    expect(h).toContain("noch nicht bestätigt");
    expect(h).toContain('data-anker="sakra-mappe-aushaenge-geaendert"');
    expect(h).toContain('data-anker="sakra-mappe-aushaenge-oeffnen"');
  });
  it("se tait vide ou non lu ; sans porte, aucun bouton", () => {
    expect(male({ offen: [] })).toBe("");
    expect(male({ offen: null })).toBe("");
    expect(male({ offen })).not.toContain("sakra-mappe-aushaenge-oeffnen");
  });
  it("sans fournisseur de requêtes (banc, hors app), il ne lit rien et ne rend rien", () => {
    expect(renderToStaticMarkup(createElement(MappeAushaenge, { leser: ADEL }))).toBe("");
  });
});

describe("KETTE · la Mappe le monte, et porte le statut Sakra de la coque", () => {
  const MAPPE = readFileSync(new URL("../../../components/SakraMappe.jsx", import.meta.url), "utf8");
  const LIB = readFileSync(new URL("../../../lib/sakra-mappe.js", import.meta.url), "utf8");
  it("monté dans les deux branches, avec la personne de la Mappe", () => {
    expect(MAPPE.match(/\{aushaenge\}/g)).toHaveLength(2);
    expect(MAPPE).toContain("istSakra: !!(mappe && mappe.istSakra)");
    expect(LIB).toContain('import { istSakra as istSakraVon } from "../modules/ln/logic.js";');
  });
});
