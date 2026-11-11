// ============================================================
//  HOTFIX-FLOTTE · K-PROGNOSE — la vue Wochenprognose (rendu statique,
//  hooks simulés, aucun réseau). Données fictives.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const PROGNOSE = {
  weekTag: "KW47-2026", tage: [],
  summe: { anzahl: 3, offen: 0, geschaetzt: 1, vollstaendig: true, km: 280, liter: 22.4, eur: 44.8 },
  jeBaustelle: [{ schluessel: "nord", baustelle: "Baustelle Nord", ziel: { adresse: "Kaiserallee 10, 76133 Karlsruhe", quelle: "treffpunkt" }, anzahl: 3, offen: 0, geschaetzt: 1, km: 280, liter: 22.4, eur: 44.8 }],
  jeMa: [{ schluessel: "ma-1", name: "Testa Eins", anzahl: 2, offen: 0, geschaetzt: 0, km: 200, liter: 16, eur: 32 }],
};
vi.mock("../hooks.js", () => ({
  WOCHEN_BUCH_QK: ["kraftstoff", "wochenBuch"],
  useWochenBuch: () => ({ isSuccess: true, data: { begruendungen: {}, klassen: {} } }),
  useWochenPrognose: ({ week }) => ({ prognose: week ? { ...PROGNOSE, weekTag: week.tag } : null, laedt: false, fehler: false, regeln: { schwelleProzent: 20 } }),
}));

const { default: Wochenprognose } = await import("../components/Wochenprognose.jsx");
const w = (tag, monday) => ({ tag, monday, blocks: [] });
const WEEKS = [w("KW45-2026", "2026-11-02"), w("KW46-2026", "2026-11-09"), w("KW47-2026", "2026-11-16")];
const render = (props) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(Wochenprognose, { weeks: WEEKS, heute: "2026-11-11", ...props })));

describe("K-PROGNOSE · la vue", () => {
  it("montre la semaine suivante, par Baustelle (Treffpunkt marqué) et par Mitarbeiter", () => {
    const html = render({ lt: { anfragen: [] } });
    expect(html).toContain("Nächste Woche");
    expect(html).toContain("KW47-2026");
    expect(html).toContain("Kaiserallee 10, 76133 Karlsruhe");
    expect(html).toContain("Treffpunkt");
    expect(html).toContain("Testa Eins");
    expect(html).toMatch(/44,80/);
    expect(html).toContain("1 × geschätzt");
  });
  it("une semaine passée au-delà de la tolérance est « offen » et demande la Begründung", () => {
    const anfragen = [
      { id: "p1", status: "angenommen", schichtId: "KW45-2026_0_0_0", betragFreigegeben: 70, createdAt: "2026-11-03T08:00:00Z" },
      { id: "x1", status: "angenommen", besonderheit: true, motiv: "materialabholung", betragFreigegeben: 15, createdAt: "2026-11-04T08:00:00Z" },
      { id: "x2", status: "angenommen", betragFreigegeben: 9, createdAt: "2026-11-04T08:00:00Z", name: "Testb Zwei" },
    ];
    const html = render({ lt: { anfragen } });
    expect(html).toContain('data-status="offen"');
    expect(html).toContain("offen — Begründung fehlt");
    expect(html).toContain("kraftstoff.prognose-begruendung");
    expect(html).toContain("Nicht zugeordnet");
    expect(html).toContain("kraftstoff.prognose-nicht-zugeordnet");
    expect(html).toMatch(/\+56,3 %/);
  });
});
