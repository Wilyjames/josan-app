// ============================================================
//  AUDIT « pflichten » 11.11.2026 — A7 : LE DÉTAIL PAR PARTIE PARLAIT FRANÇAIS.
//
//  La ligne de détail (§5 : jours, signatures, éléments) peignait
//  `t.wortlaut` — le Wortlaut FRANÇAIS du concept (« Manquant », « Couvert »),
//  qui est la RÈGLE et pas un texte d'écran — et le jour en ISO. Le registre
//  ne rend aujourd'hui qu'une partie par obligation : on lui fait donc rendre
//  ici une prestation de deux jours, et on lit l'écran.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const PFLICHT = Object.freeze({
  id: "leistungsnachweis:schicht-s1:s1", art: "leistungsnachweis",
  objekt: { art: "schicht", id: "s1", name: "Baustelle Beispiel" }, taetigkeit: null,
  umfang: { von: "2026-10-05", bis: "2026-10-06", einheit: "Schicht",
    tage: ["2026-10-05", "2026-10-06"], sids: ["s1"], stichtag: "2026-10-05" },
  nachweisVerlangt: { art: "leistungsnachweis", baustelleKey: "bs-beispiel" },
  frist: null, freigabeAutoritaet: null, blockierend: null,
  grundlage: "befund", vorlaeufig: false, faellig: "nachher",
});

vi.mock("../../lib/pflichten/registre.js", async (orig) => {
  const echt = await orig();
  return { ...echt, pflichtenFuer: () => ({ gemessen: true, objekt: PFLICHT.objekt,
    taetigkeit: null, zeitraum: null, pflichten: [PFLICHT], grenzen: [], quellenStand: {},
    nichtGemessen: null }) };
});

const { default: PflichtenDeckung } = await import("../../modules/pflichten/components/PflichtenDeckung.jsx");

describe("A7 · le détail par partie est en allemand", () => {
  it("un jour couvert, un jour manquant : « 05.10.2026 gedeckt · 06.10.2026 Nachweis fehlt »", () => {
    const html = renderToStaticMarkup(createElement(PflichtenDeckung, {
      objekt: PFLICHT.objekt, quellen: {}, jetzt: new Date("2026-10-07T08:00:00"),
      nachweiseFuer: () => [{ id: "ln-1", baustelleKey: "bs-beispiel",
        deckt: { tage: ["2026-10-05"] }, pruefung: "geprueft" }],
    })).replace(/<[^>]+>/g, "|");
    expect(html).toContain("teilweise gedeckt");
    expect(html).toContain("05.10.2026 gedeckt · 06.10.2026 Nachweis fehlt");
    for (const fr of ["Couvert", "Manquant", "Partiellement"]) expect(html).not.toContain(fr);
  });
});
