// ============================================================
//  MOBIL-B (30.11.2026) · P2-8 — « Woche (KW) » SANS `type="week"` (inconnu d'iOS Safari).
//
//  Verlauf › Zeitraum « Woche (KW) » : un `<input type="week">` — sur un iPhone, un texte nu où il fallait
//  taper « 2026-W48 ». Il devient deux listes de la maison (JosanWahl, `jw-knopf`) : l'année ISO et le
//  numéro de KW. La valeur reste « AAAA-Www », lue par `verlaufSpanne` comme avant.
//  ROUGE sur ec1f65c688 : ni kwWahl.js ni KwWahl.jsx, et VerlaufView portait `type="week"`.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import KwWahl from "../../modules/verlauf/components/KwWahl.jsx";
import { kwTeile, kwWert, kwAnzahl, kwJahre, kwJahrWechseln } from "../../modules/verlauf/kwWahl.js";
import { verlaufSpanne, isoWochenWert } from "../../modules/verlauf/zeitraum.js";

describe("la règle (kwWahl.js)", () => {
  it("« AAAA-Www » aller-retour, la forme exacte d'un champ semaine", () => {
    expect(kwTeile("2026-W48")).toEqual({ jahr: 2026, kw: 48 });
    expect(kwTeile("2026-w7")).toEqual({ jahr: 2026, kw: 7 });
    expect(kwTeile("")).toBeNull(); expect(kwTeile("2026-W54")).toBeNull();
    expect(kwWert(2026, 7)).toBe("2026-W07");
    expect(kwWert(2026, 48)).toBe(isoWochenWert(new Date(2026, 10, 26)));
  });
  it("le nombre de KW de l'année ISO : 53 en 2020 et 2026, 52 en 2025 et 2027", () => {
    expect([2020, 2025, 2026, 2027, 2032].map(kwAnzahl)).toEqual([53, 52, 53, 52, 53]);
  });
  it("chaque valeur proposée a une période (verlaufSpanne), du lundi au dimanche", () => {
    for (const j of [2025, 2026, 2027]) for (let k = 1; k <= kwAnzahl(j); k += 1) {
      const sp = verlaufSpanne("woche", { woche: kwWert(j, k) });
      expect(sp.von, `${j} KW${k}`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    expect(verlaufSpanne("woche", { woche: "2026-W48" })).toEqual({ von: "2026-11-23", bis: "2026-11-29" });
  });
  it("changer d'année garde la KW, bornée (KW 53 de 2026 → KW 52 en 2027)", () => {
    expect(kwJahrWechseln("2026-W53", 2027)).toBe("2027-W52");
    expect(kwJahrWechseln("2026-W10", 2025)).toBe("2025-W10");
    expect(kwJahrWechseln("", 2026)).toBe("2026-W01");
  });
  it("les années : de N+1 à N−5, et l'année choisie si elle en sort", () => {
    expect(kwJahre(2026)).toEqual([2027, 2026, 2025, 2024, 2023, 2022, 2021]);
    expect(kwJahre(2026, 2019).at(-1)).toBe(2019);
  });
});

describe("le composant et l'écran", () => {
  it("KwWahl : deux listes de la maison (jw-knopf), nommées ; aucun type=week", () => {
    const html = renderToStaticMarkup(<KwWahl value="2026-W48" onChange={() => {}} heuteJahr={2026} />);
    expect(html).not.toMatch(/type="week"/);
    expect((html.match(/jw-knopf/g) || []).length).toBeGreaterThanOrEqual(2);
    expect(html).toContain('aria-label="Jahr der KW"');
    expect(html).toContain('aria-label="Woche (KW)"');
    expect(html).toContain("2026");
    expect(html).toContain("KW 48");
  });
  it("VerlaufView : plus de type=\"week\", KwWahl sur fWoche", () => {
    const s = readFileSync("src/modules/verlauf/components/VerlaufView.jsx", "utf8");
    expect(s).not.toContain('type="week"');
    expect(s).toContain("<KwWahl value={fWoche} onChange={(e) => setFWoche(e.target.value)} />");
  });
});
